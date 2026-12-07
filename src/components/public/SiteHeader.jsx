"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  ChevronDown,
  Images,
  Menu,
  Sparkles,
  Star,
  Store,
  Video,
  X,
} from "lucide-react";
import { ActionButton } from "@/components/public/SectionUi";
import { cn } from "@/lib/utils";

const NAV_MENU = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about-us" },
  { label: "HHC Members", href: "/our-proud-members" },
  {
    label: "Membership",
    children: [
      { label: "Become an HHC Member", href: "/become-a-hhc-member" },
      {
        label: "Vendor Member Onboarding",
        href: "/become-a-hhc-vendor-member",
      },
      { label: "Membership for Students", href: "/membership-for-students" },
    ],
  },
  {
    label: "Vendors",
    matchPath: "/vendors",
    children: [
      { label: "Star Vendors", href: "/vendors/star", icon: Star },
      { label: "Preferred Vendors", href: "/vendors/preferred", icon: Award },
      { label: "Listed Vendors", href: "/vendors/listed", icon: Store },
    ],
  },
  {
    label: "Gallery",
    children: [
      { label: "Photo Gallery", href: "/photo-gallery", icon: Images },
      { label: "Video Gallery", href: "/video-gallery", icon: Video },
    ],
  },
  { label: "Contact", href: "/contact-us" },
];

function normalizeAnnouncementHref(raw) {
  const val = String(raw || "").trim();
  if (!val || /\s/.test(val)) return "/become-a-hhc-member";
  if (val.startsWith("/") || val.startsWith("http://") || val.startsWith("https://")) {
    return val;
  }
  return `/${val}`;
}

export default function SiteHeader({ settings }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";
  const isHeroHeader = isHome && !scrolled && !mobileOpen;

  const isSubActive = (sub) => pathname === sub.href;

  const isDropdownActive = (item) => {
    if (item.matchPath && pathname.startsWith(item.matchPath)) return true;
    return Boolean(item.children?.some((sub) => pathname === sub.href));
  };

  useEffect(() => {
    if (!isHome) return;

    const handleScroll = () => {
      const aboutEl = document.getElementById("about-section");
      if (aboutEl) {
        setScrolled(aboutEl.getBoundingClientRect().top <= 88);
      } else {
        setScrolled(window.scrollY > 560);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [isHome]);

  const announcement = settings?.announcement;
  const announcementHref = normalizeAnnouncementHref(announcement?.link);
  const logoSrc = settings?.logoUrl || "/uploads/legacy/logo.png";

  return (
    <header
      className={cn(
        "z-40 w-full transition-all duration-300",
        isHome ? "fixed top-0 left-0 right-0" : "sticky top-0"
      )}
    >
      {!isHeroHeader && announcement?.enabled && announcement?.text && (
        <div className="bg-[#0b3c6f] px-4 py-2 text-center text-xs font-medium text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span>{announcement.text}</span>
            {announcement.link && (
              <Link
                href={announcementHref}
                className="underline font-semibold text-amber-300 hover:text-amber-200"
              >
                Explore
              </Link>
            )}
          </div>
        </div>
      )}

      <div
        className={cn(
          "transition-all duration-300",
          isHeroHeader
            ? "border-0 bg-[#05101f]/15 backdrop-blur-md"
            : "border-b border-border/80 bg-white/95 backdrop-blur-xl shadow-xs"
        )}
      >
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrc}
              alt={settings?.siteTitle || "Happy Hotelier Club"}
              className={cn(
                "h-11 sm:h-12 w-auto object-contain transition-all duration-300",
                isHeroHeader && "brightness-0 invert"
              )}
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_MENU.map((item) => {
              if (!item.children) {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isHeroHeader
                        ? active
                          ? "bg-white/20 text-white font-semibold drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
                          : "text-white hover:text-white hover:bg-white/15 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
                        : active
                          ? "text-primary font-semibold bg-secondary"
                          : "text-foreground/80 hover:text-primary hover:bg-muted/60"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              }

              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(item.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    data-nav-dropdown={item.label}
                    onClick={() =>
                      setOpenDropdown((prev) =>
                        prev === item.label ? null : item.label
                      )
                    }
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer",
                      isHeroHeader
                        ? "text-white hover:bg-white/15 hover:text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
                        : isDropdownActive(item)
                          ? "bg-secondary font-semibold text-primary"
                          : "text-foreground/80 hover:bg-muted/60 hover:text-primary"
                    )}
                  >
                    {item.label}
                    <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                  </button>

                  {openDropdown === item.label && (
                    <div className="absolute left-0 top-full pt-1.5 w-60 z-50">
                      <div className="rounded-2xl border border-border bg-card p-1.5 shadow-xl">
                        {item.children.map((sub) => {
                          const SubIcon = sub.icon;
                          const subActive = isSubActive(sub);
                          return (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              onClick={() => setOpenDropdown(null)}
                              className={cn(
                                "group/sub flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm transition-colors",
                                subActive
                                  ? "bg-secondary font-semibold text-primary"
                                  : "text-foreground/85 hover:bg-muted hover:text-primary"
                              )}
                            >
                              {SubIcon && (
                                <SubIcon
                                  className={cn(
                                    "h-4 w-4 shrink-0 transition-colors",
                                    subActive
                                      ? "text-primary"
                                      : "text-slate-500 group-hover/sub:text-primary"
                                  )}
                                />
                              )}
                              <span>{sub.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <ActionButton
              href="/become-a-hhc-member"
              variant="primary"
              className="hidden sm:inline-flex px-4 py-2.5"
            >
              Join HHC
            </ActionButton>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors lg:hidden cursor-pointer",
                isHeroHeader
                  ? "border-white/25 text-white hover:bg-white/10"
                  : "border-border text-foreground"
              )}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="max-h-[82vh] overflow-y-auto border-b border-border bg-card px-4 py-5 shadow-xl lg:hidden">
          <div className="space-y-4">
            {NAV_MENU.map((item) => (
              <div key={item.label} className="space-y-1.5">
                {item.href ? (
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "block rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                      pathname === item.href
                        ? "bg-secondary text-primary"
                        : "text-foreground hover:bg-muted"
                    )}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <>
                    <p className="px-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {item.label}
                    </p>
                    <div className="space-y-1 pl-2">
                      {item.children.map((sub) => {
                        const SubIcon = sub.icon;
                        const subActive = isSubActive(sub);
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                              subActive
                                ? "bg-secondary font-semibold text-primary"
                                : "text-foreground/85 hover:bg-muted"
                            )}
                          >
                            {SubIcon && (
                              <SubIcon
                                className={cn(
                                  "h-4 w-4 shrink-0",
                                  subActive ? "text-primary" : "text-slate-500"
                                )}
                              />
                            )}
                            <span>{sub.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            ))}
            <div className="pt-2">
              <ActionButton
                href="/become-a-hhc-member"
                onClick={() => setMobileOpen(false)}
                variant="primary"
                className="flex w-full py-3"
              >
                Join Happy Hotelier Club
              </ActionButton>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
