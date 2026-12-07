"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Breadcrumb from "@/components/dashboard/Breadcrumb";
import DataTable from "@/components/dashboard/DataTable";
import TableToolbar from "@/components/dashboard/TableToolbar";
import ConfirmDeleteModal from "@/components/dashboard/ConfirmDeleteModal";
import ResourceManager, {
  uploadAsset,
} from "@/components/dashboard/ResourceManager";
import RichEditor from "@/components/dashboard/RichEditor";
import SlugInput from "@/components/dashboard/SlugInput";
import { Toast } from "@/components/dashboard/Toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const EMPTY_VENDOR = {
  businessName: "",
  slug: "",
  ownerName: "",
  businessCategory: "",
  vendorTier: "Listed",
  subcategoryName: "",
  subcategorySlug: "",
  email: "",
  phone: "",
  whatsapp: "",
  websiteUrl: "",
  address: "",
  cityName: "",
  stateName: "",
  country: "India",
  zipcode: "",
  logo: "",
  coverImage: "",
  description: "",
  founder: { name: "", phone: "", email: "", designation: "" },
  contactPerson: { name: "", phone: "", email: "", designation: "", image: "" },
  about: { title: "", text: "", image: "" },
  products: [],
  videoUrls: [],
  mapEmbedUrl: "",
  verified: false,
  sortOrder: 99,
  status: "active",
};

export default function VendorsManagerPage() {
  const [tab, setTab] = useState("vendors");
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [selectedIds, setSelectedIds] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_VENDOR);
  const [saving, setSaving] = useState(false);
  const [deleteIds, setDeleteIds] = useState([]);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const loadVendors = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "20" });
      if (search.trim()) qs.set("search", search.trim());
      if (tierFilter !== "all") qs.set("tier", tierFilter);
      const res = await fetch(`/api/cms/vendors?${qs.toString()}`, {
        credentials: "include",
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setVendors(data.items || []);
        setPagination(data.pagination || { total: 0, totalPages: 1 });
      }
    } finally {
      setLoading(false);
    }
  }, [page, search, tierFilter]);

  useEffect(() => {
    if (tab !== "vendors") return;
    const t = setTimeout(loadVendors, 150);
    return () => clearTimeout(t);
  }, [tab, loadVendors]);

  const openModal = (vendor = null) => {
    setEditing(vendor);
    setForm(
      vendor
        ? {
            ...EMPTY_VENDOR,
            ...vendor,
            founder: { ...EMPTY_VENDOR.founder, ...(vendor.founder || {}) },
            contactPerson: {
              ...EMPTY_VENDOR.contactPerson,
              ...(vendor.contactPerson || {}),
            },
            about: { ...EMPTY_VENDOR.about, ...(vendor.about || {}) },
            products: vendor.products || [],
            videoUrls: vendor.videoUrls || [],
          }
        : EMPTY_VENDOR
    );
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (editing?._id) payload._id = editing._id;
      const res = await fetch("/api/cms/vendors", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ message: data.error || "Save failed.", type: "error" });
        return;
      }
      setModalOpen(false);
      setToast({
        message: editing ? "Vendor updated." : "Vendor created.",
        type: "success",
      });
      loadVendors();
    } finally {
      setSaving(false);
    }
  };

  const toggleQuick = async (row, field, nextVal) => {
    const res = await fetch("/api/cms/vendors", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ _id: row._id, [field]: nextVal }),
    });
    if (res.ok) {
      setVendors((prev) =>
        prev.map((v) => (v._id === row._id ? { ...v, [field]: nextVal } : v))
      );
      setToast({ message: "Vendor updated.", type: "success" });
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch("/api/cms/vendors", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ids: deleteIds }),
      });
      if (res.ok) {
        setDeleteIds([]);
        setSelectedIds([]);
        setToast({ message: "Vendor(s) deleted.", type: "success" });
        loadVendors();
      }
    } finally {
      setDeleting(false);
    }
  };

  const uploadVendorImg = async (files, onUrl) => {
    const file = files?.[0];
    if (!file) return;
    try {
      const url = await uploadAsset(file, "vendors");
      onUrl(url);
      setToast({ message: "Image uploaded.", type: "success" });
    } catch (err) {
      setToast({ message: err.message, type: "error" });
    }
  };

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Vendor Marketplace" },
        ]}
      />

      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        {[
          { id: "vendors", label: "All Vendors" },
          { id: "subcategories", label: "Subcategories" },
          { id: "categories", label: "Categories" },
          { id: "reviews", label: "Reviews Moderation" },
          { id: "requirements", label: "Buyer Requirements (RFQs)" },
        ].map((item) => (
          <Button
            key={item.id}
            variant={tab === item.id ? "default" : "outline"}
            size="sm"
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {tab === "vendors" && (
        <>
          <TableToolbar
            searchValue={search}
            onSearchChange={(val) => {
              setPage(1);
              setSearch(val);
            }}
            searchPlaceholder="Search vendors by name, city, category..."
            selectedCount={selectedIds.length}
            onBulkDelete={() => setDeleteIds(selectedIds)}
            onAddNew={() => openModal(null)}
            addLabel="Add Vendor"
            filterSlot={
              <select
                value={tierFilter}
                onChange={(e) => {
                  setPage(1);
                  setTierFilter(e.target.value);
                }}
                className="h-10 rounded-lg border border-border bg-muted/40 px-3 text-sm"
              >
                <option value="all">All Tiers</option>
                <option value="Star">Star Vendors</option>
                <option value="Preferred">Preferred Vendors</option>
                <option value="Listed">Listed Vendors</option>
              </select>
            }
          />

          <DataTable
            loading={loading}
            data={vendors}
            selectedIds={selectedIds}
            onSelectAll={(checked) =>
              setSelectedIds(checked ? vendors.map((v) => v._id) : [])
            }
            onSelectRow={(id, checked) =>
              setSelectedIds((prev) =>
                checked ? [...prev, id] : prev.filter((x) => x !== id)
              )
            }
            page={page}
            totalPages={pagination.totalPages || 1}
            totalItems={pagination.total || 0}
            onPageChange={setPage}
            columns={[
              {
                key: "logo",
                label: "Brand",
                render: (row) => (
                  <div className="flex items-center gap-3">
                    {row.logo && (
                      <div
                        className={`flex h-10 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border p-1 ${
                          /1782113463_b3b45a9487086/i.test(row.logo)
                            ? "bg-[#0c2747]"
                            : /1782122845_logo\.png/i.test(row.logo)
                              ? "bg-[#1e314d]"
                              : "bg-white"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={row.logo}
                          alt={row.businessName}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-foreground">
                        {row.businessName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {row.subcategoryName || row.businessCategory || "Supplier"}
                      </p>
                    </div>
                  </div>
                ),
              },
              {
                key: "vendorTier",
                label: "Tier",
                render: (row) => (
                  <Badge
                    variant={
                      row.vendorTier === "Star"
                        ? "warning"
                        : row.vendorTier === "Preferred"
                          ? "default"
                          : "secondary"
                    }
                  >
                    {row.vendorTier}
                  </Badge>
                ),
              },
              {
                key: "cityName",
                label: "Location",
                render: (row) =>
                  [row.cityName, row.stateName].filter(Boolean).join(", ") || "—",
              },
              {
                key: "verified",
                label: "Verified",
                render: (row) => (
                  <button
                    type="button"
                    onClick={() => toggleQuick(row, "verified", !row.verified)}
                    className="inline-flex items-center gap-1 text-xs font-medium cursor-pointer"
                  >
                    <CheckCircle2
                      className={`h-4 w-4 ${
                        row.verified ? "text-emerald-600" : "text-muted-foreground/40"
                      }`}
                    />
                    {row.verified ? "Verified" : "Unverified"}
                  </button>
                ),
              },
              {
                key: "status",
                label: "Status",
                render: (row) => (
                  <Switch
                    checked={row.status === "active"}
                    onCheckedChange={(checked) =>
                      toggleQuick(row, "status", checked ? "active" : "inactive")
                    }
                  />
                ),
              },
              {
                key: "actions",
                label: "Actions",
                headerClassName: "text-right",
                className: "text-right",
                render: (row) => (
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openModal(row)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => setDeleteIds([row._id])}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </>
      )}

      {tab === "subcategories" && (
        <ResourceManager
          hideBreadcrumbs
          resource="vendor-subcategories"
          title="Vendor Subcategories"
          uploadFolder="vendors"
          columns={[
            { key: "name", label: "Subcategory" },
            { key: "slug", label: "Slug" },
            { key: "sort", label: "Sort" },
          ]}
          fields={[
            { name: "name", label: "Subcategory Name", required: true },
            { name: "slug", label: "Slug", type: "slug", sourceField: "name", prefix: "/vendors?subcategory=" },
            { name: "image", label: "Icon / Thumbnail", type: "image" },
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

      {tab === "categories" && (
        <ResourceManager
          hideBreadcrumbs
          resource="vendor-categories"
          title="Vendor Categories"
          uploadFolder="vendors"
          columns={[
            { key: "name", label: "Category Name" },
            { key: "slug", label: "Slug" },
            { key: "sort", label: "Sort" },
          ]}
          fields={[
            { name: "name", label: "Category Name", required: true },
            { name: "slug", label: "Slug", type: "slug", sourceField: "name", prefix: "/vendors?category=" },
            { name: "image", label: "Image", type: "image" },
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

      {tab === "reviews" && (
        <ResourceManager
          hideBreadcrumbs
          resource="vendor-reviews"
          title="Vendor Reviews"
          allowCreate={false}
          showStatusToggle={false}
          statusFilterOptions={[
            { label: "All Reviews", value: "all" },
            { label: "Pending", value: "pending" },
            { label: "Approved", value: "approved" },
            { label: "Rejected", value: "rejected" },
          ]}
          columns={[
            { key: "name", label: "Reviewer" },
            { key: "stars", label: "Stars" },
            { key: "review", label: "Review" },
            {
              key: "status",
              label: "Status",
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
            { name: "name", label: "Reviewer Name" },
            { name: "stars", label: "Rating (1-5)", type: "number" },
            { name: "review", label: "Review Text", type: "textarea", rows: 3 },
            { name: "reply", label: "Admin / Vendor Reply", type: "textarea", rows: 3 },
            {
              name: "status",
              label: "Status",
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

      {tab === "requirements" && (
        <ResourceManager
          hideBreadcrumbs
          resource="vendor-requirements"
          title="Vendor Requirements / RFQs"
          allowCreate={false}
          showStatusToggle={false}
          statusFilterOptions={[
            { label: "All RFQs", value: "all" },
            { label: "New", value: "new" },
            { label: "Contacted", value: "contacted" },
            { label: "Closed", value: "closed" },
          ]}
          columns={[
            { key: "vendorName", label: "Vendor" },
            { key: "name", label: "Buyer Name" },
            { key: "email", label: "Email" },
            { key: "mobile", label: "Mobile" },
            { key: "requirement", label: "Requirement" },
            {
              key: "status",
              label: "Status",
              render: (row) => <Badge variant="secondary">{row.status}</Badge>,
            },
          ]}
          fields={[
            {
              name: "status",
              label: "Lead Status",
              type: "select",
              options: [
                { label: "New", value: "new" },
                { label: "Contacted", value: "contacted" },
                { label: "Closed", value: "closed" },
              ],
            },
          ]}
        />
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">
              {editing ? `Edit ${editing.businessName}` : "Add New Vendor"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Business Name *</label>
                <Input
                  required
                  value={form.businessName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, businessName: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Tier</label>
                <select
                  value={form.vendorTier}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, vendorTier: e.target.value }))
                  }
                  className="flex h-11 w-full rounded-lg border border-border bg-muted/40 px-3 text-sm"
                >
                  <option value="Star">Star</option>
                  <option value="Preferred">Preferred</option>
                  <option value="Listed">Listed</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <SlugInput
                  value={form.slug}
                  sourceValue={form.businessName}
                  prefix="/vendors/"
                  onChange={(val) => setForm((p) => ({ ...p, slug: val }))}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Subcategory</label>
                <Input
                  value={form.subcategoryName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, subcategoryName: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Business Email</label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Phone</label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">WhatsApp</label>
                <Input
                  value={form.whatsapp}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, whatsapp: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">City</label>
                <Input
                  value={form.cityName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, cityName: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">State</label>
                <Input
                  value={form.stateName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, stateName: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Website URL</label>
                <Input
                  value={form.websiteUrl}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, websiteUrl: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Sort Order</label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      sortOrder: Number(e.target.value || 99),
                    }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Logo URL</label>
                <div className="flex gap-2">
                  <Input
                    value={form.logo}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, logo: e.target.value }))
                    }
                  />
                  <label className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-border bg-muted px-3 text-xs font-semibold">
                    <Upload className="h-3.5 w-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        uploadVendorImg(e.target.files, (url) =>
                          setForm((p) => ({ ...p, logo: url }))
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Cover Image URL</label>
                <div className="flex gap-2">
                  <Input
                    value={form.coverImage}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, coverImage: e.target.value }))
                    }
                  />
                  <label className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-border bg-muted px-3 text-xs font-semibold">
                    <Upload className="h-3.5 w-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        uploadVendorImg(e.target.files, (url) =>
                          setForm((p) => ({ ...p, coverImage: url }))
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-sm font-semibold">Address</label>
                <Input
                  value={form.address}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, address: e.target.value }))
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-sm font-semibold">About Vendor (HTML)</label>
                <RichEditor
                  folder="vendors"
                  value={form.about?.text || ""}
                  onChange={(val) =>
                    setForm((p) => ({ ...p, about: { ...p.about, text: val } }))
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-2 border-t border-border pt-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold">
                    Product Catalogue ({form.products?.length || 0})
                  </label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        products: [
                          ...(p.products || []),
                          { title: "", price: "", image: "", status: "active" },
                        ],
                      }))
                    }
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Product
                  </Button>
                </div>
                {(form.products || []).map((prod, idx) => (
                  <div
                    key={idx}
                    className="grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-4 items-center"
                  >
                    <Input
                      placeholder="Product name"
                      value={prod.title || ""}
                      onChange={(e) => {
                        const next = [...form.products];
                        next[idx] = { ...prod, title: e.target.value };
                        setForm((p) => ({ ...p, products: next }));
                      }}
                    />
                    <Input
                      placeholder="Price (e.g. INR 2500)"
                      value={prod.price || ""}
                      onChange={(e) => {
                        const next = [...form.products];
                        next[idx] = { ...prod, price: e.target.value };
                        setForm((p) => ({ ...p, products: next }));
                      }}
                    />
                    <Input
                      placeholder="Image URL"
                      value={prod.image || ""}
                      onChange={(e) => {
                        const next = [...form.products];
                        next[idx] = { ...prod, image: e.target.value };
                        setForm((p) => ({ ...p, products: next }));
                      }}
                    />
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            products: p.products.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Vendor"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteModal
        open={deleteIds.length > 0}
        onClose={() => setDeleteIds([])}
        onConfirm={handleDelete}
        loading={deleting}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  );
}
