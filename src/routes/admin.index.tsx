import React from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Users,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  Plus,
  QrCode,
  CheckCircle2,
  Calendar,
  Building,
  UserCheck,
} from "lucide-react";
import { useGymStore, Member } from "../lib/gym-store";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboardIndex,
  head: () => ({
    meta: [
      { title: "Admin Dashboard — PEAKREP Gym OS" },
      { name: "description", content: "Executive command center with real-time revenue, dues, attendance, and member stats." },
    ],
  }),
});

function AdminDashboardIndex() {
  const {
    members,
    payments,
    staff,
    settings,
    setIsAddMemberOpen,
    setIsRecordPaymentOpen,
    setSelectedMember360,
    setIsMember360Open,
    openUPIQRModal,
  } = useGymStore();

  const activeMembersCount = members.filter((m) => m.status === "Active" || m.status === "Expiring").length;
  const overdueMembers = members.filter((m) => m.due > 0);
  const pendingDuesTotal = overdueMembers.reduce((sum, m) => sum + m.due, 0);
  const insideMembers = members.filter((m) => m.isCurrentlyInside);

  // Revenue Calculations
  const todayStr = new Date().toISOString().split("T")[0];
  const todayPayments = payments.filter((p) => p.date === todayStr);
  const todayRevenue = todayPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalCollectedRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

  const onDutyStaff = staff.filter((s) => s.status === "On Floor").length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Executive Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Business Command Center
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-soft text-accent-foreground">
              Live
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Financial run-rate, member growth, uncollected dues, and daily gym operations.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => openUPIQRModal(1500, "Walk-in Guest", "Day Pass")}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-surface hover:bg-muted text-xs font-medium text-foreground transition"
          >
            <QrCode className="h-4 w-4 text-emerald" />
            <span>Generate UPI QR</span>
          </button>

          <button
            onClick={() => setIsRecordPaymentOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
          >
            <CreditCard className="h-4 w-4" />
            <span>Record Payment</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gross Revenue */}
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Total Collections</span>
            <TrendingUp className="h-4 w-4 text-emerald" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
            {settings.currencySymbol}{totalCollectedRevenue.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-muted-foreground">
            Today: <strong className="text-foreground">{settings.currencySymbol}{todayRevenue.toLocaleString("en-IN")}</strong>
          </div>
        </div>

        {/* Active Members */}
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Active Members</span>
            <Users className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
            {activeMembersCount}
          </div>
          <div className="text-[11px] text-muted-foreground">
            Total records: <strong className="text-foreground">{members.length}</strong>
          </div>
        </div>

        {/* Uncollected Dues */}
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Pending Dues</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-amber-600 dark:text-amber-400">
            {settings.currencySymbol}{pendingDuesTotal.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-muted-foreground">
            Across <strong className="text-foreground">{overdueMembers.length} members</strong>
          </div>
        </div>

        {/* Floor Occupancy */}
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Currently on Floor</span>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
            {insideMembers.length}
          </div>
          <div className="text-[11px] text-muted-foreground">
            Staff on floor: <strong className="text-foreground">{onDutyStaff}</strong>
          </div>
        </div>
      </div>

      {/* Main Split Sections */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-foreground">Recent Transactions</h3>
            <Link to="/admin/payments" className="text-xs text-muted-foreground hover:text-foreground font-medium flex items-center gap-1">
              View All <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="divide-y divide-border">
            {payments.slice(0, 5).map((p) => (
              <div key={p.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-foreground">{p.member}</div>
                  <div className="text-[11px] text-muted-foreground font-mono">{p.date} • {p.method} • {p.invoiceNumber}</div>
                </div>
                <div className={`font-mono font-bold ${p.amount < 0 ? "text-destructive" : "text-emerald"}`}>
                  {p.amount < 0 ? "-" : "+"}{settings.currencySymbol}{Math.abs(p.amount).toLocaleString("en-IN")}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Outstanding Dues Pipeline */}
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-foreground">Pending Dues Pipeline</h3>
            <Link to="/admin/members" className="text-xs text-muted-foreground hover:text-foreground font-medium flex items-center gap-1">
              Manage <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="divide-y divide-border">
            {overdueMembers.slice(0, 5).map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-foreground">{m.name}</div>
                  <div className="text-[11px] text-muted-foreground">{m.plan} • {m.phone}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-amber-600 dark:text-amber-400">
                    {settings.currencySymbol}{m.due.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Due Balance</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
