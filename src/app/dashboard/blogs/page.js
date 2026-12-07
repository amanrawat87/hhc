"use client";

import { useState } from "react";
import Breadcrumb from "@/components/dashboard/Breadcrumb";
import ResourceManager from "@/components/dashboard/ResourceManager";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function BlogsManagerPage() {
  const [tab, setTab] = useState("blogs");

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Blog & Comments" },
        ]}
      />

      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <Button
          variant={tab === "blogs" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("blogs")}
        >
          Blog Articles
        </Button>
        <Button
          variant={tab === "categories" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("categories")}
        >
          Categories
        </Button>
        <Button
          variant={tab === "comments" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("comments")}
        >
          Comments Moderation
        </Button>
      </div>

      {tab === "blogs" && (
        <ResourceManager
          hideBreadcrumbs
          resource="blogs"
          title="Blog Articles"
          uploadFolder="blogs"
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
            { key: "title", label: "Title" },
            { key: "category", label: "Category" },
            { key: "authorName", label: "Author" },
            { key: "publishedDate", label: "Date" },
          ]}
          fields={[
            { name: "title", label: "Article Title", required: true },
            { name: "category", label: "Category Name" },
            { name: "slug", label: "Article Slug", type: "slug", sourceField: "title", prefix: "/blog/" },
            { name: "authorName", label: "Author", defaultValue: "HHC Editorial" },
            { name: "publishedDate", label: "Publish Date", placeholder: "YYYY-MM-DD" },
            { name: "image", label: "Cover Image", type: "image" },
            { name: "sort", label: "Sort Order", type: "number", defaultValue: 0 },
            { name: "excerpt", label: "Short Excerpt", type: "textarea", rows: 2 },
            { name: "content", label: "Article Content (HTML)", type: "richtext" },
            { name: "tags", label: "Tags (comma separated)", type: "tags" },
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
      )}

      {tab === "categories" && (
        <ResourceManager
          hideBreadcrumbs
          resource="blog-categories"
          title="Blog Categories"
          columns={[
            { key: "name", label: "Category Name" },
            { key: "slug", label: "Slug" },
            { key: "sort", label: "Sort" },
          ]}
          fields={[
            { name: "name", label: "Category Name", required: true },
            { name: "slug", label: "Slug", type: "slug", sourceField: "name", prefix: "/blog?category=" },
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

      {tab === "comments" && (
        <ResourceManager
          hideBreadcrumbs
          resource="blog-comments"
          title="Blog Comments"
          allowCreate={false}
          showStatusToggle={false}
          statusFilterOptions={[
            { label: "All Comments", value: "all" },
            { label: "Pending", value: "pending" },
            { label: "Approved", value: "approved" },
            { label: "Rejected", value: "rejected" },
          ]}
          columns={[
            { key: "name", label: "Author" },
            { key: "email", label: "Email" },
            { key: "blogSlug", label: "Article" },
            { key: "message", label: "Comment" },
            {
              key: "status",
              label: "Moderation",
              render: (row) => (
                <Badge
                  variant={
                    row.status === "approved"
                      ? "success"
                      : row.status === "rejected"
                        ? "destructive"
                        : "warning"
                  }
                >
                  {row.status}
                </Badge>
              ),
            },
          ]}
          fields={[
            { name: "name", label: "Reader Name" },
            { name: "email", label: "Reader Email" },
            { name: "message", label: "Comment", type: "textarea", rows: 3 },
            { name: "reply", label: "Admin Reply", type: "textarea", rows: 3 },
            {
              name: "status",
              label: "Moderation Status",
              type: "select",
              options: [
                { label: "Pending", value: "pending" },
                { label: "Approved", value: "approved" },
                { label: "Rejected", value: "rejected" },
              ],
            },
          ]}
        />
      )}
    </div>
  );
}
