import MembershipCheckoutForm from "@/components/public/MembershipCheckoutForm";
import { SectionBadge } from "@/components/public/SectionUi";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { getPlansByCategory } from "@/lib/publicData";
import Event from "@/models/Event";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "HHC Masterclasses",
  description: "Specialized hospitality masterclasses led by senior industry practitioners.",
};

export default async function MasterClassesPage() {
  let events = [];
  if (isDatabaseConfigured()) {
    await connectDB();
    events = await Event.find({
      status: "active",
      category: { $in: ["masterclass", "upcoming"] },
    })
      .sort({ sort: 1 })
      .lean();
  }
  const plans = await getPlansByCategory("masterclass");
  const serializedPlans = plans.map((p) => ({ ...p, _id: String(p._id) }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-3xl">
        <SectionBadge>Executive Learning</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          HHC Hospitality Masterclasses
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Deep-dive workshops covering hospitality marketing, revenue strategy, F&amp;B innovation, and luxury guest experience.
        </p>
      </div>

      {events.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => (
            <div
              key={ev._id}
              className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs"
            >
              {ev.image && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ev.image}
                    alt={ev.title}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </>
              )}
              <div className="p-6 space-y-2">
                <h2 className="font-serif text-xl font-bold">{ev.title}</h2>
                {ev.dateText && (
                  <p className="text-xs font-medium text-primary">{ev.dateText}</p>
                )}
                {ev.place && (
                  <p className="text-xs text-muted-foreground">{ev.place}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <MembershipCheckoutForm
        category="masterclass"
        initialPlans={serializedPlans}
        heading="Register for Upcoming Masterclass"
      />
    </div>
  );
}
