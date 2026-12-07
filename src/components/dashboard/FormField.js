import { Input } from "@/components/ui/input";

export default function FormField({ label, required, hint, children }) {
  return (
    <div className="mb-5 space-y-1.5">
      <label className="text-sm font-semibold leading-none text-foreground/85">
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </label>
      {children}
      {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export function ImageField({
  label,
  required,
  value,
  onChange,
  hint,
  accept = "image/*",
}) {
  return (
    <div className="mb-5 space-y-1.5">
      <label className="text-sm font-semibold text-foreground/85">
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </label>
      <Input
        type="file"
        accept={accept}
        onChange={onChange}
        className="cursor-pointer"
      />
      {value && (
        <div className="mt-2 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Upload preview"
            className="h-20 w-28 rounded-lg border border-border object-cover"
          />
          <span className="truncate text-xs text-muted-foreground">{value}</span>
        </div>
      )}
      {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export function StatusField({ value, onChange, label = "Status" }) {
  return (
    <div className="mb-5 space-y-1.5">
      <label className="text-sm font-semibold text-foreground/85">{label}</label>
      <select
        className="flex h-11 w-full rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
    </div>
  );
}

export function SortField({ value, onChange, label = "Sort Order" }) {
  return (
    <div className="mb-5 space-y-1.5">
      <label className="text-sm font-semibold text-foreground/85">{label}</label>
      <Input
        type="number"
        min="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. 1"
      />
      <div className="text-xs text-muted-foreground">
        Lower number displays first
      </div>
    </div>
  );
}
