"use client";

import { useEffect, useState } from "react";
import { Save, Upload } from "lucide-react";
import Breadcrumb from "@/components/dashboard/Breadcrumb";
import { uploadAsset } from "@/components/dashboard/ResourceManager";
import { Toast } from "@/components/dashboard/Toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export default function GlobalSettingsPage() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/cms/settings", {
        credentials: "include",
        cache: "no-store",
      }).catch(() => null);
      if (!cancelled && res?.ok) {
        const data = await res.json();
        setForm({
          siteTitle: "Happy Hotelier Club",
          metaKeyword: "",
          metaDescription: "",
          logoUrl: "",
          faviconUrl: "",
          phone1: "",
          phone2: "",
          email1: "",
          email2: "",
          address: "",
          aboutSummary: "",
          mapEmbedUrl: "",
          enquiryNotifyEmail: "",
          ...data.item,
          social: {
            facebook: "",
            instagram: "",
            linkedin: "",
            twitter: "",
            youtube: "",
            whatsapp: "",
            ...(data.item?.social || {}),
          },
          announcement: {
            enabled: false,
            text: "",
            link: "",
            ...(data.item?.announcement || {}),
          },
          payments: {
            razorpayEnabled: true,
            currency: "INR",
            ...(data.item?.payments || {}),
          },
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/cms/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setToast({ message: "Global settings saved.", type: "success" });
      } else {
        setToast({ message: "Failed to save settings.", type: "error" });
      }
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <div className="p-6 text-sm text-muted-foreground">Loading settings...</div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Global Settings" },
        ]}
      />

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl">
              Brand &amp; Default SEO
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-sm font-semibold">Site Title</label>
              <Input
                required
                value={form.siteTitle}
                onChange={(e) => setForm((p) => ({ ...p, siteTitle: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">Logo URL</label>
              <div className="flex items-center gap-2">
                <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={form.logoUrl || "/uploads/legacy/logo.png"}
                    alt="Site logo preview"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <Input
                  value={form.logoUrl}
                  onChange={(e) => setForm((p) => ({ ...p, logoUrl: e.target.value }))}
                />
                <label className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-border bg-muted px-3 text-xs font-semibold">
                  <Upload className="h-3.5 w-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadAsset(f, "general");
                      setForm((p) => ({ ...p, logoUrl: url }));
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">Enquiry Notification Email</label>
              <Input
                type="email"
                value={form.enquiryNotifyEmail}
                onChange={(e) =>
                  setForm((p) => ({ ...p, enquiryNotifyEmail: e.target.value }))
                }
              />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-sm font-semibold">Meta Keywords</label>
              <Input
                value={form.metaKeyword}
                onChange={(e) => setForm((p) => ({ ...p, metaKeyword: e.target.value }))}
              />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-sm font-semibold">Meta Description</label>
              <textarea
                rows={2}
                value={form.metaDescription}
                onChange={(e) =>
                  setForm((p) => ({ ...p, metaDescription: e.target.value }))
                }
                className="w-full rounded-lg border border-border bg-muted/40 p-3 text-sm"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl">
              Contact &amp; Social Profiles
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">Primary Phone</label>
              <Input
                value={form.phone1}
                onChange={(e) => setForm((p) => ({ ...p, phone1: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">Primary Email</label>
              <Input
                value={form.email1}
                onChange={(e) => setForm((p) => ({ ...p, email1: e.target.value }))}
              />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-sm font-semibold">Address</label>
              <Input
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              />
            </div>
            {["facebook", "instagram", "linkedin", "twitter", "youtube", "whatsapp"].map(
              (net) => (
                <div key={net} className="space-y-1.5">
                  <label className="text-sm font-semibold capitalize">{net}</label>
                  <Input
                    value={form.social?.[net] || ""}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        social: { ...p.social, [net]: e.target.value },
                      }))
                    }
                  />
                </div>
              )
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl">
              Announcement Strip &amp; Razorpay Checkout
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3 sm:col-span-2">
              <Switch
                checked={Boolean(form.announcement?.enabled)}
                onCheckedChange={(checked) =>
                  setForm((p) => ({
                    ...p,
                    announcement: { ...p.announcement, enabled: checked },
                  }))
                }
              />
              <span className="text-sm font-medium">
                Show Top Announcement Strip
              </span>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">Announcement Text</label>
              <Input
                value={form.announcement?.text || ""}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    announcement: { ...p.announcement, text: e.target.value },
                  }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">Announcement Link</label>
              <Input
                value={form.announcement?.link || ""}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    announcement: { ...p.announcement, link: e.target.value },
                  }))
                }
              />
            </div>
            <div className="flex items-center gap-3 sm:col-span-2 pt-2">
              <Switch
                checked={Boolean(form.payments?.razorpayEnabled)}
                onCheckedChange={(checked) =>
                  setForm((p) => ({
                    ...p,
                    payments: { ...p.payments, razorpayEnabled: checked },
                  }))
                }
              />
              <span className="text-sm font-medium">
                Enable Razorpay Online Checkout on Membership &amp; Event Plans
              </span>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving Settings..." : "Save Global Settings"}
          </Button>
        </div>
      </form>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  );
}
