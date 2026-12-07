"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { ActionButton, SectionBadge } from "@/components/public/SectionUi";
import { ScrollRevealSection } from "@/components/animations/HospitalityMotion";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function formatEventDate(rawDate = "") {
  const clean = String(rawDate || "").trim();
  if (!clean) return "";
  const datePart = clean.split(" ")[0];
  const parsed = new Date(datePart);
  if (Number.isNaN(parsed.getTime())) return clean;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function canUseNextImage(src = "") {
  return (
    typeof src === "string" &&
    (src.startsWith("/") ||
      /^https:\/\/(res\.cloudinary\.com|i\.ytimg\.com)\//i.test(src))
  );
}

export default function SignatureEventsSection({
  upcomingEvents = [],
  pastEvents = [],
}) {
  // Include all active events that carry verified artwork/posters (skips imageless placeholders).
  const showcaseEvents = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const ev of [...(upcomingEvents || []), ...(pastEvents || [])]) {
      const img = String(ev?.image || "").trim();
      if (!img) continue;
      const key = String(ev?._id || img);
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(ev);
    }
    return list;
  }, [upcomingEvents, pastEvents]);

  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const pausedRef = useRef(false);

  const [fitModeMap, setFitModeMap] = useState({});
  const [activeIdx, setActiveIdx] = useState(null);
  const [isInView, setIsInView] = useState(false);
  const [scrollState, setScrollState] = useState({
    page: 0,
    totalPages: Math.max(1, Math.ceil(showcaseEvents.length / 4)),
    perView: 4,
  });

  const totalCount = showcaseEvents.length;

  const markOrientation = useCallback((idx, imgEl) => {
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return;
    const ratio = imgEl.naturalWidth / imgEl.naturalHeight;
    let mode = "square";
    if (ratio > 1.35) {
      mode = "banner";
    } else if (ratio < 0.89) {
      mode = "portrait";
    }
    setFitModeMap((prev) => (prev[idx] === mode ? prev : { ...prev, [idx]: mode }));
  }, []);

  // Re-check any already-cached poster dimensions after mount/hydration.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const imgs = el.querySelectorAll("img[data-event-poster]");
    imgs.forEach((imgEl) => {
      const idxAttr = Number(imgEl.getAttribute("data-event-poster"));
      if (imgEl.complete && !Number.isNaN(idxAttr)) {
        markOrientation(idxAttr, imgEl);
      }
    });
  }, [markOrientation, totalCount]);

  const measureCarousel = useCallback(() => {
    const track = trackRef.current;
    if (!track || totalCount === 0) return;

    const firstCard = track.querySelector("[data-event-card]");
    const cardW = firstCard ? firstCard.getBoundingClientRect().width : 300;
    const stepW = Math.max(1, cardW + 24); // gap-6 = 24px
    const perView = Math.max(
      1,
      Math.min(4, Math.round((track.clientWidth + 24) / stepW))
    );
    const totalPages = Math.max(1, Math.ceil(totalCount / perView));
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

    let page = 0;
    if (maxScroll > 4) {
      if (track.scrollLeft >= maxScroll - 8) {
        page = totalPages - 1;
      } else {
        page = Math.min(
          totalPages - 1,
          Math.max(0, Math.round(track.scrollLeft / (perView * stepW)))
        );
      }
    }

    setScrollState((prev) =>
      prev.page === page &&
      prev.totalPages === totalPages &&
      prev.perView === perView
        ? prev
        : { page, totalPages, perView }
    );
  }, [totalCount]);

  useEffect(() => {
    measureCarousel();
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(() => measureCarousel());
    ro.observe(track);
    return () => ro.disconnect();
  }, [measureCarousel]);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        setIsInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.35 }
    );
    io.observe(sec);
    return () => io.disconnect();
  }, []);

  const scrollToPage = useCallback(
    (targetPage) => {
      const track = trackRef.current;
      if (!track || !totalCount) return;

      const { totalPages, perView } = scrollState;
      const wrappedPage =
        ((targetPage % totalPages) + totalPages) % totalPages;
      const cardIndex = Math.min(
        Math.max(0, totalCount - perView),
        wrappedPage * perView
      );
      const targetCard = track.querySelector(
        `[data-event-card="${cardIndex}"]`
      );
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const destLeft =
        wrappedPage === totalPages - 1
          ? maxScroll
          : Math.min(
              maxScroll,
              targetCard ? targetCard.offsetLeft : 0
            );

      track.scrollTo({ left: destLeft, behavior: "smooth" });
      setScrollState((prev) => ({ ...prev, page: wrappedPage }));
    },
    [scrollState, totalCount]
  );

  // Subtle auto-advance only while the section is actively in view and unpaused.
  useEffect(() => {
    if (!isInView || scrollState.totalPages <= 1 || activeIdx !== null) {
      return undefined;
    }
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return undefined;

    const timer = setInterval(() => {
      if (!pausedRef.current) {
        scrollToPage(scrollState.page + 1);
      }
    }, 6000);

    return () => clearInterval(timer);
  }, [activeIdx, isInView, scrollState.page, scrollState.totalPages, scrollToPage]);

  const stepModal = useCallback(
    (delta) => {
      if (activeIdx === null || !totalCount) return;
      setActiveIdx((prev) =>
        prev === null ? null : (prev + delta + totalCount) % totalCount
      );
    },
    [activeIdx, totalCount]
  );

  if (!totalCount) return null;

  const activeEvent = activeIdx !== null ? showcaseEvents[activeIdx] : null;
  const activeMeta = activeEvent
    ? [formatEventDate(activeEvent.dateText), activeEvent.place]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <section
      ref={sectionRef}
      id="signature-events-section"
      data-events-section
      className="bg-texture-light border-y border-border/70 py-[60px]"
    >
      <ScrollRevealSection className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="flex flex-wrap items-end justify-between gap-4"
          data-reveal
        >
          <div>
            <SectionBadge>Conclaves, Mixers &amp; Workshops</SectionBadge>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#061529] sm:text-5xl">
              Signature Hospitality Events
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Curated summits, bounceback series, and chapter mixers uniting
              hoteliers and F&amp;B entrepreneurs across India.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {scrollState.totalPages > 1 && (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  data-events-prev
                  aria-label="Previous events slide"
                  onClick={() => scrollToPage(scrollState.page - 1)}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#0b3b6e]/15 bg-white text-[#061529] shadow-xs transition hover:border-[#2491e4] hover:bg-[#2491e4] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2491e4]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  data-events-next
                  aria-label="Next events slide"
                  onClick={() => scrollToPage(scrollState.page + 1)}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#0b3b6e]/15 bg-white text-[#061529] shadow-xs transition hover:border-[#2491e4] hover:bg-[#2491e4] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2491e4]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            <ActionButton href="/master-classes" variant="outline">
              Explore Masterclasses
            </ActionButton>
          </div>
        </div>

        {/* Full-Image Event Carousel Matching Advisory Board Card Styling */}
        <div
          data-reveal
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            pausedRef.current = false;
          }}
          onFocus={() => {
            pausedRef.current = true;
          }}
          onBlur={() => {
            pausedRef.current = false;
          }}
        >
          <div
            ref={trackRef}
            data-events-track
            onScroll={measureCarousel}
            className="relative mt-6 -mb-6 flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pt-3 pb-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {showcaseEvents.map((ev, idx) => {
              const dateLabel = formatEventDate(ev.dateText);
              const metaLine = [dateLabel, ev.place].filter(Boolean).join(" · ");
              const useNextImg = canUseNextImage(ev.image);
              const mode = fitModeMap[idx] || "square";
              const isPortrait = mode === "portrait";
              const isBanner = mode === "banner";

              return (
                <article
                  key={ev._id || idx}
                  data-event-card={idx}
                  className="group relative aspect-[10/14] w-[82%] shrink-0 snap-start overflow-hidden rounded-[26px] border border-white/25 bg-[#071a34] shadow-[0_12px_28px_-10px_rgba(6,21,41,0.2)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#7cc4fa]/60 hover:shadow-[0_18px_36px_-10px_rgba(36,145,228,0.28)] sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-72px)/4)]"
                >
                  {/* Ambient Full-Bleed Sapphire Poster Backdrop */}
                  {useNextImg ? (
                    <Image
                      src={ev.image}
                      alt=""
                      aria-hidden="true"
                      fill
                      loading="eager"
                      sizes="240px"
                      className={`pointer-events-none scale-125 object-cover blur-2xl saturate-125 ${
                        isBanner ? "opacity-30 brightness-75" : "opacity-75 brightness-90"
                      }`}
                    />
                  ) : (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ev.image}
                        alt=""
                        aria-hidden="true"
                        loading="eager"
                        className={`pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover blur-2xl saturate-125 ${
                          isBanner ? "opacity-30 brightness-75" : "opacity-75 brightness-90"
                        }`}
                      />
                    </>
                  )}

                  {isBanner ? (
                    <>
                      {/* Split-Header Editorial Card for Extra-Wide Horizontal Webinar Banners (Flush Top Banner + Structured Lower Body) */}
                      <div className="pointer-events-none relative z-10 flex h-full flex-col">
                        <div className="relative aspect-[14/10] w-full shrink-0 overflow-hidden bg-[#071b37]">
                          {useNextImg ? (
                            <Image
                              src={ev.image}
                              alt={ev.title}
                              fill
                              loading="eager"
                              data-event-poster={idx}
                              onLoad={(e) => markOrientation(idx, e.currentTarget)}
                              sizes="(max-width: 640px) 84vw, (max-width: 1024px) 50vw, 310px"
                              className="bg-[#071b37] object-contain object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                            />
                          ) : (
                            <>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={ev.image}
                                alt={ev.title}
                                loading="eager"
                                data-event-poster={idx}
                                onLoad={(e) => markOrientation(idx, e.currentTarget)}
                                className="h-full w-full bg-[#071b37] object-contain object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                              />
                            </>
                          )}
                          <div
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#071b37] to-transparent"
                          />
                        </div>

                        <div className="flex flex-1 flex-col items-center justify-center bg-gradient-to-b from-[#071b37] via-[#061830] to-[#051326] px-5 pb-4 pt-3 text-center text-white">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7cc4fa]/25 bg-[#2491e4]/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8fd0ff]">
                            HHC Webinar Archive
                          </span>

                          {metaLine && (
                            <p className="mt-3 truncate text-[11px] font-medium tracking-wide text-[#cbe5ff]">
                              {metaLine}
                            </p>
                          )}

                          <h3 className="mt-1 line-clamp-2 text-[17px] font-bold leading-snug tracking-tight text-white">
                            {ev.title}
                          </h3>

                          <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-slate-300/90">
                            Tap card to view full flyer
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Flush-Top Poster Zone (Portrait & Square Flyers) */}
                      <div
                        style={
                          isPortrait
                            ? {
                                maskImage:
                                  "linear-gradient(to bottom, rgba(0,0,0,1) 82%, rgba(0,0,0,0) 100%)",
                                WebkitMaskImage:
                                  "linear-gradient(to bottom, rgba(0,0,0,1) 82%, rgba(0,0,0,0) 100%)",
                              }
                            : undefined
                        }
                        className={`pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden ${
                          isPortrait ? "h-[82%]" : "h-[78%]"
                        }`}
                      >
                        {useNextImg ? (
                          <Image
                            src={ev.image}
                            alt={ev.title}
                            fill
                            loading="eager"
                            data-event-poster={idx}
                            onLoad={(e) => markOrientation(idx, e.currentTarget)}
                            sizes="(max-width: 640px) 84vw, (max-width: 1024px) 50vw, 310px"
                            className={`transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                              isPortrait
                                ? "object-cover object-top"
                                : "object-contain object-top"
                            }`}
                          />
                        ) : (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={ev.image}
                              alt={ev.title}
                              loading="eager"
                              data-event-poster={idx}
                              onLoad={(e) => markOrientation(idx, e.currentTarget)}
                              className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                                isPortrait
                                  ? "object-cover object-top"
                                  : "object-contain object-top"
                              }`}
                            />
                          </>
                        )}
                      </div>

                      {/* Smooth Progressive Bottom Blur Layer (confined cleanly below the poster display zone) */}
                      <div
                        aria-hidden="true"
                        style={{
                          maskImage:
                            "linear-gradient(to top, rgba(0,0,0,1) 18%, rgba(0,0,0,0.82) 24%, rgba(0,0,0,0) 31%)",
                          WebkitMaskImage:
                            "linear-gradient(to top, rgba(0,0,0,1) 18%, rgba(0,0,0,0.82) 24%, rgba(0,0,0,0) 31%)",
                        }}
                        className="pointer-events-none absolute inset-0 z-10 backdrop-blur-md"
                      />

                      {/* Compact Atmospheric Bottom Scrim Behind Footer Text Only */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[32%] bg-gradient-to-t from-[#061830] via-[#061830]/92 to-transparent"
                      />

                      {/* Compact Centered Footer Text Only (Date/Venue + Event Title) */}
                      <div className="pointer-events-none relative z-20 flex h-full flex-col justify-end px-4 pb-4 text-center text-white">
                        {metaLine && (
                          <p className="truncate text-[11px] font-medium tracking-wide text-[#cbe5ff]">
                            {metaLine}
                          </p>
                        )}

                        <h3 className="mt-1 line-clamp-2 text-[15px] font-bold leading-snug tracking-tight text-white sm:text-base">
                          {ev.title}
                        </h3>
                      </div>
                    </>
                  )}

                  {/* Full-Card Trigger to Open Uncropped Event Poster Lightbox */}
                  <button
                    type="button"
                    aria-label={`View full poster for ${ev.title}`}
                    onClick={() => setActiveIdx(idx)}
                    className="absolute inset-0 z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7cc4fa]"
                  />

                  {/* Top-Right Corner Explore Button */}
                  <Link
                    href="/master-classes"
                    aria-label={`Explore ${ev.title}`}
                    className="absolute right-3 top-3 z-30 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-[#061830]/80 text-white backdrop-blur-md shadow-[0_8px_20px_rgba(6,21,41,0.28)] transition-all duration-300 hover:scale-105 hover:border-[#7cc4fa] hover:bg-[#2491e4] group-hover:border-[#7cc4fa] group-hover:bg-[#2491e4]"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </article>
              );
            })}
          </div>

          {/* Clean Centered Pagination Dots Only */}
          {scrollState.totalPages > 1 && (
            <div className="mt-2 flex items-center justify-center">
              {scrollState.totalPages <= 10 ? (
                <div
                  className="flex items-center gap-1.5"
                  role="tablist"
                  aria-label="Event carousel pages"
                >
                  {Array.from({ length: scrollState.totalPages }).map((_, p) => {
                    const isActive = p === scrollState.page;
                    return (
                      <button
                        key={p}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Show events page ${p + 1}`}
                        onClick={() => scrollToPage(p)}
                        className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                          isActive
                            ? "w-7 bg-[#2491e4]"
                            : "w-2 bg-[#0b3b6e]/20 hover:bg-[#0b3b6e]/45"
                        }`}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="h-[3px] w-36 overflow-hidden rounded-full bg-[#0b3b6e]/15">
                  <div
                    className="h-full rounded-full bg-[#2491e4] transition-all duration-300"
                    style={{
                      width: `${((scrollState.page + 1) / scrollState.totalPages) * 100}%`,
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </ScrollRevealSection>

      {/* Full-Resolution Uncropped Event Flyer Lightbox */}
      <Dialog
        open={Boolean(activeEvent)}
        onOpenChange={(open) => !open && setActiveIdx(null)}
      >
        <DialogContent
          hideClose
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              stepModal(-1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              stepModal(1);
            }
          }}
          className="flex max-h-[92vh] w-[94vw] max-w-4xl flex-col gap-0 overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#071c3a] via-[#041126] to-[#020814] p-0 text-white shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
        >
          {activeEvent && (
            <>
              <DialogHeader className="shrink-0 space-y-0 border-b border-white/10 bg-white/[0.03] px-5 py-3.5 text-left sm:px-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                    <DialogTitle className="line-clamp-1 font-serif text-base font-bold leading-snug tracking-tight text-white sm:text-xl">
                      {activeEvent.title}
                    </DialogTitle>
                    <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-[#7cc4fa]/30 bg-[#2491e4]/20 px-3 text-[11px] font-semibold leading-none tracking-wide text-[#7cc4fa]">
                      <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {(activeIdx ?? 0) + 1} / {totalCount}
                      </span>
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <Link
                      href="/master-classes"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-[11px] font-semibold leading-none uppercase tracking-[0.12em] text-white/95 backdrop-blur-sm transition hover:border-[#7cc4fa] hover:bg-[#2491e4]"
                    >
                      <span>Masterclasses</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                    </Link>

                    <DialogClose
                      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/95 backdrop-blur-md transition hover:border-[#7cc4fa] hover:bg-[#2491e4] focus:outline-none focus:ring-2 focus:ring-[#7cc4fa]"
                      aria-label="Close event modal"
                    >
                      <X className="h-4 w-4" />
                    </DialogClose>
                  </div>
                </div>
                <DialogDescription className="sr-only">
                  Event flyer {(activeIdx ?? 0) + 1} of {totalCount}
                  {activeMeta ? ` · ${activeMeta}` : ""}
                </DialogDescription>
              </DialogHeader>

              {/* Center Uncropped Flyer Theater Stage */}
              <div className="relative flex h-[54vh] min-h-[300px] w-full shrink-0 items-center justify-center overflow-hidden bg-[#020917] sm:h-[62vh]">
                {canUseNextImage(activeEvent.image) ? (
                  <Image
                    src={activeEvent.image}
                    alt=""
                    aria-hidden="true"
                    fill
                    sizes="320px"
                    className="pointer-events-none scale-110 object-cover opacity-35 blur-2xl brightness-75 saturate-125"
                  />
                ) : (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeEvent.image}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl brightness-75 saturate-125"
                    />
                  </>
                )}

                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(2,8,20,0.72)_100%)]" />

                <div className="relative z-10 h-full w-full p-4 sm:p-6">
                  <div className="relative h-full w-full">
                    {canUseNextImage(activeEvent.image) ? (
                      <Image
                        src={activeEvent.image}
                        alt={activeEvent.title}
                        fill
                        sizes="(max-width: 1024px) 92vw, 880px"
                        className="object-contain drop-shadow-[0_22px_50px_rgba(0,0,0,0.85)]"
                      />
                    ) : (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeEvent.image}
                          alt={activeEvent.title}
                          className="h-full w-full rounded-xl object-contain drop-shadow-[0_22px_50px_rgba(0,0,0,0.85)]"
                        />
                      </>
                    )}
                  </div>
                </div>

                {totalCount > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous event"
                      onClick={() => stepModal(-1)}
                      className="absolute left-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#061529]/75 text-white backdrop-blur-md transition hover:border-[#7cc4fa] hover:bg-[#2491e4] focus:outline-none focus:ring-2 focus:ring-[#7cc4fa]"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next event"
                      onClick={() => stepModal(1)}
                      className="absolute right-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#061529]/75 text-white backdrop-blur-md transition hover:border-[#7cc4fa] hover:bg-[#2491e4] focus:outline-none focus:ring-2 focus:ring-[#7cc4fa]"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {activeMeta && (
                <div className="shrink-0 border-t border-white/10 bg-white/[0.02] px-5 py-3 text-center text-xs font-medium text-[#cbe5ff] sm:text-sm">
                  {activeMeta}
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
