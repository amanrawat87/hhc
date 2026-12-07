"use client";

import ResourceManager from "@/components/dashboard/ResourceManager";

export default function AwardsPage() {
  return (
    <ResourceManager
      resource="awards"
      title="Awards & Collaborations"
      subtitle="Manage industry awards, recognitions, and event collaborations."
      uploadFolder="awards"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Awards" },
      ]}
      columns={[
        {
          key: "image",
          label: "Badge",
          render: (row) =>
            row.image ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={row.image}
                  alt={row.altText || row.title}
                  className="h-12 w-20 rounded-lg border border-border object-cover"
                />
              </>
            ) : (
              "—"
            ),
        },
        { key: "title", label: "Award / Title" },
        { key: "url", label: "Reference Link" },
        { key: "sort", label: "Sort" },
      ]}
      fields={[
        { name: "title", label: "Award Title", required: true },
        { name: "url", label: "Link URL (optional)" },
        { name: "altText", label: "Alt Text" },
        { name: "sort", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "image", label: "Award Image", type: "image", fullWidth: true },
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
