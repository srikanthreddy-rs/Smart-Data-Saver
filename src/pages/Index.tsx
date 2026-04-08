import { useState } from "react";
import { Wifi, TrendingUp, ArrowRightLeft, Gauge, RotateCcw, Plus, BarChart3, CalendarDays, Download, Bell, BellOff } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DataRing from "@/components/DataRing";
import UsageChart from "@/components/UsageChart";
import StatCard from "@/components/StatCard";
import MonthlySummary from "@/components/MonthlySummary";
import RemainingDataCard from "@/components/RemainingDataCard";
import DataForecast from "@/components/DataForecast";
import PlanSettings from "@/components/PlanSettings";
import { useDataTracker } from "@/hooks/useDataTracker";
import { formatMB, getTotalSaved, getAccumulatedBalance } from "@/lib/data-store";
import { exportToCSV } from "@/lib/export-csv";
import { useNotificationReminder } from "@/hooks/useNotificationReminder";
import { useConnectionStatus } from "@/hooks/useConnectionStatus";
import { useOverageAlert } from "@/hooks/useOverageAlert";
import ConnectionBadge from "@/components/ConnectionBadge";

const Index = () => {
  const { state, setDailyLimit, logUsage, resetAll, setMonthlyPlan } = useDataTracker();
  const [usageInput, setUsageInput] = useState("");
  const [limitInput, setLimitInput] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [tab, setTab] = useState<"daily" | "monthly">("daily");
  const [wifiOverride, setWifiOverride] = useState(false);
  useOverageAlert(state.entries, state.monthlyPlanMB, state.billingStartDay);
  const { settings: reminder, supported: notifSupported, enableReminder, disableReminder } = useNotificationReminder();
  const connection = useConnectionStatus();

  const totalSaved = getTotalSaved(state.entries);
  const accumulated = getAccumulatedBalance(state.entries);
  const lastEntry = state.entries[state.entries.length - 1];
  const isOnWifi = !wifiOverride && connection.type === "wifi";
  const canDetectType = connection.type !== null;
  const usagePercent = lastEntry ? (lastEntry.used / lastEntry.limit) * 100 : 0;

  const handleLogUsage = () => {
    const val = parseFloat(usageInput);
    if (isNaN(val) || val < 0) return;
    logUsage(val);
    setUsageInput("");
  };

  const handleSetLimit = () => {
    const val = parseFloat(limitInput);
    if (isNaN(val) || val <= 0) return;
    setDailyLimit(val);
    setLimitInput("");
    setShowSettings(false);
  };

  return (
    <div className="min-h-screen bg-background px-4 py-6 max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Data Saver</h1>
          <p className="text-sm text-muted-foreground">Day {state.entries.length + 1} · Limit: {formatMB(state.dailyLimit)}</p>
          <ConnectionBadge connection={connection} />
        </div>
        <div className="flex gap-2">
          {notifSupported && (
            <Button
              size="icon"
              variant="outline"
              className={`rounded-xl border-border ${reminder.enabled ? "bg-primary text-primary-foreground" : ""}`}
              onClick={() => {
                if (reminder.enabled) {
                  disableReminder();
                } else {
                  enableReminder(20, 0); // Default 8 PM
                }
              }}
              title={reminder.enabled ? `Reminder at ${reminder.hour}:${String(reminder.minute).padStart(2, "0")}` : "Enable daily reminder"}
            >
              {reminder.enabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            </Button>
          )}
          <Button
            size="icon"
            variant="outline"
            className="rounded-xl border-border"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Gauge className="w-4 h-4" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            className="rounded-xl border-border"
            onClick={() => exportToCSV(state.entries)}
            disabled={state.entries.length === 0}
          >
            <Download className="w-4 h-4" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            className="rounded-xl border-border"
            onClick={resetAll}
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab("daily")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-heading font-medium transition-colors ${
            tab === "daily"
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground"
          }`}
        >
          <BarChart3 className="w-4 h-4" /> Daily
        </button>
        <button
          onClick={() => setTab("monthly")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-heading font-medium transition-colors ${
            tab === "monthly"
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground"
          }`}
        >
          <CalendarDays className="w-4 h-4" /> Monthly
        </button>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="glass-card rounded-2xl p-4 mb-4 animate-in slide-in-from-top-2">
          <p className="text-sm font-heading font-medium text-foreground mb-2">Set Daily Limit (MB)</p>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="e.g. 1500"
              value={limitInput}
              onChange={(e) => setLimitInput(e.target.value)}
              className="bg-secondary border-border rounded-xl"
            />
            <Button onClick={handleSetLimit} className="rounded-xl">Save</Button>
          </div>
          <div className="flex gap-2 mt-2">
            {[500, 1000, 1500, 2000].map((v) => (
              <button
                key={v}
                onClick={() => { setDailyLimit(v); setShowSettings(false); }}
                className="text-xs px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
              >
             {formatMB(v)}
              </button>
            ))}
          </div>
          <PlanSettings
            monthlyPlanMB={state.monthlyPlanMB}
            billingStartDay={state.billingStartDay}
            onSave={setMonthlyPlan}
          />
        </div>
      )}

      {tab === "daily" ? (
        <>
          {/* Remaining Data Card */}
          <RemainingDataCard
            entries={state.entries}
            monthlyPlanMB={state.monthlyPlanMB}
            billingStartDay={state.billingStartDay}
          />

          {/* Ring Display */}
          <div className="flex justify-center mb-6 relative">
            <DataRing
              percentage={usagePercent}
              label={lastEntry ? "used today" : "no data yet"}
              value={lastEntry ? formatMB(lastEntry.used) : "—"}
            />
          </div>

          {/* Log Usage */}
          <div className="glass-card rounded-2xl p-4 mb-4">
            <p className="text-sm font-heading font-medium text-foreground mb-2">Log Today's Usage (MB)</p>
            {connection.type === "wifi" && (
              <div className="flex items-center justify-between text-xs text-primary bg-primary/10 rounded-lg px-3 py-2 mb-2">
                <div className="flex items-center gap-2">
                  <Wifi className="w-3.5 h-3.5 shrink-0" />
                  <span>{wifiOverride ? "Wi-Fi override active — logging enabled." : "You're on Wi-Fi — tracking paused."}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  <Label htmlFor="wifi-override" className="text-xs cursor-pointer">Override</Label>
                  <Switch id="wifi-override" checked={wifiOverride} onCheckedChange={setWifiOverride} className="scale-75" />
                </div>
              </div>
            )}
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="e.g. 800"
                value={usageInput}
                onChange={(e) => setUsageInput(e.target.value)}
                className="bg-secondary border-border rounded-xl"
                onKeyDown={(e) => e.key === "Enter" && !isOnWifi && handleLogUsage()}
                disabled={isOnWifi}
              />
              <Button onClick={handleLogUsage} className="rounded-xl gap-1" disabled={isOnWifi}>
                <Plus className="w-4 h-4" /> Log
              </Button>
            </div>
            {!canDetectType && (
              <p className="text-xs text-muted-foreground mt-2">
                Connection type detection unavailable in this browser. Logging is always enabled.
              </p>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <StatCard icon={TrendingUp} label="Total Saved" value={formatMB(totalSaved)} accent="success" />
            <StatCard icon={ArrowRightLeft} label="Rollover" value={formatMB(accumulated)} accent="primary" />
            <StatCard icon={Wifi} label="Days Tracked" value={`${state.entries.length}`} accent="warning" />
            <StatCard icon={Gauge} label="Daily Limit" value={formatMB(state.dailyLimit)} accent="primary" />
          </div>

          {/* Forecast */}
          <DataForecast
            entries={state.entries}
            monthlyPlanMB={state.monthlyPlanMB}
            billingStartDay={state.billingStartDay}
          />

          {/* Chart */}
          <UsageChart entries={state.entries} />
        </>
      ) : (
        <MonthlySummary entries={state.entries} />
      )}
    </div>
  );
};

export default Index;
