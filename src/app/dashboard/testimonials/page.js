"use client";

import ResourceManager from "@/components/dashboard/ResourceManager";

export default function TestimonialsPage() {
  return (
    <ResourceManager
      resource="testimonials"
      title="Testimonials"
      subtitle="Manage member and partner quotes displayed across the homepage and testimonials page."
      uploadFolder="general"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Testimonials" },
      ]}
      columns={[
        {
          key: "image",
          label: "Avatar",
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
        { key: "name", label: "Author Name" },
        { key: "profession", label: "Role / Hotel" },
        { key: "position", label: "Order" },
      ]}
      fields={[
        { name: "name", label: "Name", required: true },
        { name: "profession", label: "Role / Company" },
        { name: "date", label: "Date" },
        { name: "position", label: "Display Order", type: "number", defaultValue: 0 },
        { name: "image", label: "Portrait Image", type: "image" },
        { name: "detail", label: "Testimonial Quote", type: "textarea", rows: 4, required: true },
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
