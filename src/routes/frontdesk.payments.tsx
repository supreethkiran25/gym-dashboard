import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  CreditCard,
  Search,
  Plus,
  FileText,
  QrCode,
  CheckCircle2,
  Eye,
} from "lucide-react";
import { useGymStore, Payment } from "../lib/gym-store";
import { ReceiptViewerModal } from "../components/ReceiptViewerModal";

export const Route = createFileRoute("/frontdesk/payments")({
  component: FrontDeskPaymentsPage,
  head: () => ({
    meta: [
      { title: "Counter Payments & Receipts — PEAKREP Front Desk" },
      { name: "description", content: "Collect walk-in dues, generate receipts, and print invoices at the reception counter." },
    ],
  }),
});

function FrontDeskPaymentsPage() {
  const {
    payments,
    settings,
    setIsRecordPaymentOpen,
    setActiveInvoicePayment,
    setIsInvoiceModalOpen,
    openUPIQRModal,
  } = useGymStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [viewingReceipt, setViewingReceipt] = useState<{
    isOpen: boolean;
    title: string;
    subtitle?: string;
    amount?: number;
    receiptNumber?: string;
    paymentMethod?: string;
    imageUrl?: string;
  }>({ isOpen: false, title: "" });

  const filteredPayments = payments.filter((p) => {
    if (p.amount <= 0) return false;

    return (
      p.member.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.notes && p.notes.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  const todayStr = new Date().toISOString().split("T")[0];
  const todayReceipts = filteredPayments.filter((p) => p.date === todayStr);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Counter Payments & Receipts
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
              Reception Station
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Collect member dues, issue receipts, and generate dynamic counter UPI QR codes.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => openUPIQRModal(1500, "Walk-in Guest", "Gym Fee")}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-surface hover:bg-muted text-xs font-medium text-foreground transition"
          >
            <QrCode className="h-4 w-4 text-emerald" />
            <span>Generate UPI QR</span>
          </button>

          <button
            onClick={() => setIsRecordPaymentOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Collect Payment</span>
          </button>
        </div>
      </div>

      {/* Counter Summary Cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Today's Counter Receipts Issued</div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
            {todayReceipts.length} <span className="text-xs text-muted-foreground font-normal">receipts</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-surface space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Receipt & Invoice Dispatch</div>
          <div className="text-xs font-semibold text-emerald flex items-center gap-1.5 pt-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>Printer & UPI Gateway Ready (VPA: {settings.upiVpa})</span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search receipt by member name or invoice #..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-surface text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
        />
      </div>

      {/* Receipts Table */}
      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground uppercase text-[10px] font-medium tracking-wider">
                <th className="py-3 px-4">Receipt #</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Member Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Amount Paid</th>
                <th className="py-3 px-4 text-right">Receipt Actions</th>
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
                  <td className="py-3 px-4 font-mono font-bold text-emerald">
                    {settings.currencySymbol}{payment.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5 justify-end">
                      {payment.receiptImage && (
                        <button
                          onClick={() =>
                            setViewingReceipt({
                              isOpen: true,
                              title: `Counter Receipt - ${payment.member}`,
                              subtitle: `Receipt #${payment.invoiceNumber} • ${payment.date}`,
                              amount: payment.amount,
                              currencySymbol: settings.currencySymbol,
                              receiptNumber: payment.invoiceNumber,
                              paymentMethod: payment.method,
                              imageUrl: payment.receiptImage,
                            })
                          }
                          className="px-2.5 py-1 rounded-md bg-blue-500/15 text-blue-600 dark:text-blue-400 hover:bg-blue-500/25 text-xs font-medium transition inline-flex items-center gap-1"
                          title="View readable payment screenshot"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Screenshot</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setActiveInvoicePayment(payment);
                          setIsInvoiceModalOpen(true);
                        }}
                        className="px-3 py-1 rounded-md border border-border hover:bg-muted text-xs font-medium text-foreground transition inline-flex items-center gap-1.5"
                      >
                        <FileText className="h-3 w-3" />
                        <span>Print Receipt</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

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
