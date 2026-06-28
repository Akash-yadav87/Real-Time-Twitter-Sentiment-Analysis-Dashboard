import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { HashtagStats } from "../data/mockData";

interface HashtagPanelProps {
  data: HashtagStats[];
}

const trendIcon = {
  up: <TrendingUp size={12} className="text-emerald-400" />,
  down: <TrendingDown size={12} className="text-rose-400" />,
  stable: <Minus size={12} className="text-slate-400" />,
};

function scoreColor(score: number): string {
  if (score >= 0.3) return "text-emerald-400";
  if (score <= -0.3) return "text-rose-400";
  return "text-sky-400";
}

function scoreLabel(score: number): string {
  if (score >= 0.5) return "Very Positive";
  if (score >= 0.1) return "Positive";
  if (score <= -0.5) return "Very Negative";
  if (score <= -0.1) return "Negative";
  return "Neutral";
}

const HashtagPanel: React.FC<HashtagPanelProps> = ({ data }) => {
  const maxCount = Math.max(...data.map((d) => d.count));

  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
      <div className="mb-4">
        <h2 className="text-white font-semibold text-sm">Trending Hashtags</h2>
        <p className="text-slate-400 text-xs mt-0.5">
          Volume and sentiment score per hashtag
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {data.map((item) => (
          <div key={item.tag} className="group">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                {trendIcon[item.trend]}
                <span className="text-sky-400 text-xs font-medium">{item.tag}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs font-medium ${scoreColor(item.sentimentScore)}`}>
                  {scoreLabel(item.sentimentScore)}
                </span>
                <span className="text-slate-400 text-xs tabular-nums">{item.count}</span>
              </div>
            </div>
            <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${(item.count / maxCount) * 100}%`,
                  background:
                    item.sentimentScore >= 0.1
                      ? "#10b981"
                      : item.sentimentScore <= -0.1
                      ? "#f43f5e"
                      : "#38bdf8",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HashtagPanel;
