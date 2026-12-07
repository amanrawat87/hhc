import { SectionBadge, ActionButton } from "@/components/public/SectionUi";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { cleanStepText } from "@/lib/sanitize";
import HowItWorksStep from "@/models/HowItWorksStep";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "How It Works",
  description: "Discover how Happy Hotelier Club membership, events, and supplier connections work.",
};

export default async function HowItWorksPage() {
  let steps = [];
  if (isDatabaseConfigured()) {
    await connectDB();
    steps = await HowItWorksStep.find({ status: "active" }).sort({ position: 1 }).lean();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-2xl">
        <SectionBadge>Simple Onboarding</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          How Happy Hotelier Club Works
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          From membership verification to networking meets and verified vendor sourcing.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {steps.map((s, idx) => (
          <div
            key={s._id}
            className="rounded-3xl border border-border bg-card p-8 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-serif text-5xl font-bold text-accent">
                0{idx + 1}
              </span>
              {s.image && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.image} alt={s.title} className="h-14 w-14 object-contain" />
                </>
              )}
            </div>
            <h2 className="font-serif text-2xl font-bold">{cleanStepText(s.title)}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{cleanStepText(s.detail, true)}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl bg-secondary p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold">Ready to join the fraternity?</h2>
          <p className="text-sm text-muted-foreground">Apply online in under two minutes.</p>
        </div>
        <ActionButton href="/become-a-hhc-member" variant="primary">
          Apply for Membership
        </ActionButton>
      </div>
    </div>
  );
}
