"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Newspaper,
  X,
} from "lucide-react";
import { SectionBadge } from "@/components/public/SectionUi";
import { ScrollRevealSection } from "@/components/animations/HospitalityMotion";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const MEDIA_COVERAGES = [
  {
    id: "m1",
    image: "/uploads/legacy/media/m1.jpg",
    breadcrumb: "Press / Amar Ujala · BOTT / Chapter Launch",
    outlet: "Amar Ujala · BOTT India",
    location: "Ghaziabad · New Delhi",
    title: "HHC Has Launched Ghaziabad Chapter",
    url: "https://bottindia.com/happy-hotelier-club-hhc-launched-their-ghaziabad-chapter/",
    excerpt:
      "Coverage in Amar Ujala, Krishna Ujjala, and BOTT highlighting Happy Hotelier Club's formal chapter launch uniting Delhi-NCR hospitality leaders.",
  },
  {
    id: "m2",
    image: "/uploads/legacy/media/m2.jpg",
    breadcrumb: "Press / Business of Travel Trade / Feature",
    outlet: "Business of Travel Trade",
    location: "New Delhi",
    title: "Lead Like a Woman · HHC Leadership Feature",
    url: "https://bottindia.com/wp-content/uploads/2023/03/BOTT-Magazine-March-2023.pdf",
    excerpt:
      "BOTT special feature profiling HHC Director Tarandeep on building supportive SOPs and inclusive leadership pathways in Indian hospitality.",
  },
  {
    id: "m3",
    image: "/uploads/legacy/media/m3.jpg",
    breadcrumb: "Press / TZP Magazine / Event Coverage",
    outlet: "TZP Magazine",
    location: "New Delhi · Aerocity",
    title: "HHC Organized First Hospitality Bounceback Run at Aerocity",
    url: "https://www.magzter.com/stories/lifestyle/Taare-Zameen-Par/HHC-HAPPY-HOTELIER-CLUB-ORGANIZED-THE-FIRST-EVER-HOSPITALITY-BOUNCEBACK-RUN-FOR-THE-HOSPITALITY-INDUSTRY-AT-AEROCITY",
    excerpt:
      "Editorial spotlight in Taare Zameen Par Magazine covering 1,200+ hospitality professionals running together at Worldmark 2, Aerocity.",
  },
  {
    id: "m4",
    image: "/uploads/legacy/media/m4.jpg",
    breadcrumb: "Press / Hotel Business Review / Journal",
    outlet: "Hotel Business Review",
    location: "New Delhi",
    title: "HHC Organized Hospitality Bounceback Run",
    url: "https://issuu.com/hotelbusinessreview/docs/hbr_sept-oct_22",
    excerpt:
      "Hammer Hotel Business Review article detailing HHC's World Tourism Day initiative in association with Ladli Foundation and GMR Aerocity.",
  },
  {
    id: "m6",
    image: "/uploads/legacy/media/m6.jpg",
    breadcrumb: "Press / ET HospitalityWorld / Exclusive",
    outlet: "ET HospitalityWorld",
    location: "New Delhi",
    title: "After a Successful Debut In Delhi, HHC Plans 'Bounceback' Events In Other Cities",
    url: "https://hospitality.economictimes.indiatimes.com/news/hotels/after-a-successful-debut-in-delhi-hhc-plans-bounceback-events-in-other-cities/94833361",
    excerpt:
      "Exclusive feature from The Economic Times HospitalityWorld covering the Aerocity Hospitality Bounceback Run and national expansion.",
  },
  {
    id: "m8",
    image: "/uploads/legacy/media/m8.jpg",
    breadcrumb: "Press / Business of Travel Trade / Spotlight",
    outlet: "Business of Travel Trade",
    location: "New Delhi",
    title: "Business of Travel Trade Spotlight",
    url: "https://bottindia.com/hhc-happy-hotelier-club-organized-the-first-ever-hospitality-bounceback-run/",
    excerpt:
      "Hospitality trade feature highlighting Happy Hotelier Club's collaborative network for hoteliers, chefs, and travel leaders.",
  },
  {
    id: "m7",
    image: "/uploads/legacy/media/m7.jpg",
    breadcrumb: "Press / GlobalSpa / Hotels",
    outlet: "GlobalSpa",
    location: "New Delhi",
    title: "Happy Hotelier Club Organized the First Ever Hospitality Bounceback Run",
    excerpt:
      "GlobalSpa magazine coverage featuring over a thousand hospitality professionals warming up ahead of the Aerocity Hospitality Bounceback Run.",
  },
  {
    id: "m5",
    image: "/uploads/legacy/media/m5.jpg",
    breadcrumb: "Press / NewsMobile / Cityscape",
    outlet: "NewsMobile",
    location: "New Delhi · Oct 14, 2022",
    title: "HHC Organises First Hospitality Bounceback Run For Hospitality Industry",
    excerpt:
      "By News Mobile State Bureau: spotlighting Happy Hotelier Club's inaugural bounceback run across Worldmark Aerocity, New Delhi.",
  },
  {
    id: "m9",
    image: "/uploads/legacy/media/m9.jpg",
    breadcrumb: "Press / Dilli News 7 / Event Preview",
    outlet: "Dilli News 7",
    location: "New Delhi · Sept 24, 2022",
    title: "HHC's Hospitality Run on 25th September",
    excerpt:
      "Print coverage in Dilli News 7 previewing 50+ general managers, tourism boards, and 1,000+ hoteliers joining the 7.5 km Aerocity run.",
  },
  {
    id: "m10",
    image: "/uploads/legacy/media/m10.jpg",
    breadcrumb: "Press / Delhi Uptodate / Print Daily",
    outlet: "Delhi Uptodate",
    location: "New Delhi · Sept 9, 2022",
    title: "You can also take part in the ongoing marathon in Aerocity.",
    excerpt:
      "Delhi Uptodate newspaper article from Pride Plaza Hotel Aerocity introducing HHC's 1.5 km loop marathon supporting women empowerment.",
  },
];

export default function MediaCoveragesSection() {
  const trackRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(null);
  const [scrollState, setScrollState] = useState({
    page: 0,
    totalPages: Math.ceil(MEDIA_COVERAGES.length / 4),
    perView: 4,
  });

  const totalCount = MEDIA_COVERAGES.length;

  const measureCarousel = useCallback(() => {
    const track = trackRef.current;
    if (!track || totalCount === 0) return;

    const firstCard = track.querySelector("[data-media-card]");
    const cardW = firstCard ? firstCard.getBoundingClientRect().width : 286;
    const stepW = Math.max(1, cardW + 24);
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
        `[data-media-card="${cardIndex}"]`
      );
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const destLeft =
        wrappedPage === totalPages - 1
          ? maxScroll
          : Math.min(maxScroll, targetCard ? targetCard.offsetLeft : 0);

      track.scrollTo({ left: destLeft, behavior: "smooth" });
      setScrollState((prev) => ({ ...prev, page: wrappedPage }));
    },
    [scrollState, totalCount]
  );

  const stepModal = useCallback(
    (delta) => {
      if (activeIdx === null) return;
      setActiveIdx((prev) =>
        prev === null ? null : (prev + delta + totalCount) % totalCount
      );
    },
    [activeIdx, totalCount]
  );

  const activeItem = activeIdx !== null ? MEDIA_COVERAGES[activeIdx] : null;

  return (
    <section
      id="media-coverages-section"
      data-media-coverages-section
      className="bg-texture-light border-t border-slate-200/80 py-[60px]"
    >
      <ScrollRevealSection className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="flex flex-wrap items-end justify-between gap-4"
          data-reveal
        >
          <div>
            <SectionBadge>In The Press</SectionBadge>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#061529] sm:text-5xl">
              Our Media Coverages
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Recognized across national publications, trade magazines, and
              hospitality media networks across India.
            </p>
          </div>

          {scrollState.totalPages > 1 && (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                data-media-prev
                aria-label="Previous media coverages"
                onClick={() => scrollToPage(scrollState.page - 1)}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#0b3b6e]/15 bg-white text-[#061529] shadow-xs transition hover:border-[#2491e4] hover:bg-[#2491e4] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2491e4]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                data-media-next
                aria-label="Next media coverages"
                onClick={() => scrollToPage(scrollState.page + 1)}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#0b3b6e]/15 bg-white text-[#061529] shadow-xs transition hover:border-[#2491e4] hover:bg-[#2491e4] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2491e4]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Editorial News-Article Style Press Coverage Cards (Matching Newspaper Card Reference) */}
        <div data-reveal>
          <div
            ref={trackRef}
            data-media-track
            onScroll={measureCarousel}
            className="relative mt-6 -mb-6 flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pt-3 pb-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {MEDIA_COVERAGES.map((item, idx) => (
              <article
                key={item.id}
                data-media-card={idx}
                className="group flex w-[82%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_28px_-14px_rgba(6,21,41,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-[#2491e4]/45 hover:shadow-[0_18px_38px_-12px_rgba(36,145,228,0.2)] sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-72px)/4)]"
              >
                <button
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`View press clipping: ${item.title}`}
                  className="block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2491e4]"
                >
                  {/* Press Clipping Image Only */}
                  <div className="relative aspect-square w-full overflow-hidden bg-white p-2.5">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      loading="eager"
                      sizes="(max-width: 640px) 84vw, (max-width: 1024px) 50vw, 310px"
                      className="object-contain p-1.5 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                </button>

                {/* Read Article Footer Button Row */}
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-media-article-link={idx}
                    aria-label={`Read original article: ${item.title}`}
                    className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 bg-white px-4 py-3.5 text-sm font-bold text-[#0f172a] transition-colors hover:bg-sky-50/60 hover:text-[#2491e4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2491e4]"
                  >
                    <span>Read Article</span>
                    <ExternalLink className="h-4 w-4 text-slate-600 transition-colors group-hover:text-[#2491e4]" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`View print clipping: ${item.title}`}
                    className="mt-auto flex w-full cursor-pointer items-center justify-between gap-2 border-t border-slate-100 bg-white px-4 py-3.5 text-left text-sm font-bold text-[#0f172a] transition-colors hover:bg-sky-50/60 hover:text-[#2491e4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2491e4]"
                  >
                    <span>View Clipping</span>
                    <Newspaper className="h-4 w-4 text-slate-600 transition-colors group-hover:text-[#2491e4]" />
                  </button>
                )}
              </article>
            ))}
          </div>

          {scrollState.totalPages > 1 && (
            <div className="mt-2 flex items-center justify-center">
              <div
                className="flex items-center gap-1.5"
                role="tablist"
                aria-label="Media coverages pages"
              >
                {Array.from({ length: scrollState.totalPages }).map((_, p) => {
                  const isActive = p === scrollState.page;
                  return (
                    <button
                      key={p}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show media page ${p + 1}`}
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
            </div>
          )}
        </div>
      </ScrollRevealSection>

      {/* Press Clipping High-Resolution Lightbox Modal */}
      <Dialog
        open={Boolean(activeItem)}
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
          {activeItem && (
            <>
              <DialogHeader className="shrink-0 space-y-0 border-b border-white/10 bg-white/[0.03] px-5 py-3.5 text-left sm:px-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                    <DialogTitle className="line-clamp-1 font-serif text-base font-bold leading-snug tracking-tight text-white sm:text-xl">
                      {activeItem.title}
                    </DialogTitle>
                    <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-[#7cc4fa]/30 bg-[#2491e4]/20 px-3 text-[11px] font-semibold leading-none tracking-wide text-[#7cc4fa]">
                      <Newspaper className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {(activeIdx ?? 0) + 1} / {totalCount}
                      </span>
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {activeItem.url && (
                      <a
                        href={activeItem.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#7cc4fa]/40 bg-[#2491e4]/25 px-3.5 text-xs font-semibold text-white transition hover:border-[#7cc4fa] hover:bg-[#2491e4] focus:outline-none focus:ring-2 focus:ring-[#7cc4fa]"
                      >
                        <span>Open Article</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <DialogClose
                      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/95 backdrop-blur-md transition hover:border-[#7cc4fa] hover:bg-[#2491e4] focus:outline-none focus:ring-2 focus:ring-[#7cc4fa]"
                      aria-label="Close press modal"
                    >
                      <X className="h-4 w-4" />
                    </DialogClose>
                  </div>
                </div>
                <DialogDescription className="sr-only">
                  {activeItem.outlet} — {activeItem.title}
                </DialogDescription>
              </DialogHeader>

              <div className="relative flex h-[54vh] min-h-[300px] w-full shrink-0 items-center justify-center overflow-hidden bg-[#020917] sm:h-[62vh]">
                <Image
                  src={activeItem.image}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="320px"
                  className="pointer-events-none scale-110 object-cover opacity-30 blur-2xl brightness-75 saturate-125"
                />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(2,8,20,0.72)_100%)]" />

                <div className="relative z-10 h-full w-full p-4 sm:p-6">
                  <div className="relative h-full w-full">
                    <Image
                      src={activeItem.image}
                      alt={activeItem.title}
                      fill
                      sizes="(max-width: 1024px) 92vw, 880px"
                      className="object-contain drop-shadow-[0_22px_50px_rgba(0,0,0,0.85)]"
                    />
                  </div>
                </div>

                {totalCount > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous press clipping"
                      onClick={() => stepModal(-1)}
                      className="absolute left-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#061529]/75 text-white backdrop-blur-md transition hover:border-[#7cc4fa] hover:bg-[#2491e4] focus:outline-none focus:ring-2 focus:ring-[#7cc4fa]"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next press clipping"
                      onClick={() => stepModal(1)}
                      className="absolute right-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#061529]/75 text-white backdrop-blur-md transition hover:border-[#7cc4fa] hover:bg-[#2491e4] focus:outline-none focus:ring-2 focus:ring-[#7cc4fa]"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="shrink-0 border-t border-white/10 bg-white/[0.02] px-5 py-3 text-center text-xs font-medium text-[#cbe5ff] sm:text-sm">
                {activeItem.outlet} · {activeItem.location}
                {!activeItem.url && " · Print Edition Archive"}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
