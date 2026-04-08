import { useState, useEffect } from "react";

export interface ConnectionInfo {
  online: boolean;
  type: string | null; // "wifi" | "cellular" | "ethernet" | "none" | etc.
  effectiveType: string | null; // "4g" | "3g" | "2g" | "slow-2g"
}

export function useConnectionStatus(): ConnectionInfo {
  const [info, setInfo] = useState<ConnectionInfo>(() => getConnectionInfo());

  useEffect(() => {
    const update = () => setInfo(getConnectionInfo());

    window.addEventListener("online", update);
    window.addEventListener("offline", update);

    const conn = (navigator as any).connection;
    conn?.addEventListener("change", update);

    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      conn?.removeEventListener("change", update);
    };
  }, []);

  return info;
}

function getConnectionInfo(): ConnectionInfo {
  const conn = (navigator as any).connection;
  return {
    online: navigator.onLine,
    type: conn?.type ?? null,
    effectiveType: conn?.effectiveType ?? null,
  };
}
