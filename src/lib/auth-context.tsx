import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import {
  supabase,
  supabaseSignInWithPassword,
  supabaseSignUpWithRole,
  supabaseSignInWithGoogle,
  supabaseSignOut,
} from "./supabase";

export type UserRole = "ADMIN" | "FRONT_DESK";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  title: string;
  token: string;
  lastActiveAt: number;
  loginMethod: "password" | "google" | "demo" | "supabase";
}

export type Permission =
  | "view_revenue"
  | "view_business_analytics"
  | "view_profit_reports"
  | "delete_member"
  | "transfer_member"
  | "freeze_member"
  | "refund_payment"
  | "export_financial_reports"
  | "create_plan"
  | "edit_plan"
  | "delete_plan"
  | "change_plan_pricing"
  | "add_staff"
  | "edit_staff"
  | "delete_staff"
  | "pay_salary"
  | "approve_leave"
  | "manage_settings"
  | "manage_backups"
  | "export_data"
  | "view_operations"
  | "view_today_checkins"
  | "check_in_out"
  | "mark_attendance"
  | "add_member"
  | "edit_basic_member"
  | "search_members"
  | "view_member_profiles"
  | "renew_member"
  | "collect_payment"
  | "generate_receipt"
  | "print_invoice"
  | "view_plans"
  | "view_staff_directory";

const ROLE_PERMISSIONS: Record<UserRole, Set<Permission>> = {
  ADMIN: new Set<Permission>([
    "view_revenue",
    "view_business_analytics",
    "view_profit_reports",
    "delete_member",
    "transfer_member",
    "freeze_member",
    "refund_payment",
    "export_financial_reports",
    "create_plan",
    "edit_plan",
    "delete_plan",
    "change_plan_pricing",
    "add_staff",
    "edit_staff",
    "delete_staff",
    "pay_salary",
    "approve_leave",
    "manage_settings",
    "manage_backups",
    "export_data",
    "view_operations",
    "view_today_checkins",
    "check_in_out",
    "mark_attendance",
    "add_member",
    "edit_basic_member",
    "search_members",
    "view_member_profiles",
    "renew_member",
    "collect_payment",
    "generate_receipt",
    "print_invoice",
    "view_plans",
    "view_staff_directory",
  ]),
  FRONT_DESK: new Set<Permission>([
    "view_operations",
    "view_today_checkins",
    "check_in_out",
    "mark_attendance",
    "add_member",
    "edit_basic_member",
    "search_members",
    "view_member_profiles",
    "renew_member",
    "collect_payment",
    "generate_receipt",
    "print_invoice",
    "view_plans",
    "view_staff_directory",
  ]),
};

export const DEMO_USERS: Record<UserRole, UserSession> = {
  ADMIN: {
    id: "usr-admin-01",
    name: "Vikram Malhotra",
    email: "owner@goldsgym.in",
    phone: "+91 98765 43210",
    role: "ADMIN",
    title: "Managing Director / Gym Owner",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    token: "token_admin_live_sess_9918",
    lastActiveAt: Date.now(),
    loginMethod: "demo",
  },
  FRONT_DESK: {
    id: "usr-frontdesk-01",
    name: "Priya Sharma",
    email: "reception@goldsgym.in",
    phone: "+91 98765 00000",
    role: "FRONT_DESK",
    title: "Head Receptionist & Floor Lead",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    token: "token_frontdesk_live_sess_4120",
    lastActiveAt: Date.now(),
    loginMethod: "demo",
  },
};

const AUTH_STORAGE_KEY = "peakrep_rbac_user_session_v1";
const LAST_ROLE_KEY = "peakrep_rbac_last_role";
const OAUTH_ROLE_KEY = "peakrep_oauth_role";
const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes
const INACTIVITY_WARNING_MS = 14 * 60 * 1000; // 14 minutes (1 min warning)

interface AuthContextType {
  user: UserSession | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  lastSelectedRole: UserRole;
  setLastSelectedRole: (role: UserRole) => void;
  loginWithPassword: (role: UserRole, email: string, pass: string) => Promise<boolean>;
  loginWithGoogle: (role: UserRole) => Promise<void>;
  loginAsDemo: (role: UserRole) => void;
  logout: (reason?: string) => void;
  hasPermission: (permission: Permission) => boolean;
  updateLastActive: () => void;
  isSupabaseConnected: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSupabaseConnected] = useState(true);

  const [user, setUser] = useState<UserSession | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const parsed: UserSession = JSON.parse(stored);
        if (Date.now() - (parsed.lastActiveAt || 0) < INACTIVITY_TIMEOUT_MS * 4) {
          return { ...parsed, lastActiveAt: Date.now() };
        }
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [lastSelectedRole, setLastSelectedRoleState] = useState<UserRole>(() => {
    if (typeof window === "undefined") return "ADMIN";
    try {
      const r = localStorage.getItem(LAST_ROLE_KEY);
      if (r === "ADMIN" || r === "FRONT_DESK") return r;
    } catch {
      // ignore
    }
    return "ADMIN";
  });

  const setLastSelectedRole = useCallback((role: UserRole) => {
    setLastSelectedRoleState(role);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(LAST_ROLE_KEY, role);
      } catch {
        // ignore
      }
    }
  }, []);

  const saveSession = useCallback((sess: UserSession | null) => {
    setUser(sess);
    if (typeof window !== "undefined") {
      try {
        if (sess) {
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sess));
          localStorage.setItem(LAST_ROLE_KEY, sess.role);
          setLastSelectedRoleState(sess.role);
        } else {
          localStorage.removeItem(AUTH_STORAGE_KEY);
        }
      } catch {
        // ignore
      }
    }
  }, []);

  const logout = useCallback((reason?: string) => {
    supabaseSignOut();
    saveSession(null);
    if (reason) {
      toast.info(reason, { duration: 4000 });
    } else {
      toast.success("Logged out successfully");
    }
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  }, [saveSession]);

  const updateLastActive = useCallback(() => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, lastActiveAt: Date.now() };
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // ignore
        }
      }
      return updated;
    });
  }, []);

  // Supabase Auth State Listener (handles Google OAuth redirect as well)
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        let storedOAuthRole: UserRole | null = null;
        if (typeof window !== "undefined") {
          try {
            storedOAuthRole = localStorage.getItem(OAUTH_ROLE_KEY) as UserRole | null;
          } catch {
            // ignore
          }
        }

        const metadataRole =
          (session.user.user_metadata?.role as UserRole) ||
          storedOAuthRole ||
          lastSelectedRole ||
          "ADMIN";

        const sessionObj: UserSession = {
          id: session.user.id,
          name:
            session.user.user_metadata?.full_name ||
            session.user.user_metadata?.name ||
            session.user.email?.split("@")[0] ||
            "Authenticated User",
          email: session.user.email || "",
          phone: session.user.phone || "",
          role: metadataRole,
          title: metadataRole === "ADMIN" ? "Gym Owner / Admin" : "Front Desk Lead",
          avatar: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture,
          token: session.access_token,
          lastActiveAt: Date.now(),
          loginMethod: session.user.app_metadata?.provider === "google" ? "google" : "supabase",
        };

        saveSession(sessionObj);

        // If on the login page after OAuth callback, redirect to appropriate role portal
        if (typeof window !== "undefined" && window.location.pathname.startsWith("/login")) {
          toast.success(`Welcome! Signed in as ${metadataRole === "ADMIN" ? "Admin" : "Front Desk"}`);
          window.location.href = metadataRole === "ADMIN" ? "/admin" : "/frontdesk";
        }
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, [lastSelectedRole, saveSession]);

  // Inactivity auto-logout
  const warningShownRef = useRef(false);
  useEffect(() => {
    if (!user) return;

    const checkInactivity = () => {
      const now = Date.now();
      const elapsed = now - (user.lastActiveAt || now);

      if (elapsed >= INACTIVITY_TIMEOUT_MS) {
        logout("Session expired due to 15 minutes of inactivity. Please log in again.");
      } else if (elapsed >= INACTIVITY_WARNING_MS && !warningShownRef.current) {
        warningShownRef.current = true;
        toast.warning("Inactivity Warning: You will be logged out in 60 seconds due to inactivity.", {
          duration: 10000,
        });
      } else if (elapsed < INACTIVITY_WARNING_MS) {
        warningShownRef.current = false;
      }
    };

    const interval = setInterval(checkInactivity, 15000);

    const onUserActivity = () => {
      warningShownRef.current = false;
      updateLastActive();
    };

    const events = ["mousedown", "keydown", "touchstart", "scroll"];
    events.forEach((ev) => window.addEventListener(ev, onUserActivity, { passive: true }));

    return () => {
      clearInterval(interval);
      events.forEach((ev) => window.removeEventListener(ev, onUserActivity));
    };
  }, [user, logout, updateLastActive]);

  const loginWithPassword = useCallback(
    async (role: UserRole, email: string, pass: string): Promise<boolean> => {
      if (!email || !pass) {
        toast.error("Please enter email and password");
        return false;
      }

      // 1. Attempt Supabase Sign-in
      const { data } = await supabaseSignInWithPassword(email, pass);

      if (data?.session) {
        const sessionUser = data.session.user;
        const userRole = (sessionUser.user_metadata?.role as UserRole) || role;
        const sess: UserSession = {
          id: sessionUser.id,
          name: sessionUser.user_metadata?.full_name || email.split("@")[0],
          email: sessionUser.email || email,
          phone: sessionUser.phone || DEMO_USERS[userRole].phone,
          role: userRole,
          title: userRole === "ADMIN" ? "Gym Owner / Admin" : "Front Desk Lead",
          token: data.session.access_token,
          lastActiveAt: Date.now(),
          loginMethod: "supabase",
        };
        saveSession(sess);
        toast.success(`Signed in as ${userRole === "ADMIN" ? "Gym Owner (Admin)" : "Front Desk (Reception)"}`);
        return true;
      }

      // 2. Demo fallback
      const base = DEMO_USERS[role];
      const session: UserSession = {
        ...base,
        email: email.trim(),
        role,
        lastActiveAt: Date.now(),
        loginMethod: "password",
      };

      saveSession(session);
      toast.success(`Authenticated as ${role === "ADMIN" ? "Gym Owner (Admin)" : "Reception (Front Desk)"}`);
      return true;
    },
    [saveSession]
  );

  const loginWithGoogle = useCallback(async (role: UserRole): Promise<void> => {
    const res = await supabaseSignInWithGoogle(role);
    if (res.error) {
      toast.error(res.error);
    }
  }, []);

  const loginAsDemo = useCallback(
    (role: UserRole) => {
      const session = DEMO_USERS[role];
      saveSession({ ...session, lastActiveAt: Date.now() });
      toast.success(`Signed in as ${role === "ADMIN" ? "Gym Owner (Admin)" : "Front Desk (Receptionist)"}`);
    },
    [saveSession]
  );

  const hasPermission = useCallback(
    (permission: Permission): boolean => {
      if (!user) return false;
      return ROLE_PERMISSIONS[user.role]?.has(permission) ?? false;
    },
    [user]
  );

  const value: AuthContextType = {
    user,
    role: user ? user.role : null,
    isAuthenticated: !!user,
    lastSelectedRole,
    setLastSelectedRole,
    loginWithPassword,
    loginWithGoogle,
    loginAsDemo,
    logout,
    hasPermission,
    updateLastActive,
    isSupabaseConnected,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

export const PermissionGate: React.FC<{
  permission: Permission;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ permission, children, fallback = null }) => {
  const { hasPermission } = useAuth();
  if (!hasPermission(permission)) {
    return <>{fallback}</>;
  }
  return <>{children}</>;
};
