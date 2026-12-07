"use client";

import { useState } from "react";
import Breadcrumb from "@/components/dashboard/Breadcrumb";
import ResourceManager from "@/components/dashboard/ResourceManager";
import { Button } from "@/components/ui/button";

export default function WorksAndCountersPage() {
  const [tab, setTab] = useState("counters");

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Counters & How It Works" },
        ]}
      />

      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <Button
          variant={tab === "counters" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("counters")}
        >
          Impact Counters
        </Button>
        <Button
          variant={tab === "works" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("works")}
        >
          How It Works Steps
        </Button>
      </div>

      {tab === "counters" ? (
        <ResourceManager
          hideBreadcrumbs
          resource="counters"
          title="Homepage Counters"
          uploadFolder="works"
          columns={[
            { key: "countText", label: "Count / Value" },
            { key: "label", label: "Metric Label" },
            { key: "sort", label: "Sort" },
          ]}
          fields={[
            { name: "countText", label: "Count Text (e.g. 500+)", required: true },
            { name: "label", label: "Metric Label", required: true },
            { name: "icon", label: "Icon Image", type: "image" },
            { name: "showIcon", label: "Display Icon", type: "switch", defaultValue: true },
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
      ) : (
        <ResourceManager
          hideBreadcrumbs
          resource="works"
          title="How It Works Steps"
          uploadFolder="works"
          columns={[
            { key: "title", label: "Step Title" },
            { key: "detail", label: "Description" },
            { key: "position", label: "Order" },
          ]}
          fields={[
            { name: "title", label: "Step Title", required: true },
            { name: "position", label: "Step Order", type: "number", defaultValue: 1 },
            { name: "detail", label: "Step Detail", type: "textarea", rows: 3 },
            { name: "image", label: "Step Image / Icon", type: "image" },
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
