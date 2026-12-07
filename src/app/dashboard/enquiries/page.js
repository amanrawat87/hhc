"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Eye, Trash2 } from "lucide-react";
import Breadcrumb from "@/components/dashboard/Breadcrumb";
import DataTable from "@/components/dashboard/DataTable";
import TableToolbar from "@/components/dashboard/TableToolbar";
import ConfirmDeleteModal from "@/components/dashboard/ConfirmDeleteModal";
import { Toast } from "@/components/dashboard/Toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function EnquiriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeEnquiry, setActiveEnquiry] = useState(null);
  const [editStatus, setEditStatus] = useState("new");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteIds, setDeleteIds] = useState([]);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "20" });
      if (search.trim()) qs.set("search", search.trim());
      if (sourceFilter !== "all") qs.set("sourceType", sourceFilter);
      if (statusFilter !== "all") qs.set("status", statusFilter);

      const res = await fetch(`/api/cms/enquiries?${qs.toString()}`, {
        credentials: "include",
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setItems(data.items || []);
        setPagination(data.pagination || { total: 0, totalPages: 1 });
      }
    } finally {
      setLoading(false);
    }
  }, [page, search, sourceFilter, statusFilter]);

  useEffect(() => {
    const t = setTimeout(fetchEnquiries, 150);
    return () => clearTimeout(t);
  }, [fetchEnquiries]);

  const openDetail = (row) => {
    setActiveEnquiry(row);
    setEditStatus(row.status || "new");
    setEditNotes(row.adminNotes || "");
  };

  const handleUpdate = async () => {
    if (!activeEnquiry) return;
    setSaving(true);
    try {
      const res = await fetch("/api/cms/enquiries", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          _id: activeEnquiry._id,
          status: editStatus,
          adminNotes: editNotes,
        }),
      });
      if (res.ok) {
        setActiveEnquiry(null);
        setToast({ message: "Enquiry updated.", type: "success" });
        fetchEnquiries();
      } else {
        setToast({ message: "Update failed.", type: "error" });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch("/api/cms/enquiries", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ids: deleteIds }),
      });
      if (res.ok) {
        setDeleteIds([]);
        setSelectedIds([]);
        setToast({ message: "Enquiry deleted.", type: "success" });
        fetchEnquiries();
      }
    } finally {
      setDeleting(false);
    }
  };

  const exportUrl = `/api/cms/enquiries/export?sourceType=${encodeURIComponent(
    sourceFilter
  )}&status=${encodeURIComponent(statusFilter)}`;

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Enquiries & Submissions" },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold tracking-tight">
            Enquiries &amp; Lead Submissions
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage contact messages, membership applications, careers, and
            masterclass registrations.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <a href={exportUrl}>
            <Download className="h-4 w-4" />
            Export CSV
          </a>
        </Button>
      </div>

      <TableToolbar
        searchValue={search}
        onSearchChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        searchPlaceholder="Search name, email, phone, company..."
        selectedCount={selectedIds.length}
        onBulkDelete={() => setDeleteIds(selectedIds)}
        filterSlot={
          <div className="flex flex-wrap gap-2">
            <select
              value={sourceFilter}
              onChange={(e) => {
                setPage(1);
                setSourceFilter(e.target.value);
              }}
              className="h-10 rounded-lg border border-border bg-muted/40 px-3 text-sm"
            >
              <option value="all">All Sources</option>
              <option value="contact">Contact Us</option>
              <option value="footer">Footer Callback</option>
              <option value="member_registration">Member Registration</option>
              <option value="vendor_registration">Vendor Registration</option>
              <option value="student_membership">Student Membership</option>
              <option value="masterclass">Masterclass</option>
              <option value="hhcrun">HHC Run</option>
              <option value="digital_marketing_masterclass">DM Masterclass</option>
              <option value="feedback">Feedback</option>
              <option value="career">Career</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => {
                setPage(1);
                setStatusFilter(e.target.value);
              }}
              className="h-10 rounded-lg border border-border bg-muted/40 px-3 text-sm"
            >
              <option value="all">All Status</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="resolved">Resolved</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        }
      />

      <DataTable
        loading={loading}
        data={items}
        selectedIds={selectedIds}
        onSelectAll={(checked) =>
          setSelectedIds(checked ? items.map((i) => i._id) : [])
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
          { key: "name", label: "Name" },
          {
            key: "sourceType",
            label: "Source",
            render: (row) => (
              <Badge variant="outline">
                {row.sourceType?.replace(/_/g, " ")}
              </Badge>
            ),
          },
          { key: "email", label: "Email" },
          { key: "phone", label: "Phone" },
          { key: "city", label: "City" },
          {
            key: "status",
            label: "Status",
            render: (row) => (
              <Badge
                variant={
                  row.status === "new"
                    ? "warning"
                    : row.status === "resolved"
                      ? "success"
                      : "secondary"
                }
              >
                {row.status}
              </Badge>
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
                  onClick={() => openDetail(row)}
                >
                  <Eye className="h-4 w-4" />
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

      <Dialog
        open={Boolean(activeEnquiry)}
        onOpenChange={(open) => !open && setActiveEnquiry(null)}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">
              Enquiry from {activeEnquiry?.name}
            </DialogTitle>
          </DialogHeader>
          {activeEnquiry && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/30 p-3">
                <div>
                  <span className="text-xs text-muted-foreground">Email</span>
                  <p className="font-medium break-all">{activeEnquiry.email}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Phone</span>
                  <p className="font-medium">{activeEnquiry.phone || "—"}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Company</span>
                  <p className="font-medium break-words">{activeEnquiry.company || "—"}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">City</span>
                  <p className="font-medium break-words">{activeEnquiry.city || "—"}</p>
                </div>
              </div>
              {activeEnquiry.message && (
                <div>
                  <span className="text-xs font-semibold text-muted-foreground">
                    Message
                  </span>
                  <p className="mt-1 whitespace-pre-wrap break-words rounded-xl border border-border p-3">
                    {activeEnquiry.message}
                  </p>
                </div>
              )}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-border bg-muted/40 px-3 text-sm"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="resolved">Resolved</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Internal Admin Notes
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full rounded-lg border border-border bg-muted/40 p-3 text-sm"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setActiveEnquiry(null)}>
              Close
            </Button>
            <Button onClick={handleUpdate} disabled={saving}>
              {saving ? "Saving..." : "Save Status"}
            </Button>
          </DialogFooter>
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
