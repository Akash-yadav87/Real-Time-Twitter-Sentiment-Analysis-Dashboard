import React from "react";
import { Activity, RefreshCw, Hash } from "lucide-react";

interface HeaderProps {
  keyword: string;
  isLive: boolean;
  tweetCount: number;
  onToggleLive: () => void;
}

const Header: React.FC<HeaderProps> = ({ keyword, isLive, tweetCount, onToggleLive }) => {
  return (
    <header className="bg-slate-900 border-b border-slate-700 px-6 py-4">
      <div className="max-w-screen-2xl mx-auto flex items-center justify-between flex-wrap gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-sky-500 rounded-lg flex items-center justify-center">
            <Activity size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-none tracking-tight">SentimentIQ</h1>
            <p className="text-slate-400 text-xs mt-0.5">Real-Time Twitter Sentiment Analysis</p>
          </div>
        </div>

        {/* Status bar */}
        <div className="flex items-center gap-6 flex-wrap">
          {/* Active keyword */}
          <div className="flex items-center gap-2">
            <Hash size={14} className="text-sky-400" />
            <span className="text-slate-400 text-sm">Tracking:</span>
            <span className="text-white text-sm font-semibold bg-slate-800 px-2 py-0.5 rounded">
              #{keyword}
            </span>
          </div>

          {/* Tweet counter */}
          <div className="text-sm text-slate-300">
            <span className="text-white font-semibold">{tweetCount.toLocaleString()}</span>
            <span className="text-slate-400 ml-1">tweets analyzed</span>
          </div>

          {/* Live / Paused toggle */}
          <button
            onClick={onToggleLive}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${
              isLive
                ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/20"
                : "bg-amber-500/10 border-amber-500/40 text-amber-400 hover:bg-amber-500/20"
            }`}
          >
            {isLive ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                Live
              </>
            ) : (
              <>
                <RefreshCw size={14} />
                Paused
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
