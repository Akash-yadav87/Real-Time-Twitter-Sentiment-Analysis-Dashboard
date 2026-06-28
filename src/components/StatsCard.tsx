import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatsCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  color: "emerald" | "rose" | "sky" | "amber" | "violet";
  icon: React.ReactNode;
}

const colorMap = {
  emerald: {
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/25",
    icon: "bg-emerald-500/20 text-emerald-400",
    value: "text-emerald-400",
    badge: "bg-emerald-500/15 text-emerald-400",
  },
  rose: {
    bg: "bg-rose-500/10",
    border: "border-rose-500/25",
    icon: "bg-rose-500/20 text-rose-400",
    value: "text-rose-400",
    badge: "bg-rose-500/15 text-rose-400",
  },
  sky: {
    bg: "bg-sky-500/10",
    border: "border-sky-500/25",
    icon: "bg-sky-500/20 text-sky-400",
    value: "text-sky-400",
    badge: "bg-sky-500/15 text-sky-400",
  },
  amber: {
    bg: "bg-amber-500/10",
    border: "border-amber-500/25",
    icon: "bg-amber-500/20 text-amber-400",
    value: "text-amber-400",
    badge: "bg-amber-500/15 text-amber-400",
  },
  violet: {
    bg: "bg-violet-500/10",
    border: "border-violet-500/25",
    icon: "bg-violet-500/20 text-violet-400",
    value: "text-violet-400",
    badge: "bg-violet-500/15 text-violet-400",
  },
};

const StatsCard: React.FC<StatsCardProps> = ({
  label,
  value,
  subValue,
  trend,
  trendValue,
  color,
  icon,
}) => {
  const c = colorMap[color];

  const TrendIcon =
    trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;

  return (
    <div
      className={`rounded-xl border ${c.bg} ${c.border} p-5 flex flex-col gap-3 backdrop-blur-sm`}
    >
      <div className="flex items-center justify-between">
        <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">{label}</span>
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${c.icon}`}>
          {icon}
        </span>
      </div>

      <div>
        <span className={`text-3xl font-bold tabular-nums ${c.value}`}>{value}</span>
        {subValue && (
          <span className="text-slate-500 text-sm ml-2">{subValue}</span>
        )}
      </div>

      {trend && trendValue && (
        <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full w-fit ${c.badge}`}>
          <TrendIcon size={11} />
          <span>{trendValue}</span>
        </div>
      )}
    </div>
  );
};

export default StatsCard;
