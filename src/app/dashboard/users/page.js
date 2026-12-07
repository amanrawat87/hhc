"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, ShieldAlert, Trash2 } from "lucide-react";
import Breadcrumb from "@/components/dashboard/Breadcrumb";
import DataTable from "@/components/dashboard/DataTable";
import TableToolbar from "@/components/dashboard/TableToolbar";
import ConfirmDeleteModal from "@/components/dashboard/ConfirmDeleteModal";
import { Toast } from "@/components/dashboard/Toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function UsersAdminPage() {
  const [users, setUsers] = useState([]);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "editor",
    status: "active",
    permissions: {},
  });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cms/users", {
        credentials: "include",
        cache: "no-store",
      });
      if (res.status === 403) {
        setForbidden(true);
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setUsers(data.items || []);
        setModules(data.modules || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      loadUsers();
    }, 0);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const openModal = (user = null) => {
    setEditing(user);
    setForm(
      user
        ? {
            name: user.name || "",
            email: user.email || "",
            password: "",
            role: user.role || "editor",
            status: user.status || "active",
            permissions: { ...(user.permissions || {}) },
          }
        : {
            name: "",
            email: "",
            password: "",
            role: "editor",
            status: "active",
            permissions: { dashboard: true },
          }
    );
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        role: form.role,
        status: form.status,
        permissions: form.permissions,
      };
      if (form.password) payload.password = form.password;
      if (editing?._id) payload._id = editing._id;

      const res = await fetch("/api/cms/users", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ message: data.error || "Failed to save user.", type: "error" });
        return;
      }
      setModalOpen(false);
      setToast({ message: "Admin user saved.", type: "success" });
      loadUsers();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch("/api/cms/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id: deleteId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setDeleteId(null);
        setToast({ message: "Admin user deleted.", type: "success" });
        loadUsers();
      } else {
        setToast({ message: data.error || "Delete failed.", type: "error" });
      }
    } finally {
      setDeleting(false);
    }
  };

  if (forbidden) {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-2">
        <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
        <h2 className="font-serif text-2xl font-bold">Super Admin Only</h2>
        <p className="text-sm text-muted-foreground">
          Only a Super Admin can manage administrator roles and permissions.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Admin Users & Permissions" },
        ]}
      />

      <TableToolbar onAddNew={() => openModal(null)} addLabel="Add Admin User" />

      <DataTable
        loading={loading}
        data={users}
        columns={[
          { key: "name", label: "Name" },
          { key: "email", label: "Email" },
          {
            key: "role",
            label: "Role",
            render: (row) => (
              <Badge variant={row.role === "super_admin" ? "default" : "secondary"}>
                {row.role}
              </Badge>
            ),
          },
          {
            key: "status",
            label: "Status",
            render: (row) => (
              <Badge variant={row.status === "active" ? "success" : "destructive"}>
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
                <Button variant="ghost" size="icon" onClick={() => openModal(row)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => setDeleteId(row._id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ),
          },
        ]}
      />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">
              {editing ? `Edit ${editing.name}` : "Create Admin User"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Full Name *</label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Email *</label>
                <Input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">
                  {editing ? "Reset Password (optional)" : "Password * (min 10 chars)"}
                </label>
                <Input
                  type="password"
                  required={!editing}
                  minLength={editing && !form.password ? undefined : 10}
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                  className="flex h-11 w-full rounded-lg border border-border bg-muted/40 px-3 text-sm"
                >
                  <option value="super_admin">Super Admin (Full Access)</option>
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">Account Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                  className="flex h-11 w-full rounded-lg border border-border bg-muted/40 px-3 text-sm"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            {form.role !== "super_admin" && (
              <div className="space-y-2 border-t border-border pt-4">
                <label className="text-sm font-semibold">
                  Module Permissions
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {modules.map((mod) => (
                    <label
                      key={mod}
                      className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium cursor-pointer"
                    >
                      <Checkbox
                        checked={Boolean(form.permissions?.[mod])}
                        onCheckedChange={(checked) =>
                          setForm((p) => ({
                            ...p,
                            permissions: {
                              ...p.permissions,
                              [mod]: Boolean(checked),
                            },
                          }))
                        }
                      />
                      <span className="capitalize">{mod}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Admin"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteModal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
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
