import { Wifi, WifiOff, Smartphone, Globe } from "lucide-react";
import { ConnectionInfo } from "@/hooks/useConnectionStatus";

interface Props {
  connection: ConnectionInfo;
}

export default function ConnectionBadge({ connection }: Props) {
  if (!connection.online) {
    return (
      <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-destructive/15 text-destructive font-medium">
        <WifiOff className="w-3 h-3" /> Offline
      </span>
    );
  }

  const type = connection.type;
  const speed = connection.effectiveType;

  let Icon = Globe;
  let label = "Online";

  if (type === "wifi") {
    Icon = Wifi;
    label = "Wi-Fi";
  } else if (type === "cellular") {
    Icon = Smartphone;
    label = speed ? `Mobile · ${speed.toUpperCase()}` : "Mobile Data";
  } else if (type === "ethernet") {
    Icon = Globe;
    label = "Ethernet";
  } else if (speed) {
    label = `Online · ${speed.toUpperCase()}`;
  }

  const isCellular = type === "cellular";

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg font-medium ${
        isCellular
          ? "bg-warning/15 text-warning"
          : "bg-primary/15 text-primary"
      }`}
    >
      <Icon className="w-3 h-3" /> {label}
    </span>
  );
}
