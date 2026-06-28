import React from "react";
import { BarChart2, Zap } from "lucide-react";

interface NLPInsightsProps {
  avgScore: number;
  totalTweets: number;
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
}

const NLPInsights: React.FC<NLPInsightsProps> = ({
  avgScore,
  totalTweets,
  positiveCount,
  negativeCount,
  neutralCount,
}) => {
  const positivityRate = totalTweets > 0 ? Math.round((positiveCount / totalTweets) * 100) : 0;
  const negativityRate = totalTweets > 0 ? Math.round((negativeCount / totalTweets) * 100) : 0;
  const neutralRate = totalTweets > 0 ? Math.round((neutralCount / totalTweets) * 100) : 0;

  const overallMood =
    avgScore > 0.25
      ? { label: "Predominantly Positive", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/25" }
      : avgScore < -0.25
      ? { label: "Predominantly Negative", color: "text-rose-400", bg: "bg-rose-500/10 border-rose-500/25" }
      : { label: "Mixed Sentiment", color: "text-sky-400", bg: "bg-sky-500/10 border-sky-500/25" };

  const metrics = [
    {
      label: "Avg. VADER Compound",
      value: (avgScore >= 0 ? "+" : "") + avgScore.toFixed(3),
      desc: "Compound sentiment score across all analyzed tweets",
    },
    {
      label: "Positivity Rate",
      value: `${positivityRate}%`,
      desc: "Percentage of tweets with positive sentiment",
    },
    {
      label: "Negativity Rate",
      value: `${negativityRate}%`,
      desc: "Percentage of tweets with negative sentiment",
    },
    {
      label: "Neutral Rate",
      value: `${neutralRate}%`,
      desc: "Percentage of tweets with neutral sentiment",
    },
  ];

  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <BarChart2 size={15} className="text-violet-400" />
        <div>
          <h2 className="text-white font-semibold text-sm">NLP Analysis Summary</h2>
          <p className="text-slate-400 text-xs mt-0.5">VADER model output &amp; TextBlob metrics</p>
        </div>
      </div>

      {/* Overall mood pill */}
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border mb-4 ${overallMood.bg}`}>
        <Zap size={13} className={overallMood.color} />
        <span className={`text-sm font-semibold ${overallMood.color}`}>{overallMood.label}</span>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-2 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="bg-slate-900/50 rounded-lg p-3">
            <p className="text-slate-400 text-xs mb-1">{m.label}</p>
            <p className="text-white font-bold text-lg tabular-nums">{m.value}</p>
            <p className="text-slate-500 text-xs mt-1 leading-tight">{m.desc}</p>
          </div>
        ))}
      </div>

      {/* Model tags */}
      <div className="flex gap-2 mt-4 flex-wrap">
        {["VADER", "TextBlob", "NLP Pipeline", "Real-time"].map((tag) => (
          <span
            key={tag}
            className="text-xs px-2 py-0.5 bg-violet-500/10 text-violet-400 border border-violet-500/25 rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
};

export default NLPInsights;
