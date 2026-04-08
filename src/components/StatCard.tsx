import { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  accent?: "primary" | "success" | "warning" | "destructive";
}

const accentMap = {
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
};

const StatCard = ({ icon: Icon, label, value, accent = "primary" }: StatCardProps) => (
  <div className="glass-card rounded-2xl p-4 flex items-center gap-3">
    <div className="p-2.5 rounded-xl bg-secondary">
      <Icon className={`w-5 h-5 ${accentMap[accent]}`} />
    </div>
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`text-lg font-heading font-bold ${accentMap[accent]}`}>{value}</p>
    </div>
  </div>
);

export default StatCard;
