import { TrendingDown, Calendar, Activity, AlertTriangle } from "lucide-react";
import { formatMB, getTotalUsedThisCycle, getDaysLeftInCycle, getDaysElapsedInCycle } from "@/lib/data-store";
import type { DayEntry } from "@/lib/data-store";

interface Props {
  entries: DayEntry[];
  monthlyPlanMB: number;
  billingStartDay: number;
}

const RemainingDataCard = ({ entries, monthlyPlanMB, billingStartDay }: Props) => {
  if (monthlyPlanMB <= 0) return null;

  const totalUsed = getTotalUsedThisCycle(entries, billingStartDay);
  const remaining = Math.max(0, monthlyPlanMB - totalUsed);
  const daysLeft = getDaysLeftInCycle(billingStartDay);
  const daysElapsed = getDaysElapsedInCycle(billingStartDay);
  const totalDays = daysElapsed + daysLeft;
  const avgDaily = totalUsed / daysElapsed;
  const projected = avgDaily * totalDays;
  const usagePercent = (totalUsed / monthlyPlanMB) * 100;

  const status =
    usagePercent >= 90 ? "danger" : usagePercent >= 75 ? "warning" : "safe";

  const statusColors = {
    safe: "text-[hsl(var(--success))]",
    warning: "text-[hsl(var(--warning))]",
    danger: "text-[hsl(var(--destructive))]",
  };

  const bgColors = {
    safe: "bg-[hsl(var(--success)/0.1)]",
    warning: "bg-[hsl(var(--warning)/0.1)]",
    danger: "bg-[hsl(var(--destructive)/0.1)]",
  };

  const barColor = {
    safe: "bg-[hsl(var(--success))]",
    warning: "bg-[hsl(var(--warning))]",
    danger: "bg-[hsl(var(--destructive))]",
  };

  return (
    <div className="glass-card rounded-2xl p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-heading font-medium text-foreground">Monthly Plan</p>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${bgColors[status]} ${statusColors[status]}`}>
          {status === "safe" ? "On Track" : status === "warning" ? "Watch Usage" : "Over Budget"}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 rounded-full bg-secondary mb-3">
        <div
          className={`h-full rounded-full transition-all ${barColor[status]}`}
          style={{ width: `${Math.min(100, usagePercent)}%` }}
        />
      </div>

      <div className="flex items-baseline justify-between mb-3">
        <span className={`text-2xl font-heading font-bold ${statusColors[status]}`}>
          {formatMB(remaining)}
        </span>
        <span className="text-xs text-muted-foreground">
          of {formatMB(monthlyPlanMB)} remaining
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="bg-secondary rounded-xl p-2 text-center">
          <Activity className="w-3.5 h-3.5 mx-auto mb-1 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">Avg/day</p>
          <p className="text-sm font-heading font-semibold text-foreground">{formatMB(avgDaily)}</p>
        </div>
        <div className="bg-secondary rounded-xl p-2 text-center">
          <TrendingDown className="w-3.5 h-3.5 mx-auto mb-1 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">Projected</p>
          <p className={`text-sm font-heading font-semibold ${projected > monthlyPlanMB ? "text-[hsl(var(--destructive))]" : "text-foreground"}`}>
            {formatMB(projected)}
          </p>
        </div>
        <div className="bg-secondary rounded-xl p-2 text-center">
          <Calendar className="w-3.5 h-3.5 mx-auto mb-1 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">Days left</p>
          <p className="text-sm font-heading font-semibold text-foreground">{daysLeft}</p>
        </div>
      </div>

      {projected > monthlyPlanMB && (
        <div className="flex items-center gap-2 mt-3 text-xs text-[hsl(var(--destructive))] bg-[hsl(var(--destructive)/0.1)] rounded-lg px-3 py-2">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>At this rate you'll use ~{formatMB(projected)} — {formatMB(projected - monthlyPlanMB)} over your plan.</span>
        </div>
      )}
    </div>
  );
};

export default RemainingDataCard;
