import React from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  FileSpreadsheet,
  Download,
  Printer,
  DollarSign,
  Building,
} from "lucide-react";
import { useGymStore } from "../lib/gym-store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/reports")({
  component: AdminReportsPage,
  head: () => ({
    meta: [
      { title: "Financial Reports & P&L — PEAKREP Admin" },
      { name: "description", content: "Monthly P&L summaries, tax breakdowns, auditor ledger exports, and performance reports." },
    ],
  }),
});

function AdminReportsPage() {
  const { payments, staff, settings } = useGymStore();

  const totalGrossIncome = payments.filter((p) => p.amount > 0).reduce((sum, p) => sum + p.amount, 0);
  const totalRefunds = Math.abs(payments.filter((p) => p.amount < 0).reduce((sum, p) => sum + p.amount, 0));
  const netRevenue = totalGrossIncome - totalRefunds;

  const totalPayrollExpenses = staff.reduce((sum, s) => sum + s.salary, 0);
  const estimatedRentAndUtilities = 35000;
  const totalExpenses = totalPayrollExpenses + estimatedRentAndUtilities;
  const netOperatingProfit = netRevenue - totalExpenses;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadReport = () => {
    const reportText = `
PEAKREP OS FINANCIAL REPORT & AUDIT SUMMARY
==========================================
Facility: ${settings.name}
Generated: ${new Date().toLocaleString()}
Address: ${settings.address}

REVENUE SUMMARY
---------------
Gross Collections:      ${settings.currencySymbol}${totalGrossIncome.toLocaleString("en-IN")}
Refunds & Adjustments:  -${settings.currencySymbol}${totalRefunds.toLocaleString("en-IN")}
Net Realized Revenue:   ${settings.currencySymbol}${netRevenue.toLocaleString("en-IN")}

OPERATING EXPENSES
------------------
Staff Payroll:          ${settings.currencySymbol}${totalPayrollExpenses.toLocaleString("en-IN")}
Rent & Utilities:       ${settings.currencySymbol}${estimatedRentAndUtilities.toLocaleString("en-IN")}
Total Expenses:         ${settings.currencySymbol}${totalExpenses.toLocaleString("en-IN")}

NET OPERATING PROFIT
--------------------
Net Margin:             ${settings.currencySymbol}${netOperatingProfit.toLocaleString("en-IN")}
==========================================
    `.trim();

    const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `peakrep_financial_statement_${new Date().toISOString().split("T")[0]}.txt`;
    link.click();
    toast.success("Financial statement downloaded");
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Profit & Loss Financial Statement
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
              Executive
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Certified income statement, monthly overheads, payroll liabilities, and net margin.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-surface hover:bg-muted text-xs font-medium text-foreground transition"
          >
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </button>

          <button
            onClick={handleDownloadReport}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
          >
            <Download className="h-4 w-4" />
            <span>Download Statement</span>
          </button>
        </div>
      </div>

      {/* P&L Statement Sheet */}
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-6">
        {/* Facility Header */}
        <div className="flex items-start justify-between border-b border-border pb-6">
          <div>
            <h2 className="text-lg font-bold text-foreground">{settings.name}</h2>
            <p className="text-xs text-muted-foreground">{settings.address}</p>
            <p className="text-xs text-muted-foreground font-mono">UPI VPA: {settings.upiVpa}</p>
          </div>
          <div className="text-right">
            <span className="px-2 py-1 rounded bg-muted text-xs font-mono font-semibold text-foreground">
              Monthly Statement
            </span>
            <div className="text-[11px] text-muted-foreground mt-1 font-mono">
              Period: Current Fiscal Month
            </div>
          </div>
        </div>

        {/* Breakdown Sections */}
        <div className="space-y-6">
          {/* Revenue */}
          <div className="space-y-2">
            <h4 className="text-xs uppercase font-mono tracking-wider text-muted-foreground font-semibold">
              1. Operating Revenue & Income
            </h4>
            <div className="p-4 rounded-xl border border-border bg-canvas space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-foreground">Gross Member Collections</span>
                <span className="font-mono font-semibold text-foreground">
                  {settings.currencySymbol}{totalGrossIncome.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Refunds, Chargebacks & Adjustments</span>
                <span className="font-mono text-destructive">
                  -{settings.currencySymbol}{totalRefunds.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between font-bold pt-2 border-t border-border text-foreground">
                <span>Net Realized Revenue</span>
                <span className="font-mono text-emerald">
                  {settings.currencySymbol}{netRevenue.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>

          {/* Expenses */}
          <div className="space-y-2">
            <h4 className="text-xs uppercase font-mono tracking-wider text-muted-foreground font-semibold">
              2. Facility & Operating Overheads
            </h4>
            <div className="p-4 rounded-xl border border-border bg-canvas space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-foreground">Staff & Trainer Payroll</span>
                <span className="font-mono font-semibold text-foreground">
                  {settings.currencySymbol}{totalPayrollExpenses.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Rent, Electricity & Maintenance Allowance</span>
                <span className="font-mono text-foreground">
                  {settings.currencySymbol}{estimatedRentAndUtilities.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between font-bold pt-2 border-t border-border text-foreground">
                <span>Total Operating Expenses</span>
                <span className="font-mono text-amber-600 dark:text-amber-400">
                  {settings.currencySymbol}{totalExpenses.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>

          {/* Net Margin */}
          <div className="p-5 rounded-xl border border-border bg-muted/40 flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                Net Operating Margin (EBITDA)
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Surplus after all direct costs and payroll
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
              {settings.currencySymbol}{netOperatingProfit.toLocaleString("en-IN")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
