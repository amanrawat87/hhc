"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HeroReveal } from "@/components/animations/HospitalityMotion";
import { ActionButton } from "@/components/public/SectionUi";

function cleanBannerText(val) {
  return String(val || "")
    .replace(/&lt;br\s*\/?&gt;/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeHref(val, fallback = "/become-a-hhc-member") {
  const raw = String(val || "").trim();
  if (!raw) return fallback;
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("/")) {
    return raw;
  }
  return `/${raw}`;
}

export default function HeroCarousel({ banners = [] }) {
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const slides = banners.length
    ? banners
    : [
        {
          title: "India's Premier Hospitality Community",
          heading:
            "Where India's hoteliers unite to connect, collaborate, and grow together.",
          detail:
            "Uniting hotel general managers, chefs, hospitality leaders, and vetted suppliers across India through conclaves and masterclasses.",
          link: "/become-a-hhc-member",
          image: "/uploads/legacy/album/1685350387_7Q2A1058-min.jpg",
        },
      ];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length, index]);

  const current = slides[index] || slides[0];
  const headline =
    cleanBannerText(current.heading) ||
    cleanBannerText(current.title) ||
    "Where India's hoteliers unite to connect, share, and grow together.";

  const cleanedDetail = cleanBannerText(current.detail);
  const subtitle =
    cleanedDetail && /\s/.test(cleanedDetail)
      ? cleanedDetail
      : "Uniting hotel general managers, chefs, hospitality entrepreneurs, and vetted B2B suppliers across India through curated conclaves and masterclasses.";

  const ctaHref = normalizeHref(current.link, "/become-a-hhc-member");

  return (
    <section className="relative flex h-[600px] sm:h-[640px] lg:h-[680px] flex-col justify-end overflow-hidden bg-[#061529] py-[60px] text-white">
      {/* Full-bleed atmospheric background crossfade with Ken Burns motion */}
      {slides.map((slide, i) => {
        const isActive = i === index;
        const shouldZoom = isActive && !reducedMotion;
        return (
          <div
            key={slide._id || i}
            className={`absolute inset-0 overflow-hidden transition-opacity duration-1000 ${
              isActive ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            {slide.image && (
              <motion.div
                initial={reducedMotion ? false : { scale: 1, x: "0%", y: "0%" }}
                animate={
                  shouldZoom
                    ? {
                        scale: 1.09,
                        x: i % 2 === 0 ? "-1.5%" : "1.5%",
                        y: "0.8%",
                      }
                    : { scale: 1, x: "0%", y: "0%" }
                }
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : shouldZoom
                      ? { duration: 7.5, ease: "easeOut" }
                      : { duration: 0.1, delay: 1.05 }
                }
                style={{ transformOrigin: "50% 15%" }}
                className="h-full w-full will-change-transform"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.image}
                  alt={
                    slide.altText ||
                    cleanBannerText(slide.title) ||
                    "Happy Hotelier Club"
                  }
                  className={`h-full w-full object-cover ${
                    /DKPL9240/i.test(slide.image || "")
                      ? "object-[50%_32%]"
                      : "object-[50%_8%]"
                  }`}
                />
              </motion.div>
            )}
            {/* Bottom gradient kept behind text & controls up to headline top */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#040e1c]/95 via-[#05101f]/72 via-50% to-transparent" />
          </div>
        );
      })}

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Bottom Editorial Title + Right Summary Split */}
        <div className="grid items-end gap-6 pb-6 lg:grid-cols-12">
          <div className="lg:col-span-7 flex min-h-[108px] sm:min-h-[112px] lg:min-h-[126px] items-end">
            <HeroReveal key={`h-${index}`}>
              <h1 className="text-2xl font-semibold leading-[1.22] tracking-tight text-white sm:text-3xl lg:text-[34px] line-clamp-4">
                {headline}
              </h1>
            </HeroReveal>
          </div>

          <div className="lg:col-span-5 lg:pl-8">
            <HeroReveal key={`p-${index}`} delay={0.05}>
              <p className="text-sm leading-relaxed text-white/85">
                {subtitle}
              </p>
            </HeroReveal>
          </div>
        </div>

        {/* Bottom CTAs & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-3">
            <ActionButton href={ctaHref} variant="heroSolid">
              Become an HHC Member
            </ActionButton>
          </div>

          {slides.length > 1 && (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-1.5">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Slide ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      i === index ? "w-7 bg-[#2491e4]" : "w-2 bg-white/35"
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setIndex(
                      (prev) => (prev - 1 + slides.length) % slides.length
                    )
                  }
                  aria-label="Previous slide"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition hover:bg-[#2491e4] hover:border-[#2491e4] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
                  aria-label="Next slide"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition hover:bg-[#2491e4] hover:border-[#2491e4] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
