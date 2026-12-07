"use client";

import ResourceManager from "@/components/dashboard/ResourceManager";

export default function AdvisoryPage() {
  return (
    <ResourceManager
      resource="advisory"
      title="Advisory Board"
      subtitle="Manage hospitality industry mentors and advisory board members."
      uploadFolder="advisory"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Advisory Board" },
      ]}
      columns={[
        {
          key: "image",
          label: "Photo",
          render: (row) =>
            row.image ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={row.image}
                  alt={row.name}
                  className="h-11 w-11 rounded-full border border-border object-cover"
                />
              </>
            ) : (
              "—"
            ),
        },
        { key: "name", label: "Advisor Name" },
        { key: "designation", label: "Title / Credentials" },
        { key: "sort", label: "Sort" },
      ]}
      fields={[
        { name: "name", label: "Advisor Name", required: true },
        { name: "designation", label: "Title / Role" },
        { name: "sort", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "image", label: "Portrait Image", type: "image" },
        { name: "description", label: "Biography", type: "richtext" },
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
