"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Quote,
} from "lucide-react";
import { SectionBadge } from "@/components/public/SectionUi";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cleanBioParagraphs, cleanStepText } from "@/lib/sanitize";

// High-resolution 3:4 portrait paths for clean edge-to-edge card presentation
const ADVISORY_PORTRAIT_OVERRIDES = {
  "1681186590_greesh-bindra.jpg": {
    src: "/uploads/advisory/greesh-bindra-hd.jpg",
    imgClass: "object-cover object-top",
  },
  "1784180475_WhatsApp Image 2026-07-16 at 11.11.02 AM.jpeg": {
    src: "/uploads/legacy/page/1637212929_sourish bhattacharya.jpg",
    imgClass: "object-cover object-top",
  },
  "1784180277_hhc2.jpeg": {
    src: "/uploads/advisory/sachin-pabreja-hd.jpg",
    imgClass: "object-cover object-top",
  },
};

function resolveAdvisorPortrait(image) {
  if (!image) return { src: "", imgClass: "object-cover object-top" };
  const fileName = image.split("/").pop()?.split("?")[0] || "";
  if (ADVISORY_PORTRAIT_OVERRIDES[fileName]) {
    return ADVISORY_PORTRAIT_OVERRIDES[fileName];
  }
  return { src: image, imgClass: "object-cover object-top" };
}

function extractAdvisorRole(advisor) {
  const explicit = cleanStepText(advisor?.designation || "", false).trim();
  if (explicit) return explicit;

  const plain = cleanStepText(advisor?.description || "", false).trim();
  if (!plain) return "HHC Advisory Board";

  if (/Vice President Operations,\s*The Suryaa,\s*New Delhi/i.test(plain)) {
    return "VP Operations · The Suryaa, New Delhi";
  }
  if (/Senior Consultant at We The Chefs/i.test(plain)) {
    return "Senior Consultant · We The Chefs";
  }
  if (/Co-Founder\s*&\s*CEO of EazyDiner/i.test(plain)) {
    return "Co-Founder & CEO · EazyDiner";
  }

  const firstSentence = plain.split(/[.!?]/)[0]?.trim() || plain;
  return firstSentence.length > 52
    ? `${firstSentence.slice(0, 49).trim()}...`
    : firstSentence;
}

export default function AdvisoryShowcaseGrid({ advisors = [] }) {
  const [selectedAdvisor, setSelectedAdvisor] = useState(null);

  if (!advisors.length) return null;

  const gridColsClass =
    advisors.length === 1
      ? "max-w-[290px] mx-auto grid-cols-1"
      : advisors.length === 2
        ? "max-w-2xl mx-auto sm:grid-cols-2"
        : advisors.length === 3
          ? "max-w-4xl mx-auto sm:grid-cols-2 lg:grid-cols-3"
          : "max-w-6xl mx-auto grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

  const selectedIdx = selectedAdvisor
    ? advisors.findIndex((a) => (a._id || a.name) === (selectedAdvisor._id || selectedAdvisor.name))
    : -1;
  const selectedPortrait = selectedAdvisor
    ? resolveAdvisorPortrait(selectedAdvisor.image)
    : null;
  const selectedRole = selectedAdvisor ? extractAdvisorRole(selectedAdvisor) : "";
  const selectedBio = selectedAdvisor
    ? cleanBioParagraphs(selectedAdvisor.description)
    : [];

  const stepAdvisor = (delta) => {
    if (!advisors.length || selectedIdx < 0) return;
    const nextIdx = (selectedIdx + delta + advisors.length) % advisors.length;
    setSelectedAdvisor(advisors[nextIdx]);
  };

  return (
    <div data-advisory-showcase>
      <div className="text-center" data-reveal>
        <SectionBadge light align="center">Industry Veterans</SectionBadge>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-5xl">
          Advisory Board
        </h2>
      </div>

      {/* Symmetrical Centered Portrait Cards With Frosted Bottom Mist */}
      <div className={`mt-9 grid gap-7 ${gridColsClass}`}>
        {advisors.map((adv, idx) => {
          const { src, imgClass } = resolveAdvisorPortrait(adv.image);
          const role = extractAdvisorRole(adv);

          return (
            <article
              key={adv._id || adv.name || idx}
              data-advisory-card={idx}
              data-reveal
              onClick={() => setSelectedAdvisor(adv)}
              className="group relative mx-auto aspect-[3/4] w-full max-w-[300px] cursor-pointer overflow-hidden rounded-[26px] border border-white/25 bg-[#081d38] shadow-[0_22px_50px_-12px_rgba(0,0,0,0.55)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#7cc4fa]/60 hover:shadow-[0_28px_60px_-10px_rgba(36,145,228,0.42)] sm:max-w-none"
            >
              {/* Full-Bleed Edge-to-Edge Portrait (absolute so foreground CTA stays anchored inside card) */}
              {src ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={adv.name}
                    className={`absolute inset-0 h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.05] ${imgClass}`}
                  />
                </>
              ) : (
                <div className="absolute inset-0 flex h-full w-full items-center justify-center bg-[#0b2342] text-5xl font-bold text-[#7cc4fa]">
                  {adv.name?.charAt(0)}
                </div>
              )}

              {/* Smooth Progressive Bottom Blur Layer (keeps upper faces & chins sharp) */}
              <div
                aria-hidden="true"
                style={{
                  maskImage:
                    "linear-gradient(to top, rgba(0,0,0,1) 14%, rgba(0,0,0,0.78) 23%, rgba(0,0,0,0) 32%)",
                  WebkitMaskImage:
                    "linear-gradient(to top, rgba(0,0,0,1) 14%, rgba(0,0,0,0.78) 23%, rgba(0,0,0,0) 32%)",
                }}
                className="pointer-events-none absolute inset-0 backdrop-blur-md"
              />

              {/* Smooth Atmospheric Tonal Scrim for Crisp Typography Contrast */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-[#061830]/94 via-[#092447]/68 to-transparent"
              />

              {/* Centered Editorial Overlay + Frosted Pill CTA */}
              <div className="relative z-10 flex h-full flex-col justify-end px-4 pb-3.5 text-center">
                <p className="text-[11px] font-medium tracking-wide text-[#cbe5ff]">
                  {role}
                </p>
                <h3 className="mt-0.5 text-lg font-bold tracking-tight text-white sm:text-xl">
                  {adv.name}
                </h3>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedAdvisor(adv);
                  }}
                  className="mt-2.5 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/35 bg-white/22 px-4 py-2 text-xs font-semibold tracking-[0.08em] text-white backdrop-blur-md shadow-[0_6px_20px_rgba(0,0,0,0.18)] transition-all duration-300 group-hover:bg-white group-hover:text-[#061529]"
                >
                  <span>View Bio</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Advisor Full Bio Dialog */}
      <Dialog
        open={Boolean(selectedAdvisor)}
        onOpenChange={(open) => !open && setSelectedAdvisor(null)}
      >
        <DialogContent
          className="max-h-[90vh] w-[94vw] max-w-3xl overflow-hidden rounded-[28px] border border-[#cde3fa]/70 bg-white p-0 shadow-[0_32px_90px_-18px_rgba(6,24,48,0.55)]"
          closeClassName="right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#061830]/55 text-white backdrop-blur-md opacity-100 hover:bg-white hover:text-[#061830] md:border-slate-200 md:bg-slate-50/90 md:text-slate-600 md:hover:border-[#2491e4]/50 md:hover:bg-[#edf5ff] md:hover:text-[#1172e0]"
        >
          {selectedAdvisor && (
            <div
              data-advisory-bio-modal
              className="grid max-h-[90vh] overflow-y-auto md:grid-cols-12 md:overflow-hidden"
            >
              {/* Left Atmospheric Portrait Stage */}
              <div className="relative min-h-[260px] overflow-hidden bg-gradient-to-br from-[#071a33] via-[#0c2d56] to-[#061830] sm:min-h-[300px] md:col-span-5 md:min-h-[420px]">
                {selectedPortrait?.src ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedPortrait.src}
                      alt={selectedAdvisor.name}
                      className={`h-full w-full ${selectedPortrait.imgClass}`}
                    />
                  </>
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-6xl font-bold text-[#7cc4fa]">
                    {selectedAdvisor.name?.charAt(0)}
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061830]/90 via-[#061830]/15 to-transparent"
                />

                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
                    <Award className="h-3 w-3 text-[#7cc4fa]" />
                    Advisory Council
                  </span>
                </div>
              </div>

              {/* Right Editorial Executive Profile */}
              <div className="flex flex-col justify-between bg-white p-6 sm:p-8 md:col-span-7">
                <div>
                  <DialogHeader className="text-left">
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#2491e4]">
                      <span>[ Industry Veteran ]</span>
                      <span className="h-px w-8 bg-[#2491e4]/60" />
                    </div>

                    <DialogTitle className="mt-2 font-serif text-2xl font-bold leading-tight text-[#081b33] sm:text-[28px]">
                      {selectedAdvisor.name}
                    </DialogTitle>

                    {selectedRole && (
                      <DialogDescription className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#1583e2]">
                        <Briefcase className="h-4 w-4 shrink-0 text-[#2491e4]" />
                        <span>{selectedRole}</span>
                      </DialogDescription>
                    )}

                    <div
                      aria-hidden="true"
                      className="mt-4 h-[2px] w-20 rounded-full bg-gradient-to-r from-[#2491e4] to-transparent"
                    />
                  </DialogHeader>

                  {selectedBio.length > 0 && (
                    <div className="relative mt-4">
                      <Quote
                        aria-hidden="true"
                        className="mb-1.5 h-5 w-5 text-[#2491e4]/35"
                      />
                      <div className="max-h-[220px] space-y-3 overflow-y-auto pr-2 text-[14.5px] leading-[1.7] text-slate-600 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-0 [&::-webkit-scrollbar-thumb]:[background-image:none] [&::-webkit-scrollbar-thumb]:bg-slate-300/90 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400">
                        {selectedBio.map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Advisor Switcher Bar */}
                {advisors.length > 1 && (
                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium text-slate-500">
                      Advisor {selectedIdx + 1} of {advisors.length}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-advisory-prev
                        onClick={() => stepAdvisor(-1)}
                        aria-label="Previous advisor"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-[#2491e4]/50 hover:bg-[#edf5ff] hover:text-[#1172e0]"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        data-advisory-next
                        onClick={() => stepAdvisor(1)}
                        aria-label="Next advisor"
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition hover:border-[#2491e4]/50 hover:bg-[#edf5ff] hover:text-[#1172e0]"
                      >
                        <span>Next</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
