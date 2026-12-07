"use client";

import ResourceManager from "@/components/dashboard/ResourceManager";

export default function FaqsPage() {
  return (
    <ResourceManager
      resource="faqs"
      title="Frequently Asked Questions"
      subtitle="Manage membership, vendor listing, and event FAQs."
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "FAQs" },
      ]}
      columns={[
        { key: "question", label: "Question" },
        { key: "sort", label: "Sort" },
      ]}
      fields={[
        { name: "question", label: "Question", required: true, fullWidth: true },
        { name: "answer", label: "Answer (HTML)", type: "richtext", required: true },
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
