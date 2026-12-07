"use client";

import { useEffect, useRef } from "react";
import { SectionBadge } from "@/components/public/SectionUi";

export default function AssociatesCarousel({ associates = [] }) {
  const trackRef = useRef(null);
  const offsetRef = useRef(0);
  const pausedRef = useRef(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || associates.length === 0) return undefined;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 42;

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const halfWidth = el.scrollWidth / 2;
      if (halfWidth > 0 && !pausedRef.current && !prefersReducedMotion) {
        offsetRef.current = (offsetRef.current + speedPxPerSec * dt) % halfWidth;
        el.style.transform = `translate3d(-${offsetRef.current}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [associates.length]);

  if (!associates.length) return null;

  const slides = [...associates, ...associates];

  return (
    <section
      id="associates-section"
      data-associates-section
      className="relative overflow-hidden border-b border-border bg-white py-[60px]"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Minimalist Header */}
        <div className="mx-auto max-w-2xl text-center">
          <SectionBadge align="center">Hospitality Ecosystem</SectionBadge>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Trusted Associates &amp; Collaborations
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Partnering with leading hospitality brands, culinary institutes, PR networks, and industry expos across India.
          </p>
          <div className="mx-auto mt-6 h-px w-24 bg-border" />
        </div>

        {/* Continuous Borderless Logo Slider With Soft Edge Fades */}
        <div
          className="relative mt-10 overflow-hidden"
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
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-white to-transparent sm:w-24"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-white to-transparent sm:w-24"
          />

          <div
            ref={trackRef}
            data-associates-track
            className="flex w-max items-center will-change-transform"
          >
            {slides.map((a, idx) => {
              const label = a.altText || a.name || "Associate Partner";
              const logoNode = (
                <div className="flex h-24 w-[185px] shrink-0 items-center justify-center px-5 sm:w-[220px] sm:px-7">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={a.image}
                    alt={label}
                    draggable={false}
                    className="max-h-14 max-w-[165px] w-auto object-contain opacity-85 mix-blend-multiply transition-all duration-300 hover:scale-105 hover:opacity-100"
                  />
                </div>
              );

              if (a.websiteUrl) {
                return (
                  <a
                    key={`${a._id || idx}-${idx}`}
                    href={a.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2491e4]"
                  >
                    {logoNode}
                  </a>
                );
              }

              return (
                <div key={`${a._id || idx}-${idx}`} className="select-none">
                  {logoNode}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
