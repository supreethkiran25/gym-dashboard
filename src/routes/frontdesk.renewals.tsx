import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  UserCheck,
  Search,
  Phone,
  CreditCard,
  MessageCircle,
  FileText,
  Download,
} from "lucide-react";
import { useGymStore, Member } from "../lib/gym-store";
import { generateRenewalNoticePDF, sharePDFDocument } from "../lib/pdf-generator";
import { toast } from "sonner";

export const Route = createFileRoute("/frontdesk/renewals")({
  component: FrontDeskRenewalsPage,
  head: () => ({
    meta: [
      { title: "Renewals & Expiry Queue — PEAKREP Front Desk" },
      { name: "description", content: "Subscription renewal pipeline with automated WhatsApp reminder dispatches." },
    ],
  }),
});

function FrontDeskRenewalsPage() {
  const {
    members,
    settings,
    setSelectedMember360,
    setIsRecordPaymentOpen,
    updateMember,
  } = useGymStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "Expiring" | "Expired">("all");

  const renewalQueue = members.filter((m) => {
    if (filterType === "all") return m.status === "Expiring" || m.status === "Expired";
    return m.status === filterType;
  });

  const filteredQueue = renewalQueue.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.phone.includes(searchQuery)
  );

  const handleSendWhatsApp = async (m: Member) => {
    try {
      const pdf = generateRenewalNoticePDF(m, settings);
      const text = `Hi ${m.name}, your ${m.plan} membership at ${settings.name} ${
        m.status === "Expired" ? "has expired" : `is expiring on ${m.expiry}`
      }. Please visit the front desk or reply here to renew your pass!`;

      await sharePDFDocument({
        title: `Renewal Notice - ${m.name}`,
        text,
        fileName: `Renewal_Notice_${m.name.replace(/\s+/g, "_")}.pdf`,
        pdfDoc: pdf,
        phoneNumber: m.phone,
      });
    } catch {
      toast.error("Failed to dispatch PDF renewal notice");
    }
  };

  const handleDownloadRenewalPDF = (m: Member) => {
    try {
      const pdf = generateRenewalNoticePDF(m, settings);
      pdf.save(`Renewal_Notice_${m.name.replace(/\s+/g, "_")}.pdf`);
      toast.success(`Downloaded Renewal Notice for ${m.name}`);
    } catch {
      toast.error("Failed to generate PDF");
    }
  };

  const handleInstantRenew = (m: Member) => {
    // Add 1 month to expiry
    const currentExp = new Date(m.expiry || new Date());
    currentExp.setMonth(currentExp.getMonth() + 1);
    const nextExpStr = currentExp.toISOString().split("T")[0];

    updateMember(m.id, {
      expiry: nextExpStr,
      status: "Active",
    });

    toast.success(`Renewed ${m.name}'s plan until ${nextExpStr}`);
    setSelectedMember360(m);
    setIsRecordPaymentOpen(true);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Renewals & Expiry Queue
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
              {filteredQueue.length} Renewals
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Prioritize expiring members, send instant WhatsApp reminders, and process renewals.
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search renewal queue by member name or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-surface text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setFilterType("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              filterType === "all"
                ? "bg-foreground text-background"
                : "border border-border bg-surface text-muted-foreground hover:text-foreground"
            }`}
          >
            All Pending
          </button>
          <button
            onClick={() => setFilterType("Expiring")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              filterType === "Expiring"
                ? "bg-foreground text-background"
                : "border border-border bg-surface text-muted-foreground hover:text-foreground"
            }`}
          >
            Expiring (7 Days)
          </button>
          <button
            onClick={() => setFilterType("Expired")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              filterType === "Expired"
                ? "bg-foreground text-background"
                : "border border-border bg-surface text-muted-foreground hover:text-foreground"
            }`}
          >
            Lapsed / Expired
          </button>
        </div>
      </div>

      {/* Renewals Table */}
      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground uppercase text-[10px] font-medium tracking-wider">
                <th className="py-3 px-4">Member Name</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Current Plan</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Renewal Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredQueue.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-muted-foreground">
                    No members currently matching renewal filter
                  </td>
                </tr>
              ) : (
                filteredQueue.map((member) => (
                  <tr key={member.id} className="hover:bg-muted/30 transition">
                    <td className="py-3 px-4 font-semibold text-foreground">{member.name}</td>
                    <td className="py-3 px-4 text-muted-foreground font-mono">{member.phone}</td>
                    <td className="py-3 px-4 text-foreground">{member.plan}</td>
                    <td className="py-3 px-4 font-mono font-medium text-amber-600 dark:text-amber-400">
                      {member.expiry}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          member.status === "Expiring"
                            ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                            : "bg-destructive/15 text-destructive"
                        }`}
                      >
                        {member.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => handleSendWhatsApp(member)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-border hover:bg-muted text-xs font-medium text-foreground transition"
                          title="Send official renewal notice PDF via WhatsApp"
                        >
                          <Phone className="h-3 w-3 text-emerald" />
                          <span>WhatsApp (PDF)</span>
                        </button>

                        <button
                          onClick={() => handleDownloadRenewalPDF(member)}
                          className="p-1.5 rounded-md border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition"
                          title="Download Renewal Notice PDF"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>

                        <button
                          onClick={() => handleInstantRenew(member)}
                          className="flex items-center gap-1 px-3 py-1 rounded-md bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
                        >
                          <CreditCard className="h-3 w-3" />
                          <span>Renew</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
