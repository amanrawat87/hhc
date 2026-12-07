"use client";

import dynamic from "next/dynamic";

const CKEditorInner = dynamic(() => import("./CKEditorInner"), {
  ssr: false,
  loading: () => (
    <div className="h-64 w-full animate-pulse rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
      Loading rich editor...
    </div>
  ),
});

export default function RichEditor({ value, onChange, folder = "general" }) {
  return <CKEditorInner value={value} onChange={onChange} folder={folder} />;
}
