"use client";

import ResourceManager from "@/components/dashboard/ResourceManager";

export default function CmsPagesManager() {
  return (
    <ResourceManager
      resource="pages"
      title="Dynamic Pages & Policies"
      subtitle="Edit About HHC, Lifestyle, Privacy/Return/Shipping/Cancellation Policies, and dynamic CMS pages."
      uploadFolder="pages"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Pages & Policies" },
      ]}
      categoryFilterOptions={[
        { label: "All Sections", value: "all" },
        { label: "About", value: "about" },
        { label: "Lifestyle", value: "lifestyle" },
        { label: "Category Pages", value: "category" },
        { label: "Subcategory Pages", value: "subcategory" },
        { label: "General", value: "general" },
      ]}
      columns={[
        { key: "title", label: "Title" },
        { key: "slug", label: "Slug" },
        { key: "section", label: "Section" },
        { key: "sort", label: "Sort" },
      ]}
      fields={[
        { name: "title", label: "Page Title", required: true },
        {
          name: "section",
          label: "Section",
          type: "select",
          defaultValue: "general",
          options: [
            { label: "General", value: "general" },
            { label: "About", value: "about" },
            { label: "Lifestyle", value: "lifestyle" },
            { label: "Category", value: "category" },
            { label: "Subcategory", value: "subcategory" },
          ],
        },
        { name: "slug", label: "Page Slug", type: "slug", sourceField: "title", prefix: "/page/" },
        { name: "subname", label: "Subtitle" },
        { name: "image", label: "Featured Image", type: "image" },
        { name: "sort", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "content", label: "Page Content (HTML)", type: "richtext" },
        { name: "metaTitle", label: "SEO Meta Title" },
        { name: "metaKeyword", label: "SEO Keywords" },
        { name: "metaDescription", label: "SEO Meta Description", type: "textarea", rows: 2 },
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
