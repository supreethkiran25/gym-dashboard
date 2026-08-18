import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Radio,
  Plus,
  Share2,
  Users,
  Image as ImageIcon,
  Calendar,
  MessageSquare,
  Sparkles,
  Download,
  Trash2,
  Eye,
  CheckCircle2,
} from "lucide-react";
import { useGymStore, BroadcastMessage } from "../lib/gym-store";
import { ReceiptViewerModal } from "../components/ReceiptViewerModal";
import { toast } from "sonner";

export const Route = createFileRoute("/frontdesk/broadcast")({
  component: FrontDeskBroadcastPage,
  head: () => ({
    meta: [
      { title: "Broadcast & Announcements — PEAKREP Front Desk" },
      { name: "description", content: "Dispatch gym announcements, holiday notices, and festival promos with image attachments." },
    ],
  }),
});

function FrontDeskBroadcastPage() {
  const { broadcasts, setIsBroadcastModalOpen, members, settings, deleteBroadcastMessage } = useGymStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Lightbox for viewing attached flyer
  const [viewingFlyer, setViewingFlyer] = useState<{
    isOpen: boolean;
    title: string;
    subtitle?: string;
    imageUrl?: string;
  }>({ isOpen: false, title: "" });

  const activeCount = members.filter((m) => m.status === "Active").length;
  const expiringCount = members.filter((m) => m.status === "Expiring").length;

  const filteredBroadcasts = broadcasts.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.body.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === "all" || b.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleShareOnWhatsApp = (b: BroadcastMessage) => {
    const waText = encodeURIComponent(`📢 *${b.title}*\n\n${b.body}\n\n— ${settings.name} Reception`);
    window.open(`https://wa.me/?text=${waText}`, "_blank");
    toast.success(`Opened WhatsApp share for: ${b.title}`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Broadcast & Announcement Center
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-soft text-accent-foreground">
              Front Desk Station
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Dispatch bulk studio announcements, festival offers, timetable changes, and transformation challenges with flyer image attachments.
          </p>
        </div>

        <button
          onClick={() => setIsBroadcastModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-foreground text-background text-xs font-semibold hover:opacity-90 transition self-start sm:self-auto shadow-xs"
        >
          <Plus className="h-4 w-4" />
          <span>New Broadcast with Image</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-border bg-surface space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Broadcast Campaigns</div>
          <div className="text-2xl font-bold font-mono text-foreground">{broadcasts.length}</div>
          <div className="text-[10px] text-muted-foreground">Historical records</div>
        </div>

        <div className="p-4 rounded-xl border border-border bg-surface space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Active Member Reach</div>
          <div className="text-2xl font-bold font-mono text-emerald">{activeCount}</div>
          <div className="text-[10px] text-muted-foreground">Immediate WhatsApp audience</div>
        </div>

        <div className="p-4 rounded-xl border border-border bg-surface space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Renewal Pipeline</div>
          <div className="text-2xl font-bold font-mono text-amber-500">{expiringCount}</div>
          <div className="text-[10px] text-muted-foreground">Targeted reminder group</div>
        </div>

        <div className="p-4 rounded-xl border border-border bg-surface space-y-1">
          <div className="text-xs text-muted-foreground font-medium">Flyer Compression</div>
          <div className="text-xs font-semibold text-foreground pt-2 flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald" />
            <span>Client-Side Active</span>
          </div>
          <div className="text-[10px] text-muted-foreground">Fast & readable delivery</div>
        </div>
      </div>

      {/* Campaigns Stream */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-bold text-base text-foreground">Dispatched Broadcast Campaigns</h2>

          <div className="flex items-center gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-border bg-canvas text-xs text-foreground outline-none"
            >
              <option value="all">All Categories</option>
              <option value="Announcement">General Announcement</option>
              <option value="Promotion">Special Promotion</option>
              <option value="Gym Closure">Holiday / Closure</option>
              <option value="Class Update">Challenge / Workshop</option>
            </select>
          </div>
        </div>

        {filteredBroadcasts.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-border bg-surface space-y-3">
            <Radio className="h-8 w-8 text-muted-foreground mx-auto" />
            <h3 className="font-bold text-sm text-foreground">No Broadcasts Dispatched Yet</h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Click the button above to create your first announcement with an attached poster/flyer image.
            </p>
            <button
              onClick={() => setIsBroadcastModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
            >
              Create Announcement
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredBroadcasts.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-border bg-surface p-5 space-y-4 flex flex-col justify-between hover:border-muted-foreground/30 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
                        {b.category}
                      </span>
                      <h3 className="font-bold text-sm text-foreground pt-1">{b.title}</h3>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => deleteBroadcastMessage(b.id)}
                        className="p-1 rounded text-muted-foreground hover:text-destructive transition"
                        title="Delete Broadcast"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Attached Flyer Preview */}
                  {b.imageAttachment && (
                    <div className="rounded-xl border border-border overflow-hidden relative group bg-black/5">
                      <img
                        src={b.imageAttachment}
                        alt={b.title}
                        className="w-full h-40 object-cover"
                      />
                      <button
                        onClick={() =>
                          setViewingFlyer({
                            isOpen: true,
                            title: b.title,
                            subtitle: `Sent on ${b.sentAt || b.createdAt} • ${b.recipientCount} Recipients`,
                            imageUrl: b.imageAttachment,
                          })
                        }
                        className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 text-white text-xs font-semibold transition"
                      >
                        <Eye className="h-4 w-4" />
                        <span>View Full Flyer</span>
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                    {b.body}
                  </p>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5" />
                    <span>{b.recipientCount} Recipients</span>
                    <span>•</span>
                    <span>{b.channels.join(", ")}</span>
                  </div>

                  <button
                    onClick={() => handleShareOnWhatsApp(b)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald/15 text-emerald hover:bg-emerald/25 font-medium transition text-[11px]"
                  >
                    <Share2 className="h-3 w-3" />
                    <span>WhatsApp</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Flyer Viewer */}
      <ReceiptViewerModal
        isOpen={viewingFlyer.isOpen}
        onClose={() => setViewingFlyer((prev) => ({ ...prev, isOpen: false }))}
        title={viewingFlyer.title}
        subtitle={viewingFlyer.subtitle}
        imageUrl={viewingFlyer.imageUrl}
      />
    </div>
  );
}
