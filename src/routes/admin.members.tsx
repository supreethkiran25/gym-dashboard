import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Users,
  Search,
  Plus,
  Trash2,
  ArrowRightLeft,
  PauseCircle,
  PlayCircle,
  Edit2,
  FileText,
  UserCheck,
} from "lucide-react";
import { useGymStore, Member, MemberStatus } from "../lib/gym-store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/members")({
  component: AdminMembersPage,
  head: () => ({
    meta: [
      { title: "Member Directory — PEAKREP Admin" },
      { name: "description", content: "Comprehensive gym member records, profile modifications, membership transfers, and deletions." },
    ],
  }),
});

function AdminMembersPage() {
  const {
    members,
    settings,
    setIsAddMemberOpen,
    setEditingMember,
    setIsEditMemberOpen,
    setSelectedMember360,
    setIsMember360Open,
    deleteMember,
    updateMember,
    transferMembership,
  } = useGymStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Transfer Modal State
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [transferFromMember, setTransferFromMember] = useState<Member | null>(null);
  const [transferToMemberId, setTransferToMemberId] = useState("");
  const [transferNote, setTransferNote] = useState("");

  // Delete Confirm State
  const [deleteConfirmMember, setDeleteConfirmMember] = useState<Member | null>(null);

  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.phone.includes(searchQuery) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleToggleFreeze = (member: Member) => {
    const newStatus: MemberStatus = member.status === "Frozen" ? "Active" : "Frozen";
    updateMember(member.id, { status: newStatus });
    toast.success(`${member.name} is now marked as ${newStatus}`);
  };

  const handleExecuteTransfer = () => {
    if (!transferFromMember || !transferToMemberId) {
      toast.error("Please select target member recipient");
      return;
    }
    const success = transferMembership(transferFromMember.id, transferToMemberId, transferNote);
    if (success) {
      toast.success(`Successfully transferred membership plan from ${transferFromMember.name}!`);
      setIsTransferOpen(false);
      setTransferFromMember(null);
      setTransferToMemberId("");
      setTransferNote("");
    } else {
      toast.error("Transfer failed. Please check members");
    }
  };

  const handleExecuteDelete = () => {
    if (!deleteConfirmMember) return;
    deleteMember(deleteConfirmMember.id);
    toast.success(`Deleted member record: ${deleteConfirmMember.name}`);
    setDeleteConfirmMember(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Member Directory & Records
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
              {filteredMembers.length} Members
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Full administrative control: profile edits, membership transfers, status freezing, and record deletions.
          </p>
        </div>

        <button
          onClick={() => setIsAddMemberOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition shrink-0 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Member</span>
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

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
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
              {st === "all" ? "All Statuses" : st}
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
                <th className="py-3 px-4">Fees & Dues</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Admin Actions</th>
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
                    <div className="text-foreground">
                      {settings.currencySymbol}{member.collectedAmount.toLocaleString("en-IN")}
                    </div>
                    {member.due > 0 ? (
                      <div className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                        Due: {settings.currencySymbol}{member.due.toLocaleString("en-IN")}
                      </div>
                    ) : (
                      <div className="text-[11px] text-emerald">Fully Paid</div>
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
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingMember(member);
                          setIsEditMemberOpen(true);
                        }}
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition"
                        title="Edit Details"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>

                      <button
                        onClick={() => handleToggleFreeze(member)}
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition"
                        title={member.status === "Frozen" ? "Unfreeze Membership" : "Freeze Membership"}
                      >
                        {member.status === "Frozen" ? (
                          <PlayCircle className="h-3.5 w-3.5 text-blue-500" />
                        ) : (
                          <PauseCircle className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <button
                        onClick={() => {
                          setTransferFromMember(member);
                          setIsTransferOpen(true);
                        }}
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition"
                        title="Transfer Membership"
                      >
                        <ArrowRightLeft className="h-3.5 w-3.5" />
                      </button>

                      <button
                        onClick={() => setDeleteConfirmMember(member)}
                        className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition"
                        title="Delete Member"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transfer Membership Modal */}
      {isTransferOpen && transferFromMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-lg animate-in fade-in">
            <div>
              <h3 className="text-base font-bold text-foreground">Transfer Membership</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Transfer active plan ({transferFromMember.plan}) from <strong>{transferFromMember.name}</strong> to another member.
              </p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Recipient Member</label>
                <select
                  value={transferToMemberId}
                  onChange={(e) => setTransferToMemberId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                >
                  <option value="">-- Select Member Recipient --</option>
                  {members
                    .filter((m) => m.id !== transferFromMember.id)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.phone}) - {m.plan}
                      </option>
                    ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Transfer Reason / Note</label>
                <input
                  type="text"
                  placeholder="e.g. Relocated to another city"
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setIsTransferOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-medium text-muted-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteTransfer}
                className="px-4 py-1.5 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
              >
                Confirm Transfer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-lg animate-in fade-in">
            <div>
              <h3 className="text-base font-bold text-destructive">Delete Member Record</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Are you sure you want to permanently delete <strong>{deleteConfirmMember.name}</strong>? This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setDeleteConfirmMember(null)}
                className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-medium text-muted-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteDelete}
                className="px-4 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-xs font-medium hover:opacity-90 transition"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
