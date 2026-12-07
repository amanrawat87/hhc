"use client";

import { useState } from "react";
import { Pencil, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { slugify } from "@/lib/utils";

export default function SlugInput({
  value,
  onChange,
  sourceValue = "",
  label = "URL Slug",
  prefix = "/",
}) {
  const [editing, setEditing] = useState(false);

  const handleAuto = () => {
    onChange(slugify(sourceValue));
  };

  return (
    <div className="mb-5 space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-foreground/85">
          {label}
        </label>
        <div className="flex items-center gap-2 text-xs">
          {sourceValue && (
            <button
              type="button"
              onClick={handleAuto}
              className="font-medium text-primary hover:underline cursor-pointer"
            >
              Generate from title
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            {editing ? (
              <>
                <Check className="h-3 w-3" /> Done
              </>
            ) : (
              <>
                <Pencil className="h-3 w-3" /> Edit
              </>
            )}
          </button>
        </div>
      </div>

      {editing ? (
        <Input
          value={value}
          onChange={(e) => onChange(slugify(e.target.value))}
          placeholder="url-friendly-slug"
        />
      ) : (
        <div className="flex h-11 items-center rounded-lg border border-border bg-muted/30 px-3 text-sm text-muted-foreground">
          <span className="truncate">
            {prefix}
            <strong className="font-medium text-foreground">
              {value || "auto-generated-slug"}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}
