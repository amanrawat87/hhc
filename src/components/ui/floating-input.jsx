"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const ALWAYS_FLOAT_TYPES = new Set(["date", "time", "datetime-local", "month"]);

const FloatingInput = React.forwardRef(
  ({ className, label, error, id, required, type = "text", ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    const alwaysFloat = ALWAYS_FLOAT_TYPES.has(type);

    return (
      <div className="space-y-1.5 w-full">
        <div className="relative">
          <input
            id={inputId}
            ref={ref}
            type={type}
            placeholder=" "
            required={required}
            aria-invalid={Boolean(error)}
            className={cn(
              "peer block w-full rounded-xl border border-border bg-background/80 px-3.5 pb-2 pt-5 text-sm text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50",
              error && "border-destructive focus:border-destructive focus:ring-destructive/20",
              className
            )}
            {...props}
          />
          {label && (
            <label
              htmlFor={inputId}
              className={cn(
                "pointer-events-none absolute left-3.5 top-2 z-10 origin-[0] -translate-y-0.5 scale-75 text-xs font-medium text-muted-foreground transition-all peer-focus:top-2 peer-focus:-translate-y-0.5 peer-focus:scale-75 peer-focus:text-xs peer-focus:text-primary",
                !alwaysFloat &&
                  "peer-placeholder-shown:top-3.5 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-placeholder-shown:text-sm"
              )}
            >
              {label}
              {required && <span className="ml-0.5 text-destructive">*</span>}
            </label>
          )}
        </div>
        {error && <p className="text-xs font-medium text-destructive">{error}</p>}
      </div>
    );
  }
);
FloatingInput.displayName = "FloatingInput";

const FloatingTextarea = React.forwardRef(
  ({ className, label, error, id, required, rows = 4, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <div className="space-y-1.5 w-full">
        <div className="relative">
          <textarea
            id={inputId}
            ref={ref}
            rows={rows}
            placeholder=" "
            required={required}
            aria-invalid={Boolean(error)}
            className={cn(
              "peer block w-full rounded-xl border border-border bg-background/80 px-3.5 pb-2.5 pt-6 text-sm text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50",
              error && "border-destructive focus:border-destructive focus:ring-destructive/20",
              className
            )}
            {...props}
          />
          {label && (
            <label
              htmlFor={inputId}
              className="pointer-events-none absolute left-3.5 top-2 z-10 origin-[0] -translate-y-0.5 scale-75 text-xs font-medium text-muted-foreground transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:-translate-y-0.5 peer-focus:scale-75 peer-focus:text-xs peer-focus:text-primary"
            >
              {label}
              {required && <span className="ml-0.5 text-destructive">*</span>}
            </label>
          )}
        </div>
        {error && <p className="text-xs font-medium text-destructive">{error}</p>}
      </div>
    );
  }
);
FloatingTextarea.displayName = "FloatingTextarea";

const FloatingSelect = React.forwardRef(
  (
    {
      className,
      label,
      error,
      id,
      required,
      placeholder = "Select an option",
      options = [],
      value,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const selectId = id || generatedId;

    return (
      <div className="space-y-1.5 w-full">
        <div className="relative">
          <select
            id={selectId}
            ref={ref}
            required={required}
            value={value}
            aria-invalid={Boolean(error)}
            className={cn(
              "peer block w-full appearance-none rounded-xl border border-border bg-background/80 px-3.5 pb-2 pt-5 pr-9 text-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50",
              value ? "text-foreground" : "text-muted-foreground",
              error && "border-destructive focus:border-destructive focus:ring-destructive/20",
              className
            )}
            {...props}
          >
            <option value="">{placeholder}</option>
            {options.map((opt) => {
              const item = typeof opt === "string" ? { label: opt, value: opt } : opt;
              return (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              );
            })}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          {label && (
            <label
              htmlFor={selectId}
              className="pointer-events-none absolute left-3.5 top-2 z-10 origin-[0] -translate-y-0.5 scale-75 text-xs font-medium text-muted-foreground transition-all peer-focus:text-primary"
            >
              {label}
              {required && <span className="ml-0.5 text-destructive">*</span>}
            </label>
          )}
        </div>
        {error && <p className="text-xs font-medium text-destructive">{error}</p>}
      </div>
    );
  }
);
FloatingSelect.displayName = "FloatingSelect";

const TOP_CONTROL_CLASSES =
  "block w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm text-foreground placeholder:text-muted-foreground/75 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50";

function TopFieldChrome({ id, label, required, error, children }) {
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-[13px] font-medium text-[#081b33]"
        >
          {label}
          {required && <span className="ml-0.5 text-destructive">*</span>}
        </label>
      )}
      {children}
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}

const LabeledInput = React.forwardRef(
  ({ className, label, error, id, required, type = "text", ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <TopFieldChrome id={inputId} label={label} required={required} error={error}>
        <input
          id={inputId}
          ref={ref}
          type={type}
          required={required}
          aria-invalid={Boolean(error)}
          className={cn(
            TOP_CONTROL_CLASSES,
            "h-11",
            error && "border-destructive focus:border-destructive focus:ring-destructive/20",
            className
          )}
          {...props}
        />
      </TopFieldChrome>
    );
  }
);
LabeledInput.displayName = "LabeledInput";

const LabeledSelect = React.forwardRef(
  (
    {
      className,
      label,
      error,
      id,
      required,
      placeholder = "Select an option",
      options = [],
      value,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const selectId = id || generatedId;

    return (
      <TopFieldChrome id={selectId} label={label} required={required} error={error}>
        <div className="relative">
          <select
            id={selectId}
            ref={ref}
            required={required}
            value={value}
            aria-invalid={Boolean(error)}
            className={cn(
              TOP_CONTROL_CLASSES,
              "h-11 appearance-none pr-9",
              value ? "text-foreground" : "text-muted-foreground",
              error && "border-destructive focus:border-destructive focus:ring-destructive/20",
              className
            )}
            {...props}
          >
            <option value="">{placeholder}</option>
            {options.map((opt) => {
              const item = typeof opt === "string" ? { label: opt, value: opt } : opt;
              return (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              );
            })}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </TopFieldChrome>
    );
  }
);
LabeledSelect.displayName = "LabeledSelect";

const LabeledTextarea = React.forwardRef(
  ({ className, label, error, id, required, rows = 3, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <TopFieldChrome id={inputId} label={label} required={required} error={error}>
        <textarea
          id={inputId}
          ref={ref}
          rows={rows}
          required={required}
          aria-invalid={Boolean(error)}
          className={cn(
            TOP_CONTROL_CLASSES,
            "py-2.5",
            error && "border-destructive focus:border-destructive focus:ring-destructive/20",
            className
          )}
          {...props}
        />
      </TopFieldChrome>
    );
  }
);
LabeledTextarea.displayName = "LabeledTextarea";

export {
  FloatingInput,
  FloatingTextarea,
  FloatingSelect,
  LabeledInput,
  LabeledSelect,
  LabeledTextarea,
};
