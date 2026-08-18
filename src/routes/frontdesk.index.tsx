import React, { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  QrCode,
  Users,
  Search,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  Plus,
  ArrowRight,
  Phone,
  UserCheck,
  Radio,
} from "lucide-react";
import { useGymStore, Member } from "../lib/gym-store";
import { toast } from "sonner";

export const Route = createFileRoute("/frontdesk/")({
  component: FrontDeskDashboardIndex,
  head: () => ({
    meta: [
      { title: "Front Desk Station — PEAKREP Gym OS" },
      { name: "description", content: "Reception operational terminal for turnstile check-ins, walk-in registrations, and renewals." },
    ],
  }),
});

function FrontDeskDashboardIndex() {
  const {
    members,
    settings,
    setIsAddMemberOpen,
    setIsRecordPaymentOpen,
    setIsBroadcastModalOpen,
    checkInMember,
    checkOutMember,
    setSelectedMember360,
    setIsMember360Open,
    openUPIQRModal,
  } = useGymStore();

  const [barcodeSearch, setBarcodeSearch] = useState("");

  const insideMembers = members.filter((m) => m.isCurrentlyInside);
  const expiringMembers = members.filter((m) => m.status === "Expiring");
  const maxCapacity = 100;
  const occupancyPercent = Math.min(100, Math.round((insideMembers.length / maxCapacity) * 100));

  const handleQuickLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeSearch.trim()) return;

    const query = barcodeSearch.trim().toLowerCase();
    const found = members.find(
      (m) =>
        m.id.toLowerCase() === query ||
        m.phone.includes(query) ||
        m.name.toLowerCase().includes(query)
    );

    if (found) {
      if (found.isCurrentlyInside) {
        checkOutMember(found.id);
        toast.success(`Checked OUT: ${found.name}`);
      } else {
        checkInMember(found.id);
        if (found.due > 0) {
          toast.warning(`Checked IN ${found.name} — Pending Due: ${settings.currencySymbol}${found.due}`);
        } else {
          toast.success(`Checked IN: ${found.name}`);
        }
      }
      setBarcodeSearch("");
    } else {
      toast.error("No member matching that ID, phone, or name");
    }
  };

  const handleSendWhatsApp = (m: Member) => {
    const text = encodeURIComponent(
      `Hi ${m.name}, your membership at ${settings.name} expires on ${m.expiry}. Please visit the front desk to renew today!`
    );
    const cleanPhone = m.phone.replace(/[^0-9]/g, "");
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, "_blank");
    toast.success(`Sent WhatsApp reminder to ${m.name}`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Rapid Barcode / Phone Check-In Bar */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">Turnstile & Member Check-In</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Type member name, phone number, or scan barcode for instant check-in.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsBroadcastModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-canvas hover:bg-muted text-xs font-medium text-foreground transition"
              title="Send broadcast message with flyer image"
            >
              <Radio className="h-4 w-4 text-emerald" />
              <span>Broadcast</span>
            </button>

            <button
              onClick={() => openUPIQRModal(1500, "Walk-in Guest", "Day Pass")}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-canvas hover:bg-muted text-xs font-medium text-foreground transition"
            >
              <QrCode className="h-4 w-4 text-emerald" />
              <span>Counter QR</span>
            </button>

            <button
              onClick={() => setIsAddMemberOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
            >
              <Plus className="h-4 w-4" />
              <span>New Walk-in Member</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleQuickLookup} className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Scan barcode or type member name / phone number..."
            value={barcodeSearch}
            onChange={(e) => setBarcodeSearch(e.target.value)}
            className="w-full pl-10 pr-28 py-3 rounded-xl border border-border bg-canvas text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground font-mono"
            autoFocus
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
          >
            Check-In / Out
          </button>
        </form>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Live Capacity */}
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>On Gym Floor</span>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
            {insideMembers.length} <span className="text-xs text-muted-foreground font-normal">/ {maxCapacity}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
            <div
              className="h-full bg-foreground rounded-full"
              style={{ width: `${Math.max(5, occupancyPercent)}%` }}
            />
          </div>
        </div>

        {/* Expiring Subscriptions */}
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Expiring (7 Days)</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-amber-600 dark:text-amber-400">
            {expiringMembers.length}
          </div>
          <div className="text-[11px] text-muted-foreground">
            <Link to="/frontdesk/renewals" className="hover:underline text-foreground font-medium">
              Open Renewals Queue →
            </Link>
          </div>
        </div>

        {/* Active Database */}
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Active Member Base</span>
            <Users className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
            {members.filter((m) => m.status === "Active").length}
          </div>
          <div className="text-[11px] text-muted-foreground">
            Total records: <strong className="text-foreground">{members.length}</strong>
          </div>
        </div>

        {/* Counter Receipts */}
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Receipt Counter</span>
            <CreditCard className="h-4 w-4 text-emerald" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
            Online
          </div>
          <div className="text-[11px] text-muted-foreground">
            <Link to="/frontdesk/payments" className="hover:underline text-foreground font-medium">
              Collect Counter Fee →
            </Link>
          </div>
        </div>
      </div>

      {/* Split Grids: On-Floor Roster & Expirations Queue */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Currently Inside */}
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-foreground">Currently on Floor ({insideMembers.length})</h3>
              <p className="text-xs text-muted-foreground">Active attendees in the facility</p>
            </div>
            <Link to="/frontdesk/checkin" className="text-xs text-muted-foreground hover:text-foreground font-medium flex items-center gap-1">
              Full Floor <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="divide-y divide-border max-h-80 overflow-y-auto">
            {insideMembers.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No members currently clocked in on floor
              </div>
            ) : (
              insideMembers.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-foreground">{m.name}</div>
                    <div className="text-[11px] text-muted-foreground">{m.plan} • In: {m.checkInTime || "Just now"}</div>
                  </div>
                  <button
                    onClick={() => {
                      checkOutMember(m.id);
                      toast.success(`Checked out ${m.name}`);
                    }}
                    className="px-3 py-1 rounded-md border border-border hover:bg-muted text-xs font-medium text-foreground transition"
                  >
                    Check Out
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Priority Renewals */}
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-foreground">Upcoming Expirations ({expiringMembers.length})</h3>
              <p className="text-xs text-muted-foreground">Follow-up candidates for subscription renewal</p>
            </div>
            <Link to="/frontdesk/renewals" className="text-xs text-muted-foreground hover:text-foreground font-medium flex items-center gap-1">
              All Renewals <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="divide-y divide-border max-h-80 overflow-y-auto">
            {expiringMembers.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No memberships expiring in the next 7 days
              </div>
            ) : (
              expiringMembers.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-foreground">{m.name}</div>
                    <div className="text-[11px] text-muted-foreground">{m.phone} • Exp: {m.expiry}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleSendWhatsApp(m)}
                      className="p-1.5 rounded-md border border-border hover:bg-muted text-muted-foreground hover:text-emerald transition"
                      title="Send WhatsApp Reminder"
                    >
                      <Phone className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedMember360(m);
                        setIsRecordPaymentOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-md bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
                    >
                      Renew
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
