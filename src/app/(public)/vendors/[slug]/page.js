import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Eye,
  Globe,
  Mail,
  MapPin,
  Phone,
  Send,
  Star,
} from "lucide-react";
import VendorProfileClient, {
  VendorBannerHero,
  VendorProductsShowcase,
} from "@/components/public/VendorProfileClient";
import { SectionBadge } from "@/components/public/SectionUi";
import { getVendorProfileBySlug } from "@/lib/publicData";
import { cleanBioParagraphs, cleanStepText } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getVendorProfileBySlug(slug);
  if (!data?.vendor) return { title: "Vendor Not Found" };
  return {
    title: `${data.vendor.businessName} | HHC ${data.vendor.vendorTier || "Star"} Partner`,
    description:
      cleanStepText(data.vendor.description || data.vendor.about?.text || "").slice(0, 160) ||
      `${data.vendor.businessName} — ${data.vendor.subcategoryName || "Hospitality Supplier"} in ${data.vendor.cityName || "India"}.`,
  };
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

function isWhiteInkLogo(src = "") {
  return /1782113463_b3b45a9487086/i.test(src);
}

function isGlidoNavyLogo(src = "") {
  return /1782122845_logo\.png/i.test(src);
}

function getSafeEmbedUrl(raw) {
  const cleaned = String(raw || "")
    .replace(/^["'\s]+|["'\s]+$/g, "")
    .split(/\s+(?:width|height|style|frameborder|allowfullscreen)=/i)[0]
    .replace(/^["'\s]+|["'\s]+$/g, "");
  if (
    cleaned.startsWith("https://www.google.com/maps/embed") ||
    cleaned.startsWith("https://maps.google.com/maps")
  ) {
    return cleaned;
  }
  return "";
}

function extractYouTubeId(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const m =
    s.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/
    ) || [];
  return m[1] || "";
}

function formatJoinedDate(isoOrDate) {
  if (!isoOrDate) return "";
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function WhatsAppIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="10.5" fill="#25D366" />
      <path
        d="M16.56 14.37c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.17.25-.64.8-.79.97-.14.16-.29.18-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.7-.15-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.04s.88 2.37 1 2.53c.13.17 1.73 2.64 4.19 3.7.59.25 1.04.4 1.4.51.59.19 1.12.16 1.54.1.47-.07 1.46-.6 1.66-1.17.21-.58.21-1.07.15-1.17-.07-.11-.23-.17-.47-.29Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export default async function VendorDetailPage({ params }) {
  const { slug } = await params;
  const data = await getVendorProfileBySlug(slug);
  if (!data?.vendor) notFound();

  const { vendor, reviews } = data;
  const tier = vendor.vendorTier || "Star";
  const tierSlug = String(tier).toLowerCase();
  const safeMapUrl = getSafeEmbedUrl(vendor.mapEmbedUrl);
  const website = normalizeUrl(vendor.websiteUrl);
  const telHref = normalizeTel(vendor.phone);
  const waDigits = normalizeWhatsApp(vendor.whatsapp || vendor.phone);
  const joiningDate = formatJoinedDate(vendor.joinedAt || vendor.createdAt);

  const activeBanners = (vendor.banners || [])
    .filter((b) => !b.status || b.status === "active")
    .sort((a, b) => (a.position || 0) - (b.position || 0))
    .map((b) => b.image)
    .filter(Boolean);

  const activeProducts = (vendor.products || [])
    .filter((p) => !p.status || p.status === "active")
    .map((p) => ({
      ...p,
      title: cleanStepText(p.title || ""),
      cleanDescription: cleanStepText(p.description || ""),
    }));

  const videoIds = (vendor.videoUrls || [])
    .map(extractYouTubeId)
    .filter(Boolean);

  const aboutParagraphs = cleanBioParagraphs(
    vendor.about?.text || vendor.description || ""
  );
  const rawAboutHeading = cleanStepText(vendor.about?.title || vendor.businessName);
  const aboutHeading = /^about\b/i.test(rawAboutHeading)
    ? rawAboutHeading
    : `About ${rawAboutHeading}`;
  const aboutImageSrc = vendor.about?.image || vendor.coverImage || "";
  const fullLocation = [
    cleanStepText(vendor.address || ""),
    cleanStepText(vendor.cityName || ""),
    cleanStepText(vendor.stateName || ""),
    vendor.zipcode ? String(vendor.zipcode).trim() : "",
  ]
    .filter(Boolean)
    .join(", ");

  const cleanFounderName = cleanStepText(vendor.founder?.name || "");
  const validFounder =
    cleanFounderName && !/^founder name$/i.test(cleanFounderName)
      ? {
          roleLabel: "Founder & Leadership",
          name: cleanFounderName,
          designation: cleanStepText(vendor.founder?.designation || "Founder"),
          email: vendor.founder?.email || "",
          phone: vendor.founder?.phone || "",
          image: vendor.contactPerson?.image || vendor.coverImage || "",
          website,
        }
      : null;

  const cleanCpName = cleanStepText(vendor.contactPerson?.name || "");
  const validCp = cleanCpName
    ? {
        roleLabel: "Contact Representative",
        name: cleanCpName,
        designation: cleanStepText(vendor.contactPerson?.designation || ""),
        email: vendor.contactPerson?.email || vendor.email || "",
        phone: vendor.contactPerson?.phone || vendor.phone || "",
        image: vendor.contactPerson?.image || vendor.coverImage || "",
        website,
      }
    : null;

  const representatives = [];
  if (
    validFounder &&
    validCp &&
    validFounder.name.toLowerCase() === validCp.name.toLowerCase()
  ) {
    representatives.push({
      ...validFounder,
      roleLabel: "Founder & Direct Contact",
      designation: validCp.designation || validFounder.designation,
      email: validCp.email || validFounder.email,
      phone: validCp.phone || validFounder.phone,
      image: validCp.image || validFounder.image,
    });
  } else {
    if (validFounder) representatives.push(validFounder);
    if (validCp) representatives.push(validCp);
    if (!representatives.length) {
      representatives.push({
        roleLabel: `${tier} Partner Desk`,
        name: vendor.businessName,
        designation: cleanStepText(vendor.subcategoryName || `${tier} Hospitality Partner`),
        email: vendor.email || "",
        phone: vendor.phone || "",
        image: vendor.coverImage || vendor.logo || "",
        website,
      });
    }
  }

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: vendor.businessName,
    description:
      cleanStepText(vendor.description || vendor.about?.text || "") || undefined,
    url: website || undefined,
    address: fullLocation || undefined,
  };

  return (
    <div data-vendor-landing-page className="bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />

      {/* 1. Compact Light Executive Breadcrumb & Brand Identity Header Bar */}
      <section
        data-vendor-profile-header
        className="border-b border-slate-200/80 bg-gradient-to-b from-[#eef5fc] via-[#f7fafe] to-white py-6 text-[#081b33] sm:py-8"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              data-vendor-profile-breadcrumb
              className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-xs sm:text-sm"
            >
              <Link href="/" className="transition hover:text-[#0b7ef3]">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <Link
                href={`/vendors/${tierSlug}`}
                className="transition hover:text-[#0b7ef3]"
              >
                {tier} Vendors
              </Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="font-semibold text-[#0b7ef3]">
                {vendor.businessName}
              </span>
            </nav>

            <Link
              href={`/vendors/${tierSlug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-[#0b7ef3] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to {tier} Vendors</span>
            </Link>
          </div>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-4 sm:gap-5">
              {vendor.logo ? (
                <div
                  className={`flex h-16 w-24 shrink-0 items-center justify-center rounded-2xl border border-slate-200/90 p-2 shadow-sm sm:h-20 sm:w-28 ${
                    isWhiteInkLogo(vendor.logo)
                      ? "bg-[#0c2747]"
                      : isGlidoNavyLogo(vendor.logo)
                        ? "bg-[#1e314d]"
                        : "bg-white"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={encodeURI(vendor.logo)}
                    alt={`${vendor.businessName} logo`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#bfdbfe] bg-gradient-to-br from-[#0b7ef3] to-[#063b7a] font-serif text-2xl font-bold text-white shadow-sm sm:h-20 sm:w-20">
                  {vendor.businessName?.charAt(0)}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#eff6ff] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0b7ef3] ring-1 ring-[#bfdbfe]">
                    <Star className="h-3 w-3 fill-current" />
                    {tier} Vendor
                  </span>
                  {vendor.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified Partner
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Eye className="h-3.5 w-3.5 text-[#0b7ef3]" />
                    {(vendor.viewsCount || 0).toLocaleString("en-IN")} views
                  </span>
                </div>

                <h1 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-[#081b33] sm:text-4xl">
                  {vendor.businessName}
                </h1>

                {fullLocation && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600 sm:text-sm">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0b7ef3]" />
                    <span className="line-clamp-1">{fullLocation}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0b7ef3] to-[#2491e4] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_10px_24px_-6px_rgba(11,126,243,0.45)] transition hover:brightness-110 sm:text-sm"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Request Quote</span>
              </a>

              {telHref && (
                <a
                  href={`tel:${telHref}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-4 py-2.5 text-xs font-semibold text-[#081b33] shadow-xs transition hover:border-[#2491e4] hover:text-[#0b7ef3] sm:text-sm"
                >
                  <Phone className="h-3.5 w-3.5 text-[#0b7ef3]" />
                  <span>Call</span>
                </a>
              )}

              {waDigits && (
                <a
                  href={`https://wa.me/${waDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#f0fdf4] px-4 py-2.5 text-xs font-semibold text-emerald-800 shadow-xs transition hover:bg-emerald-100/80 sm:text-sm"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              )}

              {website && (
                <a
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-4 py-2.5 text-xs font-semibold text-[#081b33] shadow-xs transition hover:border-[#0b7ef3] hover:text-[#0b7ef3] sm:text-sm"
                >
                  <Globe className="h-3.5 w-3.5 text-[#0b7ef3]" />
                  <span>Official Website</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Hero Banner Slider Showcase (Dedicated Banners or Cover Feature) */}
      <VendorBannerHero
        banners={activeBanners}
        coverImage={vendor.coverImage || ""}
        businessName={vendor.businessName}
        tagline={cleanStepText(vendor.tagline || vendor.subcategoryName || "")}
        tier={tier}
        cityName={vendor.cityName || ""}
      />

      {/* 3. About Partner Editorial Two-Column Feature */}
      {(aboutParagraphs.length > 0 || aboutImageSrc) && (
        <section
          id="about"
          data-vendor-about-section
          className="scroll-mt-20 bg-[#f7fafe] py-14 sm:py-16"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <SectionBadge>About Partner</SectionBadge>
                <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#081b33] sm:text-4xl">
                  {aboutHeading}
                </h2>
                <div
                  aria-hidden="true"
                  className="mt-3 h-[3.5px] w-14 rounded-full bg-[#1583f2]"
                />
              </div>

              {aboutParagraphs.length > 0 ? (
                <div className="space-y-4 text-[15px] leading-[1.75] text-slate-600">
                  {aboutParagraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              ) : (
                <p className="text-[15px] leading-[1.75] text-slate-600">
                  {vendor.businessName} is an approved {tier} Hospitality Partner serving leading hotels, restaurants, and catering groups across India.
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-medium text-slate-600">
                {joiningDate && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 shadow-xs">
                    <Calendar className="h-3.5 w-3.5 text-[#0b7ef3]" />
                    Partner Since {joiningDate}
                  </span>
                )}
                {vendor.cityName && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 shadow-xs">
                    <MapPin className="h-3.5 w-3.5 text-[#0b7ef3]" />
                    {vendor.cityName}
                  </span>
                )}
                {vendor.subcategoryName && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 shadow-xs">
                    <Award className="h-3.5 w-3.5 text-[#0b7ef3]" />
                    {cleanStepText(vendor.subcategoryName)}
                  </span>
                )}
              </div>
            </div>

            {aboutImageSrc && (
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-3xl border-4 border-white bg-white shadow-[0_24px_56px_-16px_rgba(8,27,51,0.22)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={encodeURI(aboutImageSrc)}
                    alt={aboutHeading}
                    className="max-h-[420px] w-full object-cover object-[50%_20%]"
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. Dark Contrast Products Showcase Grid + Read More / Enquire Modal */}
      <VendorProductsShowcase
        products={activeProducts}
        slug={vendor.slug}
        businessName={vendor.businessName}
      />

      {/* 5. Showcase Video Presentations */}
      {videoIds.length > 0 && (
        <section id="videos" data-vendor-videos-section className="scroll-mt-20 bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="mx-auto max-w-2xl text-center">
              <SectionBadge align="center">Video Showcase</SectionBadge>
              <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#081b33] sm:text-4xl">
                Product &amp; Brand Presentation
              </h2>
            </div>

            <div
              className={`grid gap-6 ${
                videoIds.length === 1 ? "max-w-4xl mx-auto" : "sm:grid-cols-2"
              }`}
            >
              {videoIds.map((ytId, idx) => (
                <div
                  key={`${ytId}-${idx}`}
                  className="aspect-video overflow-hidden rounded-3xl border border-slate-200 bg-[#041022] shadow-[0_20px_50px_-16px_rgba(8,27,51,0.28)]"
                >
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${ytId}`}
                    title={`${vendor.businessName} video ${idx + 1}`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Leave a Message Callback Form (Left) + Founder & Contact Representative Cards (Right) */}
      <section
        id="contact"
        className="scroll-mt-20 border-t border-slate-200/75 bg-[#f7fafe] py-14 sm:py-16"
      >
        <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <VendorProfileClient
              mode="contact"
              slug={vendor.slug}
              businessName={vendor.businessName}
              initialLikes={vendor.likesCount || 0}
              initialDislikes={vendor.dislikesCount || 0}
            />
          </div>

          <div data-vendor-representatives className="lg:col-span-6 space-y-6">
            {representatives.map((rep, idx) => (
              <div
                key={`${rep.name}-${idx}`}
                className="overflow-hidden rounded-3xl border border-[#60b2fa]/45 bg-white p-6 shadow-[0_20px_50px_-16px_rgba(17,114,224,0.16)] sm:p-7"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border-2 border-[#bfdbfe] bg-slate-50 shadow-sm sm:h-32 sm:w-32">
                    {rep.image ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={encodeURI(rep.image)}
                          alt={rep.name}
                          className="h-full w-full object-cover object-top"
                        />
                      </>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#061833] font-serif text-3xl font-bold text-[#7cc4fa]">
                        {rep.name?.charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2.5">
                    <span className="inline-flex items-center rounded-full bg-[#eff6ff] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0b7ef3]">
                      {rep.roleLabel}
                    </span>

                    <h3 className="font-serif text-2xl font-bold text-[#081b33]">
                      {rep.name}
                    </h3>

                    <div className="space-y-1.5 text-sm text-slate-600">
                      {rep.designation && (
                        <p className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4 shrink-0 text-[#0b7ef3]" />
                          <span>
                            <strong className="text-[#0f172a]">Designation :</strong>{" "}
                            {rep.designation}
                          </span>
                        </p>
                      )}
                      {rep.email && (
                        <p className="flex items-center gap-2 break-all">
                          <Mail className="h-4 w-4 shrink-0 text-[#0b7ef3]" />
                          <a
                            href={`mailto:${rep.email}`}
                            className="hover:text-[#0b7ef3] hover:underline"
                          >
                            {rep.email}
                          </a>
                        </p>
                      )}
                      {rep.phone && (
                        <p className="flex items-center gap-2">
                          <Phone className="h-4 w-4 shrink-0 text-[#0b7ef3]" />
                          <a
                            href={`tel:${normalizeTel(rep.phone)}`}
                            className="font-semibold text-[#081b33] hover:text-[#0b7ef3]"
                          >
                            {rep.phone}
                          </a>
                        </p>
                      )}
                      {rep.website && (
                        <p className="flex items-center gap-2 pt-0.5">
                          <Globe className="h-4 w-4 shrink-0 text-[#0b7ef3]" />
                          <a
                            href={rep.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#0b7ef3] hover:underline"
                          >
                            <span>Visit Official Website</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Full-Width Google Map & Showroom Location */}
      {safeMapUrl && (
        <section id="location" data-vendor-map-section className="scroll-mt-20 bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <SectionBadge>Location Map</SectionBadge>
                <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#081b33]">
                  Visit {vendor.businessName}
                </h2>
                {fullLocation && (
                  <p className="mt-1 text-sm text-slate-600">{fullLocation}</p>
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 shadow-[0_20px_50px_-16px_rgba(8,27,51,0.18)]">
              <iframe
                src={safeMapUrl}
                title={`${vendor.businessName} location map`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-[360px] w-full border-0 sm:h-[420px]"
              />
            </div>
          </div>
        </section>
      )}

      {/* 8. Verified Buyer Reviews & Review Form */}
      <section
        id="reviews"
        className="scroll-mt-20 border-t border-slate-200/75 bg-[#f7fafe] py-14 sm:py-16"
      >
        <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6 space-y-5">
            <div>
              <SectionBadge>Buyer Feedback</SectionBadge>
              <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#081b33]">
                Verified Reviews ({reviews.length})
              </h2>
            </div>

            {reviews.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-600">
                No reviews published yet. Be the first hospitality buyer to share your experience with {vendor.businessName}.
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-sm font-bold text-[#081b33]">
                        {rev.name}
                      </strong>
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: rev.stars || 5 }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {cleanStepText(rev.review || "")}
                    </p>
                    {rev.reply && (
                      <div className="rounded-xl bg-[#eff6ff] p-3 text-xs text-slate-700">
                        <strong className="text-[#0b7ef3]">Response:</strong>{" "}
                        {cleanStepText(rev.reply)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <VendorProfileClient
              mode="review"
              slug={vendor.slug}
              businessName={vendor.businessName}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
