import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Layers,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { useGymStore, MembershipPlan } from "../lib/gym-store";
import { toast } from "sonner";

export const Route = createFileRoute("/frontdesk/plans")({
  component: FrontDeskPlansPage,
  head: () => ({
    meta: [
      { title: "Membership Plans & Pricing — PEAKREP Front Desk" },
      { name: "description", content: "Delegated plan editor and pricing management at Front Desk." },
    ],
  }),
});

function FrontDeskPlansPage() {
  const { membershipPlans, settings, addMembershipPlan, updateMembershipPlan, deleteMembershipPlan } = useGymStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [price, setPrice] = useState(3000);
  const [durationMonths, setDurationMonths] = useState(1);
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<"Standard" | "VIP" | "Student" | "Couple">("Standard");
  const [featureInput, setFeatureInput] = useState("");
  const [features, setFeatures] = useState<string[]>(["Full Gym Floor Access", "Locker Room", "Cardio Zone"]);

  const perms = settings.frontDeskPermissions || {};
  const isAllowed = perms.canEditPlans ?? true; // permitted when delegated by admin

  const handleAddFeature = () => {
    if (!featureInput.trim()) return;
    setFeatures([...features, featureInput.trim()]);
    setFeatureInput("");
  };

  const handleRemoveFeature = (index: number) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a plan name");
      return;
    }

    if (editingPlan) {
      updateMembershipPlan(editingPlan.id, {
        name,
        price,
        durationMonths,
        description,
        category,
        features,
      });
      toast.success(`Updated membership plan: ${name}`);
    } else {
      addMembershipPlan({
        name,
        price,
        durationMonths,
        description,
        category,
        features,
      });
      toast.success(`Created new plan: ${name}`);
    }

    setIsCreateModalOpen(false);
    setEditingPlan(null);
    setName("");
    setPrice(3000);
    setDurationMonths(1);
    setDescription("");
    setFeatures(["Full Gym Floor Access", "Locker Room", "Cardio Zone"]);
  };

  const handleOpenEdit = (plan: any) => {
    setEditingPlan(plan);
    setName(plan.name);
    setPrice(plan.price);
    setDurationMonths(plan.durationMonths);
    setDescription(plan.description || "");
    setCategory(plan.category || "Standard");
    setFeatures(plan.features || plan.perks || ["Full Gym Floor Access", "Locker Room"]);
    setIsCreateModalOpen(true);
  };

  const plansList = membershipPlans || settings?.membershipPlans || [];

  if (!isAllowed) {
    return (
      <div className="p-8 text-center space-y-4 max-w-md mx-auto my-12 rounded-2xl border border-border bg-surface">
        <div className="h-12 w-12 mx-auto rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 grid place-items-center">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-foreground">Permission Restricted</h2>
        <p className="text-xs text-muted-foreground">
          The Gym Admin has not granted plan editing access to the Front Desk. Please ask the Admin to toggle "Edit Plan Pricing & Create Plans" in Admin Settings.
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
              Membership Plans & Pricing
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-soft text-accent-foreground">
              Front Desk Station
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Configure subscription tiers, monthly rates, perks, and special categories directly from the reception desk.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingPlan(null);
            setName("");
            setPrice(3000);
            setDurationMonths(1);
            setDescription("");
            setFeatures(["Full Gym Floor Access", "Locker Room", "Cardio Zone"]);
            setIsCreateModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Create New Plan</span>
        </button>
      </div>

      {/* Plans Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plansList.map((plan: any) => {
          const planPerks = plan.features || plan.perks || [];
          return (
            <div
              key={plan.id}
              className="rounded-2xl border border-border bg-surface p-6 flex flex-col justify-between space-y-6 hover:border-muted-foreground/30 transition"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-muted text-muted-foreground uppercase tracking-wider">
                    {plan.category || plan.type || "Standard"}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(plan)}
                      className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition"
                      title="Edit Plan"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (plansList.length <= 1) {
                          toast.error("You must retain at least one membership plan");
                          return;
                        }
                        deleteMembershipPlan(plan.id);
                        toast.success(`Deleted plan: ${plan.name}`);
                      }}
                      className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition"
                      title="Delete Plan"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-lg text-foreground">{plan.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {plan.description || "Standard fitness and strength equipment access package."}
                  </p>
                </div>

                <div className="flex items-baseline gap-1 font-mono pt-2 border-t border-border">
                  <span className="text-3xl font-bold text-foreground">
                    {settings.currencySymbol}{plan.price.toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    / {plan.durationMonths === 1 ? "month" : `${plan.durationMonths} months`}
                  </span>
                </div>

                <ul className="space-y-2 pt-2 text-xs text-muted-foreground">
                  {planPerks.map((feat: string, idx: number) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => handleOpenEdit(plan)}
                className="w-full py-2 rounded-lg border border-border bg-canvas hover:bg-muted text-xs font-medium text-foreground transition"
              >
                Modify Pricing & Perks
              </button>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Plan Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-lg animate-in fade-in max-h-[90vh] overflow-y-auto">
            <div>
              <h3 className="text-base font-bold text-foreground">
                {editingPlan ? "Edit Membership Plan" : "Create New Membership Plan"}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Configure plan name, validity duration, pricing rate, and included privileges.
              </p>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Plan Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. 3-Month Transform Pass"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Price ({settings.currencySymbol})</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Duration (Months)</label>
                  <input
                    type="number"
                    min={1}
                    max={36}
                    required
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Plan Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                >
                  <option value="Standard">Standard</option>
                  <option value="VIP">VIP Executive</option>
                  <option value="Student">Student Discount</option>
                  <option value="Couple">Couple / Dual Pass</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description of plan inclusions..."
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-foreground">Features & Inclusions</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddFeature();
                      }
                    }}
                    placeholder="Add perk (e.g. Free Sauna Access)..."
                    className="flex-1 px-3 py-1.5 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                  />
                  <button
                    type="button"
                    onClick={handleAddFeature}
                    className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-medium text-foreground transition"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {features.map((feat, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-muted text-foreground"
                    >
                      <span>{feat}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-border hover:bg-muted text-xs font-medium text-muted-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
                >
                  {editingPlan ? "Save Changes" : "Create Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
