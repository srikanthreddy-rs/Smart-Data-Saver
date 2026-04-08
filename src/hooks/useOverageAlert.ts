import { useEffect, useRef } from "react";
import {
  DayEntry,
  getTotalUsedThisCycle,
  getDaysElapsedInCycle,
  getDaysLeftInCycle,
  formatMB,
} from "@/lib/data-store";

const ALERT_KEY = "data-saver-overage-alerted";

/**
 * Sends a browser notification when projected usage exceeds the monthly plan.
 * Alerts at most once per billing cycle (resets when projection goes back under).
 */
export function useOverageAlert(
  entries: DayEntry[],
  monthlyPlanMB: number,
  billingStartDay: number
) {
  const prevOverage = useRef(false);

  useEffect(() => {
    if (
      monthlyPlanMB <= 0 ||
      entries.length === 0 ||
      typeof Notification === "undefined" ||
      Notification.permission !== "granted"
    ) {
      return;
    }

    const totalUsed = getTotalUsedThisCycle(entries, billingStartDay);
    const daysElapsed = getDaysElapsedInCycle(billingStartDay);
    const daysLeft = getDaysLeftInCycle(billingStartDay);
    const totalDays = daysElapsed + daysLeft;
    const avgDaily = totalUsed / daysElapsed;
    const projected = avgDaily * totalDays;

    const isOverage = projected > monthlyPlanMB;

    // Already alerted this cycle
    const alreadyAlerted = localStorage.getItem(ALERT_KEY) === "true";

    if (isOverage && !alreadyAlerted && !prevOverage.current) {
      new Notification("⚠️ Data Overage Warning", {
        body: `At your current rate you'll use ~${formatMB(projected)} — exceeding your ${formatMB(monthlyPlanMB)} plan. ${daysLeft} days left in cycle.`,
        icon: "/icon-192.png",
        tag: "data-saver-overage",
      });
      localStorage.setItem(ALERT_KEY, "true");
    }

    // If projection goes back under, reset so we can alert again
    if (!isOverage && alreadyAlerted) {
      localStorage.removeItem(ALERT_KEY);
    }

    prevOverage.current = isOverage;
  }, [entries, monthlyPlanMB, billingStartDay]);
}
