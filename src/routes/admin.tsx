import React from "react";
import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Layers,
  BarChart3,
  FileSpreadsheet,
  Settings,
  LogOut,
  Plus,
  QrCode,
  Building,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth } from "../lib/auth-context";
import { useGymStore } from "../lib/gym-store";
import { RouteGuard } from "../components/auth/RouteGuard";
import { LiveClock } from "../components/dashboard/LiveClock";
import { AddMemberModal } from "../components/AddMemberModal";
import { EditMemberModal } from "../components/EditMemberModal";
import { RecordPaymentModal } from "../components/RecordPaymentModal";
import { DynamicUPIQRModal } from "../components/dashboard/DynamicUPIQRModal";
import { Member360Sheet } from "../components/dashboard/Member360Sheet";
import { InvoiceModal } from "../components/dashboard/InvoiceModal";
import { CommandPalette } from "../components/dashboard/CommandPalette";
import { SettingsModal } from "../components/SettingsModal";

export const Route = createFileRoute("/admin")({
  component: AdminLayoutWrapper,
});

function AdminLayoutWrapper() {
  const { role } = useAuth();

  if (typeof window !== "undefined" && role === "FRONT_DESK") {
    const currentPath = window.location.pathname;
    if (currentPath.includes("/plans")) {
      window.location.href = "/frontdesk/plans";
      return null;
    }
    if (currentPath.includes("/staff")) {
      window.location.href = "/frontdesk/staff";
      return null;
    }
    if (currentPath.includes("/analytics")) {
      window.location.href = "/frontdesk/analytics";
      return null;
    }
  }

  return (
    <RouteGuard allowedRoles={["ADMIN"]}>
      <AdminLayout />
    </RouteGuard>
  );
}

const ADMIN_NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/members", label: "Members", icon: Users },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
  { to: "/admin/plans", label: "Membership Plans", icon: Layers },
  { to: "/admin/staff", label: "Staff & Payroll", icon: Users },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/admin/reports", label: "Reports", icon: FileSpreadsheet },
  { to: "/admin/settings", label: "Settings", icon: Settings },
] as const;

function AdminLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, logout } = useAuth();
  const {
    members,
    settings,
    setIsAddMemberOpen,
    setIsRecordPaymentOpen,
    openUPIQRModal,
    theme,
    toggleTheme,
  } = useGymStore();

  const pendingDuesCount = members.filter((m) => m.due > 0).length;

  return (
    <div className="flex min-h-screen w-full bg-canvas text-foreground">
      {/* Clean Admin Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-border bg-surface select-none">
        {/* Brand Header */}
        <div className="border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.name}
                className="h-9 w-9 rounded-lg object-cover border border-border shrink-0"
              />
            ) : (
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-foreground text-background font-mono font-bold text-sm shrink-0">
                PR
              </div>
            )}
            <div className="leading-tight overflow-hidden">
              <div className="font-bold text-sm text-foreground truncate">{settings.name}</div>
              <div className="text-[11px] text-muted-foreground font-medium">Admin Command Center</div>
            </div>
          </div>
        </div>

        {/* Quick Action */}
        <div className="p-3 border-b border-border">
          <button
            onClick={() => setIsAddMemberOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-foreground text-background font-medium text-xs hover:opacity-90 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Member</span>
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-0.5 p-3 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            Management
          </div>
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.to === "/admin"
                ? pathname === "/admin" || pathname === "/admin/"
                : pathname.startsWith(item.to);

            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                  isActive
                    ? "bg-muted text-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                {item.to === "/admin/members" && pendingDuesCount > 0 && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-medium">
                    {pendingDuesCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Card */}
        <div className="p-3 border-t border-border bg-surface">
          <div className="flex items-center justify-between gap-2 p-2 rounded-lg border border-border bg-canvas">
            <div className="overflow-hidden">
              <div className="text-xs font-semibold text-foreground truncate">{user?.name || "Gym Owner"}</div>
              <div className="text-[10px] text-muted-foreground">Role: ADMIN</div>
            </div>
            <button
              type="button"
              onClick={() => logout()}
              className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-destructive transition"
              title="Log Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-14 border-b border-border bg-surface/80 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="lg:hidden flex items-center gap-2">
              <div className="h-7 w-7 rounded-md bg-foreground text-background font-mono font-bold text-xs grid place-items-center">
                PR
              </div>
              <span className="font-semibold text-xs text-foreground">Admin</span>
            </div>

            {/* Live Real-time Clock & Full Date */}
            <div className="flex items-center">
              <LiveClock variant="badge" showDate={true} showSeconds={true} />
            </div>

            <div className="hidden xl:flex items-center gap-2 text-xs text-muted-foreground border-l border-border pl-4">
              <Building className="h-3.5 w-3.5" />
              <span>Location: <strong className="text-foreground">{settings.name}</strong></span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme Toggle Button (Light / Dark) */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-border bg-surface hover:bg-muted text-foreground transition"
              title={theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme"}
            >
              {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
            </button>

            <button
              onClick={() => openUPIQRModal(1500, "Walk-in Guest", "Day Pass")}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface hover:bg-muted text-xs font-medium transition"
            >
              <QrCode className="h-3.5 w-3.5 text-emerald" />
              <span>UPI QR</span>
            </button>

            <button
              onClick={() => setIsRecordPaymentOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
            >
              <CreditCard className="h-3.5 w-3.5" />
              <span>Record Payment</span>
            </button>

            <button
              onClick={() => logout()}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border hover:bg-destructive/10 hover:text-destructive text-xs text-muted-foreground transition"
              title="Log Out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Mobile Navigation */}
        <div className="lg:hidden flex overflow-x-auto border-b border-border bg-surface p-2 gap-1 scrollbar-none">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.to === "/admin"
                ? pathname === "/admin" || pathname === "/admin/"
                : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition ${
                  isActive ? "bg-muted text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
          <Outlet />
        </main>
      </div>

      {/* Global Modals */}
      <AddMemberModal />
      <EditMemberModal />
      <RecordPaymentModal />
      <DynamicUPIQRModal />
      <Member360Sheet />
      <InvoiceModal />
      <CommandPalette />
      <SettingsModal />
    </div>
  );
}
