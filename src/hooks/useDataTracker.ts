import { useState, useCallback, useEffect } from "react";
import {
  AppState,
  DayEntry,
  loadState,
  saveState,
  getAccumulatedBalance,
} from "@/lib/data-store";

export function useDataTracker() {
  const [state, setState] = useState<AppState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const setDailyLimit = useCallback((limit: number) => {
    setState((s) => ({ ...s, dailyLimit: limit }));
  }, []);

  const logUsage = useCallback((usedMB: number) => {
    setState((prev) => {
      const rolledOver = getAccumulatedBalance(prev.entries);
      const totalAvailable = prev.dailyLimit + rolledOver;
      const actualUsed = Math.min(usedMB, totalAvailable);
      const unused = prev.dailyLimit - Math.min(usedMB, prev.dailyLimit);
      const date = new Date();
      date.setDate(date.getDate() + prev.entries.length);

      const entry: DayEntry = {
        date: date.toISOString().split("T")[0],
        limit: prev.dailyLimit,
        used: actualUsed,
        unused: Math.max(0, unused),
        rolledOver,
      };

      return {
        ...prev,
        entries: [...prev.entries, entry],
        currentDay: prev.currentDay + 1,
      };
    });
  }, []);

  const setMonthlyPlan = useCallback((planMB: number, startDay: number) => {
    setState((s) => ({ ...s, monthlyPlanMB: planMB, billingStartDay: startDay }));
  }, []);

  const resetAll = useCallback(() => {
    const fresh: AppState = {
      dailyLimit: state.dailyLimit,
      entries: [],
      currentDay: 0,
      monthlyPlanMB: state.monthlyPlanMB,
      billingStartDay: state.billingStartDay,
    };
    setState(fresh);
  }, [state.dailyLimit, state.monthlyPlanMB, state.billingStartDay]);

  return { state, setDailyLimit, logUsage, resetAll, setMonthlyPlan };
}
