"use client";

import { useState } from "react";
import Breadcrumb from "@/components/dashboard/Breadcrumb";
import ResourceManager from "@/components/dashboard/ResourceManager";
import { Button } from "@/components/ui/button";

export default function GalleryManagerPage() {
  const [tab, setTab] = useState("photos");

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Photo Gallery" },
        ]}
      />

      <div className="flex items-center gap-2 border-b border-border pb-3">
        <Button
          variant={tab === "photos" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("photos")}
        >
          Gallery Photos
        </Button>
        <Button
          variant={tab === "albums" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("albums")}
        >
          Photo Albums
        </Button>
      </div>

      {tab === "photos" ? (
        <ResourceManager
          hideBreadcrumbs
          resource="gallery-photos"
          title="Gallery Photos"
          uploadFolder="gallery"
          columns={[
            {
              key: "image",
              label: "Photo",
              render: (row) => (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={row.image}
                    alt={row.title || "Gallery"}
                    className="h-12 w-16 rounded-lg border border-border object-cover"
                  />
                </>
              ),
            },
            { key: "title", label: "Caption / Title" },
            { key: "albumName", label: "Album" },
            { key: "sort", label: "Sort" },
          ]}
          fields={[
            { name: "title", label: "Caption / Title" },
            { name: "albumName", label: "Album Name" },
            { name: "sort", label: "Sort Order", type: "number", defaultValue: 0 },
            { name: "image", label: "Photo Image", type: "image", required: true, fullWidth: true },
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
      ) : (
        <ResourceManager
          hideBreadcrumbs
          resource="gallery-albums"
          title="Photo Albums"
          uploadFolder="gallery"
          columns={[
            {
              key: "coverImage",
              label: "Cover",
              render: (row) =>
                row.coverImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={row.coverImage}
                      alt={row.title}
                      className="h-12 w-16 rounded-lg border border-border object-cover"
                    />
                  </>
                ) : (
                  "—"
                ),
            },
            { key: "title", label: "Album Name" },
            { key: "detail", label: "Description" },
            { key: "sort", label: "Sort" },
          ]}
          fields={[
            { name: "title", label: "Album Title", required: true },
            { name: "slug", label: "Album Slug", type: "slug", sourceField: "title", prefix: "/photo-gallery/" },
            { name: "detail", label: "Description", type: "textarea", rows: 2 },
            { name: "sort", label: "Sort Order", type: "number", defaultValue: 0 },
            { name: "coverImage", label: "Cover Image", type: "image", fullWidth: true },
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
