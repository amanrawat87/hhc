"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Images,
  X,
} from "lucide-react";
import { ActionButton, SectionBadge } from "@/components/public/SectionUi";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Two mirrored 7-tile interlocking Bento bricks across 4 cols x 7 rows (28 cells per brick, 0 holes on desktop;
// Each brick's hero tile spans 2 cols on mobile so mobile 2-col grids stay balanced without orphans).
const MOMENTS_BENTO_BRICKS = [
  // Brick A: Left-Top 2x4 Hero
  [
    "col-span-2 aspect-[16/10] sm:col-span-2 lg:col-start-1 lg:col-span-2 lg:row-start-1 lg:row-span-4 lg:aspect-auto",
    "lg:col-start-3 lg:row-start-1 lg:row-span-3",
    "lg:col-start-4 lg:row-start-5 lg:row-span-3",
    "lg:col-start-3 lg:row-start-4 lg:row-span-4",
    "lg:col-start-4 lg:row-start-1 lg:row-span-4",
    "lg:col-start-1 lg:row-start-5 lg:row-span-3",
    "lg:col-start-2 lg:row-start-5 lg:row-span-3",
  ],
  // Brick B: Right-Bottom 2x4 Mirrored Hero
  [
    "col-span-2 aspect-[16/10] sm:col-span-2 lg:col-start-3 lg:col-span-2 lg:row-start-4 lg:row-span-4 lg:aspect-auto",
    "lg:col-start-1 lg:row-start-1 lg:row-span-4",
    "lg:col-start-2 lg:row-start-1 lg:row-span-3",
    "lg:col-start-3 lg:row-start-1 lg:row-span-3",
    "lg:col-start-4 lg:row-start-1 lg:row-span-3",
    "lg:col-start-1 lg:row-start-5 lg:row-span-3",
    "lg:col-start-2 lg:row-start-4 lg:row-span-4",
  ],
];

function formatAlbumTitle(rawTitle = "") {
  const clean = String(rawTitle || "").trim();
  if (!clean) return "Community Moment";
  if (/^latest images$/i.test(clean)) return "Latest Highlights";
  return clean;
}

function buildCuratedBentoTiles(moments = [], maxTiles = 14) {
  const validAlbums = (moments || []).filter(
    (m) => Array.isArray(m?.photos) && m.photos.length > 0
  );
  if (!validAlbums.length) return [];

  const picked = [];
  const usedUrls = new Set();

  const tryAdd = (album, photoIdx) => {
    const photo = album.photos?.[photoIdx];
    const src = photo?.image || photo;
    if (!src || usedUrls.has(src)) return false;
    usedUrls.add(src);
    const tileIndex = picked.length;
    picked.push({
      id: `${album._id || album.title}-${photoIdx}`,
      album,
      albumTitle: formatAlbumTitle(album.title),
      photoCount: album.photos.length,
      src,
      photoIdx,
      isHero: tileIndex % 7 === 0,
    });
    return true;
  };

  // Pass 1: lead cover from every active album
  for (const album of validAlbums) {
    if (picked.length >= maxTiles) break;
    tryAdd(album, 0);
  }

  // Pass 2+: additional event photos from photo-rich live-event albums (skip extra flyer albums)
  const eventAlbums = validAlbums.filter(
    (a) => !/online session/i.test(a.title || "")
  );
  const photoPool = eventAlbums.length ? eventAlbums : validAlbums;
  let passIdx = 1;

  while (picked.length < maxTiles && passIdx < 10) {
    let addedAny = false;
    for (const album of photoPool) {
      if (picked.length >= maxTiles) break;
      if (tryAdd(album, passIdx)) {
        addedAny = true;
      }
    }
    if (!addedAny) break;
    passIdx += 1;
  }

  return picked;
}

function canUseNextImage(src = "") {
  return (
    typeof src === "string" &&
    (src.startsWith("/") ||
      /^https:\/\/(res\.cloudinary\.com|i\.ytimg\.com)\//i.test(src))
  );
}

export default function HappyMomentsBento({
  moments = [],
  maxTiles = 14,
  showGalleryButton = true,
  surface = "dark",
}) {
  const isLightSurface = surface === "light";
  const [activeTileId, setActiveTileId] = useState(null);
  const [lightboxState, setLightboxState] = useState(null);

  const tiles = useMemo(
    () => buildCuratedBentoTiles(moments, maxTiles),
    [moments, maxTiles]
  );

  if (!tiles.length) return null;

  const brickGroups = [];
  for (let i = 0; i < tiles.length; i += 7) {
    brickGroups.push(tiles.slice(i, i + 7));
  }

  const activeAlbum = lightboxState?.album || null;
  const activePhotos = activeAlbum?.photos || [];
  const activePhotoObj = activePhotos[lightboxState?.index || 0];
  const activePhotoSrc = activePhotoObj?.image || activePhotoObj || "";

  const stepPhoto = (delta) => {
    if (!lightboxState || activePhotos.length <= 1) return;
    setLightboxState((prev) => ({
      ...prev,
      index:
        (prev.index + delta + prev.album.photos.length) %
        prev.album.photos.length,
    }));
  };

  return (
    <section
      id="happy-moments-section"
      data-moments-section
      data-moments-surface={isLightSurface ? "light" : "dark"}
      className={
        isLightSurface
          ? "relative overflow-x-clip border-t border-slate-200/80 bg-white py-[60px] text-[#061529]"
          : "relative overflow-x-clip border-y border-white/10 bg-[#010613] py-[60px] text-white"
      }
      style={
        isLightSurface
          ? undefined
          : {
              backgroundColor: "#01040e",
              backgroundImage:
                "radial-gradient(ellipse at 52% 45%, rgba(2, 6, 18, 0.14) 0%, rgba(2, 6, 18, 0.72) 72%, rgba(1, 4, 14, 0.94) 100%), url('/uploads/moments-bg-glow.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
      }
    >
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionBadge light={!isLightSurface}>Community Highlights</SectionBadge>
            <h2
              className={`mt-2 text-3xl font-bold tracking-tight sm:text-5xl ${
                isLightSurface ? "text-[#061529]" : "text-white"
              }`}
            >
              Happy Moments
            </h2>
            <p
              className={`mt-2 max-w-2xl text-sm sm:text-base ${
                isLightSurface ? "text-slate-600" : "text-slate-300"
              }`}
            >
              Highlights from HHC marathons, high teas, cocktail mixers, and hospitality leadership meets across India.
            </p>
          </div>

          {showGalleryButton && (
            <ActionButton href="/photo-gallery" variant="heroGlass">
              Open Photo Gallery
            </ActionButton>
          )}
        </div>

        {/* Asymmetric Interlocking 14-Tile Bento Gallery */}
        <div className="mt-8 space-y-3.5">
          {brickGroups.map((group, bIdx) => {
            const slots = MOMENTS_BENTO_BRICKS[bIdx % MOMENTS_BENTO_BRICKS.length];
            const isFullBrick = group.length === 7;
            return (
              <div
                key={`moments-brick-${bIdx}`}
                data-moments-brick={bIdx}
                className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 lg:auto-rows-[68px]"
              >
                {group.map((tile, tIdx) => {
                  const globalIdx = bIdx * 7 + tIdx;
                  const slotClass = isFullBrick
                    ? slots[tIdx]
                    : `lg:row-span-3 ${
                        tIdx === group.length - 1 && group.length % 2 === 1
                          ? "col-span-2 sm:col-span-1"
                          : ""
                      }`;
                  const isHovered = activeTileId === tile.id;

                  return (
                    <article
                      key={tile.id}
                      data-moment-card={globalIdx}
                      data-moment-active={isHovered ? "true" : "false"}
                      tabIndex={0}
                      onMouseEnter={() => setActiveTileId(tile.id)}
                      onMouseLeave={() => setActiveTileId(null)}
                      onFocus={() => setActiveTileId(tile.id)}
                      onBlur={() =>
                        setActiveTileId((prev) => (prev === tile.id ? null : prev))
                      }
                      onClick={() =>
                        setLightboxState({
                          album: tile.album,
                          index: tile.photoIdx,
                        })
                      }
                      aria-label={`${tile.albumTitle} (${tile.photoCount} photos)`}
                      className={`group relative min-h-[195px] cursor-pointer overflow-hidden rounded-2xl border transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7cc4fa] sm:min-h-[220px] lg:min-h-0 ${
                        isLightSurface
                          ? "border-slate-200/80 bg-slate-100 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.16)] hover:border-[#2491e4]/60 hover:shadow-[0_20px_42px_-12px_rgba(36,145,228,0.28)]"
                          : "border-white/15 bg-gradient-to-br from-[#082247] to-[#031024] shadow-lg hover:border-[#7cc4fa]/55 hover:shadow-[0_20px_42px_-12px_rgba(36,145,228,0.35)]"
                      } ${slotClass}`}
                    >
                      {/* Full-Bleed Web-Optimized Moment Photo */}
                      {canUseNextImage(tile.src) ? (
                        <Image
                          src={tile.src}
                          alt={tile.albumTitle}
                          fill
                          sizes={
                            tile.isHero
                              ? "(max-width: 1024px) 100vw, 620px"
                              : "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 310px"
                          }
                          loading="eager"
                          decoding="sync"
                          className={`object-cover object-center transition-transform duration-500 ease-out ${
                            isHovered ? "scale-[1.06]" : "group-hover:scale-[1.06]"
                          }`}
                        />
                      ) : (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={tile.src}
                            alt={tile.albumTitle}
                            loading="eager"
                            decoding="sync"
                            className={`absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out ${
                              isHovered ? "scale-[1.06]" : "group-hover:scale-[1.06]"
                            }`}
                          />
                        </>
                      )}

                      {/* Smooth Atmospheric Scrim */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020a18]/92 via-[#041530]/28 to-transparent transition-opacity duration-300 group-hover:from-[#031026]/95"
                      />

                      {/* Top-Right Album Count */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-3 z-20 inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#041126]/85 px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-white/95 transition-colors group-hover:border-[#7cc4fa]/60 group-hover:bg-[#2491e4]"
                      >
                        <Images className="h-3 w-3" />
                        <span>{tile.photoCount}</span>
                      </span>

                      {/* Editorial Bento Caption */}
                      <div className="relative z-10 flex h-full flex-col justify-end p-4 sm:p-5">
                        <div className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5">
                          <div className="flex items-end justify-between gap-2">
                            <h3
                              className={`font-bold leading-snug text-white ${
                                tile.isHero
                                  ? "text-lg sm:text-2xl"
                                  : "text-sm sm:text-base lg:text-[17px]"
                              }`}
                            >
                              {tile.albumTitle}
                            </h3>

                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/30 bg-[#071a36]/85 text-white transition-all duration-300 group-hover:border-[#2491e4] group-hover:bg-[#2491e4]">
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Album Photo Lightbox Viewer */}
      <Dialog
        open={Boolean(activeAlbum)}
        onOpenChange={(open) => !open && setLightboxState(null)}
      >
        <DialogContent
          hideClose
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              stepPhoto(-1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              stepPhoto(1);
            }
          }}
          className="flex max-h-[92vh] w-[94vw] max-w-5xl flex-col gap-0 overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#071c3a] via-[#041126] to-[#020814] p-0 text-white shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
        >
          {activeAlbum && (
            <>
              <DialogHeader className="shrink-0 space-y-0 border-b border-white/10 bg-white/[0.03] px-5 py-3.5 text-left sm:px-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                    <DialogTitle className="font-serif text-lg font-bold leading-none tracking-tight text-white sm:text-xl">
                      {formatAlbumTitle(activeAlbum.title)}
                    </DialogTitle>
                    <span
                      data-lightbox-count
                      className="inline-flex h-7 items-center gap-1.5 rounded-full border border-[#7cc4fa]/30 bg-[#2491e4]/20 px-3 text-[11px] font-semibold leading-none tracking-wide text-[#7cc4fa]"
                    >
                      <Images className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {(lightboxState?.index || 0) + 1} / {activePhotos.length}
                      </span>
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <Link
                      href="/photo-gallery"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-[11px] font-semibold leading-none uppercase tracking-[0.12em] text-white/95 backdrop-blur-sm transition hover:border-[#7cc4fa] hover:bg-[#2491e4]"
                    >
                      <span>All Albums</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                    </Link>

                    <DialogClose
                      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/95 backdrop-blur-md transition hover:border-[#7cc4fa] hover:bg-[#2491e4] focus:outline-none focus:ring-2 focus:ring-[#7cc4fa]"
                      aria-label="Close modal"
                    >
                      <X className="h-4 w-4" />
                    </DialogClose>
                  </div>
                </div>
                <DialogDescription className="sr-only">
                  Photo {(lightboxState?.index || 0) + 1} of {activePhotos.length} in{" "}
                  {formatAlbumTitle(activeAlbum.title)}
                </DialogDescription>
              </DialogHeader>

              {/* Center Gallery Theater Stage */}
              <div className="relative flex h-[46vh] min-h-[260px] w-full shrink-0 items-center justify-center overflow-hidden bg-[#020917] sm:h-[56vh]">
                {activePhotoSrc && (
                  <>
                    {/* Subtle blurred ambient backing removes harsh black sidebars */}
                    {canUseNextImage(activePhotoSrc) ? (
                      <Image
                        src={activePhotoSrc}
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
                          src={activePhotoSrc}
                          alt=""
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl brightness-75 saturate-125"
                        />
                      </>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(2,8,20,0.72)_100%)]" />
                    <div className="relative z-10 h-full w-full p-3 sm:p-5">
                      <div className="relative h-full w-full">
                        {canUseNextImage(activePhotoSrc) ? (
                          <Image
                            src={activePhotoSrc}
                            alt={formatAlbumTitle(activeAlbum.title)}
                            fill
                            sizes="(max-width: 1024px) 92vw, 960px"
                            className="object-contain drop-shadow-[0_22px_50px_rgba(0,0,0,0.8)]"
                          />
                        ) : (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={activePhotoSrc}
                              alt={formatAlbumTitle(activeAlbum.title)}
                              className="h-full w-full rounded-xl object-contain drop-shadow-[0_22px_50px_rgba(0,0,0,0.8)]"
                            />
                          </>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {activePhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() => stepPhoto(-1)}
                      className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#061529]/75 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-[#7cc4fa] hover:bg-[#2491e4] sm:left-4 sm:h-11 sm:w-11"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() => stepPhoto(1)}
                      className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#061529]/75 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-[#7cc4fa] hover:bg-[#2491e4] sm:right-4 sm:h-11 sm:w-11"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Scrollbar-Hidden Rounded Thumbnail Strip */}
              {activePhotos.length > 1 && (
                <div className="shrink-0 border-t border-white/10 bg-[#030c1c]/95 px-5 py-3.5 sm:px-6">
                  <div className="flex items-center gap-2.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {activePhotos.slice(0, 12).map((p, idx) => {
                      const thumbSrc = p?.image || p;
                      const selected = idx === (lightboxState?.index || 0);
                      return (
                        <button
                          key={thumbSrc || idx}
                          type="button"
                          onClick={() =>
                            setLightboxState((prev) => ({ ...prev, index: idx }))
                          }
                          className={`relative h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-all ${
                            selected
                              ? "scale-[1.03] border-[#38bdf8] opacity-100 ring-2 ring-[#2491e4]/40"
                              : "border-white/10 opacity-55 hover:border-white/40 hover:opacity-100"
                          }`}
                        >
                          {canUseNextImage(thumbSrc) ? (
                            <Image
                              src={thumbSrc}
                              alt=""
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          ) : (
                            <>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={thumbSrc}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
