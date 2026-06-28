import React from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

interface SentimentDonutProps {
  positive: number;
  negative: number;
  neutral: number;
}

const COLORS = ["#10b981", "#f43f5e", "#38bdf8"];
const LABELS = ["Positive", "Negative", "Neutral"];

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs shadow-xl">
        <span className="font-semibold" style={{ color: payload[0].payload.fill }}>
          {payload[0].name}
        </span>
        <span className="text-slate-300 ml-2">{payload[0].value}%</span>
      </div>
    );
  }
  return null;
};

const SentimentDonut: React.FC<SentimentDonutProps> = ({ positive, negative, neutral }) => {
  const total = positive + negative + neutral;
  const data = [
    { name: "Positive", value: total > 0 ? Math.round((positive / total) * 100) : 0, fill: COLORS[0] },
    { name: "Negative", value: total > 0 ? Math.round((negative / total) * 100) : 0, fill: COLORS[1] },
    { name: "Neutral", value: total > 0 ? Math.round((neutral / total) * 100) : 0, fill: COLORS[2] },
  ];

  const dominantSentiment = data.reduce((a, b) => (a.value > b.value ? a : b));

  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
      <div className="mb-4">
        <h2 className="text-white font-semibold text-sm">Sentiment Distribution</h2>
        <p className="text-slate-400 text-xs mt-0.5">Breakdown of current tweet sentiment</p>
      </div>

      <div className="relative">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={88}
              paddingAngle={3}
              dataKey="value"
              strokeWidth={0}
            >
              {data.map((_entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span
            className="text-2xl font-bold"
            style={{ color: dominantSentiment.fill }}
          >
            {dominantSentiment.value}%
          </span>
          <span className="text-slate-400 text-xs mt-0.5">{dominantSentiment.name}</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-col gap-2 mt-2">
        {data.map((d, i) => (
          <div key={d.name} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS[i] }} />
              <span className="text-slate-400 text-xs">{LABELS[i]}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${d.value}%`, background: COLORS[i] }}
                />
              </div>
              <span className="text-white text-xs font-semibold w-8 text-right tabular-nums">
                {d.value}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SentimentDonut;
