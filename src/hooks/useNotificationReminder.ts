import { useState, useEffect, useCallback } from "react";

const REMINDER_KEY = "data-saver-reminder";

interface ReminderSettings {
  enabled: boolean;
  hour: number; // 0-23
  minute: number; // 0-59
}

const defaultSettings: ReminderSettings = {
  enabled: false,
  hour: 20,
  minute: 0,
};

function loadSettings(): ReminderSettings {
  try {
    const raw = localStorage.getItem(REMINDER_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { ...defaultSettings };
}

function saveSettings(s: ReminderSettings) {
  localStorage.setItem(REMINDER_KEY, JSON.stringify(s));
}

export function useNotificationReminder() {
  const [settings, setSettings] = useState<ReminderSettings>(loadSettings);
  const [permission, setPermission] = useState<NotificationPermission>(
    typeof Notification !== "undefined" ? Notification.permission : "denied"
  );

  const requestPermission = useCallback(async () => {
    if (typeof Notification === "undefined") return "denied" as const;
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, []);

  const enableReminder = useCallback(async (hour: number, minute: number) => {
    let perm = permission;
    if (perm !== "granted") {
      perm = await requestPermission();
    }
    if (perm !== "granted") return false;

    const updated: ReminderSettings = { enabled: true, hour, minute };
    setSettings(updated);
    saveSettings(updated);
    return true;
  }, [permission, requestPermission]);

  const disableReminder = useCallback(() => {
    const updated: ReminderSettings = { ...settings, enabled: false };
    setSettings(updated);
    saveSettings(updated);
  }, [settings]);

  // Schedule check every minute
  useEffect(() => {
    if (!settings.enabled || permission !== "granted") return;

    const check = () => {
      const now = new Date();
      if (now.getHours() === settings.hour && now.getMinutes() === settings.minute) {
        new Notification("📊 Data Saver Reminder", {
          body: "Don't forget to log your daily data usage!",
          icon: "/icon-192.png",
          tag: "data-saver-reminder", // prevents duplicates
        });
      }
    };

    const interval = setInterval(check, 60_000);
    return () => clearInterval(interval);
  }, [settings, permission]);

  return {
    settings,
    permission,
    supported: typeof Notification !== "undefined",
    enableReminder,
    disableReminder,
    requestPermission,
  };
}
