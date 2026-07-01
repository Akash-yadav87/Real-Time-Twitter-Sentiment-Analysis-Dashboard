import type {
  HashtagStats,
  KeywordFrequency,
  Sentiment,
  SentimentDataPoint,
  Tweet,
} from "./mockData";

const TEXT_COLUMNS = ["text", "tweet", "tweet_text", "full_text", "content", "body"];
const USER_COLUMNS = ["username", "name", "author", "user"];
const HANDLE_COLUMNS = ["handle", "screen_name", "username", "user"];
const HASHTAG_PATTERN = /#[A-Za-z0-9_]+/g;

type CsvRow = Record<string, string>;

function parseCsvRows(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let inQuotes = false;

  for (let index = 0; index < csv.length; index += 1) {
    const char = csv[index];
    const next = csv[index + 1];

    if (char === '"' && next === '"') {
      value += '"';
      index += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      row.push(value.trim());
      value = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(value.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value.trim());
  if (row.some((cell) => cell.length > 0)) rows.push(row);
  return rows;
}

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase();
}

function getCell(row: CsvRow, candidates: string[]): string | undefined {
  for (const candidate of candidates) {
    const value = row[candidate];
    if (value && value.trim().length > 0) return value.trim();
  }
  return undefined;
}

function parseNumber(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseSentiment(value: string | undefined, score: number): Sentiment {
  const normalized = value?.trim().toLowerCase();
  if (normalized === "positive" || normalized === "negative" || normalized === "neutral") {
    return normalized;
  }
  if (score >= 0.05) return "positive";
  if (score <= -0.05) return "negative";
  return "neutral";
}

function extractHashtags(text: string, rawHashtags: string | undefined, keyword: string): string[] {
  const fromText = text.match(HASHTAG_PATTERN) ?? [];
  const fromColumn = rawHashtags
    ? rawHashtags.split(/[|, ]+/).filter((tag) => tag.startsWith("#"))
    : [];
  const keywordTag = `#${keyword.replace(/\s/g, "")}`;
  return Array.from(new Set([...fromText, ...fromColumn, keywordTag])).slice(0, 6);
}

export function parseImportedTweets(csv: string, keyword: string): Tweet[] {
  const rows = parseCsvRows(csv);
  const [headers, ...dataRows] = rows;
  if (!headers || dataRows.length === 0) {
    throw new Error("CSV must include a header row and at least one data row.");
  }

  const normalizedHeaders = headers.map(normalizeHeader);
  const textColumn = TEXT_COLUMNS.find((column) => normalizedHeaders.includes(column));
  if (!textColumn) {
    throw new Error(`CSV must include one text column: ${TEXT_COLUMNS.join(", ")}.`);
  }

  return dataRows.map((cells, index) => {
    const row = normalizedHeaders.reduce<CsvRow>((acc, header, cellIndex) => {
      acc[header] = cells[cellIndex] ?? "";
      return acc;
    }, {});
    const text = row[textColumn] ?? "";
    const score = Math.max(-1, Math.min(1, parseNumber(row.score, 0)));
    const sentiment = parseSentiment(row.sentiment, score);
    const handle = getCell(row, HANDLE_COLUMNS) ?? `@imported_${index + 1}`;

    return {
      id: getCell(row, ["id", "tweet_id"]) ?? `imported_${index + 1}`,
      username: getCell(row, USER_COLUMNS) ?? handle.replace(/^@/, ""),
      handle: handle.startsWith("@") ? handle : `@${handle}`,
      avatar: (getCell(row, USER_COLUMNS) ?? "IM").slice(0, 2).toUpperCase(),
      text,
      sentiment,
      score,
      confidence: Math.round(parseNumber(row.confidence, 80)),
      timestamp: row.timestamp ? new Date(row.timestamp) : new Date(),
      likes: Math.round(parseNumber(row.likes, 0)),
      retweets: Math.round(parseNumber(row.retweets, 0)),
      hashtags: extractHashtags(text, row.hashtags, keyword),
      keywords: text
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((word) => word.length > 4)
        .slice(0, 6),
    };
  });
}

export function summarizeImportedTweets(tweets: Tweet[]): SentimentDataPoint[] {
  const positive = tweets.filter((tweet) => tweet.sentiment === "positive").length;
  const negative = tweets.filter((tweet) => tweet.sentiment === "negative").length;
  const neutral = tweets.length - positive - negative;

  return [
    {
      time: "Imported",
      positive,
      negative,
      neutral,
      total: tweets.length,
    },
  ];
}

export function deriveKeywordFrequencies(tweets: Tweet[]): KeywordFrequency[] {
  const counts = new Map<string, { count: number; sentiment: Sentiment }>();
  for (const tweet of tweets) {
    for (const word of tweet.keywords) {
      const previous = counts.get(word);
      counts.set(word, {
        count: (previous?.count ?? 0) + 1,
        sentiment: previous?.sentiment ?? tweet.sentiment,
      });
    }
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 12)
    .map(([word, data]) => ({ word, count: data.count, sentiment: data.sentiment }));
}

export function deriveHashtagStats(tweets: Tweet[], keyword: string): HashtagStats[] {
  const stats = new Map<string, { count: number; score: number }>();
  for (const tweet of tweets) {
    for (const tag of tweet.hashtags) {
      const previous = stats.get(tag) ?? { count: 0, score: 0 };
      stats.set(tag, {
        count: previous.count + 1,
        score: previous.score + tweet.score,
      });
    }
  }

  if (stats.size === 0) {
    return [{ tag: `#${keyword.replace(/\s/g, "")}`, count: 0, trend: "stable", sentimentScore: 0 }];
  }

  return Array.from(stats.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 8)
    .map(([tag, data]) => ({
      tag,
      count: data.count,
      trend: data.score > 0 ? "up" : data.score < 0 ? "down" : "stable",
      sentimentScore: Number((data.score / data.count).toFixed(2)),
    }));
}
