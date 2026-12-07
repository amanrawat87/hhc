import {
  CalendarDays,
  Globe,
  MapPin,
  Users,
} from "lucide-react";
import { ActionButton, SectionBadge } from "@/components/public/SectionUi";
import { ScrollRevealSection } from "@/components/animations/HospitalityMotion";
import { stripHtml } from "@/lib/sanitize";

function formatStatValue(val) {
  const raw = String(val || "").trim();
  const cleanNum = raw.replace(/,/g, "");
  const num = Number(cleanNum);
  return raw && !Number.isNaN(num) && /^\d+$/.test(cleanNum)
    ? num.toLocaleString("en-IN")
    : raw;
}

function getAchievementIcon(label = "") {
  if (/countr/i.test(label)) return Globe;
  if (/cit/i.test(label)) return MapPin;
  if (/follow|member/i.test(label)) return Users;
  return CalendarDays;
}

function formatAboutLead(rawAbout) {
  const normalized = String(rawAbout || "")
    .replace(/\bHappy\s+hospitality\s+Club\b/gi, "Happy Hotelier Club")
    .trim();

  if (!normalized) {
    return "Happy Hotelier Club (HHC) is India's growing fraternity of hospitality leaders, hoteliers, entrepreneurs, aspiring students, and trusted B2B service partners — built to learn, network, and grow together.";
  }

  const visionMarker = normalized.search(/This platform believes/i);
  if (visionMarker > 40) {
    return normalized.slice(0, visionMarker).trim();
  }

  return normalized;
}

export default function AboutHhcSection({
  aboutPage,
  counters = [],
  variant = "home",
  ctaHref = "/about-us",
  ctaLabel = "Who We Are",
}) {
  const rawAbout = stripHtml(aboutPage?.content || "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  let aboutExcerpt =
    "Happy Hotelier Club (HHC) is India's growing fraternity of hospitality leaders, hoteliers, entrepreneurs, aspiring students, and trusted B2B service partners — built to learn, network, and grow together.";
  if (rawAbout) {
    if (rawAbout.length <= 320) {
      aboutExcerpt = rawAbout;
    } else {
      const sliced = rawAbout.slice(0, 320);
      const lastDot = sliced.lastIndexOf(".");
      aboutExcerpt =
        lastDot > 140
          ? sliced.slice(0, lastDot + 1)
          : `${sliced.replace(/\s+\S*$/, "")}.`;
    }
  }

  const fullLead = formatAboutLead(rawAbout);

  const aboutStats = counters.length
    ? counters.map((c) => ({
        id: String(c._id || c.label),
        value: formatStatValue(c.countText),
        label: c.label,
      }))
    : [
        { id: "countries", value: "3", label: "Countries" },
        { id: "cities", value: "12", label: "Cities" },
        { id: "followers", value: "10,000", label: "Hoteliers Followers" },
        { id: "meetings", value: "125", label: "Meetings and info sessions" },
      ];

  const isStandalonePage = variant === "page";
  const RevealWrapper = isStandalonePage ? "div" : ScrollRevealSection;

  return (
    <section
      id="about-section"
      data-about-showcase
      className="bg-texture-light py-[60px]"
    >
      <RevealWrapper className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)_minmax(0,1.26fr)] lg:gap-9">
          <div data-reveal={!isStandalonePage ? "" : undefined}>
            <h2 className="text-3xl font-medium uppercase leading-[1.12] tracking-[-0.02em] text-foreground sm:text-4xl lg:text-[34px] xl:text-[38px]">
              <SectionBadge className="float-left mr-4 mt-2">
                About Us
              </SectionBadge>
              {aboutPage?.title || "India's First Dedicated Club for Hoteliers"}
            </h2>
          </div>

          <div data-reveal={!isStandalonePage ? "" : undefined}>
            <div className="overflow-hidden rounded-lg bg-card shadow-[0_22px_48px_-12px_rgba(8,27,51,0.26),0_10px_22px_-6px_rgba(8,27,51,0.14)] ring-1 ring-black/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={aboutPage?.image || "/uploads/legacy/page/1589277976_conference.jpg"}
                alt={aboutPage?.title || "Happy Hotelier Club Community"}
                className="aspect-[11/12] w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:pl-2" data-reveal={!isStandalonePage ? "" : undefined}>
            <p className="text-[15px] leading-[1.65] text-muted-foreground">
              {isStandalonePage ? fullLead : aboutExcerpt}
            </p>

            {!isStandalonePage && (
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <ActionButton href={ctaHref} variant="outline">
                  {ctaLabel}
                </ActionButton>
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {aboutStats.map((stat) => {
                const StatIcon = getAchievementIcon(stat.label);
                return (
                  <div
                    key={stat.id}
                    className="group flex items-center justify-between gap-3 border border-border/80 border-l-[3px] border-l-primary bg-[#f8fbff] px-4 py-3.5 transition-all hover:border-primary/40 hover:bg-white hover:shadow-sm"
                  >
                    <div>
                      <p className="text-2xl font-bold leading-none tracking-tight text-[#081b33] sm:text-[26px] tabular-nums">
                        {stat.value}
                        <span className="ml-0.5 text-primary">+</span>
                      </p>
                      <p className="mt-1.5 text-[10px] font-semibold uppercase leading-snug tracking-[0.12em] text-muted-foreground">
                        {stat.label}
                      </p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                      <StatIcon className="h-4 w-4" />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </RevealWrapper>
    </section>
  );
}
