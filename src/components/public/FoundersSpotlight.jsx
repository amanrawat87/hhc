"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { SectionBadge } from "@/components/public/SectionUi";
import { cleanStepText } from "@/lib/sanitize";

function formatFounderRole(rawSubname = "", name = "") {
  const cleaned = cleanStepText(rawSubname, false)
    .replace(/\bFounder\s*\(/i, "")
    .replace(/\)$/, "")
    .replace(/\bFounder\b/gi, "")
    .replace(/\bCo-/gi, "")
    .trim();

  const isCoFounder = /co-founder/i.test(rawSubname) || /dheeraj/i.test(name);
  const prefix = isCoFounder ? "Co-Founder" : "Founder";
  const specialty = cleaned
    .replace(/^[-•–\s]+|[-•–\s]+$/g, "")
    .trim();

  return specialty ? `${prefix} • ${specialty}` : prefix;
}

function formatFounderBio(rawDetail = "") {
  return cleanStepText(rawDetail, false).replace(
    /from more than a decade He['’]s/i,
    "for more than a decade. He's"
  );
}

export default function FoundersSpotlight({ founders = [] }) {
  const sectionRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const reducedMotion = useReducedMotion();

  const normalizedFounders = useMemo(() => {
    return (founders || []).map((founder, idx) => {
      const name = String(founder.name || "").trim();
      const bio = formatFounderBio(founder.detail);
      const role = formatFounderRole(founder.subname, name);
      const isDheeraj = /dheeraj/i.test(name);
      const displayImage =
        founder.image ||
        (isDheeraj
          ? "/uploads/founders/dheeraj-aggarwal.png?v=3"
          : "/uploads/founders/taran-deep.png?v=3");

      return {
        id: String(founder._id || name || idx),
        name,
        role,
        bio,
        image: displayImage,
        linkLabel: isDheeraj
          ? "Chief Technical Officer, HHC"
          : "Director, Happy Hotelier Club",
      };
    });
  }, [founders]);

  const count = normalizedFounders.length;

  useEffect(() => {
    if (count <= 1) return;
    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = -rect.top / scrollable;
      const clamped = Math.min(1, Math.max(0, raw));
      setProgress(clamped);

      const nextIdx = Math.min(count - 1, Math.floor(clamped * count + 0.12));
      setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [count]);

  const selectFounder = useCallback(
    (targetIdx) => {
      setActiveIdx(targetIdx);
      const el = sectionRef.current;
      if (!el || count <= 1) return;

      const sectionTop = el.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
      const targetProgress =
        targetIdx === 0 ? 0.08 : Math.min(0.85, (targetIdx + 0.35) / count);
      window.scrollTo({
        top: Math.max(0, sectionTop - 68 + scrollable * targetProgress),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [count, reducedMotion]
  );

  if (!count) return null;

  const current = normalizedFounders[activeIdx] || normalizedFounders[0];
  const isLongName = current.name.length > 12;

  return (
    <section
      ref={sectionRef}
      id="founders-section"
      data-founders-section
      className="relative bg-[#030b18] text-white"
      style={{
        fontFamily: "var(--font-lato), sans-serif",
        minHeight: count > 1 ? `${count * 105}vh` : "auto",
      }}
    >
      {/* Sticky Full-Viewport Editorial Sapphire Swirl Stage */}
      <div
        className="sticky top-[68px] flex min-h-[580px] flex-col justify-between overflow-hidden py-[60px] lg:h-[calc(100vh-68px)] lg:max-h-[860px]"
        style={{
          backgroundColor: "#01040e",
          backgroundImage:
            "radial-gradient(ellipse at 52% 45%, rgba(2, 6, 18, 0.14) 0%, rgba(2, 6, 18, 0.72) 72%, rgba(1, 4, 14, 0.94) 100%), url('/uploads/founders/founders-bg-swirl.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Minimal Top Header & Founder Index Switcher */}
        <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <SectionBadge light>Founders</SectionBadge>
            <span className="hidden text-[11px] font-bold uppercase tracking-[0.2em] text-white/45 sm:inline">
              0{activeIdx + 1} / 0{count}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {normalizedFounders.map((item, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-founder-tab={idx}
                  onClick={() => selectFounder(idx)}
                  aria-pressed={isSelected}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] transition-all ${
                    isSelected
                      ? "border-[#2491e4] bg-[#2491e4] text-white"
                      : "border-white/20 bg-white/[0.03] text-white/65 hover:border-white/45 hover:text-white"
                  }`}
                >
                  0{idx + 1} · {item.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom + Soft Full-Bleed Corner Scrim Behind Giant Typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-64 bg-gradient-to-t from-[#01040e] via-[#01040e]/82 to-transparent lg:h-56"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4] hidden bg-[radial-gradient(620px_circle_at_12%_88%,rgba(1,4,14,0.9)_0%,rgba(1,4,14,0.48)_44%,transparent_74%)] lg:block"
        />

        {/* Full-Width Continuous Crisp Pure-White Tracked Typography Behind Portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[29%] z-[8] flex -translate-y-1/2 items-center justify-center px-3 text-center sm:top-[36%] lg:top-[39%]"
        >
          <div className="mx-auto w-full max-w-7xl">
            <AnimatePresence mode="wait">
              <motion.p
                key={`bg-name-${current.id}`}
                data-founder-bg-name
                initial={reducedMotion ? false : { opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -14, scale: 1.02 }}
                transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
                className={`select-none font-black uppercase text-white leading-none whitespace-nowrap ${
                  isLongName
                    ? "text-[clamp(1.45rem,6.35vw,5.75rem)] tracking-[0.08em]"
                    : "text-[clamp(2.1rem,8.8vw,7.8rem)] tracking-[0.15em]"
                }`}
              >
                {current.name}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        {/* Centered Enlarged Portrait Stage Inside 60px Section Padding */}
        <div className="pointer-events-none relative z-10 mt-3 flex w-full justify-center lg:absolute lg:inset-x-0 lg:bottom-[48px] lg:mt-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={`portrait-${current.id}`}
              initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -18, scale: 0.98 }}
              transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-[340px] w-full items-end justify-center overflow-hidden sm:h-[430px] lg:h-[min(65vh,560px)]"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to bottom, #000 76%, rgba(0,0,0,0.55) 89%, transparent 100%)",
                maskImage:
                  "linear-gradient(to bottom, #000 76%, rgba(0,0,0,0.55) 89%, transparent 100%)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.image}
                alt={current.name}
                className="h-full w-auto max-w-full object-contain object-bottom"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Lower-Left Light Copy Overlay + Right Scroll Progress */}
        <div className="relative z-20 mx-auto -mt-8 flex w-full max-w-7xl flex-col justify-between gap-4 px-4 pt-2 sm:px-6 lg:mt-0 lg:flex-row lg:items-end lg:px-8 lg:pt-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={`bio-${current.id}`}
              data-founder-active={current.name}
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="max-w-[430px] lg:max-w-[440px] drop-shadow-[0_2px_10px_rgba(1,4,14,0.95)]"
            >
              <p className="text-[13px] font-light leading-[1.52] tracking-[0.01em] text-white/95 sm:text-[13.5px] lg:text-[14px]">
                {current.bio}
              </p>

              <p
                className="mt-2.5 text-[12px] italic leading-snug text-white/75 sm:text-[12.5px]"
                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                {current.role} —{" "}
                <Link
                  href="/team"
                  className="inline-flex items-center gap-1 text-[#38bdf8] underline decoration-[#38bdf8]/65 underline-offset-4 transition-colors hover:text-white"
                >
                  <span>{current.linkLabel}</span>
                  <ArrowUpRight className="h-3 w-3 not-italic" />
                </Link>
              </p>
            </motion.div>
          </AnimatePresence>

          {count > 1 && (
            <div className="flex items-center gap-3 self-start lg:self-end lg:pb-1">
              <div className="h-[2px] w-20 overflow-hidden bg-white/20">
                <div
                  className="h-full bg-[#2491e4] transition-all duration-200"
                  style={{ width: `${Math.max(18, Math.round(progress * 100))}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => selectFounder(activeIdx === 0 ? 1 : 0)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/70 transition-colors hover:text-[#38bdf8]"
              >
                <span>
                  {activeIdx === 0
                    ? "Scroll for Next Founder"
                    : `Back to ${normalizedFounders[0]?.name || "First Founder"}`}
                </span>
                <ArrowDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    activeIdx === 1 ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
