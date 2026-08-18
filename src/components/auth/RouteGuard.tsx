import React, { useEffect } from "react";
import { useAuth, UserRole } from "../../lib/auth-context";
import { toast } from "sonner";
import { ShieldAlert, ArrowLeft, LogIn } from "lucide-react";

interface RouteGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const RouteGuard: React.FC<RouteGuardProps> = ({ allowedRoles, children }) => {
  const { user, isAuthenticated, role } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    } else if (role && !allowedRoles.includes(role)) {
      toast.error(`Access Denied: You do not have permission to view this page.`);
      if (typeof window !== "undefined") {
        window.location.href = role === "ADMIN" ? "/admin" : "/frontdesk";
      }
    }
  }, [isAuthenticated, role, allowedRoles]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground px-4">
        <div className="max-w-md w-full text-center space-y-4 p-8 rounded-2xl border border-border bg-surface">
          <div className="h-12 w-12 mx-auto rounded-xl bg-rose-500/10 text-rose-500 grid place-items-center">
            <LogIn className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold">Authentication Required</h2>
          <p className="text-xs text-muted-foreground">
            Please log in with your credentials to access the gym operating system.
          </p>
          <a
            href="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-foreground text-background font-semibold text-xs hover:opacity-90 transition"
          >
            Go to Login Portal
          </a>
        </div>
      </div>
    );
  }

  if (role && !allowedRoles.includes(role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground px-4">
        <div className="max-w-md w-full text-center space-y-4 p-8 rounded-2xl border border-border bg-surface">
          <div className="h-12 w-12 mx-auto rounded-xl bg-rose-500/10 text-rose-500 grid place-items-center">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold">Access Restricted</h2>
          <p className="text-xs text-muted-foreground">
            This module requires <strong className="text-foreground">{allowedRoles.join(" or ")}</strong> privileges.
            Your current role is <strong className="text-foreground">{role}</strong>.
          </p>
          <a
            href={role === "ADMIN" ? "/admin" : "/frontdesk"}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-foreground text-background font-semibold text-xs hover:opacity-90 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Authorized Workspace
          </a>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
