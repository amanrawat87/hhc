import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Store,
  Users,
} from "lucide-react";
import EnquiryForm from "@/components/public/EnquiryForm";
import { SectionBadge } from "@/components/public/SectionUi";
import { getGlobalSettings } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Us",
  description:
    "Reach out to Happy Hotelier Club for memberships, vendor partnerships, events, or sponsorships.",
};

function formatCleanAddress(raw) {
  return String(raw || "")
    .replace(/,\s*<br\s*\/?>/gi, ", ")
    .replace(/<br\s*\/?>/gi, ", ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+,/g, ",")
    .replace(/,\s*,+/g, ", ")
    .trim();
}

function normalizeTel(raw) {
  return String(raw || "").replace(/[^+\d]/g, "");
}

function normalizeWhatsApp(raw) {
  const s = String(raw || "").trim();
  if (/^https?:\/\//i.test(s)) return s;
  const digits = s.replace(/\D/g, "");
  if (!digits) return "";
  const full = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${full}`;
}

function getSafeMapEmbedUrl(raw) {
  const cleaned = String(raw || "").trim();
  if (
    cleaned.startsWith("https://www.google.com/maps/embed") ||
    cleaned.startsWith("https://maps.google.com/maps")
  ) {
    return cleaned;
  }
  return "";
}

export default async function ContactUsPage() {
  const settings = await getGlobalSettings();

  const formattedAddress =
    formatCleanAddress(settings?.address) ||
    "U.G 20, Ansal Majestic Tower, Vikas Puri, New Delhi - 110018";

  const phones = Array.from(
    new Set(
      [settings?.phone1, settings?.phone2]
        .map((p) => String(p || "").trim())
        .filter(Boolean)
    )
  );

  const emails = Array.from(
    new Set(
      [settings?.email1, settings?.email2]
        .map((e) => String(e || "").trim().toLowerCase())
        .filter(Boolean)
    )
  );

  const whatsappHref = normalizeWhatsApp(
    settings?.social?.whatsapp || phones[0] || ""
  );
  const mapsSearchHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    formattedAddress
  )}`;
  const safeMapUrl = getSafeMapEmbedUrl(settings?.mapEmbedUrl);

  const socialLinks = [
    { label: "Facebook", href: settings?.social?.facebook },
    { label: "Instagram", href: settings?.social?.instagram },
    { label: "LinkedIn", href: settings?.social?.linkedin },
    { label: "YouTube", href: settings?.social?.youtube },
  ].filter((s) => Boolean(s.href));

  const quickDesks = [
    {
      title: "Member Chapters",
      detail:
        "Apply for HHC executive membership, student chapter access, or networking meets across India.",
      href: "/become-a-hhc-member",
      cta: "Become a Member",
      icon: Users,
    },
    {
      title: "Vendor Onboarding",
      detail:
        "List hospitality equipment, F&B, linen, or cold-chain brands in our Star & Preferred directory.",
      href: "/become-a-hhc-vendor-member",
      cta: "Partner as Vendor",
      icon: Store,
    },
    {
      title: "Events & Masterclasses",
      detail:
        "Explore upcoming industry conclaves, HHC Run editions, sponsorships, and knowledge workshops.",
      href: "/master-classes",
      cta: "View Programs",
      icon: CalendarDays,
    },
  ];

  return (
    <div data-contact-page className="bg-[#f6f9fd] text-[#081b33]">
      {/* 1. Full-Bleed Hospitality Background Breadcrumb Banner */}
      <section
        data-contact-breadcrumb-banner
        className="relative overflow-hidden bg-[#041022] py-14 text-white sm:py-16 lg:py-20"
      >
        {/* Background Hospitality Event Photograph */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/uploads/legacy/album/1785325551_DKPL8884.jpg"
          alt="Happy Hotelier Club hospitality leaders and community members"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_38%]"
        />

        {/* Multi-layered Deep Navy Gradient Overlay */}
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
            data-contact-breadcrumb
            className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md sm:text-sm"
          >
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/55" />
            <span className="font-semibold text-[#7cc4fa]">Contact Us</span>
          </nav>

          <div className="mt-6 max-w-3xl">
            <SectionBadge light>Get In Touch</SectionBadge>
            <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-white drop-shadow-xs sm:text-5xl">
              Contact Happy Hotelier Club
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              Questions about membership chapters, masterclasses, vendor onboarding, or partnerships? Our team would love to hear from you.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Dark Executive Concierge Panel (Left) + Direct Enquiry Card (Right) */}
      <section className="relative py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            {/* Left Dark Executive Concierge Card */}
            <aside
              data-contact-concierge-card
              className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#061833] via-[#082246] to-[#041022] p-7 text-white shadow-[0_26px_60px_-18px_rgba(4,16,34,0.5)] lg:col-span-5 sm:p-8"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#1584f3]/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-[#3ba8ff]/15 blur-3xl"
              />

              <div className="relative z-10 space-y-6">
                <div>
                  <SectionBadge light>HHC Concierge Desk</SectionBadge>
                  <h2 className="mt-2 font-serif text-2xl font-bold leading-snug text-white sm:text-3xl">
                    Connect With Our Hospitality Team
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Speak directly with our New Delhi secretariat for chapter memberships, vendor listings, or upcoming conclaves.
                  </p>
                </div>

                {/* Contact Channels */}
                <div className="space-y-3.5">
                  {phones.length > 0 && (
                    <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2491e4]/25 text-[#7cc4fa] ring-1 ring-[#7cc4fa]/30">
                        <Phone className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#7cc4fa]">
                          Direct Phone
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-white">
                          {phones.map((ph) => (
                            <a
                              key={ph}
                              href={`tel:${normalizeTel(ph)}`}
                              className="transition hover:text-[#7cc4fa]"
                            >
                              {ph}
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {emails.length > 0 && (
                    <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2491e4]/25 text-[#7cc4fa] ring-1 ring-[#7cc4fa]/30">
                        <Mail className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#7cc4fa]">
                          Official Email
                        </p>
                        <div className="mt-1 flex flex-col gap-1 text-sm font-semibold text-white">
                          {emails.map((em) => (
                            <a
                              key={em}
                              href={`mailto:${em}`}
                              className="break-all transition hover:text-[#7cc4fa]"
                            >
                              {em}
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2491e4]/25 text-[#7cc4fa] ring-1 ring-[#7cc4fa]/30">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#7cc4fa]">
                        Head Office
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-200">
                        {formattedAddress}
                      </p>
                      <a
                        href={mapsSearchHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#7cc4fa] transition hover:text-white"
                      >
                        <span>Open in Google Maps</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Desk Hours + Instant WhatsApp Action */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <div className="inline-flex items-center gap-2 text-xs text-slate-300">
                    <Clock className="h-3.5 w-3.5 text-[#7cc4fa]" />
                    <span>Mon – Sat · 10:00 AM – 6:30 PM IST</span>
                  </div>

                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md transition hover:bg-emerald-400"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp Desk</span>
                    </a>
                  )}
                </div>
              </div>

            
            </aside>

            {/* Right Polished Enquiry Form */}
            <div className="lg:col-span-7">
              <EnquiryForm
                sourceType="contact"
                badge="Direct Enquiry"
                title="Send Us a Message"
                subtitle="Share your hospitality requirement, membership query, or partnership proposal — our secretariat responds within one business day."
                showSubject
                showDesignation
                submitLabel="Send Message"
              />
            </div>
          </div>

          {/* 3. Dedicated Hospitality Routing Desks */}
          <div
            data-contact-desks-grid
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {quickDesks.map((desk) => {
              const Icon = desk.icon;
              return (
                <Link
                  key={desk.title}
                  href={desk.href}
                  className="group flex flex-col justify-between rounded-2xl border border-[#d7e7f9] bg-white p-6 shadow-[0_12px_32px_-16px_rgba(8,27,51,0.12)] transition duration-300 hover:-translate-y-1 hover:border-[#2491e4]/60 hover:shadow-[0_20px_42px_-16px_rgba(11,126,243,0.22)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#edf5ff] text-[#0b7ef3] ring-1 ring-[#cce2fc] transition group-hover:bg-[#0b7ef3] group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <Building2 className="h-4 w-4 text-slate-300" />
                    </div>
                    <h3 className="mt-4 font-serif text-xl font-bold text-[#081b33]">
                      {desk.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {desk.detail}
                    </p>
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0b7ef3] transition group-hover:gap-2">
                    <span>{desk.cta}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>

          {/* 4. Optional Embedded Google Map (rendered when configured in CMS) */}
          {safeMapUrl && (
            <div className="overflow-hidden rounded-3xl border border-[#cde3fa] bg-white shadow-[0_20px_50px_-16px_rgba(8,27,51,0.16)]">
              <iframe
                src={safeMapUrl}
                title="Happy Hotelier Club Office Location"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-[340px] w-full border-0 sm:h-[400px]"
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
