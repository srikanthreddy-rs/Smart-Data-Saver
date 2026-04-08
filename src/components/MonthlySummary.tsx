import { DayEntry, formatMB } from "@/lib/data-store";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, ArrowDownUp, Calendar, Zap } from "lucide-react";
import StatCard from "@/components/StatCard";

interface MonthlySummaryProps {
  entries: DayEntry[];
}

const MonthlySummary = ({ entries }: MonthlySummaryProps) => {
  const last30 = entries.slice(-30);

  if (last30.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-6 text-center text-muted-foreground">
        No data yet for monthly summary.
      </div>
    );
  }

  const totalUsed = last30.reduce((a, e) => a + e.used, 0);
  const totalSaved = last30.reduce((a, e) => a + e.unused, 0);
  const totalLimit = last30.reduce((a, e) => a + e.limit, 0);
  const avgDaily = totalUsed / last30.length;
  const efficiency = totalLimit > 0 ? ((totalSaved / totalLimit) * 100).toFixed(1) : "0";

  const chartData = last30.map((e, i) => ({
    day: `D${i + 1}`,
    used: e.used,
    saved: e.unused,
    cumSaved: last30.slice(0, i + 1).reduce((a, x) => a + x.unused, 0),
  }));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <Calendar className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-heading font-bold text-foreground">
          Monthly Summary
        </h2>
        <span className="text-xs text-muted-foreground ml-auto">{last30.length} days</span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={TrendingUp} label="Total Saved" value={formatMB(totalSaved)} accent="success" />
        <StatCard icon={ArrowDownUp} label="Total Used" value={formatMB(totalUsed)} accent="destructive" />
        <StatCard icon={Zap} label="Avg Daily" value={formatMB(avgDaily)} accent="warning" />
        <StatCard icon={Calendar} label="Efficiency" value={`${efficiency}%`} accent="primary" />
      </div>

      {/* Cumulative Savings Trend */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="font-heading font-semibold text-foreground mb-4">Savings Trend</h3>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(174 84% 44%)" stopOpacity={0.4} />
                <stop offset="95%" stopColor="hsl(174 84% 44%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" tick={{ fill: "hsl(215 12% 50%)", fontSize: 10 }} axisLine={false} tickLine={false} interval={Math.max(0, Math.floor(last30.length / 6) - 1)} />
            <YAxis tick={{ fill: "hsl(215 12% 50%)", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatMB(v)} />
            <Tooltip
              contentStyle={{
                background: "hsl(220 18% 11%)",
                border: "1px solid hsl(220 14% 18%)",
                borderRadius: 12,
                color: "hsl(210 20% 92%)",
                fontSize: 12,
              }}
              formatter={(value: number) => [formatMB(value), "Cumulative Saved"]}
            />
            <Area
              type="monotone"
              dataKey="cumSaved"
              stroke="hsl(174 84% 44%)"
              strokeWidth={2}
              fill="url(#savingsGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Daily breakdown */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="font-heading font-semibold text-foreground mb-4">Daily Usage vs Saved</h3>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="usedGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(0 72% 55%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(0 72% 55%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="savedGrad2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(152 60% 48%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(152 60% 48%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" tick={{ fill: "hsl(215 12% 50%)", fontSize: 10 }} axisLine={false} tickLine={false} interval={Math.max(0, Math.floor(last30.length / 6) - 1)} />
            <YAxis tick={{ fill: "hsl(215 12% 50%)", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatMB(v)} />
            <Tooltip
              contentStyle={{
                background: "hsl(220 18% 11%)",
                border: "1px solid hsl(220 14% 18%)",
                borderRadius: 12,
                color: "hsl(210 20% 92%)",
                fontSize: 12,
              }}
              formatter={(value: number, name: string) => [formatMB(value), name === "used" ? "Used" : "Saved"]}
            />
            <Area type="monotone" dataKey="used" stroke="hsl(0 72% 55%)" strokeWidth={1.5} fill="url(#usedGrad)" />
            <Area type="monotone" dataKey="saved" stroke="hsl(152 60% 48%)" strokeWidth={1.5} fill="url(#savedGrad2)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MonthlySummary;
