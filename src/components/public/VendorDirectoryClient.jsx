"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  ChevronRight,
  Clock,
  Eye,
  Globe,
  MapPin,
  Package,
  Phone,
  Star,
  User,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function formatJoinedDate(raw) {
  if (!raw) return "Verified Member";
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return "Verified Member";
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDuration(rawJoinedAt, nowMs) {
  if (!rawJoinedAt || !nowMs) return "Active HHC Partner";
  const startMs = new Date(rawJoinedAt).getTime();
  if (Number.isNaN(startMs)) return "Active HHC Partner";
  const diffMs = Math.max(0, nowMs - startMs);
  if (diffMs === 0) return "Newly Onboarded";
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  return `${days} Days, ${hours} Hours, ${minutes} Minutes`;
}

function cleanDisplayText(s) {
  return String(s || "")
    .replace(/Â\u00a0|\u00a0/g, " ")
    .replace(/â€“/g, "–")
    .replace(/â€”/g, "—")
    .replace(/â€™/g, "’")
    .replace(/â€œ/g, "“")
    .replace(/â€/g, "”")
    .replace(/\s+,/g, ",")
    .trim();
}

function formatVendorAddress(v) {
  const cleanAddr = cleanDisplayText(String(v.address || "").replace(/[\r\n]+/g, ", "))
    .replace(/\s*,\s*,+/g, ", ")
    .replace(/,$/, "")
    .trim();

  const parts = [];
  if (cleanAddr) parts.push(cleanAddr);

  const lowerAddr = cleanAddr.toLowerCase();
  if (v.cityName && !lowerAddr.includes(v.cityName.toLowerCase())) {
    parts.push(v.cityName.trim());
  }
  if (v.stateName && !lowerAddr.includes(v.stateName.toLowerCase())) {
    parts.push(v.stateName.trim());
  }
  const joined = parts.join(", ");
  if (v.zipcode && !joined.includes(String(v.zipcode))) {
    return `${joined}${joined ? " - " : ""}${v.zipcode}`;
  }
  return joined || "New Delhi, India";
}

function formatTagline(v, contactName) {
  if (v.tagline) return cleanDisplayText(v.tagline);
  const sub = cleanDisplayText(v.subcategoryName || v.businessCategory);
  if (sub) {
    return sub.replace(/^[a-z]/, (c) => c.toUpperCase());
  }
  const aboutTitle = cleanDisplayText(v.about?.title);
  const bName = String(v.businessName || "").trim().toLowerCase();
  const cName = String(contactName || "").trim().toLowerCase();
  if (
    aboutTitle &&
    aboutTitle.toLowerCase() !== bName &&
    aboutTitle.toLowerCase() !== cName &&
    (!cName || !aboutTitle.toLowerCase().includes(cName)) &&
    !/^(co-?founder|founder|gm|partner|director)\b/i.test(aboutTitle)
  ) {
    return aboutTitle;
  }
  return `${v.vendorTier || "Verified"} Hospitality Partner`;
}

function isWhiteInkLogo(src = "") {
  return /1782113463_b3b45a9487086/i.test(src);
}

function isGlidoNavyLogo(src = "") {
  return /1782122845_logo\.png/i.test(src);
}

function normalizeUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return `https://${s}`;
}

function normalizeTel(raw) {
  return String(raw || "").replace(/[^+\d]/g, "");
}

function normalizeWhatsApp(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function getInitials(name = "") {
  return String(name || "HHC")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

function WhatsAppIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="10.5" fill="#25D366" />
      <path
        d="M16.5 14.4c-.2-.1-1.3-.7-1.5-.7-.2-.1-.4-.1-.5.1-.2.2-.6.7-.7.9-.1.1-.3.2-.5.1-.9-.4-1.7-1-2.3-1.8-.2-.2-.4-.6-.6-.9-.1-.2 0-.4.1-.5.1-.1.2-.3.3-.4.1-.1.2-.2.2-.4.1-.1 0-.3 0-.4-.1-.1-.5-1.3-.7-1.7-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.6.6-.9 1.3-.9 2.1.1.9.4 1.8 1 2.5 1.1 1.5 2.5 2.7 4.2 3.4.5.2 1.1.4 1.7.5.6.1 1.2 0 1.7-.2.6-.2 1.1-.8 1.3-1.4.1-.4.1-.9 0-1.2-.1-.1-.2-.2-.4-.3z"
        fill="#ffffff"
      />
    </svg>
  );
}

/** Circular royal-blue & golden laurel medallion badge matching reference card */
function TierMedallionBadge({ tierLabel = "STAR" }) {
  const uid = useId().replace(/:/g, "");
  const gradBlue = `badgeBlue-${uid}`;
  const gradGold = `badgeGold-${uid}`;
  const label = String(tierLabel || "STAR").toUpperCase();

  return (
    <div
      aria-label={`${tierLabel} Vendor`}
      className="pointer-events-none select-none drop-shadow-[0_10px_18px_rgba(6,58,130,0.45)]"
    >
      <svg viewBox="0 0 120 132" className="h-[88px] w-[80px] sm:h-[96px] sm:w-[88px]">
        <defs>
          <radialGradient id={gradBlue} cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#3ba8ff" />
            <stop offset="55%" stopColor="#0e74e8" />
            <stop offset="100%" stopColor="#07449c" />
          </radialGradient>
          <linearGradient id={gradGold} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="48%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>

        {/* Gold Ribbon Tails Peeking Below Circle */}
        <path
          d="M36 90 L22 126 L38 117 L48 128 L54 96 Z"
          fill={`url(#${gradGold})`}
          stroke="#92400e"
          strokeWidth="0.8"
        />
        <path
          d="M84 90 L98 126 L82 117 L72 128 L66 96 Z"
          fill={`url(#${gradGold})`}
          stroke="#92400e"
          strokeWidth="0.8"
        />

        {/* Outer Glossy Rim & Core Medallion Disc */}
        <circle cx="60" cy="56" r="48" fill={`url(#${gradBlue})`} stroke="#93d2ff" strokeWidth="2.4" />
        <circle cx="60" cy="56" r="42" fill="none" stroke={`url(#${gradGold})`} strokeOpacity="0.45" strokeWidth="1" />

        {/* Symmetrical Golden Laurel Wreaths */}
        {[
          { cx: 26, cy: 68, r: -42 },
          { cx: 23, cy: 56, r: -25 },
          { cx: 24, cy: 44, r: -5 },
          { cx: 30, cy: 33, r: 18 },
          { cx: 39, cy: 26, r: 36 },
          { cx: 34, cy: 78, r: -62 },
          { cx: 94, cy: 68, r: 42 },
          { cx: 97, cy: 56, r: 25 },
          { cx: 96, cy: 44, r: 5 },
          { cx: 90, cy: 33, r: -18 },
          { cx: 81, cy: 26, r: -36 },
          { cx: 86, cy: 78, r: 62 },
        ].map((leaf, i) => (
          <ellipse
            key={i}
            cx={leaf.cx}
            cy={leaf.cy}
            rx="3.2"
            ry="6"
            fill={`url(#${gradGold})`}
            transform={`rotate(${leaf.r} ${leaf.cx} ${leaf.cy})`}
          />
        ))}

        {/* Top Crown Star */}
        <path
          d="M60 12 L63.3 19.2 L71.1 20.1 L65.3 25.4 L66.9 33.1 L60 29.2 L53.1 33.1 L54.7 25.4 L48.9 20.1 L56.7 19.2 Z"
          fill={`url(#${gradGold})`}
          stroke="#fef3c7"
          strokeWidth="0.6"
        />

        {/* Crisp Medallion Typography */}
        <text
          x="60"
          y="49"
          textAnchor="middle"
          fill="#ffffff"
          style={{
            fontFamily: "var(--font-plus-jakarta), sans-serif",
            fontSize: label.length > 6 ? "9.5px" : "12.5px",
            fontWeight: 800,
            letterSpacing: "0.06em",
          }}
        >
          {label}
        </text>
        <text
          x="60"
          y="63"
          textAnchor="middle"
          fill="#ffffff"
          style={{
            fontFamily: "var(--font-plus-jakarta), sans-serif",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.05em",
          }}
        >
          VENDOR
        </text>

        {/* Bottom 3 Mini Stars */}
        {[46, 60, 74].map((sx, idx) => {
          const sy = idx === 1 ? 77 : 75;
          return (
            <path
              key={sx}
              d={`M${sx} ${sy - 3.6} L${sx + 1.1} ${sy - 1.1} L${sx + 3.8} ${sy - 0.8} L${sx + 1.8} ${sy + 1} L${sx + 2.3} ${sy + 3.6} L${sx} ${sy + 2.3} L${sx - 2.3} ${sy + 3.6} L${sx - 1.8} ${sy + 1} L${sx - 3.8} ${sy - 0.8} L${sx - 1.1} ${sy - 1.1} Z`}
              fill={`url(#${gradGold})`}
            />
          );
        })}
      </svg>
    </div>
  );
}

export default function VendorDirectoryClient({
  tier = "Star",
  initialItems = [],
  initialNowMs,
}) {
  const [nowMs, setNowMs] = useState(initialNowMs);
  const [activeProductVendor, setActiveProductVendor] = useState(null);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  if (!initialItems.length) {
    return (
      <div
        data-vendor-list
        className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs"
      >
        <p className="font-serif text-2xl font-semibold text-[#081b33]">
          No {tier} vendors currently listed
        </p>
      </div>
    );
  }

  const isPreferredTier = String(tier).toLowerCase() === "preferred";

  const activeProducts = (activeProductVendor?.products || []).filter(
    (p) => !p.status || p.status === "active"
  );

  const productsModalMarkup = isPreferredTier ? (
    <>

        {/* Preferred Vendor Products Listing Popup Modal */}
        <Dialog
          open={Boolean(activeProductVendor)}
          onOpenChange={(open) => !open && setActiveProductVendor(null)}
        >
          <DialogContent
            hideClose
            data-products-modal
            className="flex max-h-[90vh] w-[94vw] max-w-4xl flex-col gap-0 overflow-hidden rounded-3xl border border-slate-200 bg-white p-0 text-[#0f172a] shadow-[0_30px_80px_-15px_rgba(6,21,41,0.45)]"
          >
            {activeProductVendor && (
              <>
                <DialogHeader className="flex shrink-0 flex-row items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/70 px-6 py-4 text-left">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <DialogTitle className="font-serif text-xl font-bold tracking-tight text-[#081b33] sm:text-2xl">
                        Products Listing
                      </DialogTitle>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#eff6ff] px-3 py-1 text-xs font-semibold text-[#0b7ef3]">
                        <Package className="h-3.5 w-3.5" />
                        <span>{activeProductVendor.businessName}</span>
                      </span>
                    </div>
                    <DialogDescription className="mt-0.5 text-xs text-slate-500">
                      Approved Hospitality Product Catalog ·{" "}
                      {activeProducts.length} Item(s)
                    </DialogDescription>
                  </div>

                  <DialogClose
                    aria-label="Close products modal"
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-[#2491e4] hover:bg-[#2491e4] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2491e4]"
                  >
                    <X className="h-4 w-4" />
                  </DialogClose>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto p-6">
                  {activeProducts.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-4">
                      {activeProducts.map((prod, idx) => {
                        const prodImg = prod.image ? encodeURI(prod.image) : "";
                        return (
                          <div
                            key={prod._id || `${prod.title}-${idx}`}
                            data-product-item={idx}
                            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/85 bg-white p-3.5 shadow-[0_8px_22px_-12px_rgba(6,21,41,0.14)] transition hover:border-[#2491e4]/45 hover:shadow-md"
                          >
                            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-50 p-2">
                              {prodImg ? (
                                <>
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={prodImg}
                                    alt={prod.title}
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none";
                                    }}
                                    className="h-full w-full object-contain"
                                  />
                                </>
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-slate-400">
                                  <Package className="h-10 w-10" />
                                </div>
                              )}
                            </div>

                            <h4 className="mt-3 text-sm font-bold leading-snug text-[#081b33]">
                              {cleanDisplayText(prod.title)}
                            </h4>

                            {prod.price && (
                              <p className="mt-1 text-xs font-semibold text-[#0b7ef3]">
                                {cleanDisplayText(prod.price)}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
                      <Package className="mx-auto h-10 w-10 text-slate-400" />
                      <p className="mt-3 font-semibold text-[#081b33]">
                        Full product catalog available on inquiry
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Contact {activeProductVendor.businessName} directly via
                        phone or WhatsApp for specifications and pricing.
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/70 px-6 py-3.5">
                  <span className="text-xs text-slate-500">
                    Verified Preferred Supplier · HHC B2B Directory
                  </span>
                  <Link
                    href={`/vendors/${activeProductVendor.slug}`}
                    onClick={() => setActiveProductVendor(null)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0b7ef3] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0867c9]"
                  >
                    <span>Open Full Supplier Page</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
    </>
  ) : null;

  return (
    <>
      <div
        data-vendor-list
        {...(isPreferredTier ? { "data-preferred-grid": "" } : {})}
        className="grid grid-cols-1 gap-8"
      >
        {initialItems.map((v) => {
          const explicitContactName = cleanDisplayText(
            v.contactPerson?.name?.trim() ||
              v.founder?.name?.trim() ||
              v.ownerName?.trim() ||
              ""
          );
          const hasDistinctContactName = Boolean(
            explicitContactName &&
              explicitContactName.toLowerCase() !==
                cleanDisplayText(v.businessName).toLowerCase()
          );
          const contactName = explicitContactName || cleanDisplayText(v.businessName);
          const locationText = formatVendorAddress(v);
          const joiningDateSource = v.joinedAt || v.createdAt;
          const joiningDateText = formatJoinedDate(joiningDateSource);
          const durationText = formatDuration(joiningDateSource, nowMs);
          const tagline = formatTagline(v, contactName);
          const website = normalizeUrl(v.websiteUrl);
          const telHref = normalizeTel(v.phone);
          const waDigits = normalizeWhatsApp(v.whatsapp || v.phone);
          const displayPhone = (v.phone || "").trim();
          const displayWhatsapp = (v.whatsapp || v.phone || "").trim();
          const coverSrc = v.coverImage ? encodeURI(v.coverImage) : "";
          const logoSrc = v.logo ? encodeURI(v.logo) : "";
          const portraitSrc = v.contactPerson?.image
            ? encodeURI(v.contactPerson.image)
            : "";
          const tierLabel = v.vendorTier || tier;
          const isStarTier = String(tierLabel).toLowerCase() === "star";
          const isListedTier =
            String(tierLabel).toLowerCase() === "listed" ||
            String(tier).toLowerCase() === "listed";
          const leftPhotoSrc = coverSrc || (isPreferredTier ? portraitSrc : "");
          const coverIsLogoCard =
            !leftPhotoSrc ||
            (logoSrc && leftPhotoSrc === logoSrc) ||
            isWhiteInkLogo(leftPhotoSrc);
          const coverBgClass = isWhiteInkLogo(leftPhotoSrc)
            ? "bg-gradient-to-br from-[#0e2d52] to-[#06162b]"
            : isGlidoNavyLogo(leftPhotoSrc)
              ? "bg-[#1e314d]"
              : coverIsLogoCard
                ? "bg-white border-slate-200/80"
                : "bg-gradient-to-br from-[#0e3e72] to-[#06162b]";

          const leftMediaContent = leftPhotoSrc ? (
            coverIsLogoCard ? (
              <div className="flex h-full w-full items-center justify-center p-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={leftPhotoSrc}
                  alt={v.businessName}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="max-h-full max-w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
            ) : (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={leftPhotoSrc}
                  alt={v.businessName}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="h-full w-full object-cover object-[50%_15%] transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </>
            )
          ) : logoSrc ? (
            <div className="flex h-full w-full items-center justify-center bg-slate-50 p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoSrc}
                alt={v.businessName}
                className="max-h-28 max-w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center px-4 text-center text-2xl font-bold text-[#7cc4fa]">
              {v.businessName}
            </div>
          );

        return (
          <article
            key={v._id || v.slug}
            data-vendor-card={v.slug}
            className="group relative overflow-visible rounded-[28px] border border-[#60b2fa]/45 bg-gradient-to-br from-white via-[#fcfdff] to-[#f1f7ff] p-5 shadow-[0_20px_50px_-16px_rgba(17,114,224,0.22)] transition-all duration-300 hover:border-[#2491e4]/70 hover:shadow-[0_26px_60px_-14px_rgba(17,114,224,0.3)] sm:p-7"
          >
            {/* Inner Overflow Layer for Decorative Corner Wave Swooshes & Dot Pattern */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[27px]"
            >
              {/* Soft Upper-Middle Dotted Grid Watermark */}
              <div className="hidden lg:block absolute right-[285px] top-5 h-20 w-24 bg-[radial-gradient(#93c5fd_1.6px,transparent_1.6px)] [background-size:11px_11px] opacity-55" />

              {/* Bottom-Left Flowing Blue Ribbon Wave */}
              <svg
                viewBox="0 0 420 96"
                preserveAspectRatio="none"
                className="absolute bottom-0 left-0 h-16 w-[46%] sm:h-20"
              >
                <path
                  d="M0 18 C 95 62, 230 68, 420 96 L 0 96 Z"
                  fill="#dbeafe"
                  opacity="0.7"
                />
                <path
                  d="M0 36 C 88 74, 210 78, 390 96 L 0 96 Z"
                  fill="#1584f3"
                  opacity="0.92"
                />
              </svg>

              {/* Bottom-Right Flowing Blue Ribbon Wave */}
              <svg
                viewBox="0 0 420 96"
                preserveAspectRatio="none"
                className="absolute bottom-0 right-0 h-16 w-[42%] sm:h-20"
              >
                <path
                  d="M420 14 C 310 62, 180 70, 0 96 L 420 96 Z"
                  fill="#dbeafe"
                  opacity="0.7"
                />
                <path
                  d="M420 34 C 325 74, 200 78, 35 96 L 420 96 Z"
                  fill="#0b72e3"
                  opacity="0.94"
                />
              </svg>
            </div>

            <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-[276px_minmax(0,1fr)_250px] lg:items-stretch">
              {/* Left Column: Framed Image With Tier-Specific Top-Left Badge */}
              <div className="relative min-h-[250px] sm:min-h-[285px]">
                {isStarTier && (
                  <div className="pointer-events-none absolute -left-4 -top-4 z-30 sm:-left-5 sm:-top-5">
                    <TierMedallionBadge tierLabel={tierLabel} />
                  </div>
                )}

                {isPreferredTier && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-2 top-0 z-20 inline-flex items-center gap-1.5 rounded-br-2xl rounded-tl-xl bg-gradient-to-r from-[#0b7ef3] to-[#218cf8] px-3.5 py-1.5 text-xs font-bold tracking-wide text-white shadow-[0_6px_14px_-4px_rgba(11,126,243,0.55)]"
                  >
                    <Star className="h-3.5 w-3.5 fill-white text-white" />
                    <span>{tierLabel} Vendor</span>
                  </div>
                )}

                {isPreferredTier ? (
                  <button
                    type="button"
                    onClick={() => setActiveProductVendor(v)}
                    aria-label={`View products of ${v.businessName}`}
                    className={`relative block h-full min-h-[250px] w-full cursor-pointer overflow-hidden rounded-2xl border-2 border-white shadow-[0_14px_30px_-10px_rgba(11,126,243,0.35)] sm:min-h-[285px] ${coverBgClass}`}
                  >
                    {leftMediaContent}
                  </button>
                ) : isListedTier ? (
                  <div
                    className={`relative block h-full min-h-[250px] overflow-hidden rounded-2xl border-2 border-white shadow-[0_14px_30px_-10px_rgba(11,126,243,0.35)] sm:min-h-[285px] ${coverBgClass}`}
                  >
                    {leftMediaContent}
                  </div>
                ) : (
                  <Link
                    href={`/vendors/${v.slug}`}
                    className={`relative block h-full min-h-[250px] overflow-hidden rounded-2xl border-2 border-white shadow-[0_14px_30px_-10px_rgba(11,126,243,0.35)] sm:min-h-[285px] ${coverBgClass}`}
                  >
                    {leftMediaContent}
                  </Link>
                )}
              </div>

              {/* Middle Column: Logo (Star/Listed), Name, Tagline, Short Blue Bar, & Circular-Icon Metadata */}
              <div className="flex min-w-0 flex-col justify-center pb-2 lg:pb-4">
                {!isPreferredTier && logoSrc && (
                  <div className="mb-2.5">
                    {isWhiteInkLogo(logoSrc) ? (
                      <div className="inline-flex items-center rounded-xl bg-gradient-to-br from-[#0e2d52] to-[#06162b] px-3 py-1.5 shadow-xs">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={logoSrc}
                          alt={`${v.businessName} logo`}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          className="h-9 max-w-[165px] object-contain"
                        />
                      </div>
                    ) : (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={logoSrc}
                          alt={`${v.businessName} logo`}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          className="h-11 max-w-[185px] object-contain object-left"
                        />
                      </>
                    )}
                  </div>
                )}

                {isListedTier ? (
                  <h3 className="text-2xl font-extrabold tracking-tight text-[#081b33] sm:text-[30px]">
                    {v.businessName}
                  </h3>
                ) : (
                  <Link
                    href={`/vendors/${v.slug}`}
                    className="inline-block max-w-full"
                  >
                    <h3 className="text-2xl font-extrabold tracking-tight text-[#081b33] transition-colors hover:text-[#0b7ef3] sm:text-[30px]">
                      {v.businessName}
                    </h3>
                  </Link>
                )}

                <p className="mt-1 text-sm font-medium text-slate-600 sm:text-[15px]">
                  {tagline}
                </p>

                <div
                  aria-hidden="true"
                  className="mt-2.5 h-[3.5px] w-14 rounded-full bg-[#1583f2]"
                />

                <dl className="mt-5 space-y-3 text-sm">
                  {(!isPreferredTier || hasDistinctContactName) && (
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e6f1fe] text-[#0c7ae8] ring-1 ring-[#bfdbfe]">
                        <User className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 leading-snug">
                        <dt className="font-bold text-[#0f172a]">
                          Contact Person :
                        </dt>
                        <dd className="text-slate-600">{contactName}</dd>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e6f1fe] text-[#0c7ae8] ring-1 ring-[#bfdbfe]">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 leading-snug">
                      <dt className="font-bold text-[#0f172a]">Location :</dt>
                      <dd className="text-slate-600">{locationText}</dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e6f1fe] text-[#0c7ae8] ring-1 ring-[#bfdbfe]">
                      <Calendar className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 leading-snug">
                      <dt className="font-bold text-[#0f172a]">
                        Joining Date :
                      </dt>
                      <dd className="text-slate-600">{joiningDateText}</dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e6f1fe] text-[#0c7ae8] ring-1 ring-[#bfdbfe]">
                      <Clock className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 leading-snug">
                      <dt className="font-bold text-[#0f172a]">Duration :</dt>
                      <dd className="font-medium text-slate-600 tabular-nums">
                        {durationText}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              {/* Right Column: Hairline Divider, Framed Contact Portrait or Logo Box, & Elevated Pill CTAs */}
              <div className="flex flex-col justify-between gap-4 border-t border-slate-200/80 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                {(() => {
                  const rightFrameClass =
                    "relative mx-auto block aspect-square w-full max-w-[220px] overflow-hidden rounded-2xl border border-[#bfdbfe]/90 bg-white p-1.5 shadow-[0_10px_24px_-10px_rgba(15,23,42,0.18)]";
                  const rightFrameInner = (
                    <div className="h-full w-full overflow-hidden rounded-xl bg-slate-50">
                      {!isPreferredTier && portraitSrc ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={portraitSrc}
                            alt={contactName}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                            className="h-full w-full object-cover object-top"
                          />
                        </>
                      ) : isPreferredTier && logoSrc ? (
                        <div
                          className={`flex h-full w-full items-center justify-center p-5 ${
                            isWhiteInkLogo(logoSrc)
                              ? "bg-gradient-to-br from-[#0e2d52] to-[#06162b]"
                              : "bg-white"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={logoSrc}
                            alt={`${v.businessName} logo`}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                            className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0c2d57] via-[#091f3d] to-[#061529] px-3 text-center text-white">
                          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#7cc4fa]/40 bg-[#2491e4]/25 text-base font-bold text-[#9bd6ff]">
                            {getInitials(contactName)}
                          </span>
                          <span className="mt-2 line-clamp-1 text-xs font-semibold text-white/95">
                            {contactName}
                          </span>
                          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-[#7cc4fa]">
                            {tierLabel} Partner
                          </span>
                        </div>
                      )}
                    </div>
                  );
                  return isListedTier ? (
                    <div className={rightFrameClass}>{rightFrameInner}</div>
                  ) : (
                    <Link href={`/vendors/${v.slug}`} className={rightFrameClass}>
                      {rightFrameInner}
                    </Link>
                  );
                })()}

                <div className="space-y-2.5 pb-1">
                  {isPreferredTier ? (
                    <button
                      type="button"
                      data-preferred-products-btn={v.slug}
                      aria-label={`View products of ${v.businessName}`}
                      onClick={() => setActiveProductVendor(v)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-full bg-gradient-to-r from-[#0675e8] via-[#1387f5] to-[#2ea0ff] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_22px_-6px_rgba(11,126,243,0.62)] transition hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2491e4]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Eye className="h-4 w-4 shrink-0" />
                        <span>View Products</span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 opacity-90" />
                    </button>
                  ) : !isListedTier ? (
                    <Link
                      href={`/vendors/${v.slug}`}
                      className="flex w-full items-center justify-between gap-2 rounded-full bg-gradient-to-r from-[#0675e8] via-[#1387f5] to-[#2ea0ff] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_22px_-6px_rgba(11,126,243,0.62)] transition hover:brightness-105"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Globe className="h-4 w-4 shrink-0" />
                        <span>{website ? "Visit Website" : "View Profile"}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 opacity-90" />
                    </Link>
                  ) : null}

                  {displayPhone && (
                    <a
                      href={`tel:${telHref}`}
                      className="flex w-full items-center justify-between gap-2 rounded-full border border-slate-200/80 bg-white/95 px-4 py-2.5 text-sm font-semibold text-[#0f172a] shadow-[0_4px_12px_-4px_rgba(15,23,42,0.1)] transition hover:border-[#93c5fd] hover:bg-[#eff6ff]"
                    >
                      <span className="inline-flex min-w-0 items-center gap-2">
                        <Phone className="h-4 w-4 shrink-0 text-[#0c7ae8]" />
                        <span className="truncate">{displayPhone}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#0c7ae8]" />
                    </a>
                  )}

                  {displayWhatsapp && (
                    <a
                      href={`https://wa.me/${waDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-between gap-2 rounded-full border border-slate-200/80 bg-white/95 px-4 py-2.5 text-sm font-semibold text-[#0f172a] shadow-[0_4px_12px_-4px_rgba(15,23,42,0.1)] transition hover:border-emerald-300 hover:bg-[#ecfdf5]"
                    >
                      <span className="inline-flex min-w-0 items-center gap-2">
                        <WhatsAppIcon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{displayWhatsapp}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#0c7ae8]" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </article>
          );
        })}
      </div>
      {productsModalMarkup}
    </>
  );
}
