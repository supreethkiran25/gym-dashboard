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
  ShieldAlert,
} from "lucide-react";
import { useGymStore, StaffMember } from "../lib/gym-store";
import { toast } from "sonner";

export const Route = createFileRoute("/frontdesk/staff")({
  component: FrontDeskStaffPage,
  head: () => ({
    meta: [
      { title: "Staff & Duty Shifts — PEAKREP Front Desk" },
      { name: "description", content: "Front Desk view of on-duty staff, trainer assignments, and duty shifts." },
    ],
  }),
});

function FrontDeskStaffPage() {
  const { staff, settings, addStaff, updateStaff, deleteStaff } = useGymStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);

  const [name, setName] = useState("");
  const [role, setRole] = useState("Floor Trainer");
  const [department, setDepartment] = useState<"Trainers" | "Front Desk" | "Housekeeping" | "Management" | "Operations">("Trainers");
  const [salaryAgreement, setSalaryAgreement] = useState<"1st_of_month" | "flexible_whenever" | "10th_of_month" | "custom_date">("1st_of_month");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [salary, setSalary] = useState(25000);
  const [shiftHours, setShiftHours] = useState("06:00 AM - 02:00 PM");

  const perms = settings.frontDeskPermissions || {};
  const isAllowed = perms.canManageStaff ?? true;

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
    setIsCreateModalOpen(true);
  };

  if (!isAllowed) {
    return (
      <div className="p-8 text-center space-y-4 max-w-md mx-auto my-12 rounded-2xl border border-border bg-surface">
        <div className="h-12 w-12 mx-auto rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 grid place-items-center">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-foreground">Permission Restricted</h2>
        <p className="text-xs text-muted-foreground">
          The Gym Admin has not granted staff management access to the Front Desk.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Staff & Duty Shifts
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
              {staff.length} Team Members
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Manage floor trainers, reception roster, shift schedules, and duty statuses directly from Front Desk.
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

      {/* Staff Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {staff.map((s) => (
          <div
            key={s.id}
            className="rounded-2xl border border-border bg-surface p-5 space-y-4 hover:border-muted-foreground/30 transition flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-muted text-muted-foreground uppercase">
                  {s.department || "Trainers"}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(s)}
                    className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      deleteStaff(s.id);
                      toast.success(`Deleted staff: ${s.name}`);
                    }}
                    className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-base text-foreground">{s.name}</h3>
                <div className="text-xs text-muted-foreground">{s.role}</div>
              </div>

              <div className="space-y-1.5 text-xs text-muted-foreground pt-2 border-t border-border">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{s.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{s.shift || "06:00 AM - 02:00 PM"}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-border flex items-center justify-between">
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                s.status === "On Floor" ? "bg-emerald/15 text-emerald" : "bg-muted text-muted-foreground"
              }`}>
                {s.status}
              </span>
              <button
                onClick={() => handleOpenEdit(s)}
                className="text-xs font-medium text-foreground hover:underline"
              >
                Edit Roster →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Staff Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-lg animate-in fade-in max-h-[90vh] overflow-y-auto">
            <div>
              <h3 className="text-base font-bold text-foreground">
                {editingStaff ? "Edit Staff Member" : "Register New Staff Member"}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Role details, shift timings, and department allocation.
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
