"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Compass, Handshake, TrendingUp } from "lucide-react";
import { ActionButton, SectionBadge } from "@/components/public/SectionUi";
import { cleanStepText } from "@/lib/sanitize";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const STEP_META = [
  {
    tag: "Join & Verify",
    icon: Compass,
    href: "/become-a-hhc-member",
    cta: "Apply for Membership",
    stageImage: "/uploads/legacy/album/1785325303_0S6A1494.jpg",
    highlight: "Pan-India Hospitality Onboarding",
  },
  {
    tag: "Connect & Exchange",
    icon: Handshake,
    href: "/master-classes",
    cta: "View Meets & Masterclasses",
    stageImage: "/uploads/legacy/album/1679374948_13.JPG",
    highlight: "Curated Chapter Meets & Forums",
  },
  {
    tag: "Collaborate & Scale",
    icon: TrendingUp,
    href: "/vendors",
    cta: "Explore B2B Partners",
    stageImage: "/uploads/legacy/album/1785325551_DKPL8884.jpg",
    highlight: "Trusted Peers & Vendor Access",
  },
];

export default function JourneyShowcase({ steps = [] }) {
  const sectionRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [spot, setSpot] = useState({ x: 65, y: 45 });
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const reveals = root.querySelectorAll("[data-journey-reveal]");
      if (reveals.length) {
        gsap.fromTo(
          reveals,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: root,
              start: "top 82%",
              once: true,
            },
          }
        );
      }
    });

    return () => mm.revert();
  }, []);

  if (!steps.length) return null;

  const activeStep = steps[activeIdx] || steps[0];
  const activeMeta = STEP_META[activeIdx % STEP_META.length];
  const activeTitle = cleanStepText(activeStep.title, false);
  const stageSrc = activeMeta.stageImage || activeStep.image;

  const handleMouseMove = (e) => {
    if (reducedMotion || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setSpot({
      x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
      y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
    });
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden bg-[#061529] py-[60px] text-white"
    >
      {/* Silky Dark Navy Wash + Fine Grain + Subtle Interactive Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          backgroundImage: `radial-gradient(650px circle at ${spot.x}% ${spot.y}%, rgba(36, 145, 228, 0.16), transparent 55%), radial-gradient(at 14% 18%, rgba(36, 145, 228, 0.08), transparent 50%), radial-gradient(at 88% 84%, rgba(14, 116, 144, 0.1), transparent 52%), url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='dn'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23dn)' opacity='0.035'/%3E%3C/svg%3E")`,
          backgroundSize: "100% 100%, 100% 100%, 100% 100%, 180px 180px",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Bar */}
        <div
          data-journey-reveal
          className="flex flex-wrap items-end justify-between gap-6 pb-8 border-b border-white/10"
        >
          <div className="max-w-2xl">
            <SectionBadge light>Your Journey With Us</SectionBadge>
            <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px]">
              How Happy Hotelier Club Works
            </h2>
          </div>

          <ActionButton href="/how-it-works" variant="ctaOutline">
            Explore Onboarding
          </ActionButton>
        </div>

        {/* Split Asymmetric Interactive Experience */}
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Interactive Step Accordion */}
          <div
            data-journey-reveal
            className="lg:col-span-6 divide-y divide-white/10 border-y border-white/10"
          >
            {steps.map((step, idx) => {
              const title = cleanStepText(step.title, false);
              const detail = cleanStepText(step.detail, true);
              const meta = STEP_META[idx % STEP_META.length];
              const StepIcon = meta.icon;
              const isActive = activeIdx === idx;

              return (
                <div
                  key={step._id || idx}
                  data-journey-step={idx}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  className={`group relative py-5 pl-5 pr-3 transition-colors ${
                    isActive ? "bg-white/[0.04]" : "hover:bg-white/[0.02]"
                  }`}
                >
                  {/* Animated left active indicator bar */}
                  {isActive && (
                    <motion.span
                      layoutId="journeyRailActive"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="absolute bottom-0 left-0 top-0 w-[3px] bg-[#2491e4]"
                    />
                  )}

                  <button
                    type="button"
                    aria-expanded={isActive}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIdx(idx);
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span
                        className={`text-sm font-bold tracking-widest transition-colors ${
                          isActive ? "text-[#7cc4fa]" : "text-white/35 group-hover:text-white/60"
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7cc4fa]/80">
                          {meta.tag}
                        </span>
                        <h3
                          className={`mt-0.5 text-lg font-semibold leading-snug transition-colors sm:text-xl ${
                            isActive ? "text-white" : "text-white/70 group-hover:text-white"
                          }`}
                        >
                          {title}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center border transition-all ${
                        isActive
                          ? "border-[#2491e4] bg-[#2491e4] text-white"
                          : "border-white/15 bg-white/5 text-white/50 group-hover:border-white/35 group-hover:text-white"
                      }`}
                    >
                      <StepIcon className="h-4 w-4" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="pt-3.5 pl-9 space-y-3">
                          <p className="text-sm leading-relaxed text-white/75">
                            {detail}
                          </p>
                          <Link
                            href={meta.href}
                            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7cc4fa] hover:text-white transition-colors"
                          >
                            <span>{meta.cta}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Right Live Visual Stage */}
          <div data-journey-reveal className="lg:col-span-6">
            <div className="relative">
              {/* Architectural offset frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2.5 hidden sm:block border border-[#2491e4]/25"
              />

              <div className="relative overflow-hidden border border-white/15 bg-[#040e1c] shadow-2xl">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`stage-${activeIdx}`}
                      initial={reducedMotion ? false : { opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reducedMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                      className="h-full w-full"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={stageSrc}
                        alt={activeTitle}
                        className="h-full w-full object-cover object-[50%_20%]"
                      />
                    </motion.div>
                  </AnimatePresence>

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#040e1c] via-[#040e1c]/65 to-transparent" />
                </div>

                {/* Stage Caption Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-[#040e1c]/95 px-5 py-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7cc4fa]">
                      [ Step 0{activeIdx + 1} • {activeMeta.tag} ]
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {activeMeta.highlight}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {steps.map((s, i) => (
                      <button
                        key={s._id || i}
                        type="button"
                        onClick={() => setActiveIdx(i)}
                        aria-label={`Select step ${i + 1}`}
                        className={`h-8 rounded-lg px-2.5 text-xs font-bold border transition-colors cursor-pointer ${
                          activeIdx === i
                            ? "border-[#2491e4] bg-[#2491e4] text-white"
                            : "border-white/15 bg-white/5 text-white/60 hover:border-white/35 hover:text-white"
                        }`}
                      >
                        0{i + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
