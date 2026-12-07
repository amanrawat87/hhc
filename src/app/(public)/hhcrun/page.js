import { Activity, HeartHandshake, Sparkles } from "lucide-react";
import EnquiryForm from "@/components/public/EnquiryForm";
import { SectionBadge } from "@/components/public/SectionUi";

export const metadata = {
  title: "HHC Run | Hospitality Fitness & Community",
  description: "Join Happy Hotelier Club's signature fitness run, wellness fellowship, and event sponsorships.",
};

export default function HhcRunPage() {
  return (
    <div className="bg-background">
      <section className="bg-gradient-to-br from-[#07182e] via-[#0e427d] to-[#0a2342] py-[60px] text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-5">
          <SectionBadge light>Signature Community Event</SectionBadge>
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-6xl">
            HHC Run &amp; Wellness Initiative
          </h1>
          <p className="max-w-2xl text-base text-white/80 sm:text-lg">
            Uniting hoteliers, chefs, hospitality partners, and wellness enthusiasts to celebrate active living and fraternity spirit.
          </p>
          <div className="grid gap-4 pt-6 sm:grid-cols-3">
            {[
              { icon: Activity, title: "3K / 5K / 10K Categories", desc: "Inclusive community runs welcoming all fitness levels." },
              { icon: HeartHandshake, title: "Partner Sponsorships", desc: "Brand booths, hydration zones, and hospitality partner showcases." },
              { icon: Sparkles, title: "Networking Breakfast", desc: "Post-run fellowship & awards with hospitality leaders." },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md"
              >
                <item.icon className="h-6 w-6 text-accent" />
                <h2 className="mt-3 font-serif text-xl font-bold">{item.title}</h2>
                <p className="mt-1 text-xs text-white/75">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-[60px] sm:px-6 lg:px-8">
        <EnquiryForm
          sourceType="hhcrun"
          title="Register for HHC Run / Sponsorship"
          subtitle="Sign up as a participant or inquire about sponsoring hydration and partner booths."
          showSubject
          showDesignation
          submitLabel="Submit HHC Run Entry"
        />
      </section>
    </div>
  );
}
