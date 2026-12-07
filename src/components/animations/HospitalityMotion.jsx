"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function HeroReveal({ children, className = "", delay = 0 }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollRevealSection({ children, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const items = el.querySelectorAll("[data-reveal]");
      const targets = items.length ? items : [el];

      gsap.fromTo(
        targets,
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function AnimatedStat({ valueText, label }) {
  const ref = useRef(null);
  const rawStr = String(valueText || "0").trim();
  const numMatch = rawStr.match(/^(\d[\d,]*)(.*)$/);
  const targetNum = numMatch ? Number(numMatch[1].replace(/,/g, "")) : null;
  const suffix = numMatch ? numMatch[2] : "";
  const [display, setDisplay] = useState(rawStr);

  useEffect(() => {
    const el = ref.current;
    if (!el || targetNum === null || Number.isNaN(targetNum)) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const counter = { val: 0 };
    const anim = gsap.to(counter, {
      val: targetNum,
      duration: 1.4,
      ease: "power2.out",
      scrollTrigger: {
        trigger: el,
        start: "top 90%",
        once: true,
      },
      onUpdate: () => {
        setDisplay(`${Math.round(counter.val).toLocaleString("en-IN")}${suffix}`);
      },
    });

    return () => {
      anim.kill();
    };
  }, [targetNum, suffix]);

  return (
    <div
      ref={ref}
      className="rounded-2xl border border-white/15 bg-white/5 px-6 py-7 text-center backdrop-blur-sm transition hover:border-[#2491e4]/60 hover:bg-white/10"
    >
      <p className="text-4xl font-extrabold tracking-tight text-amber-400 sm:text-5xl">
        {display}
      </p>
      <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-white/85">
        {label}
      </p>
    </div>
  );
}
