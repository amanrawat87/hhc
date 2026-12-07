"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Store,
  CalendarDays,
  Inbox,
  Newspaper,
  CreditCard,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency } from "@/lib/utils";

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/cms/overview", {
        credentials: "include",
        cache: "no-store",
      }).catch(() => null);
      if (!res?.ok || cancelled) return;
      const json = await res.json();
      if (!cancelled) setData(json);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = data?.stats || {};
  const kpis = [
    {
      label: "Active Members",
      value: stats.membersCount ?? "—",
      icon: Users,
      href: "/dashboard/members",
    },
    {
      label: "Active Vendors",
      value: stats.vendorsCount ?? "—",
      icon: Store,
      href: "/dashboard/vendors",
    },
    {
      label: "Events & Classes",
      value: stats.eventsCount ?? "—",
      icon: CalendarDays,
      href: "/dashboard/events",
    },
    {
      label: "New Enquiries",
      value: stats.newEnquiriesCount ?? "—",
      sub: `${stats.totalEnquiriesCount ?? 0} total`,
      icon: Inbox,
      href: "/dashboard/enquiries",
    },
    {
      label: "Published Blogs",
      value: stats.blogsCount ?? "—",
      icon: Newspaper,
      href: "/dashboard/blogs",
    },
    {
      label: "Verified Payments",
      value: formatCurrency((stats.paidRevenuePaise || 0) / 100),
      sub: `${stats.paidOrdersCount ?? 0} paid orders`,
      icon: CreditCard,
      href: "/dashboard/payments",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Welcome back, {user?.name || "Administrator"}
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold tracking-tight sm:text-3xl">
            Happy Hotelier Club Control Center
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Real-time overview of community records, vendor directory, enquiries,
            and Razorpay payments.
          </p>
        </div>
        <Badge variant="success" className="self-start sm:self-center">
          Role: {user?.role?.replace("_", " ")}
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link key={kpi.label} href={kpi.href} className="group block">
              <Card className="h-full transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {kpi.label}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="font-serif text-3xl font-bold tracking-tight">
                        {kpi.value}
                      </p>
                      {kpi.sub && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {kpi.sub}
                        </p>
                      )}
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" />
              Traffic Trend (Last 14 Days)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {data?.dailyViews?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.dailyViews}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="day" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="views"
                    stroke="#2491e4"
                    fill="#2491e4"
                    fillOpacity={0.18}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Traffic data will populate automatically as visitors browse the
                public website.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Enquiries</CardTitle>
            <Link
              href="/dashboard/enquiries"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {(data?.recentEnquiries || []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No enquiries yet.</p>
            ) : (
              data.recentEnquiries.map((eq) => (
                <div
                  key={eq._id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border p-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                      {eq.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {eq.sourceType?.replace(/_/g, " ")} • {eq.email}
                    </p>
                  </div>
                  <Badge variant={eq.status === "new" ? "warning" : "secondary"}>
                    {eq.status}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
