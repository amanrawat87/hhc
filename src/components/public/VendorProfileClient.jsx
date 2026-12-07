"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Mail,
  MessageSquarePlus,
  Package,
  Phone,
  Send,
  Star,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FloatingInput, FloatingTextarea } from "@/components/ui/floating-input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SectionBadge } from "@/components/public/SectionUi";

/** Interactive full-width Hero Banner carousel for vendor landing pages. */
export function VendorBannerHero({
  banners = [],
  coverImage = "",
  businessName = "",
  tagline = "",
  tier = "Star",
  cityName = "",
}) {
  const validBanners = banners.filter((b) => Boolean(b));
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (validBanners.length <= 1 || paused) return undefined;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % validBanners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [validBanners.length, paused]);

  const safeIdx = validBanners.length ? activeIdx % validBanners.length : 0;

  if (validBanners.length > 0) {
    const slideCounter = `${String(safeIdx + 1).padStart(2, "0")} / ${String(
      validBanners.length
    ).padStart(2, "0")}`;

    return (
      <section
        data-vendor-hero-slider
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative bg-white py-5 sm:py-7"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="group rounded-[28px] border border-[#60b2fa]/35 bg-gradient-to-br from-white via-[#fcfdff] to-[#f1f7ff] p-2.5 shadow-[0_24px_60px_-18px_rgba(14,116,232,0.2)] sm:p-3.5">
            <div className="relative overflow-hidden rounded-[20px] ring-1 ring-slate-900/5">
              <div
                className="flex transition-transform duration-700 ease-out"
                style={{ transform: `translateX(-${safeIdx * 100}%)` }}
              >
                {validBanners.map((src, i) => (
                  <div
                    key={`${src}-${i}`}
                    aria-hidden={i !== safeIdx}
                    className="w-full shrink-0"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={encodeURI(src)}
                      alt={`${businessName} featured showcase banner ${i + 1}`}
                      className="block h-auto max-h-[500px] w-full object-cover object-center"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Clean Architectural Slider Control Bar Clear of Banner Artwork */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-2 pb-0.5">
              <div className="flex items-center gap-2.5 text-xs">
                <span className="h-2 w-2 rounded-full bg-[#0b7ef3] shadow-[0_0_8px_rgba(11,126,243,0.65)]" />
                <span className="font-bold uppercase tracking-[0.14em] text-[#081b33]">
                  Featured Showcase
                </span>
                <span className="rounded-full bg-[#e6f1fe] px-2.5 py-0.5 font-semibold text-[#0b7ef3] tabular-nums">
                  {slideCounter}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  {validBanners.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`View banner slide ${i + 1}`}
                      onClick={() => setActiveIdx(i)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        i === safeIdx
                          ? "w-8 bg-[#0b7ef3]"
                          : "w-2.5 bg-slate-200 hover:bg-slate-300"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous banner slide"
                    onClick={() =>
                      setActiveIdx(
                        (prev) =>
                          (prev - 1 + validBanners.length) % validBanners.length
                      )
                    }
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200/90 bg-white text-[#081b33] shadow-xs transition hover:border-[#0b7ef3] hover:bg-[#0b7ef3] hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next banner slide"
                    onClick={() =>
                      setActiveIdx((prev) => (prev + 1) % validBanners.length)
                    }
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200/90 bg-white text-[#081b33] shadow-xs transition hover:border-[#0b7ef3] hover:bg-[#0b7ef3] hover:text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      data-vendor-hero-slider
      className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-br from-[#eef5fc] via-[#f7fafe] to-white py-10 text-[#081b33]"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7 space-y-4">
          <SectionBadge>{tier} Hospitality Partner</SectionBadge>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-[#081b33] sm:text-4xl lg:text-5xl">
            {businessName}
          </h2>
          {tagline && (
            <p className="max-w-2xl text-base leading-relaxed text-slate-600">
              {tagline}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0b7ef3] to-[#2491e4] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(11,126,243,0.45)] transition hover:brightness-110"
            >
              <Send className="h-4 w-4" />
              <span>Request Quote</span>
            </a>
            {cityName && (
              <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 shadow-xs">
                Serving from {cityName}
              </span>
            )}
          </div>
        </div>

        {coverImage && (
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border-4 border-white bg-white shadow-[0_20px_50px_-15px_rgba(8,27,51,0.18)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={encodeURI(coverImage)}
                alt={businessName}
                className="aspect-[16/10] w-full object-cover object-[50%_22%]"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/** Interactive Products Showcase Section + Product Inquiry Modal. */
export function VendorProductsShowcase({
  products = [],
  slug,
  businessName,
}) {
  const trackRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [expanded, setExpanded] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [modalProduct, setModalProduct] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    requirement: "",
  });
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  if (!products.length) return null;

  const getCardStepPx = (el) => {
    const first = el?.querySelector("[data-vendor-product-card]");
    return first ? first.getBoundingClientRect().width + 24 : 320;
  };

  const scrollByCard = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = getCardStepPx(el);
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (dir > 0 && el.scrollLeft >= maxScroll - 8) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    } else if (dir < 0 && el.scrollLeft <= 8) {
      el.scrollTo({ left: maxScroll, behavior: "smooth" });
    } else {
      el.scrollBy({ left: dir * step, behavior: "smooth" });
    }
  };

  const scrollToProduct = (idx) => {
    const el = trackRef.current;
    if (!el) return;
    const step = getCardStepPx(el);
    el.scrollTo({ left: idx * step, behavior: "smooth" });
    setActiveSlide(idx);
  };

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const step = getCardStepPx(el);
    if (step > 0) {
      const nextIdx = Math.min(
        products.length - 1,
        Math.max(0, Math.round(el.scrollLeft / step))
      );
      setActiveSlide(nextIdx);
    }
  };

  const controlsVisibilityClass =
    products.length > 4
      ? "flex"
      : products.length > 1
        ? "flex lg:hidden"
        : "hidden";

  const openEnquiry = (productTitle) => {
    setModalProduct(productTitle);
    setStatus("");
    setErrorMsg("");
    setForm((prev) => ({
      ...prev,
      requirement: `Interested in ${productTitle}. Please share catalog specifications, pricing, and delivery timeline.`,
    }));
    setModalOpen(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setErrorMsg("");
    setStatus("");
    try {
      const res = await fetch(
        `/api/public/vendors/${encodeURIComponent(slug)}/interact`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "requirement", ...form }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to send inquiry.");
        return;
      }
      setStatus(data.message || "Requirement sent successfully!");
      setForm({ name: "", email: "", mobile: "", requirement: "" });
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="products"
      data-vendor-products-section
      className="relative overflow-hidden bg-gradient-to-b from-[#041022] via-[#071934] to-[#041022] py-16 text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-[#1584f3]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-8 h-72 w-72 rounded-full bg-[#3ba8ff]/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <SectionBadge align="center" light>
            Products &amp; Solutions
          </SectionBadge>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Featured Catalog &amp; Offerings
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            Explore curated hospitality products and services offered by {businessName}.
          </p>
        </div>

        <div
          ref={trackRef}
          data-vendor-products-carousel
          onScroll={handleTrackScroll}
          className={`mt-10 flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            products.length < 4 ? "lg:justify-center" : ""
          }`}
        >
          {products.map((prod, idx) => {
            const key = prod._id || `${prod.title}-${idx}`;
            const cleanDesc = prod.cleanDescription || "";
            const isLong = cleanDesc.length > 105;
            const isOpen = Boolean(expanded[key]);
            const shownDesc =
              isLong && !isOpen ? `${cleanDesc.slice(0, 105).trim()}...` : cleanDesc;
            const itemIndex = String(idx + 1).padStart(2, "0");

            return (
              <article
                key={key}
                data-vendor-product-card={idx}
                className="group relative flex w-[85%] shrink-0 snap-start flex-col overflow-hidden rounded-[26px] border border-white/15 bg-gradient-to-b from-white via-[#fcfdff] to-[#f2f8ff] text-[#081b33] shadow-[0_24px_56px_-16px_rgba(2,10,24,0.62)] transition duration-300 hover:-translate-y-1.5 hover:border-[#60b2fa]/70 hover:shadow-[0_32px_68px_-14px_rgba(11,126,243,0.48)] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-4.5rem)/4)]"
              >
                {/* Full-Bleed Architectural Media Header */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  {prod.image ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={encodeURI(prod.image)}
                        alt={prod.title}
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#f1f6fd] text-slate-400">
                      <Package className="h-11 w-11" />
                    </div>
                  )}

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#041022]/45 via-transparent to-transparent"
                  />

                  <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center rounded-full bg-[#041022]/75 px-2.5 py-1 text-[11px] font-bold tracking-wider text-white/95 backdrop-blur-md ring-1 ring-white/20 tabular-nums">
                    {itemIndex}
                  </span>
                </div>

                {/* Elevated Content & Enquire Action */}
                <div className="relative z-10 flex flex-1 flex-col justify-between p-5 pt-4">
                  <div>
                    <div
                      aria-hidden="true"
                      className="h-[3px] w-9 rounded-full bg-gradient-to-r from-[#0b7ef3] to-[#3ba8ff] transition-all duration-300 group-hover:w-14"
                    />

                    <h3 className="mt-2.5 font-serif text-[19px] font-bold leading-snug text-[#081b33]">
                      {prod.title}
                    </h3>

                    {(prod.price || prod.quantity) && (
                      <p className="mt-1.5 inline-flex items-center rounded-full bg-[#e6f1fe] px-2.5 py-0.5 text-[11px] font-semibold text-[#0b7ef3]">
                        {[prod.price, prod.quantity].filter(Boolean).join(" • ")}
                      </p>
                    )}

                    {cleanDesc && (
                      <div className="mt-2.5 text-xs leading-relaxed text-slate-600">
                        <p>{shownDesc}</p>
                        {isLong && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpanded((p) => ({ ...p, [key]: !isOpen }))
                            }
                            className="mt-1 font-semibold text-[#0b7ef3] hover:underline cursor-pointer"
                          >
                            {isOpen ? "Read Less" : "Read More"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 border-t border-slate-200/75 pt-3.5">
                    <button
                      type="button"
                      onClick={() => openEnquiry(prod.title)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-full bg-gradient-to-r from-[#0675e8] via-[#1387f5] to-[#2ea0ff] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_10px_22px_-6px_rgba(11,126,243,0.58)] transition hover:brightness-105"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        <span>Enquire Now</span>
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Carousel Navigation & Indicators */}
        <div className={`mt-5 items-center justify-center gap-3 ${controlsVisibilityClass}`}>
          <button
            type="button"
            data-vendor-products-prev
            aria-label="Previous product"
            onClick={() => scrollByCard(-1)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:border-[#60b2fa] hover:bg-[#0b7ef3]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {products.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`View product ${i + 1}`}
                onClick={() => scrollToProduct(i)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === activeSlide
                    ? "w-7 bg-[#60b2fa]"
                    : "w-2 bg-white/25 hover:bg-white/50"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            data-vendor-products-next
            aria-label="Next product"
            onClick={() => scrollByCard(1)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:border-[#60b2fa] hover:bg-[#0b7ef3]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">
              Enquire about {modalProduct || businessName}
            </DialogTitle>
            <DialogDescription>
              Your requirement goes directly to {businessName}.
            </DialogDescription>
          </DialogHeader>

          {status ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center space-y-2">
              <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
              <p className="text-sm font-semibold text-[#081b33]">{status}</p>
            </div>
          ) : (
            <form onSubmit={handleModalSubmit} className="space-y-4 pt-2">
              <FloatingInput
                label="Your Name"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
              <FloatingInput
                label="Email Address"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />
              <FloatingInput
                label="Mobile Number"
                required
                value={form.mobile}
                onChange={(e) =>
                  setForm((p) => ({ ...p, mobile: e.target.value }))
                }
              />
              <FloatingTextarea
                label="Requirement Details"
                rows={3}
                required
                value={form.requirement}
                onChange={(e) =>
                  setForm((p) => ({ ...p, requirement: e.target.value }))
                }
              />
              {errorMsg && (
                <p className="text-sm font-medium text-destructive">{errorMsg}</p>
              )}
              <Button type="submit" disabled={sending} className="w-full" size="lg">
                {sending ? "Sending Inquiry..." : "Send Requirement"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

/** Handles view telemetry, callback/quote submission, Recommend counts, and reviews. */
export default function VendorProfileClient({
  slug,
  businessName,
  initialLikes = 0,
  initialDislikes = 0,
  mode = "contact",
}) {
  const [likes, setLikes] = useState(initialLikes);
  const [dislikes, setDislikes] = useState(initialDislikes);
  const [reacted, setReacted] = useState("");

  const [rfqForm, setRfqForm] = useState({
    name: "",
    email: "",
    mobile: "",
    requirement: "",
  });
  const [rfqSending, setRfqSending] = useState(false);
  const [rfqStatus, setRfqStatus] = useState("");

  const [reviewForm, setReviewForm] = useState({
    stars: 5,
    name: "",
    review: "",
  });
  const [reviewSending, setReviewSending] = useState(false);
  const [reviewStatus, setReviewStatus] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (mode !== "contact") return;
    fetch(`/api/public/vendors/${encodeURIComponent(slug)}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "view" }),
    }).catch(() => {});
  }, [slug, mode]);

  const handleReact = async (action) => {
    if (reacted) return;
    setReacted(action);
    const res = await fetch(
      `/api/public/vendors/${encodeURIComponent(slug)}/interact`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      }
    );
    if (res.ok) {
      const data = await res.json();
      if (data.counts) {
        setLikes(data.counts.likesCount);
        setDislikes(data.counts.dislikesCount);
      }
    }
  };

  const handleRfqSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setRfqStatus("");
    setRfqSending(true);
    try {
      const res = await fetch(
        `/api/public/vendors/${encodeURIComponent(slug)}/interact`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "requirement", ...rfqForm }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to send requirement.");
        return;
      }
      setRfqStatus(data.message || "Requirement sent! Supplier will contact you soon.");
      setRfqForm({ name: "", email: "", mobile: "", requirement: "" });
    } finally {
      setRfqSending(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setReviewStatus("");
    setReviewSending(true);
    try {
      const res = await fetch(
        `/api/public/vendors/${encodeURIComponent(slug)}/interact`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "review", ...reviewForm }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to submit review.");
        return;
      }
      setReviewStatus(data.message || "Review submitted for approval.");
      setReviewForm({ stars: 5, name: "", review: "" });
    } finally {
      setReviewSending(false);
    }
  };

  if (mode === "review") {
    return (
      <form
        onSubmit={handleReviewSubmit}
        className="rounded-3xl border border-[#60b2fa]/40 bg-white p-6 shadow-[0_14px_40px_-16px_rgba(17,114,224,0.16)] space-y-4 sm:p-7"
      >
        <h3 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#081b33]">
          <MessageSquarePlus className="h-5 w-5 text-[#0b7ef3]" />
          <span>Rate &amp; Review {businessName}</span>
        </h3>

        <div className="flex items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Your Rating:
          </span>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setReviewForm((p) => ({ ...p, stars: n }))}
              className="p-1 cursor-pointer"
              aria-label={`Rate ${n} stars`}
            >
              <Star
                className={`h-5 w-5 ${
                  n <= reviewForm.stars
                    ? "fill-amber-400 text-amber-500"
                    : "text-slate-300"
                }`}
              />
            </button>
          ))}
        </div>

        <FloatingInput
          label="Your Name"
          required
          value={reviewForm.name}
          onChange={(e) =>
            setReviewForm((p) => ({ ...p, name: e.target.value }))
          }
        />
        <FloatingTextarea
          label="Your Experience With This Vendor"
          required
          rows={3}
          value={reviewForm.review}
          onChange={(e) =>
            setReviewForm((p) => ({ ...p, review: e.target.value }))
          }
        />

        {errorMsg && <p className="text-sm font-medium text-destructive">{errorMsg}</p>}
        {reviewStatus && (
          <p className="text-sm font-semibold text-emerald-600">{reviewStatus}</p>
        )}

        <Button type="submit" disabled={reviewSending}>
          {reviewSending ? "Submitting..." : "Submit Review"}
        </Button>
      </form>
    );
  }

  return (
    <div
      data-vendor-callback-form
      className="rounded-3xl border border-[#60b2fa]/45 bg-gradient-to-br from-white via-[#fcfdff] to-[#f1f7ff] p-6 shadow-[0_20px_50px_-16px_rgba(17,114,224,0.2)] sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <SectionBadge>Direct Callback</SectionBadge>
          <h3 className="mt-1.5 font-serif text-2xl font-bold text-[#081b33] sm:text-3xl">
            Leave a Message, <span className="text-[#0b7ef3]">we&apos;ll call you back!</span>
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleReact("like")}
            disabled={Boolean(reacted)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-60"
          >
            <ThumbsUp className="h-3.5 w-3.5" />
            <span>{likes}</span>
          </button>
          <button
            type="button"
            onClick={() => handleReact("dislike")}
            disabled={Boolean(reacted)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <ThumbsDown className="h-3.5 w-3.5" />
            <span>{dislikes}</span>
          </button>
        </div>
      </div>

      {rfqStatus ? (
        <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-2">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <p className="font-semibold text-[#081b33]">{rfqStatus}</p>
        </div>
      ) : (
        <form onSubmit={handleRfqSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FloatingInput
              label="Your Name"
              required
              value={rfqForm.name}
              onChange={(e) => setRfqForm((p) => ({ ...p, name: e.target.value }))}
            />
            <FloatingInput
              label="Your Email"
              type="email"
              required
              value={rfqForm.email}
              onChange={(e) => setRfqForm((p) => ({ ...p, email: e.target.value }))}
            />
          </div>
          <FloatingInput
            label="Your Mobile Number"
            required
            value={rfqForm.mobile}
            onChange={(e) => setRfqForm((p) => ({ ...p, mobile: e.target.value }))}
          />
          <FloatingTextarea
            label="Requirement Details"
            rows={4}
            required
            value={rfqForm.requirement}
            onChange={(e) =>
              setRfqForm((p) => ({ ...p, requirement: e.target.value }))
            }
          />
          {errorMsg && <p className="text-sm font-medium text-destructive">{errorMsg}</p>}
          <Button type="submit" disabled={rfqSending} size="lg" className="w-full sm:w-auto">
            <Send className="h-4 w-4" />
            <span>{rfqSending ? "Submitting Requirement..." : "Submit Requirement"}</span>
          </Button>
        </form>
      )}
    </div>
  );
}
