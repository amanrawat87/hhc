import { SectionBadge } from "@/components/public/SectionUi";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { cleanStepText } from "@/lib/sanitize";
import AdvisoryMember from "@/models/AdvisoryMember";
import Member from "@/models/Member";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Founders, Team & Advisory Board",
  description: "Meet the founders, leadership team, and hospitality advisory board of Happy Hotelier Club.",
};

export default async function TeamPage() {
  let founders = [];
  let advisors = [];
  if (isDatabaseConfigured()) {
    await connectDB();
    [founders, advisors] = await Promise.all([
      Member.find({ status: "active", $or: [{ isHome: true }, { subname: /founder/i }] })
        .sort({ isHome: 1, position: 1 })
        .select("-whatsapp")
        .lean(),
      AdvisoryMember.find({ status: "active" }).sort({ sort: 1 }).lean(),
    ]);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-16">
      <div className="max-w-3xl">
        <SectionBadge>Leadership &amp; Mentorship</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          Founders, Core Team &amp; Advisory Board
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          The hospitality visionaries guiding HHC chapters, masterclasses, and member fellowships.
        </p>
      </div>

      <section className="space-y-6">
        <h2 className="font-serif text-3xl font-bold">Core Leadership</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {founders.map((f) => (
            <div
              key={f._id}
              className="rounded-3xl border border-border bg-card p-6 shadow-xs space-y-4"
            >
              <div className="flex items-center gap-4">
                {f.image && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={f.image}
                      alt={f.name}
                      className="h-20 w-20 rounded-2xl border border-border object-cover"
                    />
                  </>
                )}
                <div>
                  <h3 className="font-serif text-2xl font-bold">{f.name}</h3>
                  <p className="text-xs font-semibold text-primary">
                    {cleanStepText(f.designation || f.subname || f.category, false)}
                  </p>
                  {f.company && (
                    <p className="text-xs text-muted-foreground">{f.company}</p>
                  )}
                </div>
              </div>
              {f.detail && (
                <div
                  className="hhc-prose text-sm text-muted-foreground"
                  dangerouslySetInnerHTML={{ __html: f.detail }}
                />
              )}
            </div>
          ))}
        </div>
      </section>

      {advisors.length > 0 && (
        <section className="space-y-6 border-t border-border pt-12">
          <h2 className="font-serif text-3xl font-bold">Advisory Board</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {advisors.map((a) => (
              <div
                key={a._id}
                className="rounded-3xl border border-border bg-card p-6 shadow-xs space-y-3"
              >
                {a.image && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={a.image}
                      alt={a.name}
                      className="h-44 w-full rounded-2xl object-cover"
                    />
                  </>
                )}
                <h3 className="font-serif text-xl font-bold">{a.name}</h3>
                {a.designation && (
                  <p className="text-xs font-semibold text-primary">{a.designation}</p>
                )}
                {a.description && (
                  <div
                    className="hhc-prose text-xs text-muted-foreground"
                    dangerouslySetInnerHTML={{ __html: a.description }}
                  />
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
