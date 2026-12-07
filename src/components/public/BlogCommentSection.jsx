"use client";

import { useState } from "react";
import { MessageSquare, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FloatingInput, FloatingTextarea } from "@/components/ui/floating-input";

export default function BlogCommentSection({ slug, initialComments = [] }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/blogs/${encodeURIComponent(slug)}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to submit comment.");
        return;
      }
      setStatusMsg(data.message || "Comment submitted for moderation.");
      setForm({ name: "", email: "", message: "" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-12 space-y-8 border-t border-border pt-10">
      <div>
        <h2 className="flex items-center gap-2 font-serif text-2xl font-bold">
          <MessageSquare className="h-5 w-5 text-primary" />
          Reader Discussion ({initialComments.length})
        </h2>

        <div className="mt-4 space-y-4">
          {initialComments.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No comments yet. Share your perspective below.
            </p>
          ) : (
            initialComments.map((c) => (
              <div
                key={c._id}
                className="rounded-2xl border border-border bg-card p-5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <strong className="text-sm text-foreground">{c.name}</strong>
                  <span>
                    {c.commentDate
                      ? new Date(c.commentDate).toLocaleDateString("en-IN")
                      : ""}
                  </span>
                </div>
                <p className="text-sm text-foreground/90">{c.message}</p>
                {c.reply && (
                  <div className="mt-2 rounded-xl bg-secondary/70 p-3 text-xs">
                    <strong className="text-primary">HHC Editorial Reply:</strong>{" "}
                    {c.reply}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-card p-6 space-y-4"
      >
        <h3 className="font-serif text-xl font-bold">Leave a Comment</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <FloatingInput
            label="Your Name"
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <FloatingInput
            label="Your Email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          />
        </div>
        <FloatingTextarea
          label="Your Comment"
          required
          rows={3}
          value={form.message}
          onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
        {statusMsg && (
          <p className="flex items-center gap-1.5 text-sm text-emerald-600">
            <CheckCircle2 className="h-4 w-4" /> {statusMsg}
          </p>
        )}
        <Button type="submit" disabled={submitting}>
          <Send className="h-4 w-4" />
          {submitting ? "Submitting..." : "Post Comment"}
        </Button>
      </form>
    </section>
  );
}
