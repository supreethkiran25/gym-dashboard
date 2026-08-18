import React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdminAnalyticsPage } from "./admin.analytics";
import { useGymStore } from "../lib/gym-store";
import { ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/frontdesk/analytics")({
  component: FrontDeskAnalyticsWrapper,
  head: () => ({
    meta: [
      { title: "Business Analytics — PEAKREP Front Desk" },
      { name: "description", content: "Delegated business analytics and collections intelligence at reception." },
    ],
  }),
});

function FrontDeskAnalyticsWrapper() {
  const { settings } = useGymStore();
  const perms = settings.frontDeskPermissions || {};
  const isAllowed = perms.canViewRevenue ?? true;

  if (!isAllowed) {
    return (
      <div className="p-8 text-center space-y-4 max-w-md mx-auto my-12 rounded-2xl border border-border bg-surface">
        <div className="h-12 w-12 mx-auto rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 grid place-items-center">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-foreground">Permission Restricted</h2>
        <p className="text-xs text-muted-foreground">
          The Gym Admin has not granted financial and revenue viewing privileges to the Front Desk.
        </p>
      </div>
    );
  }

  return <AdminAnalyticsPage />;
}
