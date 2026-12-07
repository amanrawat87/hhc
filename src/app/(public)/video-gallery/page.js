import Link from "next/link";
import { ChevronRight } from "lucide-react";
import InstagramReelsSection from "@/components/public/InstagramReelsSection";
import { SectionBadge } from "@/components/public/SectionUi";
import { getInstagramReelsList } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Video Gallery",
  description:
    "Watch Happy Hotelier Club leadership reels, summit highlights, and hospitality community stories.",
};

export default async function VideoGalleryPage() {
  const reels = await getInstagramReelsList();

  return (
    <div className="bg-background text-foreground">
      {/* 1. Hospitality Event Photograph Breadcrumb Banner */}
      <section
        data-video-gallery-banner
        className="relative overflow-hidden bg-[#041022] py-14 text-white sm:py-16 lg:py-20"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/uploads/legacy/album/1785325551_0S6A2052.jpg"
          alt="Happy Hotelier Club video highlights and reels"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_25%]"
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
            data-video-gallery-breadcrumb
            className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md sm:text-sm"
          >
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/55" />
            <span className="text-white/80">Gallery</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/55" />
            <span className="font-semibold text-[#7cc4fa]">Video Gallery</span>
          </nav>

          <div className="mt-6 max-w-3xl">
            <SectionBadge light>Video Highlights</SectionBadge>
            <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-white drop-shadow-xs sm:text-5xl">
              Video Gallery
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              Quick leadership moments, summit highlights, and member voices from our hospitality community.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Homepage Instagram Video Reels Section */}
      <InstagramReelsSection reels={reels} />
    </div>
  );
}
