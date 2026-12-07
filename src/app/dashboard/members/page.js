"use client";

import ResourceManager from "@/components/dashboard/ResourceManager";
import { Badge } from "@/components/ui/badge";

export default function MembersPage() {
  return (
    <ResourceManager
      resource="members"
      title="Proud & Elite Members Directory"
      subtitle="Manage HHC hoteliers, chefs, hospitality executives, zones, classifications, and property types."
      uploadFolder="team"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Proud Members" },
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
                  className="h-10 w-10 rounded-full border border-border object-cover"
                />
              </>
            ) : (
              "—"
            ),
        },
        { key: "name", label: "Member Name" },
        { key: "company", label: "Hotel / Company" },
        { key: "classification", label: "Classification" },
        {
          key: "zone",
          label: "Zone / City",
          render: (row) => (
            <div className="text-xs">
              <span className="font-medium">{row.zone || "—"}</span>
              {row.locationCity && (
                <p className="text-muted-foreground">{row.locationCity}</p>
              )}
            </div>
          ),
        },
        {
          key: "category",
          label: "Group",
          render: (row) => <Badge variant="secondary">{row.category || "Member"}</Badge>,
        },
      ]}
      fields={[
        { name: "name", label: "Full Name", required: true },
        { name: "designation", label: "Designation" },
        { name: "company", label: "Property / Organization" },
        { name: "category", label: "Member Group", defaultValue: "Proud Member" },
        { name: "classification", label: "Classification (e.g. General Manager, Chef)" },
        { name: "propertyType", label: "Property Type (e.g. 5 Star, Resort)" },
        { name: "zone", label: "Zone (North / South / East / West)" },
        { name: "locationCity", label: "City" },
        { name: "experience", label: "Experience" },
        { name: "memberSince", label: "Member Since" },
        { name: "whatsapp", label: "WhatsApp / Contact Number" },
        { name: "tags", label: "Tags" },
        { name: "linkedin", label: "LinkedIn URL" },
        { name: "instagram", label: "Instagram URL" },
        { name: "facebook", label: "Facebook URL" },
        { name: "position", label: "Sort Position", type: "number", defaultValue: 999 },
        { name: "image", label: "Member Portrait", type: "image" },
        { name: "isHome", label: "Feature on Homepage", type: "switch", defaultValue: false },
        { name: "detail", label: "Member Bio / Notes", type: "richtext" },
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
