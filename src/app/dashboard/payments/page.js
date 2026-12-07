"use client";

import { useCallback, useEffect, useState } from "react";
import Breadcrumb from "@/components/dashboard/Breadcrumb";
import DataTable from "@/components/dashboard/DataTable";
import TableToolbar from "@/components/dashboard/TableToolbar";
import ResourceManager from "@/components/dashboard/ResourceManager";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

export default function PaymentsAndPlansPage() {
  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState({ totalPaise: 0, paidCount: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "20" });
      if (search.trim()) qs.set("search", search.trim());
      if (statusFilter !== "all") qs.set("status", statusFilter);
      const res = await fetch(`/api/cms/payments?${qs.toString()}`, {
        credentials: "include",
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setOrders(data.items || []);
        setSummary(data.summary || { totalPaise: 0, paidCount: 0 });
        setPagination(data.pagination || { total: 0, totalPages: 1 });
      }
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    if (tab !== "orders") return;
    const t = setTimeout(loadOrders, 150);
    return () => clearTimeout(t);
  }, [tab, loadOrders]);

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Plans & Razorpay Payments" },
        ]}
      />

      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <Button
          variant={tab === "orders" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("orders")}
        >
          Razorpay Payment Orders
        </Button>
        <Button
          variant={tab === "plans" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("plans")}
        >
          Membership &amp; Event Plans
        </Button>
      </div>

      {tab === "orders" ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
                  Total Verified Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-serif text-3xl font-bold">
                  {formatCurrency((summary.totalPaise || 0) / 100)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
                  Completed Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-serif text-3xl font-bold">
                  {summary.paidCount || 0}
                </p>
              </CardContent>
            </Card>
          </div>

          <TableToolbar
            searchValue={search}
            onSearchChange={(val) => {
              setPage(1);
              setSearch(val);
            }}
            searchPlaceholder="Search receipt, Razorpay Order ID, customer..."
            filterSlot={
              <select
                value={statusFilter}
                onChange={(e) => {
                  setPage(1);
                  setStatusFilter(e.target.value);
                }}
                className="h-10 rounded-lg border border-border bg-muted/40 px-3 text-sm"
              >
                <option value="all">All Status</option>
                <option value="created">Created</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
              </select>
            }
          />

          <DataTable
            loading={loading}
            data={orders}
            page={page}
            totalPages={pagination.totalPages || 1}
            totalItems={pagination.total || 0}
            onPageChange={setPage}
            columns={[
              { key: "receipt", label: "Receipt" },
              { key: "planName", label: "Plan" },
              {
                key: "customer",
                label: "Customer",
                render: (row) => (
                  <div className="text-xs">
                    <p className="font-semibold text-foreground">
                      {row.customer?.name}
                    </p>
                    <p className="text-muted-foreground">
                      {row.customer?.email}
                    </p>
                  </div>
                ),
              },
              {
                key: "amountInPaise",
                label: "Amount",
                render: (row) =>
                  formatCurrency((row.amountInPaise || 0) / 100, row.currency),
              },
              { key: "razorpayOrderId", label: "Razorpay Order" },
              {
                key: "status",
                label: "Status",
                render: (row) => (
                  <Badge
                    variant={
                      row.status === "paid"
                        ? "success"
                        : row.status === "failed"
                          ? "destructive"
                          : "warning"
                    }
                  >
                    {row.status}
                  </Badge>
                ),
              },
            ]}
          />
        </>
      ) : (
        <ResourceManager
          hideBreadcrumbs
          resource="plans"
          title="Membership & Event Plans"
          columns={[
            { key: "name", label: "Plan Name" },
            { key: "category", label: "Category" },
            {
              key: "amountInPaise",
              label: "Fee",
              render: (row) =>
                formatCurrency((row.amountInPaise || 0) / 100, row.currency),
            },
            {
              key: "razorpayEnabled",
              label: "Razorpay",
              render: (row) => (
                <Badge variant={row.razorpayEnabled ? "success" : "outline"}>
                  {row.razorpayEnabled ? "Checkout On" : "Lead Only"}
                </Badge>
              ),
            },
          ]}
          fields={[
            { name: "name", label: "Plan Name", required: true },
            {
              name: "category",
              label: "Category",
              type: "select",
              defaultValue: "hotelier",
              options: [
                { label: "Hotelier Membership", value: "hotelier" },
                { label: "Vendor Plan", value: "vendor" },
                { label: "Student Membership", value: "student" },
                { label: "Masterclass", value: "masterclass" },
                { label: "HHC Run", value: "hhcrun" },
                { label: "Sponsorship", value: "sponsorship" },
              ],
            },
            { name: "slug", label: "Plan Slug", type: "slug", sourceField: "name", prefix: "/checkout?plan=" },
            {
              name: "amountInPaise",
              label: "Amount in Paise (e.g. 499900 = Rs 4,999)",
              type: "number",
              required: true,
            },
            {
              name: "billingCycle",
              label: "Billing Cycle",
              type: "select",
              defaultValue: "annual",
              options: [
                { label: "Annual", value: "annual" },
                { label: "One Time", value: "one_time" },
                { label: "Lifetime", value: "lifetime" },
              ],
            },
            { name: "tierCode", label: "Internal Code", placeholder: "MEMBER_ANNUAL" },
            { name: "description", label: "Description", type: "textarea", rows: 2 },
            { name: "features", label: "Features (comma separated)", type: "tags" },
            { name: "razorpayEnabled", label: "Enable Razorpay Checkout", type: "switch", defaultValue: true },
            { name: "featured", label: "Featured Highlight", type: "switch", defaultValue: false },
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
