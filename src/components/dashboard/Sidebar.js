"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Image as ImageIcon,
  CalendarDays,
  Users,
  Award,
  Video,
  Newspaper,
  MessageSquareQuote,
  HelpCircle,
  Store,
  Inbox,
  CreditCard,
  Settings,
  ShieldCheck,
  SearchCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Building2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

const NAV_GROUPS = [
  {
    id: "overview",
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        module: "dashboard",
      },
    ],
  },
  {
    id: "cms",
    label: "Website Content",
    items: [
      {
        label: "Hero Sliders",
        href: "/dashboard/banners",
        icon: Sparkles,
        module: "banners",
      },
      {
        label: "Pages & Policies",
        href: "/dashboard/pages",
        icon: FileText,
        module: "pages",
      },
      {
        label: "Counters & Steps",
        href: "/dashboard/works",
        icon: Building2,
        module: "works",
      },
      {
        label: "Testimonials",
        href: "/dashboard/testimonials",
        icon: MessageSquareQuote,
        module: "testimonials",
      },
      {
        label: "FAQs",
        href: "/dashboard/faqs",
        icon: HelpCircle,
        module: "faqs",
      },
    ],
  },
  {
    id: "community",
    label: "Community & Events",
    items: [
      {
        label: "Events & Classes",
        href: "/dashboard/events",
        icon: CalendarDays,
        module: "events",
      },
      {
        label: "Moments & Reels",
        href: "/dashboard/moments",
        icon: Sparkles,
        module: "moments",
      },
      {
        label: "Team & Founders",
        href: "/dashboard/team",
        icon: Users,
        module: "team",
      },
      {
        label: "Advisory Board",
        href: "/dashboard/advisory",
        icon: Users,
        module: "advisory",
      },
      {
        label: "Proud Members",
        href: "/dashboard/members",
        icon: Users,
        module: "members",
      },
      {
        label: "Associates",
        href: "/dashboard/associates",
        icon: Building2,
        module: "associates",
      },
      {
        label: "Awards",
        href: "/dashboard/awards",
        icon: Award,
        module: "awards",
      },
    ],
  },
  {
    id: "media",
    label: "Media & Editorial",
    items: [
      {
        label: "Photo Gallery",
        href: "/dashboard/gallery",
        icon: ImageIcon,
        module: "gallery",
      },
      {
        label: "Video Gallery",
        href: "/dashboard/videos",
        icon: Video,
        module: "videos",
      },
      {
        label: "Blog & Comments",
        href: "/dashboard/blogs",
        icon: Newspaper,
        module: "blogs",
      },
    ],
  },
  {
    id: "commerce",
    label: "Vendors, Leads & Payments",
    items: [
      {
        label: "Vendor Directory",
        href: "/dashboard/vendors",
        icon: Store,
        module: "vendors",
      },
      {
        label: "Enquiries",
        href: "/dashboard/enquiries",
        icon: Inbox,
        module: "enquiries",
      },
      {
        label: "Plans & Payments",
        href: "/dashboard/payments",
        icon: CreditCard,
        module: "payments",
      },
    ],
  },
  {
    id: "system",
    label: "System & SEO",
    items: [
      {
        label: "SEO & Redirects",
        href: "/dashboard/seo",
        icon: SearchCheck,
        module: "settings",
      },
      {
        label: "Admin Users",
        href: "/dashboard/users",
        icon: ShieldCheck,
        module: "users",
      },
      {
        label: "Global Settings",
        href: "/dashboard/settings",
        icon: Settings,
        module: "settings",
      },
    ],
  },
];

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const pathname = usePathname();
  const { hasPermission } = useAuth();
  const [brandLogo, setBrandLogo] = useState("/uploads/legacy/logo.png");
  const [openGroups, setOpenGroups] = useState({
    overview: true,
    cms: true,
    community: true,
    media: true,
    commerce: true,
    system: true,
  });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/cms/settings", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.item?.logoUrl) {
          setBrandLogo(data.item.logoUrl);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleGroup = (id) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-card transition-all duration-200 lg:static",
          collapsed ? "w-20" : "w-72",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link
            href="/dashboard"
            data-dashboard-brand-logo
            className="flex items-center gap-2.5 overflow-hidden"
          >
            {collapsed ? (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-white p-1 shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/uploads/legacy/fevi-icon.png"
                  alt="HHC"
                  className="h-7 w-7 object-contain"
                />
              </div>
            ) : (
              <>
                <div className="flex h-10 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-white px-2.5 py-1 shadow-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={brandLogo}
                    alt="Happy Hotelier Club"
                    onError={() => setBrandLogo("/uploads/legacy/logo.png")}
                    className="h-7 w-auto max-w-[125px] object-contain"
                  />
                </div>
                <span className="truncate text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  CMS
                </span>
              </>
            )}
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:inline-flex cursor-pointer"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted lg:hidden cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter((item) =>
              hasPermission(item.module)
            );
            if (visibleItems.length === 0) return null;
            const isOpen = openGroups[group.id] ?? true;

            return (
              <div key={group.id} className="space-y-1">
                {!collapsed && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="flex w-full items-center justify-between px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform",
                        isOpen ? "rotate-0" : "-rotate-90"
                      )}
                    />
                  </button>
                )}

                {(collapsed || isOpen) && (
                  <div className="space-y-1">
                    {visibleItems.map((item) => {
                      const Icon = item.icon;
                      const isActive =
                        item.href === "/dashboard"
                          ? pathname === "/dashboard"
                          : pathname?.startsWith(item.href);

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={onCloseMobile}
                          title={collapsed ? item.label : undefined}
                          className={cn(
                            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                            isActive
                              ? "bg-primary text-primary-foreground shadow-sm"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground",
                            collapsed && "justify-center px-2"
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          {!collapsed && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
