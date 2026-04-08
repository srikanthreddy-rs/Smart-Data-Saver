import { DayEntry, formatMB } from "@/lib/data-store";

export function exportToCSV(entries: DayEntry[]) {
  if (entries.length === 0) return;

  const headers = ["Date", "Limit (MB)", "Used (MB)", "Saved (MB)", "Rollover (MB)"];
  const rows = entries.map((e) => [e.date, e.limit, e.used, e.unused, e.rolledOver].join(","));
  const csv = [headers.join(","), ...rows].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `data-saver-export-${new Date().toISOString().split("T")[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
