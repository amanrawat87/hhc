import Link from "next/link";
import { ChevronRight } from "lucide-react";
import AboutHhcSection from "@/components/public/AboutHhcSection";
import { SectionBadge } from "@/components/public/SectionUi";
import { getAboutPageData } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { aboutPage } = await getAboutPageData();
  return {
    title: aboutPage?.metaTitle || "About Us | Happy Hotelier Club",
    description:
      aboutPage?.metaDescription ||
      "Learn about Happy Hotelier Club's mission, founding journey in March 2020, and India-wide hospitality community.",
  };
}

export default async function AboutUsPage() {
  const { aboutPage, counters } = await getAboutPageData();

  return (
    <div className="bg-background text-foreground">
      {/* 1. Full-Bleed Hospitality Background Breadcrumb Banner */}
      <section
        data-about-breadcrumb-banner
        className="relative overflow-hidden bg-[#041022] py-14 text-white sm:py-16 lg:py-20"
      >
        {/* Background Hospitality Event Photograph */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/uploads/legacy/album/1785325303_0S6A1494.jpg"
          alt="Happy Hotelier Club hospitality leaders and community members"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_22%]"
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
            data-about-breadcrumb
            className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md sm:text-sm"
          >
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/55" />
            <span className="font-semibold text-[#7cc4fa]">About Us</span>
          </nav>

          <div className="mt-6 max-w-3xl">
            <SectionBadge light>About Us</SectionBadge>
            <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-white drop-shadow-xs sm:text-5xl">
              About Happy Hotelier Club
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              Conceptualized in March 2020 to bring hospitality leaders, hoteliers, entrepreneurs, and trusted service partners onto one collaborative forum across India.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Homepage-Style About Us Showcase Section */}
      <AboutHhcSection
        aboutPage={aboutPage}
        counters={counters}
        variant="page"
      />
    </div>
  );
}
