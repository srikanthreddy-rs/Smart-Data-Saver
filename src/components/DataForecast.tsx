import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { formatMB, getTotalUsedThisCycle, getDaysLeftInCycle, getDaysElapsedInCycle, getBillingCycleDates } from "@/lib/data-store";
import type { DayEntry } from "@/lib/data-store";
import { CalendarClock } from "lucide-react";

interface Props {
  entries: DayEntry[];
  monthlyPlanMB: number;
  billingStartDay: number;
}

const DataForecast = ({ entries, monthlyPlanMB, billingStartDay }: Props) => {
  if (monthlyPlanMB <= 0 || entries.length === 0) return null;

  const { start } = getBillingCycleDates(billingStartDay);
  const daysElapsed = getDaysElapsedInCycle(billingStartDay);
  const daysLeft = getDaysLeftInCycle(billingStartDay);
  const totalDays = daysElapsed + daysLeft;

  // Build cumulative usage per day in cycle
  const startStr = start.toISOString().split("T")[0];
  const cycleEntries = entries.filter((e) => e.date >= startStr);

  let cumulative = 0;
  const actualData: { day: number; actual: number }[] = [];
  cycleEntries.forEach((e, i) => {
    cumulative += e.used;
    actualData.push({ day: i + 1, actual: cumulative });
  });

  const totalUsed = cumulative;
  const avgDaily = totalUsed / Math.max(1, actualData.length);

  // Projected depletion day (when cumulative hits plan limit)
  const daysUntilEmpty = avgDaily > 0 ? Math.ceil((monthlyPlanMB - totalUsed) / avgDaily) : Infinity;
  const depletionDay = actualData.length + daysUntilEmpty;
  const runsOut = depletionDay <= totalDays;

  // Build forecast line from last actual point to end of cycle
  const chartData: { day: number; actual?: number; forecast?: number; limit: number }[] = [];

  for (let d = 1; d <= totalDays; d++) {
    const point: { day: number; actual?: number; forecast?: number; limit: number } = {
      day: d,
      limit: monthlyPlanMB,
    };

    if (d <= actualData.length) {
      point.actual = actualData[d - 1].actual;
      if (d === actualData.length) {
        point.forecast = actualData[d - 1].actual; // connect line
      }
    } else {
      point.forecast = totalUsed + avgDaily * (d - actualData.length);
    }

    chartData.push(point);
  }

  // Depletion date
  const depletionDate = new Date(start);
  depletionDate.setDate(depletionDate.getDate() + depletionDay - 1);
  const depletionStr = depletionDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <div className="glass-card rounded-2xl p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <CalendarClock className="w-4 h-4 text-muted-foreground" />
          <p className="text-sm font-heading font-medium text-foreground">Usage Forecast</p>
        </div>
        {runsOut ? (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[hsl(var(--destructive)/0.1)] text-[hsl(var(--destructive))]">
            Runs out ~{depletionStr}
          </span>
        ) : (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[hsl(var(--success)/0.1)] text-[hsl(var(--success))]">
            Won't exceed plan
          </span>
        )}
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
          <defs>
            <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(174 84% 44%)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="hsl(174 84% 44%)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(38 92% 55%)" stopOpacity={0.2} />
              <stop offset="100%" stopColor="hsl(38 92% 55%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="day"
            tick={{ fill: "hsl(215 12% 50%)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `D${v}`}
            interval={Math.max(0, Math.floor(totalDays / 6) - 1)}
          />
          <YAxis
            tick={{ fill: "hsl(215 12% 50%)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatMB(v)}
            width={45}
          />
          <Tooltip
            contentStyle={{
              background: "hsl(220 18% 11%)",
              border: "1px solid hsl(220 14% 18%)",
              borderRadius: 12,
              color: "hsl(210 20% 92%)",
              fontSize: 12,
            }}
            formatter={(value: number, name: string) => [
              formatMB(value),
              name === "actual" ? "Actual" : name === "forecast" ? "Projected" : "Plan Limit",
            ]}
            labelFormatter={(v) => `Day ${v}`}
          />
          <ReferenceLine
            y={monthlyPlanMB}
            stroke="hsl(0 72% 55%)"
            strokeDasharray="4 4"
            strokeOpacity={0.6}
          />
          <Area
            type="monotone"
            dataKey="actual"
            stroke="hsl(174 84% 44%)"
            strokeWidth={2}
            fill="url(#actualGrad)"
            connectNulls={false}
            dot={false}
          />
          <Area
            type="monotone"
            dataKey="forecast"
            stroke="hsl(38 92% 55%)"
            strokeWidth={2}
            strokeDasharray="6 3"
            fill="url(#forecastGrad)"
            connectNulls={false}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>

      <div className="flex items-center justify-center gap-4 mt-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="w-3 h-0.5 bg-[hsl(174_84%_44%)] rounded" /> Actual
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-0.5 bg-[hsl(38_92%_55%)] rounded opacity-70" style={{ borderTop: "2px dashed" }} /> Projected
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-0.5 bg-[hsl(0_72%_55%)] rounded opacity-60" style={{ borderTop: "2px dashed" }} /> Limit
        </span>
      </div>
    </div>
  );
};

export default DataForecast;
