import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  CreditCard,
  Search,
  Plus,
  FileText,
  RotateCcw,
  Download,
  QrCode,
  TrendingUp,
  Eye,
  Camera,
} from "lucide-react";
import { useGymStore, Payment } from "../lib/gym-store";
import { ReceiptViewerModal } from "../components/ReceiptViewerModal";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/payments")({
  component: AdminPaymentsPage,
  head: () => ({
    meta: [
      { title: "Payment Ledger — PEAKREP Admin" },
      { name: "description", content: "Executive financial transaction ledger, refund processing, and auditor CSV exports." },
    ],
  }),
});

function AdminPaymentsPage() {
  const {
    payments,
    settings,
    setIsRecordPaymentOpen,
    setActiveInvoicePayment,
    setIsInvoiceModalOpen,
    refundPayment,
    openUPIQRModal,
  } = useGymStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [methodFilter, setMethodFilter] = useState("all");
  const [viewingReceipt, setViewingReceipt] = useState<{
    isOpen: boolean;
    title: string;
    subtitle?: string;
    amount?: number;
    receiptNumber?: string;
    paymentMethod?: string;
    imageUrl?: string;
  }>({ isOpen: false, title: "" });

  // Refund Modal State
  const [refundTargetPayment, setRefundTargetPayment] = useState<Payment | null>(null);
  const [refundAmount, setRefundAmount] = useState<number>(0);
  const [refundReason, setRefundReason] = useState<string>("");

  const filteredPayments = payments.filter((p) => {
    const matchesSearch =
      p.member.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.notes && p.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesMethod = methodFilter === "all" || p.method === methodFilter;
    return matchesSearch && matchesMethod;
  });

  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalCount = payments.filter((p) => p.amount > 0).length;

  const handleExportCSV = () => {
    const headers = ["Invoice #", "Date", "Member", "Method", "Category", "Amount", "Status", "Notes"];
    const rows = payments.map((p) => [
      p.invoiceNumber,
      p.date,
      `"${p.member}"`,
      p.method,
      p.category,
      p.amount,
      p.status,
      `"${p.notes || ""}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `peakrep_financial_ledger_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Financial ledger exported as CSV");
  };

  const handleExecuteRefund = () => {
    if (!refundTargetPayment) return;
    if (refundAmount <= 0 || refundAmount > refundTargetPayment.amount) {
      toast.error(`Please enter a valid amount up to ${settings.currencySymbol}${refundTargetPayment.amount}`);
      return;
    }
    if (!refundReason.trim()) {
      toast.error("Please provide a reason for the refund");
      return;
    }

    const success = refundPayment(refundTargetPayment.id, refundAmount, refundReason);
    if (success) {
      toast.success(`Refund of ${settings.currencySymbol}${refundAmount} processed successfully`);
      setRefundTargetPayment(null);
      setRefundAmount(0);
      setRefundReason("");
    } else {
      toast.error("Refund processing failed");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Collections & Payments Ledger
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
              {totalCount} Transactions
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Real-time collections ledger, invoice dispatch, refund processing, and financial CSV exports.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-surface hover:bg-muted text-xs font-medium text-foreground transition"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setIsRecordPaymentOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Record Payment</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Net Revenue Collections</div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
            {settings.currencySymbol}{totalCollected.toLocaleString("en-IN")}
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-surface space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Total Paid Receipts</div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
            {totalCount}
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-surface space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Payment Gateway / UPI</div>
          <div className="text-xs font-mono font-semibold text-emerald pt-2 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald" />
            <span>VPA: {settings.upiVpa}</span>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by member name, invoice #, or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-surface text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          {["all", "UPI", "Cash", "Card", "Bank"].map((m) => (
            <button
              key={m}
              onClick={() => setMethodFilter(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                methodFilter === m
                  ? "bg-foreground text-background"
                  : "border border-border bg-surface text-muted-foreground hover:text-foreground"
              }`}
            >
              {m === "all" ? "All Methods" : m}
            </button>
          ))}
        </div>
      </div>

      {/* Payments Table */}
      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground uppercase text-[10px] font-medium tracking-wider">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Member Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-muted/30 transition">
                  <td className="py-3 px-4 font-mono font-semibold text-foreground">
                    {payment.invoiceNumber}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground font-mono">{payment.date}</td>
                  <td className="py-3 px-4 font-medium text-foreground">{payment.member}</td>
                  <td className="py-3 px-4 text-muted-foreground">{payment.category}</td>
                  <td className="py-3 px-4 font-mono text-foreground font-medium">
                    {payment.method}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">
                    <span className={payment.amount < 0 ? "text-destructive" : "text-emerald"}>
                      {payment.amount < 0 ? "-" : "+"}{settings.currencySymbol}{Math.abs(payment.amount).toLocaleString("en-IN")}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      {payment.receiptImage && (
                        <button
                          onClick={() =>
                            setViewingReceipt({
                              isOpen: true,
                              title: `Payment Receipt - ${payment.member}`,
                              subtitle: `Invoice: ${payment.invoiceNumber} • Date: ${payment.date}`,
                              amount: payment.amount,
                              currencySymbol: settings.currencySymbol,
                              receiptNumber: payment.invoiceNumber,
                              paymentMethod: payment.method,
                              imageUrl: payment.receiptImage,
                            })
                          }
                          className="p-1.5 rounded-md hover:bg-blue-500/15 text-blue-600 dark:text-blue-400 transition"
                          title="View Payment Screenshot"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setActiveInvoicePayment(payment);
                          setIsInvoiceModalOpen(true);
                        }}
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition"
                        title="View Invoice"
                      >
                        <FileText className="h-3.5 w-3.5" />
                      </button>

                      {payment.amount > 0 && (
                        <button
                          onClick={() => {
                            setRefundTargetPayment(payment);
                            setRefundAmount(payment.amount);
                          }}
                          className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition"
                          title="Issue Refund"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Refund Processing Modal */}
      {refundTargetPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-lg animate-in fade-in">
            <div>
              <h3 className="text-base font-bold text-destructive">Issue Refund</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Process refund for <strong>{refundTargetPayment.member}</strong> (Ref: {refundTargetPayment.invoiceNumber}).
              </p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Refund Amount ({settings.currencySymbol})</label>
                <input
                  type="number"
                  max={refundTargetPayment.amount}
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Reason for Refund</label>
                <input
                  type="text"
                  placeholder="e.g. Accidental double charge, client requested cancellation"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setRefundTargetPayment(null)}
                className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-medium text-muted-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteRefund}
                className="px-4 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-xs font-medium hover:opacity-90 transition"
              >
                Confirm Refund
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reusable Receipt Viewer Modal */}
      <ReceiptViewerModal
        isOpen={viewingReceipt.isOpen}
        onClose={() => setViewingReceipt((prev) => ({ ...prev, isOpen: false }))}
        title={viewingReceipt.title}
        subtitle={viewingReceipt.subtitle}
        amount={viewingReceipt.amount}
        currencySymbol={settings.currencySymbol}
        receiptNumber={viewingReceipt.receiptNumber}
        paymentMethod={viewingReceipt.paymentMethod}
        imageUrl={viewingReceipt.imageUrl}
      />
    </div>
  );
}
