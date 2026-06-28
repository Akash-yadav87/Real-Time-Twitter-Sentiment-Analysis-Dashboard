// ─────────────────────────────────────────────────────────────
//  Mock data & simulation engine for SentimentIQ dashboard
// ─────────────────────────────────────────────────────────────

export type Sentiment = "positive" | "negative" | "neutral";

export interface Tweet {
  id: string;
  username: string;
  handle: string;
  avatar: string;
  text: string;
  sentiment: Sentiment;
  score: number; // -1 to 1  (VADER-style compound score)
  confidence: number; // 0–100 %
  timestamp: Date;
  likes: number;
  retweets: number;
  hashtags: string[];
  keywords: string[];
}

export interface SentimentDataPoint {
  time: string;
  positive: number;
  negative: number;
  neutral: number;
  total: number;
}

export interface KeywordFrequency {
  word: string;
  count: number;
  sentiment: Sentiment;
}

export interface HashtagStats {
  tag: string;
  count: number;
  trend: "up" | "down" | "stable";
  sentimentScore: number;
}

// ── Static tweet pool ──────────────────────────────────────────
const tweetTemplates: {
  text: string;
  sentiment: Sentiment;
  score: number;
  hashtags: string[];
  keywords: string[];
}[] = [
  {
    text: "Absolutely loving the new features! This platform keeps getting better every single day.",
    sentiment: "positive",
    score: 0.87,
    hashtags: ["#Innovation", "#Tech"],
    keywords: ["loving", "features", "better"],
  },
  {
    text: "The API is completely broken again. Third outage this week — unacceptable reliability.",
    sentiment: "negative",
    score: -0.78,
    hashtags: ["#BugReport", "#API"],
    keywords: ["broken", "outage", "unacceptable"],
  },
  {
    text: "Just upgraded to the latest version. Seems okay, nothing extraordinary so far.",
    sentiment: "neutral",
    score: 0.04,
    hashtags: ["#Update"],
    keywords: ["upgraded", "version", "okay"],
  },
  {
    text: "Outstanding customer support! Issue resolved within minutes. Highly recommend.",
    sentiment: "positive",
    score: 0.91,
    hashtags: ["#CustomerService", "#Satisfied"],
    keywords: ["outstanding", "support", "recommend"],
  },
  {
    text: "Data privacy concerns are growing. Users deserve better transparency from these companies.",
    sentiment: "negative",
    score: -0.62,
    hashtags: ["#Privacy", "#DataSecurity"],
    keywords: ["privacy", "concerns", "transparency"],
  },
  {
    text: "The new dashboard UI looks clean. Team is reviewing the analytics module.",
    sentiment: "neutral",
    score: 0.12,
    hashtags: ["#UI", "#Dashboard"],
    keywords: ["dashboard", "clean", "analytics"],
  },
  {
    text: "Performance improvements are remarkable! Load times dropped by 60%. Impressive engineering.",
    sentiment: "positive",
    score: 0.83,
    hashtags: ["#Performance", "#Engineering"],
    keywords: ["performance", "improvements", "impressive"],
  },
  {
    text: "Constant crashes and freezes. Cannot complete basic tasks. Terrible user experience.",
    sentiment: "negative",
    score: -0.85,
    hashtags: ["#Bug", "#UX"],
    keywords: ["crashes", "freezes", "terrible"],
  },
  {
    text: "Attended the developer conference. Good sessions on machine learning and NLP techniques.",
    sentiment: "neutral",
    score: 0.21,
    hashtags: ["#ML", "#NLP", "#Conference"],
    keywords: ["conference", "machine learning", "NLP"],
  },
  {
    text: "Incredible product launch! The sentiment analysis accuracy is world-class.",
    sentiment: "positive",
    score: 0.93,
    hashtags: ["#AI", "#SentimentAnalysis"],
    keywords: ["incredible", "launch", "accuracy"],
  },
  {
    text: "Subscription prices doubled with no added value. Long-time users deserve better.",
    sentiment: "negative",
    score: -0.71,
    hashtags: ["#Pricing", "#Disappointed"],
    keywords: ["prices", "doubled", "disappointed"],
  },
  {
    text: "Running VADER on the latest dataset. Initial results look consistent with expectations.",
    sentiment: "neutral",
    score: 0.08,
    hashtags: ["#VADER", "#NLP"],
    keywords: ["VADER", "dataset", "results"],
  },
];

const userPool = [
  { username: "Alex Rivera", handle: "@arivera_dev", avatar: "AR" },
  { username: "Priya Sharma", handle: "@priya_ml", avatar: "PS" },
  { username: "Marcus Chen", handle: "@marcustech", avatar: "MC" },
  { username: "Sofia Müller", handle: "@sofia_data", avatar: "SM" },
  { username: "James Okafor", handle: "@jokafor", avatar: "JO" },
  { username: "Aisha Patel", handle: "@aisha_nlp", avatar: "AP" },
  { username: "Daniel Kim", handle: "@dkim_ai", avatar: "DK" },
  { username: "Lena Fischer", handle: "@lena_analytics", avatar: "LF" },
  { username: "Noah Williams", handle: "@noahw_data", avatar: "NW" },
  { username: "Chloe Bernard", handle: "@chloe_insights", avatar: "CB" },
];

let tweetCounter = 0;

export function generateTweet(keyword: string): Tweet {
  const template = tweetTemplates[Math.floor(Math.random() * tweetTemplates.length)];
  const user = userPool[Math.floor(Math.random() * userPool.length)];
  tweetCounter += 1;

  const scoreFuzz = (Math.random() - 0.5) * 0.1;
  const finalScore = Math.max(-1, Math.min(1, template.score + scoreFuzz));

  return {
    id: `tweet_${tweetCounter}_${Date.now()}`,
    username: user.username,
    handle: user.handle,
    avatar: user.avatar,
    text: template.text,
    sentiment: template.sentiment,
    score: parseFloat(finalScore.toFixed(3)),
    confidence: Math.round(70 + Math.random() * 28),
    timestamp: new Date(),
    likes: Math.floor(Math.random() * 2000),
    retweets: Math.floor(Math.random() * 800),
    hashtags: [...template.hashtags, `#${keyword.replace(/\s/g, "")}`],
    keywords: template.keywords,
  };
}

// ── Initial historical time-series data (last 20 intervals) ───
export function generateHistoricalData(points: number = 20): SentimentDataPoint[] {
  const data: SentimentDataPoint[] = [];
  const now = new Date();

  for (let i = points - 1; i >= 0; i--) {
    const t = new Date(now.getTime() - i * 30_000);
    const pos = Math.floor(30 + Math.random() * 40);
    const neg = Math.floor(10 + Math.random() * 30);
    const neu = Math.floor(15 + Math.random() * 35);
    data.push({
      time: t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      positive: pos,
      negative: neg,
      neutral: neu,
      total: pos + neg + neu,
    });
  }
  return data;
}

export function generateKeywordFrequencies(): KeywordFrequency[] {
  return [
    { word: "innovation", count: 142, sentiment: "positive" },
    { word: "performance", count: 118, sentiment: "positive" },
    { word: "outage", count: 97, sentiment: "negative" },
    { word: "privacy", count: 89, sentiment: "negative" },
    { word: "update", count: 76, sentiment: "neutral" },
    { word: "support", count: 71, sentiment: "positive" },
    { word: "crash", count: 64, sentiment: "negative" },
    { word: "analytics", count: 58, sentiment: "neutral" },
    { word: "recommend", count: 53, sentiment: "positive" },
    { word: "slow", count: 47, sentiment: "negative" },
    { word: "dashboard", count: 44, sentiment: "neutral" },
    { word: "incredible", count: 39, sentiment: "positive" },
  ];
}

export function generateHashtagStats(keyword: string): HashtagStats[] {
  return [
    { tag: `#${keyword.replace(/\s/g, "")}`, count: 312, trend: "up", sentimentScore: 0.34 },
    { tag: "#AI", count: 287, trend: "up", sentimentScore: 0.61 },
    { tag: "#NLP", count: 203, trend: "stable", sentimentScore: 0.22 },
    { tag: "#DataScience", count: 178, trend: "up", sentimentScore: 0.45 },
    { tag: "#MachineLearning", count: 154, trend: "stable", sentimentScore: 0.38 },
    { tag: "#BugReport", count: 129, trend: "down", sentimentScore: -0.52 },
    { tag: "#Privacy", count: 98, trend: "up", sentimentScore: -0.41 },
    { tag: "#Innovation", count: 87, trend: "stable", sentimentScore: 0.73 },
  ];
}
