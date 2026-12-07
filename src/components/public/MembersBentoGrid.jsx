"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, MapPin, UserCheck } from "lucide-react";
import { ActionButton, SectionBadge } from "@/components/public/SectionUi";
import { parseMemberDetails } from "@/lib/sanitize";

// 15 asymmetric slots across a 5-column Bento wall (10 unit rows per column)
const BENTO_SLOTS = [
  "lg:col-start-1 lg:row-start-1 lg:row-span-4",
  "lg:col-start-1 lg:row-start-5 lg:row-span-3",
  "lg:col-start-1 lg:row-start-8 lg:row-span-3",
  "lg:col-start-2 lg:row-start-1 lg:row-span-3",
  "lg:col-start-2 lg:row-start-4 lg:row-span-4",
  "lg:col-start-2 lg:row-start-8 lg:row-span-3",
  "lg:col-start-3 lg:row-start-1 lg:row-span-3",
  "lg:col-start-3 lg:row-start-4 lg:row-span-3",
  "lg:col-start-3 lg:row-start-7 lg:row-span-4",
  "lg:col-start-4 lg:row-start-1 lg:row-span-4",
  "lg:col-start-4 lg:row-start-5 lg:row-span-3",
  "lg:col-start-4 lg:row-start-8 lg:row-span-3",
  "lg:col-start-5 lg:row-start-1 lg:row-span-3",
  "lg:col-start-5 lg:row-start-4 lg:row-span-4",
  "lg:col-start-5 lg:row-start-8 lg:row-span-3",
];

export default function MembersBentoGrid({ members = [] }) {
  const [activeId, setActiveId] = useState(null);

  if (!members.length) return null;

  const items = members.slice(0, 15);

  return (
    <section
      id="fraternity-bento-section"
      data-bento-section
      className="border-y border-border bg-texture-light py-[60px]"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionBadge>The Fraternity</SectionBadge>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
              Leadership &amp; Proud Members
            </h2>
          </div>

          <ActionButton href="/our-proud-members" variant="primary">
            Full Directory
          </ActionButton>
        </div>

        {/* 15-Member Asymmetric Hover-Reveal Bento Wall */}
        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-[1.12fr_0.96fr_1.08fr_0.94fr_1.06fr] lg:auto-rows-[68px]">
          {items.map((member, idx) => {
            const id = String(member._id || member.name || idx);
            const isActive = activeId === id;
            const slotClass = BENTO_SLOTS[idx % BENTO_SLOTS.length];
            const { role, tag, company, city } = parseMemberDetails(member);
            const mobileOddSpan =
              idx === items.length - 1 && items.length % 2 === 1
                ? "col-span-2 sm:col-span-1"
                : "";

            return (
              <article
                key={id}
                data-bento-card={idx}
                data-bento-active={isActive ? "true" : "false"}
                tabIndex={0}
                onMouseEnter={() => setActiveId(id)}
                onMouseLeave={() => setActiveId(null)}
                onFocus={() => setActiveId(id)}
                onBlur={(e) => {
                  if (!e?.relatedTarget || !e.currentTarget.contains(e.relatedTarget)) {
                    setActiveId((prev) => (prev === id ? null : prev));
                  }
                }}
                onClick={() => setActiveId((prev) => (prev === id ? null : id))}
                aria-label={`${member.name}${role ? `, ${role}` : ""}`}
                className={`group relative min-h-[215px] cursor-pointer overflow-hidden rounded-2xl border border-border/80 bg-[#081b33] shadow-sm transition-all duration-300 hover:border-primary/60 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:min-h-[245px] lg:min-h-0 ${mobileOddSpan} ${slotClass}`}
              >
                {/* Full-Bleed Clean Member Portrait */}
                {member.image ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={member.image}
                      alt={member.name}
                      className={`h-full w-full object-cover object-[50%_18%] transition-transform duration-500 ease-out ${
                        isActive ? "scale-[1.06]" : "group-hover:scale-[1.06]"
                      }`}
                    />
                  </>
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#0b2342] text-4xl font-bold text-[#7cc4fa]">
                    {member.name?.charAt(0)}
                  </div>
                )}

                {/* Minimal Bottom-Right Cue Badge (Fades Out Smoothly When Details Open) */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute bottom-2.5 right-2.5 z-20 flex h-7 w-7 items-center justify-center rounded-lg border backdrop-blur-sm transition-all duration-300 ${
                    isActive
                      ? "scale-90 opacity-0"
                      : "border-white/30 bg-[#061529]/60 text-white/90 group-hover:scale-90 group-hover:opacity-0 group-focus-visible:opacity-0"
                  }`}
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>

                {/* Hover / Tap Details Backdrop & Slide-Up Drawer */}
                <div
                  className={`absolute inset-0 z-10 flex flex-col justify-end bg-gradient-to-t from-[#030d1d]/95 via-[#071e3d]/82 to-[#071e3d]/18 p-3.5 sm:p-4 transition-opacity duration-300 ${
                    isActive
                      ? "opacity-100"
                      : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                  }`}
                >
                  <div
                    className={`transition-transform duration-300 ease-out ${
                      isActive
                        ? "translate-y-0"
                        : "translate-y-4 group-hover:translate-y-0 group-focus-visible:translate-y-0"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 bg-[#2491e4] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white">
                      <UserCheck className="h-2.5 w-2.5" />
                      <span className="max-w-[140px] truncate">{tag}</span>
                    </span>

                    <h3 className="mt-2 text-sm font-bold leading-snug text-white sm:text-base lg:text-[17px]">
                      {member.name}
                    </h3>

                    {role && (
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-white/85 sm:text-xs">
                        {role}
                      </p>
                    )}

                    {(company || city) && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] text-[#7cc4fa]">
                        {company && (
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="h-2.5 w-2.5" />
                            {company}
                          </span>
                        )}
                        {city && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-2.5 w-2.5" />
                            {city}
                          </span>
                        )}
                      </div>
                    )}

                    <Link
                      href="/our-proud-members"
                      onClick={(e) => e.stopPropagation()}
                      className="mt-2.5 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7cc4fa] underline decoration-[#2491e4]/70 underline-offset-4 transition-colors hover:text-white"
                    >
                      <span>View Member Profile</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom Centered Directory CTA */}
        <div className="mt-8 flex justify-center">
          <ActionButton
            href="/our-proud-members"
            variant="primary"
            data-bento-bottom-cta
          >
            Full Directory
          </ActionButton>
        </div>
      </div>
    </section>
  );
}
