import { createClient } from "@supabase/supabase-js";
import type { UserRole } from "./auth-context";

// Environment variables
export const SUPABASE_URL =
  (import.meta.env?.VITE_SUPABASE_URL as string) || "https://zxlirbuiseenesfwofei.supabase.co";

export const SUPABASE_ANON_KEY =
  (import.meta.env?.VITE_SUPABASE_ANON_KEY as string) ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4bGlyYnVpc2VlbmVzZndvZmVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcwNTk1MTIsImV4cCI6MjEwMjYzNTUxMn0.69GTUTYtsesqa2gPBPl--0oqdRSeXRBSj_-PQ17b_0A";

export const SUPABASE_PUBLISHABLE_KEY =
  (import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY as string) || "";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 20,
    },
  },
});

// ==========================================
// SUPABASE AUTHENTICATION HELPERS
// ==========================================

export async function supabaseSignInWithPassword(email: string, pass: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: pass,
    });
    if (error) throw error;
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err?.message || "Failed to sign in with Supabase" };
  }
}

export async function supabaseSignUpWithRole(
  email: string,
  pass: string,
  fullName: string,
  role: UserRole
) {
  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: pass,
      options: {
        data: {
          full_name: fullName,
          role,
        },
      },
    });
    if (error) throw error;
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err?.message || "Failed to sign up with Supabase" };
  }
}

export async function supabaseSignInWithGoogle(role: UserRole) {
  try {
    if (typeof window !== "undefined") {
      localStorage.setItem("peakrep_rbac_last_role", role);
      localStorage.setItem("peakrep_oauth_role", role);
    }
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: typeof window !== "undefined" ? `${window.location.origin}/login` : undefined,
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });
    if (error) throw error;
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err?.message || "Failed to initiate Google sign-in" };
  }
}

export async function supabaseSignOut() {
  try {
    await supabase.auth.signOut();
  } catch {
    // ignore
  }
}

// ==========================================
// INSTANT REAL-TIME DATABASE SYNC HELPERS
// ==========================================

// 1. MEMBERS SYNC
export async function fetchMembersFromCloud() {
  try {
    const { data, error } = await supabase
      .from("members")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("[Supabase] Members table not yet initialized:", error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.warn("[Supabase] Cloud fetch offline fallback:", err);
    return null;
  }
}

export async function syncMemberToCloud(member: any) {
  try {
    const { error } = await supabase
      .from("members")
      .upsert({
        id: member.id,
        name: member.name,
        phone: member.phone,
        email: member.email,
        plan: member.plan,
        plan_price: member.planPrice,
        collected_amount: member.collectedAmount,
        due: member.due,
        join_date: member.joinDate,
        expiry: member.expiry,
        status: member.status,
        is_currently_inside: member.isCurrentlyInside ?? false,
        check_in_time: member.checkInTime ?? null,
        emergency_contact: member.emergencyContact ?? null,
        notes: member.notes ?? null,
        updated_at: new Date().toISOString(),
      });

    if (error) console.warn("[Supabase Member Sync]:", error.message);
  } catch (err) {
    // offline resilience
  }
}

export async function deleteMemberFromCloud(memberId: string) {
  try {
    const { error } = await supabase.from("members").delete().eq("id", memberId);
    if (error) console.warn("[Supabase Delete Member]:", error.message);
  } catch {
    // ignore
  }
}

// 2. PAYMENTS SYNC
export async function fetchPaymentsFromCloud() {
  try {
    const { data, error } = await supabase
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

export async function syncPaymentToCloud(payment: any) {
  try {
    const { error } = await supabase
      .from("payments")
      .upsert({
        id: payment.id,
        member_id: payment.memberId || null,
        member_name: payment.member,
        date: payment.date,
        method: payment.method,
        amount: payment.amount,
        category: payment.category,
        status: payment.status,
        invoice_number: payment.invoiceNumber,
        notes: payment.notes || null,
        receipt_image: payment.receiptImage || null,
      });

    if (error) console.warn("[Supabase Payment Sync]:", error.message);
  } catch {
    // ignore
  }
}

// 3. STAFF SYNC
export async function fetchStaffFromCloud() {
  try {
    const { data, error } = await supabase.from("staff").select("*");
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

export async function syncStaffToCloud(staff: any) {
  try {
    const { error } = await supabase
      .from("staff")
      .upsert({
        id: staff.id,
        name: staff.name,
        role: staff.role,
        phone: staff.phone,
        email: staff.email,
        salary: staff.salary,
        salary_status: staff.salaryStatus,
        status: staff.status,
        shift_hours: staff.shiftHours,
        specialty: staff.specialty || null,
      });

    if (error) console.warn("[Supabase Staff Sync]:", error.message);
  } catch {
    // ignore
  }
}

export async function deleteStaffFromCloud(staffId: string) {
  try {
    await supabase.from("staff").delete().eq("id", staffId);
  } catch {
    // ignore
  }
}

// 4. MEMBERSHIP PLANS SYNC
export async function fetchPlansFromCloud() {
  try {
    const { data, error } = await supabase.from("membership_plans").select("*");
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

export async function syncPlanToCloud(plan: any) {
  try {
    const { error } = await supabase
      .from("membership_plans")
      .upsert({
        id: plan.id,
        name: plan.name,
        category: plan.category,
        price: plan.price,
        duration_months: plan.durationMonths,
        features: plan.features || [],
        description: plan.description || null,
      });

    if (error) console.warn("[Supabase Plan Sync]:", error.message);
  } catch {
    // ignore
  }
}

export async function deletePlanFromCloud(planId: string) {
  try {
    await supabase.from("membership_plans").delete().eq("id", planId);
  } catch {
    // ignore
  }
}

// 5. GYM SETTINGS SYNC
export async function fetchSettingsFromCloud() {
  try {
    const { data, error } = await supabase.from("gym_settings").select("*").limit(1).single();
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

export async function syncSettingsToCloud(settings: any) {
  try {
    const { error } = await supabase
      .from("gym_settings")
      .upsert({
        id: "primary_gym_setting",
        name: settings.name,
        address: settings.address,
        phone: settings.phone,
        upi_vpa: settings.upiVpa,
        currency_symbol: settings.currencySymbol,
        updated_at: new Date().toISOString(),
      });

    if (error) console.warn("[Supabase Settings Sync]:", error.message);
  } catch {
    // ignore
  }
}

// 6. UTILITY & AMENITY BILLS SYNC
export async function fetchUtilityBillsFromCloud() {
  try {
    const { data, error } = await supabase
      .from("utility_bills")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

export async function syncUtilityBillToCloud(bill: any) {
  try {
    const { error } = await supabase
      .from("utility_bills")
      .upsert({
        id: bill.id,
        name: bill.name,
        category: bill.category,
        amount: bill.amount,
        billing_period: bill.billingPeriod,
        due_date: bill.dueDate,
        status: bill.status,
        paid_date: bill.paidDate || null,
        payment_method: bill.paymentMethod || null,
        receipt_number: bill.receiptNumber || null,
        notes: bill.notes || null,
        receipt_image: bill.receiptImage || null,
      });

    if (error) console.warn("[Supabase Utility Bill Sync]:", error.message);
  } catch {
    // ignore
  }
}

export async function deleteUtilityBillFromCloud(billId: string) {
  try {
    await supabase.from("utility_bills").delete().eq("id", billId);
  } catch {
    // ignore
  }
}

// 7. REALTIME POSTGRES SUBSCRIPTION
export function subscribeToRealtimeGymChanges(onCloudChange: () => void) {
  const channel = supabase
    .channel("realtime_gym_sync_feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public" },
      () => {
        onCloudChange();
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

