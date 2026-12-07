import { Award as AwardIcon, ExternalLink } from "lucide-react";
import { SectionBadge } from "@/components/public/SectionUi";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import Award from "@/models/Award";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Awards & Industry Recognition",
  description: "Awards, honors, and hospitality collaborations by Happy Hotelier Club.",
};

export default async function AwardsPage() {
  let awards = [];
  if (isDatabaseConfigured()) {
    await connectDB();
    awards = await Award.find({ status: "active" }).sort({ sort: 1 }).lean();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-3xl">
        <SectionBadge>Milestones &amp; Collaborations</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          Awards &amp; Recognition
        </h1>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {awards.map((a) => (
          <div
            key={a._id}
            className="rounded-3xl border border-border bg-card overflow-hidden shadow-xs flex flex-col justify-between"
          >
            {a.image && (
              <div className="aspect-[16/10] bg-muted overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={a.image}
                  alt={a.altText || a.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <div className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-primary">
                <AwardIcon className="h-4 w-4 text-accent" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Recognition
                </span>
              </div>
              <h2 className="font-serif text-2xl font-bold">{a.title}</h2>
              {a.url && (
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  View Coverage <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
