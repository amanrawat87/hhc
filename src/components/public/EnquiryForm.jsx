"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Send, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FloatingInput, FloatingTextarea } from "@/components/ui/floating-input";
import { SectionBadge } from "@/components/public/SectionUi";

export default function EnquiryForm({
  sourceType = "contact",
  badge = "",
  title = "Send Us a Message",
  subtitle = "Fill out your details below and the Happy Hotelier Club team will respond shortly.",
  showCompany = true,
  showDesignation = false,
  showCity = true,
  showSubject = false,
  showAttachment = false,
  submitLabel = "Submit Enquiry",
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    designation: "",
    city: "",
    subject: "",
    message: "",
    websiteTrap: "",
  });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const startedAtRef = useRef(0);

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      let res;
      const formStartedAt = startedAtRef.current || Date.now();
      if (showAttachment && file) {
        const fd = new FormData();
        fd.append("sourceType", sourceType);
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        fd.append("formStartedAt", String(formStartedAt));
        fd.append("attachment", file);
        res = await fetch("/api/enquiries", { method: "POST", body: fd });
      } else {
        res = await fetch("/api/enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sourceType, ...form, formStartedAt }),
        });
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to submit form.");
        return;
      }
      setSuccess(data.message || "Thank you! Your submission has been received.");
      setForm({
        name: "",
        email: "",
        phone: "",
        company: "",
        designation: "",
        city: "",
        subject: "",
        message: "",
        websiteTrap: "",
      });
      setFile(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#cde3fa] bg-white p-6 shadow-[0_24px_56px_-18px_rgba(8,27,51,0.14)] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0b7ef3] via-[#2491e4] to-[#60b2fa]"
      />
      {badge && (
        <div className="mb-2">
          <SectionBadge>{badge}</SectionBadge>
        </div>
      )}
      <h2 className="font-serif text-2xl font-bold tracking-tight text-[#081b33] sm:text-3xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{subtitle}</p>
      )}

      {success ? (
        <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-2">
          <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
          <p className="font-semibold text-foreground">{success}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSuccess("")}
            className="mt-2"
          >
            Send Another Response
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Honeypot field positioned offscreen for bot detection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden opacity-0"
          >
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="new-password"
              value={form.websiteTrap}
              onChange={(e) =>
                setForm((p) => ({ ...p, websiteTrap: e.target.value }))
              }
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FloatingInput
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
            <FloatingInput
              label="Email Address"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />
            <FloatingInput
              label="Phone / WhatsApp"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            />
            {showCity && (
              <FloatingInput
                label="City"
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
              />
            )}
            {showCompany && (
              <FloatingInput
                label="Hotel / Organization"
                value={form.company}
                onChange={(e) =>
                  setForm((p) => ({ ...p, company: e.target.value }))
                }
              />
            )}
            {showDesignation && (
              <FloatingInput
                label="Designation"
                value={form.designation}
                onChange={(e) =>
                  setForm((p) => ({ ...p, designation: e.target.value }))
                }
              />
            )}
            {showSubject && (
              <div className="sm:col-span-2">
                <FloatingInput
                  label="Subject / Position Applied For"
                  value={form.subject}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, subject: e.target.value }))
                  }
                />
              </div>
            )}
          </div>

          <FloatingTextarea
            label="Your Message / Details"
            rows={4}
            value={form.message}
            onChange={(e) =>
              setForm((p) => ({ ...p, message: e.target.value }))
            }
          />

          {showAttachment && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Upload Resume / Portfolio (PDF or JPG/PNG, max 10MB)
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground hover:bg-muted/60">
                <Upload className="h-4 w-4 text-primary" />
                <span>{file ? file.name : "Choose file..."}</span>
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          )}

          {error && <p className="text-sm font-medium text-destructive">{error}</p>}

          <Button
            type="submit"
            disabled={submitting}
            size="lg"
            className="w-full cursor-pointer rounded-full bg-gradient-to-r from-[#0675e8] via-[#1387f5] to-[#2ea0ff] px-7 text-xs font-bold uppercase tracking-wider text-white shadow-[0_12px_28px_-8px_rgba(11,126,243,0.55)] transition hover:brightness-105 sm:w-auto"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Submitting..." : submitLabel}
          </Button>
        </form>
      )}
    </div>
  );
}
