"use client";

import ResourceManager from "@/components/dashboard/ResourceManager";

export default function VideosPage() {
  return (
    <ResourceManager
      resource="videos"
      title="Video Gallery"
      subtitle="Manage embedded YouTube hospitality panels, sessions, and event recap films."
      uploadFolder="videos"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Video Gallery" },
      ]}
      columns={[
        {
          key: "thumbnail",
          label: "Thumbnail",
          render: (row) =>
            row.thumbnail ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={row.thumbnail}
                  alt={row.title}
                  className="h-12 w-20 rounded-lg border border-border object-cover"
                />
              </>
            ) : (
              "—"
            ),
        },
        { key: "title", label: "Video Title" },
        { key: "youtubeId", label: "YouTube ID" },
        { key: "sort", label: "Sort" },
      ]}
      fields={[
        { name: "title", label: "Video Title", required: true },
        {
          name: "youtubeUrl",
          label: "YouTube URL",
          required: true,
          placeholder: "https://www.youtube.com/watch?v=...",
        },
        { name: "thumbnail", label: "Custom Thumbnail (optional)", type: "image" },
        { name: "sort", label: "Sort Order", type: "number", defaultValue: 0 },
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
