"use client";

import { useState } from "react";
import Breadcrumb from "@/components/dashboard/Breadcrumb";
import ResourceManager from "@/components/dashboard/ResourceManager";
import { Button } from "@/components/ui/button";

export default function MomentsAndReelsPage() {
  const [tab, setTab] = useState("moments");

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Moments & Reels" },
        ]}
      />

      <div className="flex items-center gap-2 border-b border-border pb-3">
        <Button
          variant={tab === "moments" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("moments")}
        >
          Happy Moments Albums
        </Button>
        <Button
          variant={tab === "instagram" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("instagram")}
        >
          Instagram Reels
        </Button>
      </div>

      {tab === "moments" ? (
        <ResourceManager
          hideBreadcrumbs
          resource="moments"
          title="Happy Moments"
          uploadFolder="moments"
          columns={[
            { key: "title", label: "Album Title" },
            {
              key: "photos",
              label: "Photos",
              render: (row) => `${row.photos?.length || 0} photo(s)`,
            },
            { key: "sort", label: "Sort" },
          ]}
          fields={[
            { name: "title", label: "Moment Album Title", required: true },
            { name: "slug", label: "Slug", type: "slug", sourceField: "title", prefix: "/moments/" },
            { name: "sort", label: "Sort Order", type: "number", defaultValue: 0 },
            { name: "photos", label: "Moment Photos", type: "photoList" },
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
          resource="instagram"
          title="Instagram Reels"
          uploadFolder="instagram"
          columns={[
            { key: "embedUrl", label: "Instagram Reel URL / ID" },
            { key: "caption", label: "Caption" },
            { key: "sort", label: "Sort" },
          ]}
          fields={[
            { name: "embedUrl", label: "Instagram Reel URL", required: true, fullWidth: true },
            { name: "caption", label: "Caption", fullWidth: true },
            { name: "thumbnail", label: "Thumbnail Override", type: "image" },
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
      )}
    </div>
  );
}
