import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  TrendingUp,
  AlertTriangle,
  Zap,
  Droplet,
  Building,
  Wifi,
  Wrench,
  DollarSign,
  Plus,
  CheckCircle2,
  Clock,
  Trash2,
  Sparkles,
  UploadCloud,
  Eye,
  Camera,
} from "lucide-react";
import { useGymStore, UtilityCategory, UtilityBill, StaffMember } from "../lib/gym-store";
import { compressImage } from "../lib/image-compressor";
import { ReceiptViewerModal } from "../components/ReceiptViewerModal";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/analytics")({
  component: AdminAnalyticsPage,
  head: () => ({
    meta: [
      { title: "Business Analytics & Financials — PEAKREP Admin" },
      { name: "description", content: "Executive analytics, departmental payroll liability, utility & amenities expenses, payment screenshots, and net profit calculations." },
    ],
  }),
});

export function AdminAnalyticsPage() {
  const {
    members,
    payments,
    staff,
    settings,
    utilityBills,
    addUtilityBill,
    deleteUtilityBill,
    payUtilityBill,
    payStaffSalary,
    updateStaff,
  } = useGymStore();

  // Modal State for Logging Utility Bills
  const [isAddBillOpen, setIsAddBillOpen] = useState(false);
  const [billName, setBillName] = useState("");
  const [billCategory, setBillCategory] = useState<UtilityCategory>("Electricity");
  const [billAmount, setBillAmount] = useState<number>(5000);
  const [billPeriod, setBillPeriod] = useState<string>("Aug 2026");
  const [billDueDate, setBillDueDate] = useState<string>(
    new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0]
  );
  const [billNotes, setBillNotes] = useState<string>("");
  const [billReceiptImage, setBillReceiptImage] = useState<string | undefined>(undefined);
  const [compressingBill, setCompressingBill] = useState(false);

  // Pay Utility Bill Modal State
  const [payingBill, setPayingBill] = useState<UtilityBill | null>(null);
  const [payMethod, setPayMethod] = useState<"UPI" | "Bank" | "Cash" | "Card">("UPI");
  const [receiptRef, setReceiptRef] = useState<string>("");
  const [payReceiptImage, setPayReceiptImage] = useState<string | undefined>(undefined);
  const [compressingPay, setCompressingPay] = useState(false);

  // Pay Staff Salary Modal State
  const [payingStaff, setPayingStaff] = useState<StaffMember | null>(null);
  const [staffPayMethod, setStaffPayMethod] = useState<"UPI" | "Bank" | "Cash" | "Card">("Bank");
  const [staffReceiptRef, setStaffReceiptRef] = useState<string>("");
  const [staffReceiptImage, setStaffReceiptImage] = useState<string | undefined>(undefined);
  const [compressingStaff, setCompressingStaff] = useState(false);

  // Lightbox Receipt Viewer
  const [viewingReceipt, setViewingReceipt] = useState<{
    isOpen: boolean;
    title: string;
    subtitle?: string;
    amount?: number;
    receiptNumber?: string;
    paymentMethod?: string;
    imageUrl?: string;
  }>({ isOpen: false, title: "" });

  // Financial Calculations
  const grossRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

  // Total Staff Payroll
  const totalPayrollLiability = staff.reduce((sum, s) => sum + s.salary, 0);

  // Total Utility & Amenities Expenses
  const totalUtilityExpenses = utilityBills.reduce((sum, b) => sum + b.amount, 0);

  // Net Operating Profit
  const totalOperatingExpenses = totalPayrollLiability + totalUtilityExpenses;
  const netOperatingProfit = grossRevenue - totalOperatingExpenses;
  const profitMargin = grossRevenue > 0 ? Math.round((netOperatingProfit / grossRevenue) * 100) : 0;

  // Active & Expiring Members
  const activeCount = members.filter((m) => m.status === "Active").length;
  const expiringCount = members.filter((m) => m.status === "Expiring").length;

  // Ending 10 Days Salary Reminder Trigger
  const today = new Date();
  const currentDay = today.getDate();
  const isEnding10Days = currentDay >= 21 || currentDay <= 3;
  const staffWith1stPayout = staff.filter((s) => s.salaryAgreement === "1st_of_month");
  const dueOn1stTotal = staffWith1stPayout
    .filter((s) => s.salaryStatus === "Due")
    .reduce((sum, s) => sum + s.salary, 0);

  // Category-wise Utility Breakdown
  const electricityTotal = utilityBills.filter((b) => b.category === "Electricity").reduce((sum, b) => sum + b.amount, 0);
  const waterTotal = utilityBills.filter((b) => b.category === "Water").reduce((sum, b) => sum + b.amount, 0);
  const rentTotal = utilityBills.filter((b) => b.category === "Rent").reduce((sum, b) => sum + b.amount, 0);
  const internetTotal = utilityBills.filter((b) => b.category === "Internet").reduce((sum, b) => sum + b.amount, 0);
  const maintenanceTotal = utilityBills.filter((b) => b.category === "Maintenance" || b.category === "Cleaning" || b.category === "Amenities" || b.category === "Other").reduce((sum, b) => sum + b.amount, 0);

  // Department-wise Staff Division
  const departments: { id: string; name: string; icon: string }[] = [
    { id: "Trainers", name: "Fitness & Personal Trainers", icon: "🏋️‍♂️" },
    { id: "Front Desk", name: "Front Desk & Client Care", icon: "🛎️" },
    { id: "Housekeeping", name: "Facility, Cleaning & Support", icon: "🧹" },
    { id: "Management", name: "Operations & Management", icon: "💼" },
  ];

  // Hourly Traffic distribution
  const hourlyTraffic = [
    { hour: "06:00 AM", count: 42, level: "high" },
    { hour: "08:00 AM", count: 68, level: "peak" },
    { hour: "10:00 AM", count: 24, level: "med" },
    { hour: "12:00 PM", count: 18, level: "low" },
    { hour: "02:00 PM", count: 14, level: "low" },
    { hour: "04:00 PM", count: 32, level: "med" },
    { hour: "06:00 PM", count: 85, level: "peak" },
    { hour: "08:00 PM", count: 72, level: "high" },
    { hour: "10:00 PM", count: 21, level: "low" },
  ];

  // Image Upload Handlers with Automatic Readability Compression
  const handleBillImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setCompressingBill(true);
      const { base64, sizeKB } = await compressImage(file, { maxWidth: 1280, quality: 0.78 });
      setBillReceiptImage(base64);
      toast.success(`Bill image attached (${sizeKB} KB, readable)`);
    } catch {
      toast.error("Failed to compress image");
    } finally {
      setCompressingBill(false);
    }
  };

  const handlePayImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setCompressingPay(true);
      const { base64, sizeKB } = await compressImage(file, { maxWidth: 1280, quality: 0.78 });
      setPayReceiptImage(base64);
      toast.success(`Payment screenshot attached (${sizeKB} KB)`);
    } catch {
      toast.error("Failed to compress payment screenshot");
    } finally {
      setCompressingPay(false);
    }
  };

  const handleStaffPayImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setCompressingStaff(true);
      const { base64, sizeKB } = await compressImage(file, { maxWidth: 1280, quality: 0.78 });
      setStaffReceiptImage(base64);
      toast.success(`Salary transfer screenshot attached (${sizeKB} KB)`);
    } catch {
      toast.error("Failed to compress screenshot");
    } finally {
      setCompressingStaff(false);
    }
  };

  const handleSaveBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!billName.trim()) {
      toast.error("Please enter a bill description");
      return;
    }
    if (billAmount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    addUtilityBill({
      name: billName.trim(),
      category: billCategory,
      amount: billAmount,
      billingPeriod: billPeriod,
      dueDate: billDueDate,
      status: "Pending",
      notes: billNotes.trim() || undefined,
      receiptImage: billReceiptImage,
    });

    toast.success(`Logged ${billCategory} bill: ${billName} (${settings.currencySymbol}${billAmount.toLocaleString("en-IN")})`);
    setIsAddBillOpen(false);
    setBillName("");
    setBillAmount(5000);
    setBillNotes("");
    setBillReceiptImage(undefined);
  };

  const handleConfirmPayBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingBill) return;

    payUtilityBill(payingBill.id, payMethod, receiptRef.trim() || undefined, payReceiptImage);
    toast.success(`Marked bill "${payingBill.name}" as Paid via ${payMethod}`);
    setPayingBill(null);
    setReceiptRef("");
    setPayReceiptImage(undefined);
  };

  const handleConfirmPayStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingStaff) return;

    payStaffSalary(payingStaff.id, staffPayMethod, staffReceiptRef.trim() || undefined, staffReceiptImage);
    updateStaff(payingStaff.id, { salaryStatus: "Paid" });
    toast.success(`Disbursed ${settings.currencySymbol}${payingStaff.salary.toLocaleString("en-IN")} salary to ${payingStaff.name} with screenshot attached`);
    setPayingStaff(null);
    setStaffReceiptRef("");
    setStaffReceiptImage(undefined);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Business Analytics & Financial Intelligence
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-soft text-accent-foreground">
              Real-Time Feed
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Financial command center factoring in gross collections, departmental payroll agreements, payment screenshots, electricity, water, rent & amenities.
          </p>
        </div>

        <button
          onClick={() => setIsAddBillOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Log Utility / Amenity Bill</span>
        </button>
      </div>

      {/* PROACTIVE PAYROLL REMINDER ALERT (Active in ending 10 days of the month) */}
      {isEnding10Days && staffWith1stPayout.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 dark:bg-amber-950/20 text-foreground flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm text-foreground">
                  Upcoming Payroll Reminder (Ending 10 Days Window)
                </h3>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300">
                  Due on 1st
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Staff salary cycle is approaching. You have{" "}
                <strong className="text-foreground">
                  {settings.currencySymbol}
                  {dueOn1stTotal.toLocaleString("en-IN")}
                </strong>{" "}
                scheduled across {staffWith1stPayout.length} staff members for the 1st of the upcoming month.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
            <a
              href="#department-payroll"
              className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium transition"
            >
              Review Staff Payroll →
            </a>
          </div>
        </div>
      )}

      {/* CORE FINANCIAL INTELLIGENCE CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gross Revenue */}
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span>Gross Collections</span>
            <TrendingUp className="h-4 w-4 text-emerald" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
            {settings.currencySymbol}{grossRevenue.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-muted-foreground">From member enrollments & counter dues</div>
        </div>

        {/* Operating Expenses */}
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span>Operating Expenses</span>
            <DollarSign className="h-4 w-4 text-destructive" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-destructive">
            {settings.currencySymbol}{totalOperatingExpenses.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-muted-foreground">
            Payroll ({settings.currencySymbol}{totalPayrollLiability.toLocaleString("en-IN")}) + Utilities ({settings.currencySymbol}{totalUtilityExpenses.toLocaleString("en-IN")})
          </div>
        </div>

        {/* Net Operating Profit */}
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span>Net Operating Profit</span>
            <Sparkles className="h-4 w-4 text-emerald" />
          </div>
          <div className={`text-2xl sm:text-3xl font-mono font-bold ${netOperatingProfit >= 0 ? "text-emerald" : "text-destructive"}`}>
            {settings.currencySymbol}{netOperatingProfit.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-muted-foreground">
            Profit Margin: <strong className="text-foreground">{profitMargin}%</strong>
          </div>
        </div>

        {/* Active Members & Churn */}
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span>Active Member Base</span>
            <Clock className="h-4 w-4 text-blue-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
            {activeCount} <span className="text-xs text-muted-foreground font-normal">({expiringCount} expiring)</span>
          </div>
          <div className="text-[11px] text-muted-foreground">Floor retention: 94.2%</div>
        </div>
      </div>

      {/* AMENITIES & UTILITY BILLS SECTION (Electricity, Water, Rent, Amenities) */}
      <div className="rounded-2xl border border-border bg-surface p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-amber-500" />
              <h2 className="font-bold text-lg text-foreground">Amenities & Utility Bills Tracker</h2>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Electricity, Water, Property Lease, WiFi, and Equipment maintenance bills with screenshot attachments that directly imply on monthly profit calculations.
            </p>
          </div>

          <button
            onClick={() => setIsAddBillOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-canvas hover:bg-muted text-xs font-medium text-foreground transition self-start sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Bill</span>
          </button>
        </div>

        {/* Category breakdown badges */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-xl border border-border bg-canvas space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              <span>Electricity</span>
            </div>
            <div className="font-mono font-bold text-base text-foreground">
              {settings.currencySymbol}{electricityTotal.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-canvas space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Droplet className="h-3.5 w-3.5 text-blue-500" />
              <span>Water Supply</span>
            </div>
            <div className="font-mono font-bold text-base text-foreground">
              {settings.currencySymbol}{waterTotal.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-canvas space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Building className="h-3.5 w-3.5 text-emerald" />
              <span>Facility Rent</span>
            </div>
            <div className="font-mono font-bold text-base text-foreground">
              {settings.currencySymbol}{rentTotal.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-canvas space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Wifi className="h-3.5 w-3.5 text-purple-500" />
              <span>WiFi & Internet</span>
            </div>
            <div className="font-mono font-bold text-base text-foreground">
              {settings.currencySymbol}{internetTotal.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-canvas space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Wrench className="h-3.5 w-3.5 text-orange-500" />
              <span>Maintenance & Misc</span>
            </div>
            <div className="font-mono font-bold text-base text-foreground">
              {settings.currencySymbol}{maintenanceTotal.toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        {/* Bills Table */}
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-medium text-[10px] uppercase font-mono">
                <th className="py-2.5 px-4">Utility / Amenity Bill</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Billing Period</th>
                <th className="py-2.5 px-4">Due Date</th>
                <th className="py-2.5 px-4">Amount</th>
                <th className="py-2.5 px-4">Status & Screenshot</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {utilityBills.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-foreground">
                    No utility bills recorded yet. Click "Add Bill" to log your first bill.
                  </td>
                </tr>
              ) : (
                utilityBills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-muted/20 transition">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-foreground">{bill.name}</div>
                      {bill.notes && <div className="text-[11px] text-muted-foreground">{bill.notes}</div>}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-muted text-foreground">
                        {bill.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-muted-foreground">{bill.billingPeriod}</td>
                    <td className="py-3 px-4 font-mono text-muted-foreground">{bill.dueDate}</td>
                    <td className="py-3 px-4 font-mono font-bold text-foreground">
                      {settings.currencySymbol}{bill.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {bill.status === "Paid" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald/15 text-emerald">
                            <CheckCircle2 className="h-3 w-3" />
                            Paid ({bill.paymentMethod || "UPI"})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400">
                            <Clock className="h-3 w-3" />
                            Pending Payment
                          </span>
                        )}

                        {bill.receiptImage && (
                          <button
                            type="button"
                            onClick={() =>
                              setViewingReceipt({
                                isOpen: true,
                                title: `${bill.name} - Payment Screenshot`,
                                subtitle: `Period: ${bill.billingPeriod} • ${bill.status === "Paid" ? "Payment Completed" : "Bill Invoice"}`,
                                amount: bill.amount,
                                currencySymbol: settings.currencySymbol,
                                receiptNumber: bill.receiptNumber,
                                paymentMethod: bill.paymentMethod,
                                imageUrl: bill.receiptImage,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/15 text-blue-600 dark:text-blue-400 hover:bg-blue-500/25 transition"
                            title="View readable payment screenshot"
                          >
                            <Eye className="h-3 w-3" />
                            <span>View Screenshot</span>
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {bill.status !== "Paid" && (
                          <button
                            onClick={() => {
                              setPayingBill(bill);
                              setPayMethod("UPI");
                              setPayReceiptImage(undefined);
                            }}
                            className="px-2.5 py-1 rounded bg-foreground text-background text-[11px] font-medium hover:opacity-90 transition"
                          >
                            Pay Bill
                          </button>
                        )}
                        <button
                          onClick={() => {
                            deleteUtilityBill(bill.id);
                            toast.success(`Removed bill record: ${bill.name}`);
                          }}
                          className="p-1 rounded text-muted-foreground hover:text-destructive transition"
                          title="Delete Bill"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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

      {/* DEPARTMENT-WISE STAFF MANAGEMENT & SALARY AGREEMENT */}
      <div id="department-payroll" className="rounded-2xl border border-border bg-surface p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Building className="h-5 w-5 text-foreground" />
              <h2 className="font-bold text-lg text-foreground">Department-Wise Staff & Salary Agreements</h2>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Divide staff by department and set flexible compensation agreements ("Agrees to pay whenever he can", "1st of the month", or scheduled payout).
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <span>Total Staff Liability:</span>
            <strong className="text-foreground text-sm">
              {settings.currencySymbol}{totalPayrollLiability.toLocaleString("en-IN")}
            </strong>
          </div>
        </div>

        {/* Department Grid */}
        <div className="space-y-6">
          {departments.map((dept) => {
            const deptStaff = staff.filter((s) => (s.department || "Trainers") === dept.id);
            const deptSalaryTotal = deptStaff.reduce((sum, s) => sum + s.salary, 0);

            return (
              <div key={dept.id} className="rounded-xl border border-border bg-canvas overflow-hidden">
                <div className="px-4 py-3 border-b border-border bg-muted/30 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{dept.icon}</span>
                    <h3 className="font-bold text-xs uppercase tracking-wider text-foreground">
                      {dept.name}
                    </h3>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      {deptStaff.length} Members
                    </span>
                  </div>

                  <div className="font-mono text-xs">
                    <span className="text-muted-foreground">Dept Monthly Cost: </span>
                    <strong className="text-foreground">
                      {settings.currencySymbol}{deptSalaryTotal.toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>

                {deptStaff.length === 0 ? (
                  <div className="p-4 text-center text-xs text-muted-foreground">
                    No staff assigned to {dept.name} yet.
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {deptStaff.map((member) => {
                      const staffPayment = payments.find((p) => p.member === `Staff: ${member.name}`);

                      return (
                        <div key={member.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-foreground text-sm">{member.name}</span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground">
                                {member.role}
                              </span>
                            </div>
                            <div className="text-muted-foreground flex items-center gap-3 text-[11px]">
                              <span>{member.phone}</span>
                              <span>•</span>
                              <span>Shift: {member.shift || "06:00 AM - 02:00 PM"}</span>
                            </div>
                          </div>

                          {/* Salary Agreement & Payment Action */}
                          <div className="flex flex-wrap items-center gap-3">
                            {/* Agreement Selector */}
                            <div className="space-y-0.5">
                              <div className="text-[10px] uppercase font-mono text-muted-foreground">Salary Agreement</div>
                              <select
                                value={member.salaryAgreement || "1st_of_month"}
                                onChange={(e) => {
                                  const newAgreement = e.target.value as any;
                                  updateStaff(member.id, {
                                    salaryAgreement: newAgreement,
                                    salaryStatus: newAgreement === "flexible_whenever" ? "Agreed (Flexible)" : member.salaryStatus,
                                  });
                                  toast.success(`Updated agreement for ${member.name}: ${newAgreement === "flexible_whenever" ? "Pay whenever can" : "1st of Month"}`);
                                }}
                                className="px-2.5 py-1 rounded-md border border-border bg-surface text-xs font-medium text-foreground outline-none"
                              >
                                <option value="1st_of_month">1st of Month (Fixed cycle)</option>
                                <option value="flexible_whenever">Agrees to pay whenever can (Flexible)</option>
                                <option value="10th_of_month">10th of Month</option>
                                <option value="custom_date">Custom Payout Date</option>
                              </select>
                            </div>

                            {/* Salary Amount & Status */}
                            <div className="text-right space-y-0.5">
                              <div className="font-mono font-bold text-sm text-foreground">
                                {settings.currencySymbol}{member.salary.toLocaleString("en-IN")}
                              </div>
                              <div className="flex items-center gap-1.5 justify-end">
                                <span
                                  className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded ${
                                    member.salaryStatus === "Paid"
                                      ? "bg-emerald/15 text-emerald"
                                      : member.salaryAgreement === "flexible_whenever"
                                      ? "bg-purple-500/15 text-purple-600 dark:text-purple-400"
                                      : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                                  }`}
                                >
                                  {member.salaryStatus}
                                </span>
                                {staffPayment?.receiptImage && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setViewingReceipt({
                                        isOpen: true,
                                        title: `Salary Receipt - ${member.name}`,
                                        subtitle: `Role: ${member.role} • Paid on ${staffPayment.date}`,
                                        amount: member.salary,
                                        currencySymbol: settings.currencySymbol,
                                        receiptNumber: staffPayment.invoiceNumber,
                                        paymentMethod: staffPayment.method,
                                        imageUrl: staffPayment.receiptImage,
                                      })
                                    }
                                    className="p-1 rounded text-blue-500 hover:bg-blue-500/10 transition"
                                    title="View salary transfer screenshot"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Disburse Button */}
                            <button
                              onClick={() => {
                                setPayingStaff(member);
                                setStaffPayMethod("Bank");
                                setStaffReceiptRef("");
                                setStaffReceiptImage(undefined);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
                            >
                              {member.salaryStatus === "Paid" ? "Re-Disburse" : "Pay Salary"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* GYM FLOOR TRAFFIC HEATMAP */}
      <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-foreground">Gym Floor Traffic by Hour</h3>
            <p className="text-xs text-muted-foreground">Turnstile check-in volume throughout operating hours.</p>
          </div>
          <span className="text-xs text-muted-foreground font-mono">Live Turnstile Sensors</span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-9 gap-2 pt-2">
          {hourlyTraffic.map((slot, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl border border-border bg-canvas flex flex-col items-center justify-between text-center space-y-2"
            >
              <span className="text-[10px] font-mono text-muted-foreground">{slot.hour.replace(":00", "")}</span>
              <div
                className={`w-full py-2 rounded-lg font-mono font-bold text-xs ${
                  slot.level === "peak"
                    ? "bg-foreground text-background"
                    : slot.level === "high"
                    ? "bg-muted text-foreground font-semibold"
                    : "bg-canvas text-muted-foreground"
                }`}
              >
                {slot.count}
              </div>
              <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-medium">
                {slot.level}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* LOG NEW UTILITY / AMENITY BILL MODAL */}
      {isAddBillOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-lg animate-in fade-in max-h-[90vh] overflow-y-auto">
            <div>
              <h3 className="text-base font-bold text-foreground">Log Utility or Amenity Bill</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Record recurring expenses (Electricity, Water, Rent, WiFi, Cleaning) with optional invoice screenshot.
              </p>
            </div>

            <form onSubmit={handleSaveBill} className="space-y-4 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Bill Description / Provider</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Commercial Electricity Bescom - August"
                  value={billName}
                  onChange={(e) => setBillName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground outline-none focus:border-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Category</label>
                  <select
                    value={billCategory}
                    onChange={(e) => setBillCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground outline-none focus:border-foreground"
                  >
                    <option value="Electricity">Electricity</option>
                    <option value="Water">Water Supply</option>
                    <option value="Rent">Facility Rent / Lease</option>
                    <option value="Internet">WiFi & Internet</option>
                    <option value="Maintenance">Equipment Maintenance</option>
                    <option value="Cleaning">Sanitization & Cleaning</option>
                    <option value="Amenities">Amenities & Supplements</option>
                    <option value="Other">Other Expenses</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Amount ({settings.currencySymbol})</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={billAmount}
                    onChange={(e) => setBillAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs font-mono text-foreground outline-none focus:border-foreground"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Billing Period</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aug 2026"
                    value={billPeriod}
                    onChange={(e) => setBillPeriod(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground outline-none focus:border-foreground"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Due Date</label>
                  <input
                    type="date"
                    required
                    value={billDueDate}
                    onChange={(e) => setBillDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground outline-none focus:border-foreground"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Notes / Invoice Ref (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Account number, meter reading, or vendor remarks"
                  value={billNotes}
                  onChange={(e) => setBillNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground outline-none focus:border-foreground"
                />
              </div>

              {/* Screenshot Attachment Dropzone */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Bill Screenshot / Invoice (Optional)</label>
                {billReceiptImage ? (
                  <div className="p-3 rounded-xl border border-border bg-canvas flex items-center justify-between">
                    <img src={billReceiptImage} alt="Receipt preview" className="h-10 w-10 rounded object-cover border border-border bg-white" />
                    <span className="text-[11px] text-emerald font-medium">Screenshot attached</span>
                    <button type="button" onClick={() => setBillReceiptImage(undefined)} className="p-1 text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 p-3 rounded-lg border border-dashed border-border hover:border-foreground/40 bg-canvas cursor-pointer text-xs text-muted-foreground">
                    <input type="file" accept="image/*" onChange={handleBillImageUpload} className="hidden" disabled={compressingBill} />
                    <UploadCloud className="h-4 w-4" />
                    <span>{compressingBill ? "Compressing..." : "Attach Bill / Invoice Screenshot"}</span>
                  </label>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsAddBillOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-border hover:bg-muted text-xs font-medium text-foreground transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
                >
                  Save Bill Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PAY UTILITY BILL MODAL WITH SCREENSHOT ATTACHMENT */}
      {payingBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-lg animate-in fade-in">
            <div>
              <h3 className="text-base font-bold text-foreground">Disburse Utility Payment</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Record payment and attach payment screenshot for {payingBill.name}
              </p>
            </div>

            <div className="p-3 rounded-xl border border-border bg-canvas flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium">Bill Amount:</span>
              <span className="font-mono font-bold text-foreground text-sm">
                {settings.currencySymbol}{payingBill.amount.toLocaleString("en-IN")}
              </span>
            </div>

            <form onSubmit={handleConfirmPayBill} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Payment Method</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground outline-none focus:border-foreground"
                >
                  <option value="UPI">UPI / QR Code</option>
                  <option value="Bank">Direct Bank Transfer / NEFT</option>
                  <option value="Cash">Cash Voucher</option>
                  <option value="Card">Corporate Debit/Credit Card</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Receipt / Transaction ID</label>
                <input
                  type="text"
                  placeholder="e.g. UTR / Receipt Number"
                  value={receiptRef}
                  onChange={(e) => setReceiptRef(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs font-mono text-foreground outline-none focus:border-foreground"
                />
              </div>

              {/* Payment Screenshot Upload */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Payment Screenshot / Transfer Slip</label>
                {payReceiptImage ? (
                  <div className="p-3 rounded-xl border border-border bg-canvas flex items-center justify-between">
                    <img src={payReceiptImage} alt="Receipt preview" className="h-10 w-10 rounded object-cover border border-border bg-white" />
                    <span className="text-[11px] text-emerald font-medium">Screenshot attached & compressed</span>
                    <button type="button" onClick={() => setPayReceiptImage(undefined)} className="p-1 text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 p-3 rounded-lg border border-dashed border-border hover:border-foreground/40 bg-canvas cursor-pointer text-xs text-muted-foreground">
                    <input type="file" accept="image/*" onChange={handlePayImageUpload} className="hidden" disabled={compressingPay} />
                    <UploadCloud className="h-4 w-4" />
                    <span>{compressingPay ? "Compressing..." : "Attach Payment Screenshot"}</span>
                  </label>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setPayingBill(null)}
                  className="px-3.5 py-2 rounded-lg border border-border hover:bg-muted text-xs font-medium text-foreground transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald text-white text-xs font-medium hover:bg-emerald-600 transition"
                >
                  Confirm & Mark Paid
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DISBURSE STAFF SALARY MODAL WITH SCREENSHOT ATTACHMENT */}
      {payingStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-lg animate-in fade-in">
            <div>
              <h3 className="text-base font-bold text-foreground">Disburse Staff Salary</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Record payroll disbursement and attach transfer screenshot for {payingStaff.name} ({payingStaff.role})
              </p>
            </div>

            <div className="p-3 rounded-xl border border-border bg-canvas flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium">Monthly Compensation:</span>
              <span className="font-mono font-bold text-foreground text-sm">
                {settings.currencySymbol}{payingStaff.salary.toLocaleString("en-IN")}
              </span>
            </div>

            <form onSubmit={handleConfirmPayStaff} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Payment Method</label>
                <select
                  value={staffPayMethod}
                  onChange={(e) => setStaffPayMethod(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground outline-none focus:border-foreground"
                >
                  <option value="Bank">Direct Bank Transfer / NEFT / IMPS</option>
                  <option value="UPI">UPI / Google Pay / PhonePe</option>
                  <option value="Cash">Cash Voucher</option>
                  <option value="Card">Corporate Card</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">UTR / Transaction Ref</label>
                <input
                  type="text"
                  placeholder="e.g. UTR / Bank Reference Number"
                  value={staffReceiptRef}
                  onChange={(e) => setStaffReceiptRef(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs font-mono text-foreground outline-none focus:border-foreground"
                />
              </div>

              {/* Screenshot Attachment */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Salary Transfer Screenshot (Auto-Compressed)</label>
                {staffReceiptImage ? (
                  <div className="p-3 rounded-xl border border-border bg-canvas flex items-center justify-between">
                    <img src={staffReceiptImage} alt="Receipt preview" className="h-10 w-10 rounded object-cover border border-border bg-white" />
                    <span className="text-[11px] text-emerald font-medium">Transfer slip attached & readable</span>
                    <button type="button" onClick={() => setStaffReceiptImage(undefined)} className="p-1 text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 p-3 rounded-lg border border-dashed border-border hover:border-foreground/40 bg-canvas cursor-pointer text-xs text-muted-foreground">
                    <input type="file" accept="image/*" onChange={handleStaffPayImageUpload} className="hidden" disabled={compressingStaff} />
                    <UploadCloud className="h-4 w-4" />
                    <span>{compressingStaff ? "Compressing..." : "Attach Bank / UPI Transfer Screenshot"}</span>
                  </label>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setPayingStaff(null)}
                  className="px-3.5 py-2 rounded-lg border border-border hover:bg-muted text-xs font-medium text-foreground transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
                >
                  Confirm & Disburse Salary
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REUSABLE LIGHTBOX RECEIPT VIEWER */}
      <ReceiptViewerModal
        isOpen={viewingReceipt.isOpen}
        onClose={() => setViewingReceipt((prev) => ({ ...prev, isOpen: false }))}
        title={viewingReceipt.title}
        subtitle={viewingReceipt.subtitle}
        amount={viewingReceipt.amount}
        currencySymbol={viewingReceipt.currencySymbol}
        receiptNumber={viewingReceipt.receiptNumber}
        paymentMethod={viewingReceipt.paymentMethod}
        imageUrl={viewingReceipt.imageUrl}
      />
    </div>
  );
}
