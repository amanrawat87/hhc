"use client";

import ResourceManager from "@/components/dashboard/ResourceManager";
import { Badge } from "@/components/ui/badge";

export default function TeamPage() {
  return (
    <ResourceManager
      resource="team"
      title="Team & Founders"
      subtitle="Manage HHC founders, leadership profiles, and homepage team highlights."
      uploadFolder="team"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Team & Founders" },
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
        { key: "name", label: "Name" },
        { key: "designation", label: "Designation" },
        {
          key: "isHome",
          label: "Homepage",
          render: (row) => (
            <Badge variant={row.isHome ? "default" : "outline"}>
              {row.isHome ? "Featured" : "Standard"}
            </Badge>
          ),
        },
        { key: "position", label: "Order" },
      ]}
      fields={[
        { name: "name", label: "Full Name", required: true },
        { name: "subname", label: "Role / Subtitle (e.g. Founder)" },
        { name: "designation", label: "Designation" },
        { name: "company", label: "Organization" },
        { name: "category", label: "Category", defaultValue: "Team" },
        { name: "position", label: "Display Order", type: "number", defaultValue: 1 },
        { name: "image", label: "Portrait Image", type: "image" },
        { name: "isHome", label: "Show on Homepage", type: "switch", defaultValue: true },
        { name: "linkedin", label: "LinkedIn URL" },
        { name: "instagram", label: "Instagram URL" },
        { name: "detail", label: "Biography", type: "richtext" },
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
