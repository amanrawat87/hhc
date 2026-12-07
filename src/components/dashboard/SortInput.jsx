"use client";

import { Input } from "@/components/ui/input";

export default function SortInput({ value, onChange, label = "Sort Order" }) {
  return (
    <div className="mb-5 space-y-1.5">
      <label className="text-sm font-semibold text-foreground/85">{label}</label>
      <Input
        type="number"
        min="0"
        value={value ?? 0}
        onChange={(e) => onChange(Number(e.target.value || 0))}
      />
      <p className="text-xs text-muted-foreground">Lower values appear first.</p>
    </div>
  );
}
