import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ShieldCheck,
  UserCheck,
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth, UserRole, DEMO_USERS } from "../lib/auth-context";
import { useGymStore } from "../lib/gym-store";
import { LiveClock } from "../components/dashboard/LiveClock";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({
    meta: [
      { title: "Sign In — PEAKREP Gym OS" },
      { name: "description", content: "Dedicated role-based access control portal for Gym Owner and Front Desk staff." },
    ],
  }),
});

function LoginPage() {
  const {
    loginWithPassword,
    lastSelectedRole,
    setLastSelectedRole,
  } = useAuth();

  const [selectedRole, setSelectedRole] = useState<UserRole>(lastSelectedRole || "ADMIN");
  const [email, setEmail] = useState(DEMO_USERS[selectedRole].email);
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setLastSelectedRole(role);
    setEmail(DEMO_USERS[role].email);
    setPassword(role === "ADMIN" ? "admin123" : "frontdesk123");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const ok = await loginWithPassword(selectedRole, email, password);
      if (ok) {
        window.location.href = selectedRole === "ADMIN" ? "/admin" : "/frontdesk";
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const { theme, toggleTheme } = useGymStore();

  return (
    <div className="min-h-screen w-full bg-canvas text-foreground flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-border bg-surface px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a href="/" className="flex items-center gap-2.5">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-foreground text-background font-mono font-bold text-sm">
                PR
              </div>
              <div className="hidden sm:block">
                <span className="text-sm font-bold tracking-wider uppercase text-foreground">PEAKREP</span>
                <span className="ml-2 text-xs text-muted-foreground">Gym Management OS</span>
              </div>
            </a>
          </div>

          <div className="flex items-center gap-3">
            {/* Live Clock with full date and real-time seconds */}
            <LiveClock variant="badge" showDate={true} showSeconds={true} />

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 rounded-lg border border-border bg-surface hover:bg-muted text-foreground transition"
              title={theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme"}
            >
              {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-4xl space-y-8">
          {/* Header text */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Sign in to your account
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
              Select your role to access your dedicated workspace.
            </p>
          </div>

          {/* Role Selection Cards */}
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Admin Card */}
            <button
              type="button"
              onClick={() => handleRoleSelect("ADMIN")}
              className={`p-6 rounded-xl border text-left transition relative flex flex-col justify-between ${
                selectedRole === "ADMIN"
                  ? "border-foreground bg-surface shadow-sm ring-1 ring-foreground"
                  : "border-border bg-surface/50 hover:bg-surface hover:border-muted-foreground/30"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-lg bg-foreground/5 border border-border grid place-items-center text-foreground">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  {selectedRole === "ADMIN" && (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-foreground bg-muted px-2 py-0.5 rounded">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald" /> Selected
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-base text-foreground">Admin Login</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    For gym directors and owners. Business analytics, payroll, member delete, and financial reports.
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <span>Access: <strong className="text-foreground">Full Business Control</strong></span>
                <ArrowRight className={`h-4 w-4 transition-transform ${selectedRole === "ADMIN" ? "translate-x-1 text-foreground" : ""}`} />
              </div>
            </button>

            {/* Front Desk Card */}
            <button
              type="button"
              onClick={() => handleRoleSelect("FRONT_DESK")}
              className={`p-6 rounded-xl border text-left transition relative flex flex-col justify-between ${
                selectedRole === "FRONT_DESK"
                  ? "border-foreground bg-surface shadow-sm ring-1 ring-foreground"
                  : "border-border bg-surface/50 hover:bg-surface hover:border-muted-foreground/30"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-lg bg-foreground/5 border border-border grid place-items-center text-foreground">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  {selectedRole === "FRONT_DESK" && (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-foreground bg-muted px-2 py-0.5 rounded">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald" /> Selected
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-base text-foreground">Front Desk Login</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    For receptionists. Check-ins, walk-in registration, renewals queue, and counter payments.
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <span>Access: <strong className="text-foreground">Daily Operations</strong></span>
                <ArrowRight className={`h-4 w-4 transition-transform ${selectedRole === "FRONT_DESK" ? "translate-x-1 text-foreground" : ""}`} />
              </div>
            </button>
          </div>

          {/* Form Box */}
          <div className="p-6 sm:p-8 rounded-xl border border-border bg-surface shadow-sm max-w-xl mx-auto space-y-6">
            {/* Email & Password Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gym.com"
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-9 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-2.5 px-4 rounded-lg bg-foreground text-background font-medium text-xs hover:opacity-90 transition shadow-xs flex items-center justify-center gap-2"
              >
                <span>Sign In to {selectedRole === "ADMIN" ? "Admin Command Center" : "Front Desk Station"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-surface px-6 py-4 text-center text-xs text-muted-foreground">
        PeakRep Enterprise Operating System — Secure Role-Based Authentication
      </footer>
    </div>
  );
}
