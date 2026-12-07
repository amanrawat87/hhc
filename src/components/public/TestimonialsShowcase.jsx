"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Quote, Star } from "lucide-react";
import { SectionBadge } from "@/components/public/SectionUi";
import { ScrollRevealSection } from "@/components/animations/HospitalityMotion";
import { cleanTestimonialText } from "@/lib/sanitize";

function FiveStars({ className = "h-3.5 w-3.5" }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((idx) => (
        <Star
          key={idx}
          className={`${className} fill-[#2491e4] text-[#2491e4]`}
        />
      ))}
    </span>
  );
}

export function TestimonialCard({ item, index = 0, slider = false }) {
  const quote = cleanTestimonialText(item?.detail, false);
  const name = cleanTestimonialText(item?.name, false);
  const role = cleanTestimonialText(item?.profession, true);

  return (
    <article
      data-testimonial-card={index}
      className={`group flex flex-col justify-between ${
        slider ? "w-[275px] sm:w-[315px] shrink-0" : "h-full"
      }`}
    >
      {/* Compact Speech Bubble Card */}
      <div className="relative flex flex-1 flex-col justify-between rounded-2xl border border-[#0b3b6e]/10 bg-white p-5 shadow-[0_12px_28px_-14px_rgba(6,21,41,0.14)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-[#2491e4]/35 group-hover:shadow-[0_20px_38px_-14px_rgba(36,145,228,0.22)]">
        <p className="text-[12.5px] leading-[1.6] text-slate-600 sm:text-[13px]">
          {quote}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 pt-1">
          <FiveStars />
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            HHC Member
          </span>
        </div>

        {/* Speech Bubble Tail Pointing Down to Author */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[7px] left-7 h-3.5 w-3.5 rotate-45 border-b border-r border-[#0b3b6e]/10 bg-white transition-colors duration-300 group-hover:border-[#2491e4]/35"
        />
      </div>

      {/* Author Info Below Speech Tail */}
      <div className="mt-4 flex items-center gap-3 pl-2.5">
        {item?.image ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.image}
              alt={name}
              className="h-10 w-10 shrink-0 rounded-full border border-[#2491e4]/25 bg-white p-0.5 object-cover shadow-xs"
            />
          </>
        ) : (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#2491e4]/25 bg-[#2491e4]/10 text-xs font-bold text-[#0b3b6e]">
            {name?.charAt(0) || "H"}
          </div>
        )}

        <div className="min-w-0">
          <p className="truncate text-[13px] font-bold leading-tight text-[#061529]">
            {name}
          </p>
          {role && (
            <p
              title={role}
              className="mt-0.5 truncate text-[11px] leading-snug text-slate-500"
            >
              {role}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default function TestimonialsShowcase({ testimonials = [] }) {
  const [slideIdx, setSlideIdx] = useState(0);

  const items = (testimonials || []).slice(0, 8);
  if (!items.length) return null;

  const maxSteps = Math.max(1, items.length - 1);
  const stepSlide = (delta) => {
    setSlideIdx((prev) => (prev + delta + maxSteps) % maxSteps);
  };

  return (
    <section
      id="member-voices-section"
      data-testimonials-section
      className="relative overflow-hidden border-y border-slate-200/80 bg-[#f6f9fc] py-[60px]"
    >
      <ScrollRevealSection className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header Matching Reference */}
        <div className="mx-auto max-w-2xl text-center" data-reveal>
          <SectionBadge align="center">Member Voices</SectionBadge>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#061529] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            What Hoteliers Say,
            <span className="block text-[#0b3b6e]">grow with confidence.</span>
          </h2>

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-xs text-slate-600 sm:text-sm">
            <FiveStars className="h-4 w-4" />
            <span className="font-bold text-[#061529]">HHC Fraternity</span>
            <span className="hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span>Verified Hoteliers &amp; Hospitality Leaders</span>
            <Link
              href="/testimonials"
              className="inline-flex items-center gap-1 rounded-full border border-[#0b3b6e]/15 bg-white px-3 py-1 text-[11px] font-semibold text-[#0b3b6e] transition hover:border-[#2491e4] hover:bg-[#2491e4] hover:text-white"
            >
              <span>View All</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Reference Split Slider: Fixed Left Quote + Arrows | Compact Horizontal Speech-Bubble Track */}
        <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Left Anchor Column */}
          <div className="flex flex-col items-start lg:col-span-3" data-reveal>
            <Quote
              aria-hidden="true"
              className="h-11 w-11 fill-slate-300 text-slate-300"
            />
            <h3 className="mt-3 text-2xl font-bold leading-[1.2] tracking-tight text-[#061529]">
              What our members are saying
            </h3>

            {/* Minimal Arrow + Line Progress Indicator Bar */}
            <div className="mt-6 flex w-full max-w-[190px] items-center gap-3">
              <button
                type="button"
                data-testimonial-prev
                aria-label="Previous testimonial"
                onClick={() => stepSlide(-1)}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#061529] transition hover:bg-white hover:text-[#2491e4] hover:shadow-xs"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#061529] transition-all duration-300"
                  style={{
                    width: `${100 / maxSteps}%`,
                    transform: `translateX(${slideIdx * 100}%)`,
                  }}
                />
              </div>

              <button
                type="button"
                data-testimonial-next
                aria-label="Next testimonial"
                onClick={() => stepSlide(1)}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#061529] transition hover:bg-white hover:text-[#2491e4] hover:shadow-xs"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Sliding Track (Compact Cards + Right Edge Fade) */}
          <div className="relative overflow-hidden lg:col-span-9">
            <div
              data-testimonial-track
              className="flex items-stretch gap-5 pb-2 [--card-step:295px] sm:[--card-step:335px] transition-transform duration-500 ease-out"
              style={{
                transform: `translateX(calc(-${slideIdx} * var(--card-step)))`,
              }}
            >
              {items.map((item, idx) => (
                <TestimonialCard
                  key={item._id || idx}
                  item={item}
                  index={idx}
                  slider
                />
              ))}
            </div>

            {/* Soft Right Edge Wash */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 hidden w-16 bg-gradient-to-l from-[#f6f9fc] via-[#f6f9fc]/75 to-transparent sm:block"
            />
          </div>
        </div>
      </ScrollRevealSection>
    </section>
  );
}
