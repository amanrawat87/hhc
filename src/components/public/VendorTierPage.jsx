import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SectionBadge } from "@/components/public/SectionUi";
import VendorDirectoryClient from "@/components/public/VendorDirectoryClient";
import { getVendorsByTier } from "@/lib/publicData";

const TIER_CONTENT = {
  Star: {
    breadcrumbLabel: "Star Vendors",
    badge: "Star Vendors",
    title: "Star Vendors",
    bannerImage: "/uploads/legacy/album/1785325551_DKPL8884.jpg",
    bannerAlt: "Happy Hotelier Club hospitality leaders conclave",
    description:
      "Premier strategic hospitality suppliers and marquee solution partners trusted by leading hotel groups across India.",
    listBadge: "Featured Directory",
    listHeading: "Meet Our Trusted Star Vendors",
    listSubheading:
      "Connect directly with HHC's flagship hospitality partners — complete with verified leadership contacts, addresses, websites, and instant WhatsApp support.",
  },
  Preferred: {
    breadcrumbLabel: "Preferred Vendors",
    badge: "Preferred Vendors",
    title: "Preferred Vendors",
    bannerImage: "/uploads/legacy/album/1785325411_0S6A1847.JPG",
    bannerAlt: "Happy Hotelier Club members roundtable session",
    description:
      "Vetted preferred hospitality suppliers delivering reliable kitchen equipment, amenities, linen, signage, and B2B services.",
    listBadge: "Preferred Network",
    listHeading: "Meet Our Preferred Hospitality Vendors",
    listSubheading:
      "Explore trusted supplier partners serving hotels, restaurants, and hospitality enterprises across India.",
  },
  Listed: {
    breadcrumbLabel: "Listed Vendors",
    badge: "Listed Vendors",
    title: "Listed Vendors",
    bannerImage: "/uploads/legacy/album/1685350387_7Q2A1058-min.jpg",
    bannerAlt: "Happy Hotelier Club hospitality networking event",
    description:
      "Verified listed hospitality suppliers and regional service specialists approved for the HHC community.",
    listBadge: "Listed Network",
    listHeading: "Meet Our Listed Hospitality Vendors",
    listSubheading:
      "Discover verified specialty suppliers and boutique hospitality service brands approved by HHC.",
  },
};

export default async function VendorTierPage({ tier = "Star" }) {
  const meta = TIER_CONTENT[tier] || TIER_CONTENT.Star;
  const { items, nowMs } = await getVendorsByTier(tier);

  return (
    <div className="bg-[#f7fafe]">
      {/* 1. Full-Bleed Hospitality Background Breadcrumb Banner */}
      <section
        data-vendor-breadcrumb-banner
        className="relative overflow-hidden bg-[#041022] py-14 text-white sm:py-16 lg:py-20"
      >
        {/* Background Event Photograph */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={meta.bannerImage}
          alt={meta.bannerAlt}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_28%]"
        />

        {/* Multi-layered Deep Navy Gradient Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041124]/92 via-[#061833]/82 to-[#041124]/60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030b17]/85 via-transparent to-[#041022]/55"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            data-vendor-breadcrumb
            className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md sm:text-sm"
          >
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/55" />
            <span className="text-white/80">Vendors</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/55" />
            <span className="font-semibold text-[#7cc4fa]">
              {meta.breadcrumbLabel}
            </span>
          </nav>

          <div className="mt-6 max-w-3xl">
            <SectionBadge light>{meta.badge}</SectionBadge>
            <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-white drop-shadow-xs sm:text-5xl">
              {meta.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              {meta.description}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Section Badge + Heading + Subheading -> Vendor Cards */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="space-y-8">
          <div data-vendor-list-header className="max-w-3xl">
            <SectionBadge>{meta.listBadge}</SectionBadge>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#081b33] sm:text-4xl">
              {meta.listHeading}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              {meta.listSubheading}
            </p>
          </div>

          <VendorDirectoryClient
            tier={tier}
            initialItems={items}
            initialNowMs={nowMs}
          />
        </div>
      </div>
    </div>
  );
}
