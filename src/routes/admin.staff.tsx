import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Phone,
  Mail,
  DollarSign,
  Clock,
} from "lucide-react";
import { useGymStore, StaffMember } from "../lib/gym-store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/staff")({
  component: AdminStaffPage,
  head: () => ({
    meta: [
      { title: "Staff & Payroll — PEAKREP Admin" },
      { name: "description", content: "Staff registry, monthly payroll disbursements, shift scheduling, and leave approvals." },
    ],
  }),
});

function AdminStaffPage() {
  const { staff, settings, addStaff, updateStaff, deleteStaff, markSalaryPaid } = useGymStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [role, setRole] = useState("Floor Trainer");
  const [department, setDepartment] = useState<"Trainers" | "Front Desk" | "Housekeeping" | "Management" | "Operations">("Trainers");
  const [salaryAgreement, setSalaryAgreement] = useState<"1st_of_month" | "flexible_whenever" | "10th_of_month" | "custom_date">("1st_of_month");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [salary, setSalary] = useState(25000);
  const [shiftHours, setShiftHours] = useState("06:00 AM - 02:00 PM");
  const [specialty, setSpecialty] = useState("Strength & Conditioning");

  const totalPayroll = staff.reduce((sum, s) => sum + s.salary, 0);
  const unpaidSalariesCount = staff.filter((s) => s.salaryStatus === "Due").length;

  const handleSaveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      toast.error("Please enter staff name and phone number");
      return;
    }

    if (editingStaff) {
      updateStaff(editingStaff.id, {
        name,
        role,
        department,
        salaryAgreement,
        phone,
        email,
        salary,
        shift: shiftHours,
      });
      toast.success(`Updated staff record: ${name}`);
    } else {
      addStaff({
        name,
        role,
        department,
        salaryAgreement,
        phone,
        email: email || `${name.toLowerCase().replace(/\s+/g, "")}@gym.local`,
        salary,
        salaryStatus: salaryAgreement === "flexible_whenever" ? "Agreed (Flexible)" : "Due",
        status: "On Floor",
        shift: shiftHours,
      });
      toast.success(`Registered new staff member: ${name}`);
    }

    setIsCreateModalOpen(false);
    setEditingStaff(null);
    setName("");
    setPhone("");
    setEmail("");
    setSalary(25000);
  };

  const handleOpenEdit = (s: StaffMember) => {
    setEditingStaff(s);
    setName(s.name);
    setRole(s.role);
    setDepartment(s.department || "Trainers");
    setSalaryAgreement(s.salaryAgreement || "1st_of_month");
    setPhone(s.phone);
    setEmail(s.email);
    setSalary(s.salary);
    setShiftHours(s.shift || "06:00 AM - 02:00 PM");
    setSpecialty("");
    setIsCreateModalOpen(true);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Staff & Payroll Operations
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
              {staff.length} Team Members
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Manage trainers, front desk receptionists, shift timings, and monthly salary disbursements.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingStaff(null);
            setName("");
            setPhone("");
            setEmail("");
            setSalary(25000);
            setIsCreateModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Staff Member</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-surface space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Monthly Payroll Liability</div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
            {settings.currencySymbol}{totalPayroll.toLocaleString("en-IN")}
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-surface space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Pending Salary Disbursements</div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-amber-600 dark:text-amber-400">
            {unpaidSalariesCount} Staff
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-surface space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Currently On Floor</div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-emerald">
            {staff.filter((s) => s.status === "On Floor").length} / {staff.length}
          </div>
        </div>
      </div>

      {/* Staff Table */}
      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground uppercase text-[10px] font-medium tracking-wider">
                <th className="py-3 px-4">Staff Name & Role</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Shift Hours</th>
                <th className="py-3 px-4">Monthly Salary</th>
                <th className="py-3 px-4">Duty Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {staff.map((s) => (
                <tr key={s.id} className="hover:bg-muted/30 transition">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-foreground">{s.name}</div>
                    <div className="text-[11px] text-muted-foreground">{s.role} • {s.specialty}</div>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">
                    <div>{s.phone}</div>
                    <div className="text-[11px]">{s.email}</div>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground font-mono">{s.shiftHours}</td>
                  <td className="py-3 px-4 font-mono">
                    <div className="font-bold text-foreground">
                      {settings.currencySymbol}{s.salary.toLocaleString("en-IN")}
                    </div>
                    {s.salaryStatus === "Paid" ? (
                      <span className="text-[11px] text-emerald font-semibold">Disbursed</span>
                    ) : (
                      <button
                        onClick={() => {
                          markSalaryPaid(s.id);
                          toast.success(`Paid monthly salary of ${settings.currencySymbol}${s.salary} to ${s.name}`);
                        }}
                        className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline font-semibold"
                      >
                        Mark as Paid →
                      </button>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => {
                        const nextStatus = s.status === "On Floor" ? "Off Duty" : "On Floor";
                        updateStaff(s.id, { status: nextStatus });
                        toast.success(`${s.name} marked as ${nextStatus}`);
                      }}
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium transition ${
                        s.status === "On Floor"
                          ? "bg-emerald-soft text-accent-foreground"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      }`}
                    >
                      {s.status}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(s)}
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition"
                        title="Edit Details"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          deleteStaff(s.id);
                          toast.success(`Removed staff member: ${s.name}`);
                        }}
                        className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition"
                        title="Remove Staff"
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

      {/* Create / Edit Staff Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-lg animate-in fade-in">
            <div>
              <h3 className="text-base font-bold text-foreground">
                {editingStaff ? "Edit Staff Details" : "Add Staff Member"}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Register employee details, assign job role, shift schedule, and monthly base salary.
              </p>
            </div>

            <form onSubmit={handleSaveStaff} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Verma"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                  >
                    <option value="Head Coach">Head Coach</option>
                    <option value="Senior Trainer">Senior Trainer</option>
                    <option value="Floor Trainer">Floor Trainer</option>
                    <option value="Nutritionist">Nutritionist</option>
                    <option value="Front Desk Manager">Front Desk Manager</option>
                    <option value="Receptionist">Receptionist</option>
                    <option value="Housekeeping Lead">Housekeeping Lead</option>
                    <option value="Maintenance Tech">Maintenance Tech</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                  >
                    <option value="Trainers">Trainers & Coaches</option>
                    <option value="Front Desk">Front Desk & Reception</option>
                    <option value="Housekeeping">Housekeeping & Facility</option>
                    <option value="Management">Management & Ops</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Salary Compensation Agreement</label>
                <select
                  value={salaryAgreement}
                  onChange={(e) => setSalaryAgreement(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                >
                  <option value="1st_of_month">1st of the Month (Fixed Cycle)</option>
                  <option value="flexible_whenever">Agrees to pay whenever can (Flexible Agreement)</option>
                  <option value="10th_of_month">10th of the Month</option>
                  <option value="custom_date">Custom Payout Date</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Monthly Salary ({settings.currencySymbol})</label>
                  <input
                    type="number"
                    required
                    value={salary}
                    onChange={(e) => setSalary(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Shift Schedule</label>
                <input
                  type="text"
                  value={shiftHours}
                  onChange={(e) => setShiftHours(e.target.value)}
                  placeholder="06:00 AM - 02:00 PM"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-medium text-muted-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
                >
                  {editingStaff ? "Save Changes" : "Register Staff"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
