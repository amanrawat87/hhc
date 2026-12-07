import { CheckCircle2, Megaphone, TrendingUp } from "lucide-react";
import MembershipCheckoutForm from "@/components/public/MembershipCheckoutForm";
import { SectionBadge } from "@/components/public/SectionUi";
import { getPlansByCategory } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Digital Marketing & Personal Branding Masterclass",
  description: "How to win with digital marketing and personal branding in hospitality — HHC Masterclass.",
};

export default async function DigitalMarketingMasterclassPage() {
  const plans = await getPlansByCategory("masterclass");
  const serialized = plans.map((p) => ({ ...p, _id: String(p._id) }));

  return (
    <div className="bg-background">
      <section className="bg-gradient-to-br from-[#07182e] via-[#0d3b6e] to-[#0b2747] py-[60px] text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-5">
          <SectionBadge light>Executive Masterclass</SectionBadge>
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-6xl">
            How to Win With Digital Marketing &amp; Personal Branding
          </h1>
          <p className="max-w-2xl text-base text-white/80 sm:text-lg">
            A practical growth workshop tailored for hotel general managers, independent hotel owners, F&amp;B entrepreneurs, and hospitality sales leaders.
          </p>
          <div className="grid gap-4 pt-6 sm:grid-cols-3">
            {[
              { icon: TrendingUp, title: "Direct Booking Growth", desc: "Reduce OTA dependency through high-converting funnels & local SEO." },
              { icon: Megaphone, title: "Executive Branding", desc: "Position leadership voices on LinkedIn & Instagram for B2B partnerships." },
              { icon: CheckCircle2, title: "Live Audits & Playbooks", desc: "Walk away with hospitality campaign templates and measurement frameworks." },
            ].map((b) => (
              <div
                key={b.title}
                className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md"
              >
                <b.icon className="h-6 w-6 text-accent" />
                <h2 className="mt-3 font-serif text-xl font-bold">{b.title}</h2>
                <p className="mt-1 text-xs text-white/75">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-[60px] sm:px-6 lg:px-8">
        <MembershipCheckoutForm
          category="masterclass"
          initialPlans={serialized}
          heading="Reserve Your Masterclass Seat"
        />
      </section>
    </div>
  );
}
