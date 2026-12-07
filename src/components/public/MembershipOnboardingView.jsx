import Link from "next/link";
import { CheckCircle2, ChevronRight, Sparkles } from "lucide-react";
import MembershipCheckoutForm from "@/components/public/MembershipCheckoutForm";
import { SectionBadge } from "@/components/public/SectionUi";

const MEMBERSHIP_CONFIG = {
  hotelier: {
    breadcrumbLabel: "Become an HHC Member",
    badge: "Hotelier Membership",
    title: "Become an HHC Member",
    subtitle:
      "Join hotel general managers, culinary directors, owners, and senior hospitality leaders across India on one collaborative forum.",
    bannerImage: "/uploads/legacy/album/1785325412_0S6A1894.jpg",
    bannerAlt: "Happy Hotelier Club hoteliers and hospitality leaders meetup",
    formHeading: "Hotelier Membership Application",
    benefitsBadge: "Member Benefits",
    benefitsTitle: "Why Join HHC as a Hotelier",
    benefitsLead:
      "Empowers every hospitality leader with structured peer exchange, industry visibility, trainings, and verified partner access.",
    benefits: [
      {
        title: "Close-Knit Industry Network",
        detail:
          "Connect directly with hotel general managers, chefs, owners, and department heads across India.",
      },
      {
        title: "12 Fortnightly Meets & Growth Trainings",
        detail:
          "Participate in structured online sessions with a 30-second intro spotlight plus Fortune-500-grade personal growth workshops.",
      },
      {
        title: "6 Offline Meets & Networking Cocktails",
        detail:
          "Attend regional hospitality conclaves, cocktail mixers, and 2–3 marquee national industry events every year.",
      },
      {
        title: "Speaker & Digital Spotlight",
        detail:
          "Contribute as a masterclass speaker and receive official introductions across HHC Facebook, Instagram, and LinkedIn channels.",
      },
      {
        title: "Privilege Card & EazyDiner Access",
        detail:
          "Enjoy complimentary annual EazyDiner membership benefits alongside special offers at partner hotels and restaurants.",
      },
      {
        title: "Verified B2B Vendor Access",
        detail:
          "Source solutions seamlessly from HHC Star, Preferred, and Listed hospitality suppliers at member-exclusive rates.",
      },
    ],
  },
  vendor: {
    breadcrumbLabel: "Vendor Member Onboarding",
    badge: "B2B Vendor Network",
    title: "Become a Verified HHC Vendor Partner",
    subtitle:
      "Showcase your hospitality products, kitchen equipment, linen, F&B, or technology solutions directly to decision-making hoteliers across India.",
    bannerImage: "/uploads/legacy/album/1785325551_0S6A2052.jpg",
    bannerAlt: "Happy Hotelier Club vendor partners and hospitality leaders evening meetup",
    formHeading: "Vendor Partner Onboarding",
    benefitsBadge: "Partner Benefits",
    benefitsTitle: "Vendor Partner Privileges & Reach",
    benefitsLead:
      "Position your brand in front of verified hospitality procurement teams, hotel GMs, and restaurant founders nationwide.",
    benefits: [
      {
        title: "Direct Hotel Decision-Maker Reach",
        detail:
          "Engage hotel GMs, procurement heads, executive chefs, and owners sourcing trusted hospitality suppliers.",
      },
      {
        title: "Verified Tier Placement & Badge",
        detail:
          "Gain credibility inside HHC's curated Star, Preferred, or Listed Vendor directories managed centrally for quality.",
      },
      {
        title: "Rich Product & Brand Showcase",
        detail:
          "Present product catalogs, specifications, company credentials, and direct inquiry actions in a high-trust directory.",
      },
      {
        title: "Zero-Middleman Phone & WhatsApp Leads",
        detail:
          "Receive direct phone inquiries, WhatsApp chats, and buyer RFQs straight from interested hospitality buyers.",
      },
      {
        title: "Offline Conclaves & HHC Event Presence",
        detail:
          "Collaborate at regional chapter meets, masterclasses, and flagship initiatives like the Hospitality BounceBack Run.",
      },
      {
        title: "Pan-Community Brand Visibility",
        detail:
          "Strengthen B2B recall across HHC digital touchpoints, event backdrops, and ongoing member introductions.",
      },
    ],
  },
  student: {
    breadcrumbLabel: "Membership for Students",
    badge: "Young Hospitality Leaders",
    title: "Membership for Hospitality Students",
    subtitle:
      "Kickstart your hospitality career with mentorship from veteran hotel GMs, chefs, and department heads across leading hotel groups.",
    bannerImage: "/uploads/legacy/album/1785325551_DKPL8996.jpg",
    bannerAlt: "Happy Hotelier Club leadership seminar and hospitality student mentorship",
    formHeading: "Student Membership Application",
    benefitsBadge: "Student Benefits",
    benefitsTitle: "What Students Gain with HHC",
    benefitsLead:
      "Built under HHC's Future Program to bridge hospitality institutes with real-world mentors, training sessions, and placements.",
    benefits: [
      {
        title: "1-on-1 Veteran Hotelier Mentorship",
        detail:
          "Receive career guidance and real operational insights directly from senior GMs, chefs, and department heads.",
      },
      {
        title: "Exclusive Masterclasses & Workshops",
        detail:
          "Access digital marketing, personal branding, and hospitality skill sessions at exclusive student member concessions.",
      },
      {
        title: "Internships & Placement Network",
        detail:
          "Connect with HR leaders and partner hotels offering industrial training, internships, and early-career placements.",
      },
      {
        title: "Train-the-Trainer Knowledge Forums",
        detail:
          "Learn emerging hospitality trends, F&B concepts, and service excellence frameworks firsthand from practitioners.",
      },
      {
        title: "Youth Community & Event Volunteering",
        detail:
          "Build hands-on event exposure and peer connections at HHC regional seminars, masterclasses, and HHC Run initiatives.",
      },
      {
        title: "Career & Wellbeing Readiness",
        detail:
          "Participate in personal growth, confidence building, and stress-management programs designed for emerging talent.",
      },
    ],
  },
};

export default function MembershipOnboardingView({
  category = "hotelier",
  initialPlans = [],
}) {
  const cfg = MEMBERSHIP_CONFIG[category] || MEMBERSHIP_CONFIG.hotelier;

  return (
    <div className="bg-[#f7fafe]">
      {/* 1. Full-Bleed Hospitality Photo Breadcrumb Banner */}
      <section
        data-membership-breadcrumb-banner
        className="relative overflow-hidden bg-[#041022] py-14 text-white sm:py-16 lg:py-20"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cfg.bannerImage}
          alt={cfg.bannerAlt}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_24%]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041124]/92 via-[#061833]/82 to-[#041124]/60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030b17]/85 via-transparent to-[#041022]/55"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            data-membership-breadcrumb
            className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md sm:text-sm"
          >
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/55" />
            <span className="text-white/80">Membership</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/55" />
            <span className="font-semibold text-[#7cc4fa]">
              {cfg.breadcrumbLabel}
            </span>
          </nav>

          <div className="mt-6 max-w-3xl">
            <SectionBadge light>{cfg.badge}</SectionBadge>
            <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-white drop-shadow-xs sm:text-5xl">
              {cfg.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              {cfg.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Left Side Application Form + Right Side Benefit Points */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div
          data-membership-split
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
        >
          {/* Left Side: Application & Plan Checkout Form */}
          <div data-membership-form-col className="lg:col-span-7">
            <MembershipCheckoutForm
              category={category}
              initialPlans={initialPlans}
              heading={cfg.formHeading}
            />
          </div>

          {/* Right Side: Membership Benefit Points */}
          <aside
            data-membership-benefits-col
            className="lg:col-span-5 lg:sticky lg:top-24"
          >
            <div className="relative overflow-hidden rounded-3xl border border-[#60b2fa]/45 bg-gradient-to-br from-white via-[#fcfdff] to-[#f1f7ff] p-6 shadow-[0_20px_50px_-16px_rgba(17,114,224,0.18)] sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#2491e4]/10 blur-2xl"
              />

              <div className="relative z-10">
                <SectionBadge>{cfg.benefitsBadge}</SectionBadge>
                <h2 className="mt-2 font-serif text-2xl font-bold tracking-tight text-[#081b33] sm:text-[26px]">
                  {cfg.benefitsTitle}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {cfg.benefitsLead}
                </p>

                <div
                  aria-hidden="true"
                  className="mt-4 h-[3px] w-14 rounded-full bg-[#1583f2]"
                />

                <ul
                  data-membership-benefits-list
                  className="mt-6 space-y-4"
                >
                  {cfg.benefits.map((item) => (
                    <li
                      key={item.title}
                      className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-3.5 shadow-[0_4px_14px_-8px_rgba(15,23,42,0.12)] transition hover:border-[#60b2fa]/70"
                    >
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e6f1fe] text-[#0c7ae8] ring-1 ring-[#bfdbfe]">
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold leading-snug text-[#081b33]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          {item.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Sparkles className="h-3.5 w-3.5 text-[#0b7ef3]" />
                    <span>Reviewed centrally by HHC Desk</span>
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
