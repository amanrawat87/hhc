"use client";

import ResourceManager from "@/components/dashboard/ResourceManager";
import { Badge } from "@/components/ui/badge";

export default function EventsPage() {
  return (
    <ResourceManager
      resource="events"
      title="Events, Meetups & Masterclasses"
      subtitle="Manage upcoming events, past conclaves, event photo galleries, trendy highlights, and masterclasses."
      uploadFolder="events"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Events & Masterclasses" },
      ]}
      categoryFilterOptions={[
        { label: "All Categories", value: "all" },
        { label: "Upcoming", value: "upcoming" },
        { label: "Past Events", value: "past" },
        { label: "Trendy", value: "trendy" },
        { label: "Masterclass", value: "masterclass" },
        { label: "HHC Run", value: "hhcrun" },
      ]}
      columns={[
        {
          key: "image",
          label: "Cover",
          render: (row) =>
            row.image ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={row.image}
                  alt={row.title}
                  className="h-12 w-16 rounded-lg border border-border object-cover"
                />
              </>
            ) : (
              "—"
            ),
        },
        { key: "title", label: "Event Title" },
        {
          key: "category",
          label: "Category",
          render: (row) => <Badge variant="secondary">{row.category}</Badge>,
        },
        { key: "dateText", label: "Date" },
        { key: "place", label: "Venue / City" },
      ]}
      fields={[
        { name: "title", label: "Event Title", required: true },
        {
          name: "category",
          label: "Event Category",
          type: "select",
          defaultValue: "upcoming",
          options: [
            { label: "Upcoming", value: "upcoming" },
            { label: "Past Event", value: "past" },
            { label: "Trendy", value: "trendy" },
            { label: "Masterclass", value: "masterclass" },
            { label: "HHC Run", value: "hhcrun" },
          ],
        },
        { name: "slug", label: "Event Slug", type: "slug", sourceField: "title", prefix: "/events/" },
        { name: "dateText", label: "Event Date Label", placeholder: "e.g. 25 Nov 2025" },
        { name: "timeText", label: "Event Time", placeholder: "e.g. 6:30 PM onwards" },
        { name: "place", label: "Location / Hotel" },
        { name: "url", label: "External Link (optional)" },
        { name: "buttonLabel", label: "Button Label", defaultValue: "Learn More" },
        { name: "sort", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "image", label: "Cover Poster", type: "image", fullWidth: true },
        { name: "detail", label: "Event Description", type: "richtext" },
        { name: "photos", label: "Event Highlight Gallery", type: "photoList" },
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
