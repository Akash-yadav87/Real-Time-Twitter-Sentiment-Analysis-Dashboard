import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { KeywordFrequency } from "../data/mockData";

interface KeywordCloudProps {
  data: KeywordFrequency[];
}

const colorBySentiment = {
  positive: "#10b981",
  negative: "#f43f5e",
  neutral: "#38bdf8",
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const d = payload[0].payload as KeywordFrequency;
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs shadow-xl">
        <p className="font-semibold text-white mb-1">"{d.word}"</p>
        <p className="text-slate-400">
          Count: <span className="text-white">{d.count}</span>
        </p>
        <p className="text-slate-400 capitalize">
          Sentiment:{" "}
          <span style={{ color: colorBySentiment[d.sentiment] }}>{d.sentiment}</span>
        </p>
      </div>
    );
  }
  return null;
};

const KeywordCloud: React.FC<KeywordCloudProps> = ({ data }) => {
  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
      <div className="mb-4">
        <h2 className="text-white font-semibold text-sm">Top Keywords</h2>
        <p className="text-slate-400 text-xs mt-0.5">
          Most frequent terms extracted via NLP — color-coded by sentiment
        </p>
      </div>
      <ResponsiveContainer width="100%" height={210}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 8, left: 0, bottom: 0 }}
        >
          <XAxis
            type="number"
            tick={{ fill: "#64748b", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            dataKey="word"
            type="category"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={90}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell key={index} fill={colorBySentiment[entry.sentiment]} fillOpacity={0.8} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default KeywordCloud;
