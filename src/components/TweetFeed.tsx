import React from "react";
import { Heart, Repeat2, Clock } from "lucide-react";
import { Tweet, Sentiment } from "../data/mockData";

interface TweetFeedProps {
  tweets: Tweet[];
  filter: Sentiment | "all";
  onFilterChange: (f: Sentiment | "all") => void;
}

const sentimentConfig = {
  positive: {
    badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    bar: "bg-emerald-500",
    dot: "bg-emerald-400",
    border: "border-l-emerald-500",
  },
  negative: {
    badge: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    bar: "bg-rose-500",
    dot: "bg-rose-400",
    border: "border-l-rose-500",
  },
  neutral: {
    badge: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    bar: "bg-sky-500",
    dot: "bg-sky-400",
    border: "border-l-sky-500",
  },
};

const filterButtons: { label: string; value: Sentiment | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Positive", value: "positive" },
  { label: "Negative", value: "negative" },
  { label: "Neutral", value: "neutral" },
];

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  return `${Math.floor(minutes / 60)}h ago`;
}

const TweetCard: React.FC<{ tweet: Tweet }> = ({ tweet }) => {
  const cfg = sentimentConfig[tweet.sentiment];
  const scorePercent = Math.round(Math.abs(tweet.score) * 100);

  return (
    <div
      className={`bg-slate-800/50 border border-slate-700/60 border-l-2 ${cfg.border} rounded-lg p-4 hover:bg-slate-800/80 transition-colors duration-150`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2.5">
          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
            {tweet.avatar}
          </div>
          <div>
            <p className="text-white text-sm font-semibold leading-none">{tweet.username}</p>
            <p className="text-slate-500 text-xs mt-0.5">{tweet.handle}</p>
          </div>
        </div>

        {/* Sentiment badge */}
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full border capitalize ${cfg.badge}`}
        >
          {tweet.sentiment}
        </span>
      </div>

      {/* Tweet text */}
      <p className="text-slate-300 text-sm leading-relaxed mb-3">{tweet.text}</p>

      {/* VADER score bar */}
      <div className="mb-3">
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>VADER Score</span>
          <span className="tabular-nums">{tweet.score > 0 ? "+" : ""}{tweet.score.toFixed(3)}</span>
        </div>
        <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${cfg.bar}`}
            style={{ width: `${scorePercent}%` }}
          />
        </div>
        <div className="text-xs text-slate-500 mt-1">
          Confidence: <span className="text-slate-300">{tweet.confidence}%</span>
        </div>
      </div>

      {/* Hashtags */}
      {tweet.hashtags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {tweet.hashtags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="text-sky-400 text-xs bg-sky-500/10 px-1.5 py-0.5 rounded"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center gap-4 text-slate-500 text-xs">
        <span className="flex items-center gap-1">
          <Heart size={11} />
          {tweet.likes.toLocaleString()}
        </span>
        <span className="flex items-center gap-1">
          <Repeat2 size={11} />
          {tweet.retweets.toLocaleString()}
        </span>
        <span className="flex items-center gap-1 ml-auto">
          <Clock size={11} />
          {timeAgo(tweet.timestamp)}
        </span>
      </div>
    </div>
  );
};

const TweetFeed: React.FC<TweetFeedProps> = ({ tweets, filter, onFilterChange }) => {
  const filtered = filter === "all" ? tweets : tweets.filter((t) => t.sentiment === filter);

  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5 flex flex-col h-full">
      {/* Title + filters */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div>
          <h2 className="text-white font-semibold text-sm">Live Tweet Feed</h2>
          <p className="text-slate-400 text-xs mt-0.5">
            {filtered.length} tweet{filtered.length !== 1 ? "s" : ""} — updating in real-time
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {filterButtons.map((btn) => (
            <button
              key={btn.value}
              onClick={() => onFilterChange(btn.value)}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-all duration-150 ${
                filter === btn.value
                  ? "bg-sky-500 text-white"
                  : "bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-white"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Feed */}
      <div className="flex flex-col gap-3 overflow-y-auto max-h-[520px] pr-1 scrollbar-thin">
        {filtered.length === 0 ? (
          <div className="text-center text-slate-500 text-sm py-12">
            No tweets match the current filter.
          </div>
        ) : (
          filtered.map((tweet) => <TweetCard key={tweet.id} tweet={tweet} />)
        )}
      </div>
    </div>
  );
};

export default TweetFeed;
