import { useState, useEffect, useCallback, useRef } from "react";
import type { ChangeEvent } from "react";
import { MessageSquare, ThumbsUp, ThumbsDown, Activity } from "lucide-react";

import Header from "./components/Header";
import StatsCard from "./components/StatsCard";
import SentimentChart from "./components/SentimentChart";
import SentimentDonut from "./components/SentimentDonut";
import TweetFeed from "./components/TweetFeed";
import KeywordCloud from "./components/KeywordCloud";
import HashtagPanel from "./components/HashtagPanel";
import SearchBar from "./components/SearchBar";
import NLPInsights from "./components/NLPInsights";

import {
  Tweet,
  Sentiment,
  SentimentDataPoint,
  generateTweet,
  generateHistoricalData,
  generateKeywordFrequencies,
  generateHashtagStats,
  KeywordFrequency,
  HashtagStats,
} from "./data/mockData";
import {
  deriveHashtagStats,
  deriveKeywordFrequencies,
  parseImportedTweets,
  summarizeImportedTweets,
} from "./data/importTweets";

const MAX_TWEETS = 60;
const TWEET_INTERVAL_MS = 2800;

export default function App() {
  const [keyword, setKeyword] = useState("AI");
  const [isLive, setIsLive] = useState(true);
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [chartData, setChartData] = useState<SentimentDataPoint[]>([]);
  const [tweetFilter, setTweetFilter] = useState<Sentiment | "all">("all");
  const [keywords, setKeywords] = useState<KeywordFrequency[]>([]);
  const [hashtags, setHashtags] = useState<HashtagStats[]>([]);
  const [totalAnalyzed, setTotalAnalyzed] = useState(0);
  const [importStatus, setImportStatus] = useState("Upload a tweet CSV with a text, tweet, tweet_text, full_text, content, or body column.");

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Counts ──────────────────────────────────────────────────
  const positiveCount = tweets.filter((t) => t.sentiment === "positive").length;
  const negativeCount = tweets.filter((t) => t.sentiment === "negative").length;
  const neutralCount  = tweets.filter((t) => t.sentiment === "neutral").length;
  const avgScore =
    tweets.length > 0
      ? parseFloat(
          (tweets.reduce((acc, t) => acc + t.score, 0) / tweets.length).toFixed(3)
        )
      : 0;

  // ── Initialise on keyword change ─────────────────────────────
  const initData = useCallback((kw: string) => {
    setTweets([]);
    setChartData(generateHistoricalData(20));
    setKeywords(generateKeywordFrequencies());
    setHashtags(generateHashtagStats(kw));
    setTotalAnalyzed(Math.floor(1200 + Math.random() * 3000));
    setTweetFilter("all");
  }, []);

  useEffect(() => {
    initData(keyword);
  }, [keyword, initData]);

  // ── Live tweet simulation ─────────────────────────────────────
  useEffect(() => {
    if (!isLive) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      const newTweet = generateTweet(keyword);

      setTweets((prev) => {
        const updated = [newTweet, ...prev];
        return updated.slice(0, MAX_TWEETS);
      });

      setTotalAnalyzed((prev) => prev + 1);

      // Update chart
      setChartData((prev) => {
        const pos = prev.slice(-1)[0]?.positive ?? 30;
        const neg = prev.slice(-1)[0]?.negative ?? 15;
        const neu = prev.slice(-1)[0]?.neutral ?? 20;

        const deltaPos = newTweet.sentiment === "positive" ? 1 : 0;
        const deltaNeg = newTweet.sentiment === "negative" ? 1 : 0;
        const deltaNeu = newTweet.sentiment === "neutral"  ? 1 : 0;

        const newPoint: SentimentDataPoint = {
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }),
          positive: pos + deltaPos,
          negative: neg + deltaNeg,
          neutral:  neu + deltaNeu,
          total:    pos + neg + neu + 1,
        };

        return [...prev.slice(-29), newPoint];
      });
    }, TWEET_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isLive, keyword]);

  // ── Handlers ─────────────────────────────────────────────────
  const handleSearch = (kw: string) => {
    setKeyword(kw);
    setIsLive(true);
    setImportStatus("Upload a tweet CSV with a text, tweet, tweet_text, full_text, content, or body column.");
  };

  const handleCsvImport = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      try {
        const csv = await file.text();
        const importedTweets = parseImportedTweets(csv, keyword).slice(0, MAX_TWEETS);
        setTweets(importedTweets);
        setChartData(summarizeImportedTweets(importedTweets));
        setKeywords(deriveKeywordFrequencies(importedTweets));
        setHashtags(deriveHashtagStats(importedTweets, keyword));
        setTotalAnalyzed(importedTweets.length);
        setTweetFilter("all");
        setIsLive(false);
        setImportStatus(`Imported ${importedTweets.length} tweets from ${file.name}. Live simulation paused.`);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Could not import this CSV.";
        setImportStatus(message);
      } finally {
        event.target.value = "";
      }
    },
    [keyword],
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header
        keyword={keyword}
        isLive={isLive}
        tweetCount={totalAnalyzed}
        onToggleLive={() => setIsLive((v) => !v)}
      />

      <main className="max-w-screen-2xl mx-auto px-4 py-6 space-y-6">

        {/* Search bar */}
        <SearchBar currentKeyword={keyword} onSearch={handleSearch} />

        {/* CSV import */}
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-white font-semibold text-sm">Import Tweet CSV</h2>
            <p className="text-slate-400 text-xs mt-1">{importStatus}</p>
          </div>
          <label className="inline-flex cursor-pointer items-center justify-center rounded-md bg-sky-500 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-400 transition-colors">
            Choose CSV
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvImport}
              className="sr-only"
            />
          </label>
        </div>

        {/* KPI stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatsCard
            label="Total Analyzed"
            value={totalAnalyzed.toLocaleString()}
            trend="up"
            trendValue="Live stream"
            color="sky"
            icon={<MessageSquare size={15} />}
          />
          <StatsCard
            label="Positive Tweets"
            value={positiveCount}
            subValue={tweets.length > 0 ? `${Math.round((positiveCount / tweets.length) * 100)}%` : "—"}
            trend="up"
            trendValue={`${Math.round((positiveCount / Math.max(tweets.length, 1)) * 100)}% of feed`}
            color="emerald"
            icon={<ThumbsUp size={15} />}
          />
          <StatsCard
            label="Negative Tweets"
            value={negativeCount}
            subValue={tweets.length > 0 ? `${Math.round((negativeCount / tweets.length) * 100)}%` : "—"}
            trend="down"
            trendValue={`${Math.round((negativeCount / Math.max(tweets.length, 1)) * 100)}% of feed`}
            color="rose"
            icon={<ThumbsDown size={15} />}
          />
          <StatsCard
            label="Avg. VADER Score"
            value={(avgScore >= 0 ? "+" : "") + avgScore.toFixed(3)}
            trend={avgScore > 0 ? "up" : avgScore < 0 ? "down" : "neutral"}
            trendValue={
              avgScore > 0.25
                ? "Positive trend"
                : avgScore < -0.25
                ? "Negative trend"
                : "Neutral trend"
            }
            color="violet"
            icon={<Activity size={15} />}
          />
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <SentimentChart data={chartData} />
          </div>
          <div>
            <SentimentDonut
              positive={positiveCount}
              negative={negativeCount}
              neutral={neutralCount}
            />
          </div>
        </div>

        {/* Main content row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Tweet feed — takes 2 cols */}
          <div className="xl:col-span-2">
            <TweetFeed
              tweets={tweets}
              filter={tweetFilter}
              onFilterChange={setTweetFilter}
            />
          </div>

          {/* Right sidebar */}
          <div className="flex flex-col gap-4">
            <NLPInsights
              avgScore={avgScore}
              totalTweets={tweets.length}
              positiveCount={positiveCount}
              negativeCount={negativeCount}
              neutralCount={neutralCount}
            />
            <HashtagPanel data={hashtags} />
          </div>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <KeywordCloud data={keywords} />

          {/* Methodology panel */}
          <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
            <h2 className="text-white font-semibold text-sm mb-3">Analysis Pipeline</h2>
            <div className="space-y-3">
              {[
                {
                  step: "01",
                  title: "Data Collection",
                  desc: "Live simulation or imported CSV rows feed the analysis dashboard.",
                  color: "text-sky-400",
                  bg: "bg-sky-500/10 border-sky-500/25",
                },
                {
                  step: "02",
                  title: "NLP Text Cleaning",
                  desc: "Tokenization, stopword removal, lemmatization, URL & mention stripping.",
                  color: "text-violet-400",
                  bg: "bg-violet-500/10 border-violet-500/25",
                },
                {
                  step: "03",
                  title: "VADER Sentiment Analysis",
                  desc: "Valence Aware Dictionary computes compound score in range [-1, 1].",
                  color: "text-emerald-400",
                  bg: "bg-emerald-500/10 border-emerald-500/25",
                },
                {
                  step: "04",
                  title: "TextBlob Polarity Check",
                  desc: "Cross-validates VADER output with TextBlob subjectivity & polarity.",
                  color: "text-amber-400",
                  bg: "bg-amber-500/10 border-amber-500/25",
                },
                {
                  step: "05",
                  title: "Dashboard Visualization",
                  desc: "Results rendered live using Recharts with 30-second aggregation windows.",
                  color: "text-rose-400",
                  bg: "bg-rose-500/10 border-rose-500/25",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className={`flex gap-3 p-3 rounded-lg border ${item.bg}`}
                >
                  <span className={`text-xs font-bold ${item.color} shrink-0 mt-0.5`}>
                    {item.step}
                  </span>
                  <div>
                    <p className={`text-sm font-semibold ${item.color}`}>{item.title}</p>
                    <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-slate-800 pt-5 pb-2 text-center">
          <p className="text-slate-500 text-xs">
            SentimentIQ — Real-Time Twitter Sentiment Analysis Dashboard &nbsp;|&nbsp;
            VADER &amp; TextBlob NLP Pipeline &nbsp;|&nbsp; Built with React &amp; Recharts
          </p>
        </footer>
      </main>
    </div>
  );
}
