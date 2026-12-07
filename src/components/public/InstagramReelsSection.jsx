"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Film,
  Heart,
  Instagram,
  MessageCircle,
  Send,
} from "lucide-react";
import { SectionBadge } from "@/components/public/SectionUi";
import { ScrollRevealSection } from "@/components/animations/HospitalityMotion";

function isDirectVideoFile(raw = "") {
  return /\.(mp4|webm|mov)(\?|$)/i.test(String(raw || "").trim());
}

function extractReelCode(raw = "") {
  const clean = String(raw || "").trim();
  if (!clean) return "";
  const match = clean.match(/instagram\.com\/(?:reel|p|tv)\/([^/?#]+)/i);
  if (match?.[1]) return match[1];
  return clean.replace(/^\/+|\/+$/g, "");
}

function ReelVideoCard({ item, index, handleLabel }) {
  const videoRef = useRef(null);
  const [embedLoaded, setEmbedLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <article
      data-reel-card={index}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative flex w-[80%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-slate-200/95 bg-white shadow-[0_12px_28px_-14px_rgba(6,21,41,0.12)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#d6249f]/45 hover:shadow-[0_18px_38px_-12px_rgba(214,36,159,0.2)] sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-72px)/4)]"
    >
      {/* Authentic Light Instagram Header Row */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-white px-3 py-2.5">
        <a
          href={item.reelHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-w-0 items-center gap-2"
        >
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] p-[1.5px]">
            <span className="flex h-full w-full items-center justify-center rounded-full bg-white text-[8px] font-extrabold tracking-tight text-[#0b3b6e]">
              HHC
            </span>
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold leading-tight text-[#0f172a]">
              {handleLabel}
            </p>
            <p className="truncate text-[9.5px] font-medium text-slate-400">
              Instagram Reels
            </p>
          </div>
        </a>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[9.5px] font-semibold text-slate-600">
          <Film className="h-2.5 w-2.5 text-[#d6249f]" />
          <span>Reel</span>
        </span>
      </div>

      {/* Video Stage: Native <video> hover autoplay when MP4 URL present, or seamless scaled IG embed */}
      <div className="relative h-[305px] w-full overflow-hidden bg-black">
        {item.videoSrc ? (
          <>
            <video
              ref={videoRef}
              src={item.videoSrc}
              poster={item.thumbnail || undefined}
              muted
              loop
              playsInline
              preload="metadata"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            {!isHovered && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/15 transition-opacity"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-[#0f172a] shadow-lg backdrop-blur-sm">
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-current">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </span>
            )}
          </>
        ) : (
          <>
            {!embedLoaded && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-b from-slate-100 via-slate-200 to-slate-100"
              />
            )}
            <iframe
              src={`https://www.instagram.com/reel/${item.code}/embed/`}
              title={item.caption || `HHC Instagram Reel ${index + 1}`}
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
              onLoad={() => setEmbedLoaded(true)}
              className="relative z-10 block h-[600px] w-[103%] max-w-none -ml-[1.5%] -mt-[56px] border-0 bg-transparent transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </>
        )}
      </div>

      {/* Authentic Light Instagram Bottom Action Footer */}
      <div className="bg-white px-3.5 py-3 text-[#0f172a]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-slate-700" aria-hidden="true">
            <Heart className="h-4 w-4 transition-colors group-hover:text-[#e1306c]" />
            <MessageCircle className="h-4 w-4 transition-colors group-hover:text-[#2491e4]" />
            <Send className="h-4 w-4 transition-colors group-hover:text-[#0f172a]" />
          </div>
          <Bookmark className="h-4 w-4 text-slate-600" aria-hidden="true" />
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
          <p className="truncate text-[11px] font-medium text-slate-500">
            Watch on Instagram
          </p>
          <a
            href={item.reelHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] font-bold text-[#0f172a] transition hover:bg-gradient-to-r hover:from-[#f09433] hover:via-[#dc2743] hover:to-[#bc1888] hover:text-white"
          >
            <span>Open Reel</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>
    </article>
  );
}

export default function InstagramReelsSection({
  reels = [],
  instagramUrl = "https://www.instagram.com/_happyhotelierclub/",
  handleLabel = "@_happyhotelierclub",
}) {
  const items = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const r of reels || []) {
      const rawUrl = String(r?.embedUrl || r?.url || r?.code || "").trim();
      const videoSrc = String(r?.videoUrl || (isDirectVideoFile(rawUrl) ? rawUrl : "")).trim();
      const code = videoSrc ? "" : extractReelCode(rawUrl);
      const dedupeKey = videoSrc || code;
      if (!dedupeKey || seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      list.push({
        id: String(r?._id || dedupeKey),
        code,
        videoSrc,
        thumbnail: String(r?.thumbnail || "").trim(),
        caption: String(r?.caption || "").trim(),
        reelHref: videoSrc
          ? instagramUrl
          : `https://www.instagram.com/reel/${code}/`,
      });
    }
    return list;
  }, [reels, instagramUrl]);

  const trackRef = useRef(null);
  const [scrollState, setScrollState] = useState({
    page: 0,
    totalPages: Math.max(1, Math.ceil(items.length / 4)),
    perView: 4,
  });

  const totalCount = items.length;

  const measureCarousel = useCallback(() => {
    const track = trackRef.current;
    if (!track || totalCount === 0) return;

    const firstCard = track.querySelector("[data-reel-card]");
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
      const targetCard = track.querySelector(`[data-reel-card="${cardIndex}"]`);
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

  if (!totalCount) return null;

  return (
    <section
      id="instagram-reels-section"
      data-instagram-section
      className="border-t border-slate-200/80 bg-white py-[60px]"
    >
      <ScrollRevealSection className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Split Header Matching Events & Press Sections + Follow Handle CTA */}
        <div
          className="flex flex-wrap items-end justify-between gap-4"
          data-reveal
        >
          <div>
            <SectionBadge>Social Reels</SectionBadge>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#061529] sm:text-5xl">
              Follow Us On Instagram
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-600 sm:text-base">
              Quick leadership moments, summit highlights, and member voices
              from our hospitality community.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {scrollState.totalPages > 1 && (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  data-instagram-prev
                  aria-label="Previous Instagram reels"
                  onClick={() => scrollToPage(scrollState.page - 1)}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#0b3b6e]/15 bg-white text-[#061529] shadow-xs transition hover:border-[#2491e4] hover:bg-[#2491e4] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2491e4]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  data-instagram-next
                  aria-label="Next Instagram reels"
                  onClick={() => scrollToPage(scrollState.page + 1)}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#0b3b6e]/15 bg-white text-[#061529] shadow-xs transition hover:border-[#2491e4] hover:bg-[#2491e4] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2491e4]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#0b3b6e]/15 bg-white px-4 py-2.5 text-xs font-semibold tracking-[0.06em] text-[#061529] shadow-xs transition hover:border-[#d6249f]/45 hover:bg-gradient-to-r hover:from-[#f09433]/10 hover:via-[#dc2743]/10 hover:to-[#bc1888]/10 hover:text-[#b91c68]"
            >
              <Instagram className="h-4 w-4 text-[#d6249f]" />
              <span>{handleLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Light Authentic 4-Column Instagram Reel Carousel */}
        <div data-reveal>
          <div
            ref={trackRef}
            data-instagram-track
            onScroll={measureCarousel}
            className="relative mt-7 -mb-6 flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pt-3 pb-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {items.map((item, idx) => (
              <ReelVideoCard
                key={item.id}
                item={item}
                index={idx}
                handleLabel={handleLabel}
              />
            ))}
          </div>

          {scrollState.totalPages > 1 && (
            <div className="mt-2 flex items-center justify-center">
              <div
                className="flex items-center gap-1.5"
                role="tablist"
                aria-label="Instagram reels pages"
              >
                {Array.from({ length: scrollState.totalPages }).map((_, p) => {
                  const isActive = p === scrollState.page;
                  return (
                    <button
                      key={p}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show Instagram reels page ${p + 1}`}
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
    </section>
  );
}
