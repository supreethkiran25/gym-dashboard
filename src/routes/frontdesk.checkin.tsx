import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  QrCode,
  Search,
  UserCheck,
  LogOut,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { useGymStore, Member } from "../lib/gym-store";
import { toast } from "sonner";

export const Route = createFileRoute("/frontdesk/checkin")({
  component: FrontDeskCheckInPage,
  head: () => ({
    meta: [
      { title: "Attendance & Floor Turnstile — PEAKREP Front Desk" },
      { name: "description", content: "Fast barcode & phone turnstile check-in station with real-time floor occupancy roster." },
    ],
  }),
});

function FrontDeskCheckInPage() {
  const {
    members,
    settings,
    checkInMember,
    checkOutMember,
    setSelectedMember360,
    setIsMember360Open,
  } = useGymStore();

  const [searchQuery, setSearchQuery] = useState("");

  const insideMembers = members.filter((m) => m.isCurrentlyInside);
  const maxCapacity = 100;

  const handleManualCheckIn = (m: Member) => {
    if (m.isCurrentlyInside) {
      checkOutMember(m.id);
      toast.success(`Checked out ${m.name}`);
    } else {
      checkInMember(m.id);
      if (m.due > 0) {
        toast.warning(`Checked IN ${m.name} — Pending Due: ${settings.currencySymbol}${m.due}`);
      } else {
        toast.success(`Checked IN: ${m.name}`);
      }
    }
  };

  const filteredMembers = members.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.phone.includes(searchQuery) ||
    m.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Attendance & Floor Check-In
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-soft text-accent-foreground">
              {insideMembers.length} on Floor
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Turnstile attendance kiosk: real-time check-in, checkout, and pending balance alerts.
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search member to check-in or clock-out (name, phone, ID)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground font-mono"
          autoFocus
        />
      </div>

      {/* Grid: Live Floor Roster & Member Directory */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* On Floor Right Now */}
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h3 className="font-bold text-sm text-foreground">Currently on Floor ({insideMembers.length})</h3>
              <p className="text-xs text-muted-foreground">Clocked in right now</p>
            </div>
            <span className="text-xs font-mono font-semibold text-foreground">
              {insideMembers.length} / {maxCapacity}
            </span>
          </div>

          <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
            {insideMembers.length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                Floor is currently empty
              </div>
            ) : (
              insideMembers.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-foreground">{m.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {m.plan} • In: {m.checkInTime || "Just now"}
                    </div>
                  </div>

                  <button
                    onClick={() => handleManualCheckIn(m)}
                    className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-medium text-foreground transition"
                  >
                    Check Out
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Member Directory for Check-in */}
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="border-b border-border pb-3">
            <h3 className="font-bold text-sm text-foreground">Member Search & Turnstile Check-In</h3>
            <p className="text-xs text-muted-foreground">Click Check-In to admit member onto the gym floor</p>
          </div>

          <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
            {filteredMembers.slice(0, 15).map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-foreground">{m.name}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {m.phone} • {m.plan}
                  </div>
                  {m.due > 0 && (
                    <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold mt-0.5">
                      Pending Due: {settings.currencySymbol}{m.due.toLocaleString("en-IN")}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleManualCheckIn(m)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    m.isCurrentlyInside
                      ? "border border-border bg-canvas hover:bg-muted text-foreground"
                      : "bg-foreground text-background hover:opacity-90 shadow-xs"
                  }`}
                >
                  {m.isCurrentlyInside ? "Check Out" : "Check In"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
