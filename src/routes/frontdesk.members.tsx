import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Users,
  Search,
  Plus,
  Edit2,
  FileText,
} from "lucide-react";
import { useGymStore, Member } from "../lib/gym-store";

export const Route = createFileRoute("/frontdesk/members")({
  component: FrontDeskMembersPage,
  head: () => ({
    meta: [
      { title: "Member Directory — PEAKREP Front Desk" },
      { name: "description", content: "Reception member lookup, contact details update, and walk-in member registration." },
    ],
  }),
});

function FrontDeskMembersPage() {
  const {
    members,
    settings,
    setIsAddMemberOpen,
    setEditingMember,
    setIsEditMemberOpen,
    setSelectedMember360,
    setIsMember360Open,
  } = useGymStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.phone.includes(searchQuery) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Front Desk Member Directory
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
              {filteredMembers.length} Members
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Search members, enroll walk-in visitors, and update basic contact information.
          </p>
        </div>

        <button
          onClick={() => setIsAddMemberOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition shrink-0 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Walk-in Registration</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by member name, phone number, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-surface text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          {["all", "Active", "Expiring", "Expired", "Partial", "Frozen"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                statusFilter === st
                  ? "bg-foreground text-background"
                  : "border border-border bg-surface text-muted-foreground hover:text-foreground"
              }`}
            >
              {st === "all" ? "All" : st}
            </button>
          ))}
        </div>
      </div>

      {/* Member Table */}
      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground uppercase text-[10px] font-medium tracking-wider">
                <th className="py-3 px-4">Member Name</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Plan & Expiry</th>
                <th className="py-3 px-4">Pending Due</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredMembers.map((member) => (
                <tr key={member.id} className="hover:bg-muted/30 transition">
                  <td className="py-3 px-4">
                    <button
                      onClick={() => {
                        setSelectedMember360(member);
                        setIsMember360Open(true);
                      }}
                      className="font-semibold text-foreground hover:underline text-left"
                    >
                      {member.name}
                    </button>
                    <div className="text-[11px] text-muted-foreground font-mono">ID: {member.id}</div>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">
                    <div>{member.phone}</div>
                    <div className="text-[11px]">{member.email}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-foreground">{member.plan}</div>
                    <div className="text-[11px] text-muted-foreground font-mono">Exp: {member.expiry}</div>
                  </td>
                  <td className="py-3 px-4 font-mono">
                    {member.due > 0 ? (
                      <span className="font-bold text-amber-600 dark:text-amber-400">
                        {settings.currencySymbol}{member.due.toLocaleString("en-IN")}
                      </span>
                    ) : (
                      <span className="text-emerald">₹0</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        member.status === "Active"
                          ? "bg-emerald-soft text-accent-foreground"
                          : member.status === "Expiring"
                          ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                          : member.status === "Frozen"
                          ? "bg-blue-500/15 text-blue-600 dark:text-blue-400"
                          : "bg-destructive/15 text-destructive"
                      }`}
                    >
                      {member.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => {
                        setEditingMember(member);
                        setIsEditMemberOpen(true);
                      }}
                      className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition"
                      title="Update Contact Details"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
