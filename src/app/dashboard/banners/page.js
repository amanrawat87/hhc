"use client";

import ResourceManager from "@/components/dashboard/ResourceManager";

export default function BannersPage() {
  return (
    <ResourceManager
      resource="banners"
      title="Hero Sliders"
      subtitle="Manage homepage hero carousel banners, headings, CTA links, and display order."
      uploadFolder="banners"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Hero Sliders" },
      ]}
      columns={[
        {
          key: "image",
          label: "Preview",
          render: (row) =>
            row.image ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={row.image}
                  alt={row.altText || row.title || "Banner"}
                  className="h-12 w-24 rounded-lg border border-border object-cover"
                />
              </>
            ) : (
              "—"
            ),
        },
        { key: "title", label: "Title" },
        { key: "heading", label: "Heading" },
        { key: "position", label: "Order" },
      ]}
      fields={[
        { name: "title", label: "Title", placeholder: "e.g. India Hospitality Meet" },
        { name: "heading", label: "Subheading", placeholder: "Headline copy" },
        { name: "detail", label: "Detail Copy", type: "textarea", rows: 2 },
        { name: "link", label: "Target Link", placeholder: "/become-a-hhc-member" },
        { name: "altText", label: "Image Alt Text" },
        { name: "position", label: "Display Order", type: "number", defaultValue: 1 },
        { name: "image", label: "Banner Image", type: "image", required: true, fullWidth: true },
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
  );
}
