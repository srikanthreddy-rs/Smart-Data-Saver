import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatMB } from "@/lib/data-store";

interface Props {
  monthlyPlanMB: number;
  billingStartDay: number;
  onSave: (planMB: number, startDay: number) => void;
}

const PlanSettings = ({ monthlyPlanMB, billingStartDay, onSave }: Props) => {
  const [planInput, setPlanInput] = useState("");
  const [dayInput, setDayInput] = useState(String(billingStartDay));

  const handleSave = () => {
    const plan = parseFloat(planInput);
    const day = parseInt(dayInput);
    if (isNaN(plan) || plan <= 0) return;
    const validDay = isNaN(day) ? 1 : Math.max(1, Math.min(31, day));
    onSave(plan, validDay);
    setPlanInput("");
  };

  const quickPlans = [5000, 10000, 30000, 50000]; // in MB

  return (
    <div className="mt-3 pt-3 border-t border-border">
      <p className="text-sm font-heading font-medium text-foreground mb-2">
        Monthly Plan {monthlyPlanMB > 0 && `(${formatMB(monthlyPlanMB)})`}
      </p>
      <div className="flex gap-2 mb-2">
        <Input
          type="number"
          placeholder="Plan in MB (e.g. 30000)"
          value={planInput}
          onChange={(e) => setPlanInput(e.target.value)}
          className="bg-secondary border-border rounded-xl"
        />
        <Input
          type="number"
          placeholder="Start day"
          value={dayInput}
          onChange={(e) => setDayInput(e.target.value)}
          className="bg-secondary border-border rounded-xl w-24"
          min={1}
          max={31}
        />
        <Button onClick={handleSave} className="rounded-xl">Set</Button>
      </div>
      <div className="flex gap-2">
        {quickPlans.map((v) => (
          <button
            key={v}
            onClick={() => onSave(v, parseInt(dayInput) || 1)}
            className="text-xs px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            {formatMB(v)}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PlanSettings;
