"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Trash2, Upload, Plus, X, Loader2 } from "lucide-react";
import DataTable from "@/components/dashboard/DataTable";
import TableToolbar from "@/components/dashboard/TableToolbar";
import ConfirmDeleteModal from "@/components/dashboard/ConfirmDeleteModal";
import Breadcrumb from "@/components/dashboard/Breadcrumb";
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

export async function uploadAsset(file, folder = "general") {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("folder", folder);
  const res = await fetch("/api/upload", {
    method: "POST",
    credentials: "include",
    body: fd,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    throw new Error(data.error || "File upload failed.");
  }
  return data.url;
}

function buildInitialForm(fields, item) {
  const next = {};
  for (const field of fields) {
    const raw = item?.[field.name];
    if (raw !== undefined && raw !== null) {
      if (field.type === "tags" && Array.isArray(raw)) {
        next[field.name] = raw.join(", ");
      } else {
        next[field.name] = raw;
      }
    } else if (field.defaultValue !== undefined) {
      next[field.name] = field.defaultValue;
    } else if (field.type === "switch") {
      next[field.name] = false;
    } else if (field.type === "number") {
      next[field.name] = 0;
    } else if (field.type === "photoList") {
      next[field.name] = [];
    } else {
      next[field.name] = "";
    }
  }
  return next;
}

export default function ResourceManager({
  resource,
  title,
  subtitle = "",
  breadcrumbs = [],
  columns = [],
  fields = [],
  uploadFolder = "general",
  categoryFilterOptions = null,
  statusFilterOptions = [
    { label: "All Status", value: "all" },
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
  ],
  allowCreate = true,
  allowDelete = true,
  showStatusToggle = true,
  statusFieldName = "status",
  hideBreadcrumbs = false,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [selectedIds, setSelectedIds] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formState, setFormState] = useState(() => buildInitialForm(fields, null));
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState("");

  const [deleteTargetIds, setDeleteTargetIds] = useState([]);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: "20",
      });
      if (search.trim()) qs.set("search", search.trim());
      if (statusFilter !== "all") qs.set("status", statusFilter);
      if (categoryFilter !== "all") qs.set("category", categoryFilter);

      const res = await fetch(`/api/cms/${resource}?${qs.toString()}`, {
        credentials: "include",
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ message: data.error || "Failed to load items.", type: "error" });
        setItems([]);
        return;
      }
      setItems(data.items || []);
      setPagination(data.pagination || { total: 0, totalPages: 1 });
      setSelectedIds([]);
    } finally {
      setLoading(false);
    }
  }, [resource, page, search, statusFilter, categoryFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchItems]);

  const openCreateModal = () => {
    setEditingItem(null);
    setFormState(buildInitialForm(fields, null));
    setModalOpen(true);
  };

  const openEditModal = (row) => {
    setEditingItem(row);
    setFormState(buildInitialForm(fields, row));
    setModalOpen(true);
  };

  const handleFieldUpload = async (fieldName, fileList, isMultiple = false) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    setUploadingField(fieldName);
    try {
      if (isMultiple) {
        const urls = [];
        for (const f of files) {
          urls.push(await uploadAsset(f, uploadFolder));
        }
        setFormState((prev) => ({
          ...prev,
          [fieldName]: [
            ...(Array.isArray(prev[fieldName]) ? prev[fieldName] : []),
            ...urls.map((url) => ({ image: url, altText: "" })),
          ],
        }));
      } else {
        const url = await uploadAsset(files[0], uploadFolder);
        setFormState((prev) => ({ ...prev, [fieldName]: url }));
      }
      setToast({ message: "Image uploaded.", type: "success" });
    } catch (err) {
      setToast({ message: err.message || "Upload failed.", type: "error" });
    } finally {
      setUploadingField("");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {};
      for (const field of fields) {
        let val = formState[field.name];
        if (field.type === "tags") {
          val = String(val || "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);
        } else if (field.type === "number") {
          val = Number(val || 0);
        }
        payload[field.name] = val;
      }

      if (editingItem?._id) {
        payload._id = editingItem._id;
      }

      const res = await fetch(`/api/cms/${resource}`, {
        method: editingItem ? "PUT" : "POST",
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
        message: editingItem ? "Updated successfully." : "Created successfully.",
        type: "success",
      });
      fetchItems();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (row) => {
    const current = row[statusFieldName];
    const nextStatus = current === "active" ? "inactive" : "active";
    const res = await fetch(`/api/cms/${resource}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ _id: row._id, [statusFieldName]: nextStatus }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((item) =>
          item._id === row._id ? { ...item, [statusFieldName]: nextStatus } : item
        )
      );
      setToast({ message: `Status changed to ${nextStatus}.`, type: "success" });
    } else {
      setToast({ message: "Failed to update status.", type: "error" });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetIds.length) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/cms/${resource}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ids: deleteTargetIds }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ message: data.error || "Delete failed.", type: "error" });
        return;
      }
      setDeleteTargetIds([]);
      setToast({
        message: `Deleted ${data.deletedCount || 1} record(s).`,
        type: "success",
      });
      fetchItems();
    } finally {
      setDeleting(false);
    }
  };

  const computedColumns = useMemo(() => {
    const list = [...columns];
    if (showStatusToggle) {
      list.push({
        key: "__status",
        label: "Status",
        render: (row) => (
          <div className="flex items-center gap-2">
            <Switch
              checked={row[statusFieldName] === "active"}
              onCheckedChange={() => handleToggleStatus(row)}
              aria-label="Toggle active status"
            />
            <Badge
              variant={
                row[statusFieldName] === "active"
                  ? "success"
                  : row[statusFieldName] === "pending"
                    ? "warning"
                    : "secondary"
              }
            >
              {row[statusFieldName] || "inactive"}
            </Badge>
          </div>
        ),
      });
    }
    list.push({
      key: "__actions",
      label: "Actions",
      className: "text-right",
      headerClassName: "text-right",
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => openEditModal(row)}
            aria-label="Edit record"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          {allowDelete && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDeleteTargetIds([row._id])}
              className="text-destructive hover:text-destructive"
              aria-label="Delete record"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    });
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns, showStatusToggle, allowDelete, statusFieldName]);

  return (
    <div className="space-y-5">
      {!hideBreadcrumbs && breadcrumbs.length > 0 && (
        <Breadcrumb items={breadcrumbs} />
      )}

      {(title || subtitle) && (
        <div>
          {title && (
            <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
      )}

      <TableToolbar
        searchValue={search}
        onSearchChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        searchPlaceholder={`Search ${title || resource}...`}
        selectedCount={selectedIds.length}
        onBulkDelete={allowDelete ? () => setDeleteTargetIds(selectedIds) : undefined}
        onAddNew={allowCreate ? openCreateModal : undefined}
        addLabel="Add New"
        filterSlot={
          <div className="flex flex-wrap items-center gap-2">
            {statusFilterOptions && (
              <select
                value={statusFilter}
                onChange={(e) => {
                  setPage(1);
                  setStatusFilter(e.target.value);
                }}
                className="h-10 rounded-lg border border-border bg-muted/40 px-3 text-sm text-foreground"
              >
                {statusFilterOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}
            {categoryFilterOptions && (
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setPage(1);
                  setCategoryFilter(e.target.value);
                }}
                className="h-10 rounded-lg border border-border bg-muted/40 px-3 text-sm text-foreground"
              >
                {categoryFilterOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        }
      />

      <DataTable
        columns={computedColumns}
        data={items}
        loading={loading}
        selectedIds={selectedIds}
        onSelectAll={(checked) =>
          setSelectedIds(checked ? items.map((i) => i._id) : [])
        }
        onSelectRow={
          allowDelete
            ? (id, checked) =>
                setSelectedIds((prev) =>
                  checked ? [...prev, id] : prev.filter((x) => x !== id)
                )
            : undefined
        }
        page={page}
        totalPages={pagination.totalPages || 1}
        totalItems={pagination.total || 0}
        onPageChange={setPage}
      />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">
              {editingItem ? `Edit ${title || "Item"}` : `New ${title || "Item"}`}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 py-2">
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((field) => {
                const spanFull =
                  field.fullWidth ||
                  field.type === "richtext" ||
                  field.type === "textarea" ||
                  field.type === "photoList" ||
                  field.type === "slug";

                if (field.type === "slug") {
                  return (
                    <div key={field.name} className="sm:col-span-2">
                      <SlugInput
                        label={field.label}
                        value={formState[field.name] || ""}
                        onChange={(val) =>
                          setFormState((p) => ({ ...p, [field.name]: val }))
                        }
                        sourceValue={
                          field.sourceField ? formState[field.sourceField] : ""
                        }
                        prefix={field.prefix || "/"}
                      />
                    </div>
                  );
                }

                if (field.type === "richtext") {
                  return (
                    <div key={field.name} className="sm:col-span-2 space-y-1.5">
                      <label className="text-sm font-semibold text-foreground/85">
                        {field.label}
                        {field.required && (
                          <span className="ml-1 text-destructive">*</span>
                        )}
                      </label>
                      <RichEditor
                        value={formState[field.name] || ""}
                        onChange={(val) =>
                          setFormState((p) => ({ ...p, [field.name]: val }))
                        }
                        folder={uploadFolder}
                      />
                    </div>
                  );
                }

                if (field.type === "photoList") {
                  const list = Array.isArray(formState[field.name])
                    ? formState[field.name]
                    : [];
                  return (
                    <div key={field.name} className="sm:col-span-2 space-y-2">
                      <label className="text-sm font-semibold text-foreground/85">
                        {field.label}
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs font-semibold hover:bg-muted">
                          <Upload className="h-3.5 w-3.5" />
                          {uploadingField === field.name
                            ? "Uploading..."
                            : "Upload Photos"}
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={(e) =>
                              handleFieldUpload(field.name, e.target.files, true)
                            }
                          />
                        </label>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setFormState((p) => ({
                              ...p,
                              [field.name]: [...list, { image: "", altText: "" }],
                            }))
                          }
                        >
                          <Plus className="h-3.5 w-3.5" /> Add URL
                        </Button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        {list.map((ph, idx) => (
                          <div
                            key={`${field.name}-${idx}`}
                            className="relative rounded-xl border border-border p-2 space-y-1.5"
                          >
                            {ph.image && (
                              <>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={ph.image}
                                  alt={ph.altText || "Photo"}
                                  className="h-24 w-full rounded-lg object-cover"
                                />
                              </>
                            )}
                            <Input
                              value={ph.image || ""}
                              placeholder="Image URL"
                              className="h-8 text-xs"
                              onChange={(e) => {
                                const updated = [...list];
                                updated[idx] = { ...ph, image: e.target.value };
                                setFormState((p) => ({
                                  ...p,
                                  [field.name]: updated,
                                }));
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const updated = list.filter((_, i) => i !== idx);
                                setFormState((p) => ({
                                  ...p,
                                  [field.name]: updated,
                                }));
                              }}
                              className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-white shadow cursor-pointer"
                              aria-label="Remove photo"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={field.name}
                    className={spanFull ? "sm:col-span-2 space-y-1.5" : "space-y-1.5"}
                  >
                    <label className="text-sm font-semibold text-foreground/85">
                      {field.label}
                      {field.required && (
                        <span className="ml-1 text-destructive">*</span>
                      )}
                    </label>

                    {field.type === "select" ? (
                      <select
                        value={formState[field.name] ?? ""}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            [field.name]: e.target.value,
                          }))
                        }
                        required={field.required}
                        className="flex h-11 w-full rounded-lg border border-border bg-muted/40 px-3 text-sm text-foreground"
                      >
                        {(field.options || []).map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "textarea" ? (
                      <textarea
                        rows={field.rows || 3}
                        value={formState[field.name] ?? ""}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            [field.name]: e.target.value,
                          }))
                        }
                        required={field.required}
                        placeholder={field.placeholder || ""}
                        className="w-full rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                      />
                    ) : field.type === "switch" ? (
                      <div className="flex h-11 items-center gap-3">
                        <Switch
                          checked={Boolean(formState[field.name])}
                          onCheckedChange={(checked) =>
                            setFormState((p) => ({ ...p, [field.name]: checked }))
                          }
                        />
                        <span className="text-xs text-muted-foreground">
                          {field.hint || (formState[field.name] ? "Enabled" : "Disabled")}
                        </span>
                      </div>
                    ) : field.type === "image" ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Input
                            value={formState[field.name] ?? ""}
                            onChange={(e) =>
                              setFormState((p) => ({
                                ...p,
                                [field.name]: e.target.value,
                              }))
                            }
                            placeholder="/uploads/..."
                          />
                          <label className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-muted px-3 text-xs font-semibold hover:bg-muted/80">
                            {uploadingField === field.name ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Upload className="h-4 w-4" />
                            )}
                            Upload
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleFieldUpload(field.name, e.target.files, false)
                              }
                            />
                          </label>
                        </div>
                        {formState[field.name] && (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={formState[field.name]}
                              alt="Preview"
                              className="h-20 w-32 rounded-lg border border-border object-cover"
                            />
                          </>
                        )}
                      </div>
                    ) : (
                      <Input
                        type={field.type || "text"}
                        value={formState[field.name] ?? ""}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            [field.name]: e.target.value,
                          }))
                        }
                        required={field.required}
                        placeholder={field.placeholder || ""}
                      />
                    )}
                    {field.hint && field.type !== "switch" && (
                      <p className="text-xs text-muted-foreground">{field.hint}</p>
                    )}
                  </div>
                );
              })}
            </div>

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingItem
                    ? "Save Changes"
                    : "Create Record"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteModal
        open={deleteTargetIds.length > 0}
        onClose={() => setDeleteTargetIds([])}
        onConfirm={handleDeleteConfirm}
        loading={deleting}
        description={`Delete ${deleteTargetIds.length} selected record(s)? This cannot be undone.`}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  );
}
