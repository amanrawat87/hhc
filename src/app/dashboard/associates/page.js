"use client";

import ResourceManager from "@/components/dashboard/ResourceManager";

export default function AssociatesPage() {
  return (
    <ResourceManager
      resource="associates"
      title="Associates & Partners"
      subtitle="Manage partner hotel chains, hospitality brands, and institutional logos."
      uploadFolder="associates"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Associates" },
      ]}
      columns={[
        {
          key: "image",
          label: "Logo",
          render: (row) =>
            row.image ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={row.image}
                  alt={row.altText || row.name}
                  className="h-12 w-24 rounded-lg border border-border bg-white object-contain p-1"
                />
              </>
            ) : (
              "—"
            ),
        },
        { key: "name", label: "Partner Name" },
        { key: "altText", label: "Alt Text" },
        { key: "sort", label: "Sort" },
      ]}
      fields={[
        { name: "name", label: "Partner Name" },
        { name: "altText", label: "Alt Text" },
        { name: "websiteUrl", label: "Website URL (optional)" },
        { name: "sort", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "image", label: "Partner Logo", type: "image", required: true, fullWidth: true },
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
