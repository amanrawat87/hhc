"use client";

import { useEffect, useState } from "react";
import Breadcrumb from "@/components/dashboard/Breadcrumb";
import ResourceManager from "@/components/dashboard/ResourceManager";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SeoAndRedirectsPage() {
  const [tab, setTab] = useState("audit");
  const [audit, setAudit] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (tab !== "audit") return;
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/cms/seo", {
        credentials: "include",
        cache: "no-store",
      }).catch(() => null);
      if (!cancelled && res?.ok) {
        setAudit(await res.json());
      }
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [tab]);

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "SEO & Redirects" },
        ]}
      />

      <div className="flex items-center gap-2 border-b border-border pb-3">
        <Button
          variant={tab === "audit" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("audit")}
        >
          Metadata Audit
        </Button>
        <Button
          variant={tab === "redirects" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("redirects")}
        >
          Custom Redirects (301/302)
        </Button>
      </div>

      {tab === "audit" ? (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs uppercase text-muted-foreground">
                  Pages Audited
                </CardTitle>
              </CardHeader>
              <CardContent className="font-serif text-3xl font-bold">
                {audit?.totals?.pages ?? "—"}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs uppercase text-muted-foreground">
                  Blogs Audited
                </CardTitle>
              </CardHeader>
              <CardContent className="font-serif text-3xl font-bold">
                {audit?.totals?.blogs ?? "—"}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs uppercase text-muted-foreground">
                  Vendors Audited
                </CardTitle>
              </CardHeader>
              <CardContent className="font-serif text-3xl font-bold">
                {audit?.totals?.vendors ?? "—"}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs uppercase text-muted-foreground">
                  Missing SEO Fields
                </CardTitle>
              </CardHeader>
              <CardContent className="font-serif text-3xl font-bold text-amber-600">
                {audit?.totals?.issuesCount ?? "—"}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Actionable SEO Gaps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {loading ? (
                <p className="text-sm text-muted-foreground">Running audit...</p>
              ) : !(audit?.issues || []).length ? (
                <p className="text-sm text-emerald-600 font-medium">
                  All active pages, blogs, and vendors have required SEO fields.
                </p>
              ) : (
                audit.issues.map((issue, idx) => (
                  <div
                    key={`${issue.slug}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-3 text-sm"
                  >
                    <div>
                      <Badge variant="outline" className="mr-2">
                        {issue.type}
                      </Badge>
                      <span className="font-semibold">{issue.title}</span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        {issue.slug}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {issue.missing.map((m) => (
                        <Badge key={m} variant="warning">
                          Missing {m}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <ResourceManager
          hideBreadcrumbs
          resource="redirects"
          title="Redirect Rules"
          columns={[
            { key: "source", label: "From Path" },
            { key: "destination", label: "Destination" },
            { key: "statusCode", label: "HTTP Code" },
          ]}
          fields={[
            { name: "source", label: "Source Path", required: true, placeholder: "/old-path" },
            { name: "destination", label: "Destination Path", required: true, placeholder: "/new-path" },
            {
              name: "statusCode",
              label: "HTTP Redirect Code",
              type: "select",
              defaultValue: 301,
              options: [
                { label: "301 Permanent", value: 301 },
                { label: "302 Temporary", value: 302 },
              ],
            },
            {
              name: "status",
              label: "Status",
              type: "select",
              defaultValue: "active",
              options: [
                { label: "Active", value: "active" },
                { label: "Inactive", value: "inactive" },
              ],
            },
          ]}
        />
      )}
    </div>
  );
}
