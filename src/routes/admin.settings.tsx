import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Settings,
  Save,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Database,
  Building,
} from "lucide-react";
import { useGymStore } from "../lib/gym-store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/settings")({
  component: AdminSettingsPage,
  head: () => ({
    meta: [
      { title: "Settings & RBAC Matrix — PEAKREP Admin" },
      { name: "description", content: "Facility configuration, UPI VPA configuration, RBAC security matrix, and database backups." },
    ],
  }),
});

function AdminSettingsPage() {
  const { settings, updateSettings, updateFrontDeskPermission } = useGymStore();

  const [name, setName] = useState(settings.name);
  const [address, setAddress] = useState(settings.address);
  const [phone, setPhone] = useState(settings.phone);
  const [upiVpa, setUpiVpa] = useState(settings.upiVpa);
  const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      name,
      address,
      phone,
      upiVpa,
      currencySymbol,
    });
    toast.success("Gym settings saved successfully");
  };

  const handleExportBackup = () => {
    const rawData = {
      settings,
      timestamp: new Date().toISOString(),
      version: "9.0.0",
    };
    const blob = new Blob([JSON.stringify(rawData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `peakrep_database_backup_${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    toast.success("Database backup generated and downloaded");
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Facility Configuration & RBAC Matrix
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
              System Admin
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Configure gym business details, dynamic UPI parameters, and review the RBAC enforcement matrix.
          </p>
        </div>
      </div>

      {/* Facility Profile Form */}
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-6">
        <div>
          <h3 className="font-bold text-base text-foreground">Gym Profile & Billing Parameters</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            These values appear on all receipts, invoices, and dynamic UPI QR codes.
          </p>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Gym Business Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Official Reception Phone</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">Physical Address & Facility Location</label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">UPI Payment ID (VPA for Counter QR)</label>
              <input
                type="text"
                required
                value={upiVpa}
                onChange={(e) => setUpiVpa(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Currency Symbol</label>
              <input
                type="text"
                required
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground font-mono"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
            >
              <Save className="h-4 w-4" />
              <span>Save Configuration</span>
            </button>
          </div>
        </form>
      </div>

      {/* RBAC Security Matrix & Delegation Controls */}
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-foreground">Role-Based Access Control (RBAC) & Front Desk Permissions</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Select and customize what capabilities and actions are delegated to the Front Desk (Reception) team.
            </p>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-muted text-muted-foreground self-start sm:self-auto">
            Live Permission Delegation
          </span>
        </div>

        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-medium text-[10px] uppercase font-mono">
                <th className="py-2.5 px-4">System Capability / Operational Area</th>
                <th className="py-2.5 px-4 text-center w-36">ADMIN (Gym Owner)</th>
                <th className="py-2.5 px-4 text-center w-48">FRONT_DESK (Reception)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { key: "canViewRevenue" as const, name: "View Revenue, Profit & Financial Forecasts", admin: true, defaultFd: false },
                { key: "canDeleteMembers" as const, name: "Delete Member Records Permanently", admin: true, defaultFd: false },
                { key: "canTransferMembers" as const, name: "Transfer Membership to Another Member", admin: true, defaultFd: false },
                { key: "canFreezeMembers" as const, name: "Freeze / Unfreeze Memberships", admin: true, defaultFd: false },
                { key: "canProcessRefunds" as const, name: "Process Payment Refunds", admin: true, defaultFd: false },
                { key: "canExportCSV" as const, name: "Export Financial CSV Statements", admin: true, defaultFd: false },
                { key: "canEditPlans" as const, name: "Edit Plan Pricing & Create Plans", admin: true, defaultFd: false },
                { key: "canManageStaff" as const, name: "Manage Staff, Shifts & Pay Salaries", admin: true, defaultFd: false },
                { key: "canManageUtilityBills" as const, name: "Log & Manage Utility & Amenity Bills", admin: true, defaultFd: false },
                { key: "canCheckIn" as const, name: "Live Turnstile Check-In / Check-Out", admin: true, defaultFd: true },
                { key: "canRegisterMembers" as const, name: "Walk-in Member Registration", admin: true, defaultFd: true },
                { key: "canCollectPayments" as const, name: "Collect Counter Dues & Generate Receipts", admin: true, defaultFd: true },
                { key: "canPrintInvoices" as const, name: "Print Member Tax Invoices", admin: true, defaultFd: true },
                { key: "canSendReminders" as const, name: "Trigger Renewal WhatsApp Reminders", admin: true, defaultFd: true },
              ].map((row) => {
                const perms = settings.frontDeskPermissions || {};
                const isEnabled = perms[row.key] !== undefined ? perms[row.key] : row.defaultFd;

                return (
                  <tr key={row.key} className="hover:bg-muted/20 transition">
                    <td className="py-2.5 px-4 font-medium text-foreground">{row.name}</td>
                    <td className="py-2.5 px-4 text-center">
                      <CheckCircle2 className="h-4 w-4 text-emerald inline-block" />
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          const nextVal = !isEnabled;
                          updateFrontDeskPermission(row.key, nextVal);
                          toast.success(`${row.name} access ${nextVal ? "granted to" : "revoked from"} Front Desk`);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                          isEnabled
                            ? "bg-emerald/15 text-emerald border border-emerald/30 hover:bg-emerald/25"
                            : "bg-muted text-muted-foreground border border-border hover:bg-muted/80 hover:text-foreground"
                        }`}
                        title="Click to toggle Front Desk access for this capability"
                      >
                        {isEnabled ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Granted</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5 opacity-60" />
                            <span>Restricted</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Database Backup */}
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-base text-foreground">Database Backup & Archive</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Export an offline JSON snapshot of your gym configuration and business settings.
            </p>
          </div>

          <button
            onClick={handleExportBackup}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border bg-canvas hover:bg-muted text-xs font-medium text-foreground transition self-start sm:self-auto"
          >
            <Database className="h-4 w-4" />
            <span>Download Backup JSON</span>
          </button>
        </div>
      </div>
    </div>
  );
}
