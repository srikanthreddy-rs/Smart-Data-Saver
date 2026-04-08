import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { DayEntry, formatMB } from "@/lib/data-store";

interface UsageChartProps {
  entries: DayEntry[];
}

const UsageChart = ({ entries }: UsageChartProps) => {
  if (entries.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-6 text-center text-muted-foreground">
        No usage data yet. Log your first day!
      </div>
    );
  }

  const data = entries.slice(-7).map((e, i) => ({
    day: `Day ${entries.length - entries.slice(-7).length + i + 1}`,
    used: e.used,
    saved: e.unused,
    limit: e.limit,
  }));

  return (
    <div className="glass-card rounded-2xl p-6">
      <h3 className="font-heading font-semibold text-foreground mb-4">Usage History</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barGap={4}>
          <XAxis dataKey="day" tick={{ fill: "hsl(215 12% 50%)", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "hsl(215 12% 50%)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatMB(v)} />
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
          <Bar dataKey="used" stackId="a" radius={[0, 0, 4, 4]}>
            {data.map((_, i) => (
              <Cell key={i} fill="hsl(0 72% 55%)" opacity={0.8} />
            ))}
          </Bar>
          <Bar dataKey="saved" stackId="a" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill="hsl(174 84% 44%)" opacity={0.9} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default UsageChart;
