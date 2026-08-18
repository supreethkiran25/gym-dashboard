import React, { useState } from "react";
import {
  X,
  Radio,
  Users,
  UploadCloud,
  Trash2,
  Share2,
  Sparkles,
  Send,
  MessageSquare,
  Image as ImageIcon,
  CheckCircle2,
  Copy,
  Clock,
  Zap,
  Tag,
} from "lucide-react";
import { useGymStore, BroadcastMessage } from "../lib/gym-store";
import { compressImage } from "../lib/image-compressor";
import { toast } from "sonner";

export function BroadcastModal() {
  const {
    isBroadcastModalOpen,
    setIsBroadcastModalOpen,
    members,
    staff,
    settings,
    sendBroadcastMessage,
  } = useGymStore();

  const [title, setTitle] = useState("Special Gym Announcement");
  const [category, setCategory] = useState<
    "Announcement" | "Renewal Notice" | "Gym Closure" | "Class Update" | "Promotion" | "Urgent Alert"
  >("Announcement");
  const [audience, setAudience] = useState<"all" | "active" | "expiring" | "expired" | "partial_due">("active");
  const [message, setMessage] = useState(
    `Hi {name}! We're excited to announce special holiday hours and upcoming fitness masterclasses at ${settings.name}. Check with the front desk for exclusive pass upgrades!`
  );

  // Image Attachment state
  const [imageAttachment, setImageAttachment] = useState<string | undefined>(undefined);
  const [compressing, setCompressing] = useState(false);
  const [compressedSizeKB, setCompressedSizeKB] = useState<number | null>(null);

  // Channels
  const [channels, setChannels] = useState<("WhatsApp" | "SMS" | "In-App")[]>(["WhatsApp", "In-App"]);

  if (!isBroadcastModalOpen) return null;

  // Compute recipient counts
  const activeCount = members.filter((m) => m.status === "Active").length;
  const expiringCount = members.filter((m) => m.status === "Expiring").length;
  const expiredCount = members.filter((m) => m.status === "Expired").length;
  const dueCount = members.filter((m) => m.due > 0).length;
  const allCount = members.length;

  const currentCount =
    audience === "active"
      ? activeCount
      : audience === "expiring"
      ? expiringCount
      : audience === "expired"
      ? expiredCount
      : audience === "partial_due"
      ? dueCount
      : allCount;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setCompressing(true);
      const { base64, sizeKB, originalSizeKB } = await compressImage(file, {
        maxWidth: 1280,
        quality: 0.8,
      });
      setImageAttachment(base64);
      setCompressedSizeKB(sizeKB);
      toast.success(`Attached announcement flyer: ${originalSizeKB}KB → ${sizeKB}KB (Sharp & Compressed)`);
    } catch {
      toast.error("Failed to process flyer image");
    } finally {
      setCompressing(false);
    }
  };

  const handleApplyTemplate = (
    templateTitle: string,
    templateCat: typeof category,
    templateMsg: string
  ) => {
    setTitle(templateTitle);
    setCategory(templateCat);
    setMessage(templateMsg);
    toast.success(`Loaded template: ${templateTitle}`);
  };

  const handleDispatch = async () => {
    if (!title.trim() || !message.trim()) {
      toast.error("Please enter both announcement title and message");
      return;
    }

    // 1. Record broadcast in gym-store
    sendBroadcastMessage({
      title: title.trim(),
      body: message.trim(),
      category,
      recipientsType: audience,
      recipientCount: currentCount,
      channels,
      imageAttachment,
    });

    toast.success(`Broadcast dispatched to ${currentCount} recipients across ${channels.join(", ")}!`);

    // 2. If WhatsApp is selected and Web Share API is available with image
    if (channels.includes("WhatsApp") && imageAttachment) {
      try {
        // Convert base64 to image file for Web Share
        const res = await fetch(imageAttachment);
        const blob = await res.blob();
        const flyerFile = new File([blob], `${title.replace(/\s+/g, "_")}_Flyer.jpg`, { type: "image/jpeg" });

        if (typeof navigator !== "undefined" && navigator.canShare && navigator.canShare({ files: [flyerFile] })) {
          await navigator.share({
            title,
            text: `${title}\n\n${message}\n\n— ${settings.name} Front Desk`,
            files: [flyerFile],
          });
        } else {
          // Open WhatsApp web with text & notice
          const waText = encodeURIComponent(
            `📢 *${title}*\n\n${message}\n\n— ${settings.name} Reception`
          );
          window.open(`https://wa.me/?text=${waText}`, "_blank");
        }
      } catch {
        // fallback
      }
    } else if (channels.includes("WhatsApp")) {
      const waText = encodeURIComponent(`📢 *${title}*\n\n${message}\n\n— ${settings.name} Reception`);
      window.open(`https://wa.me/?text=${waText}`, "_blank");
    }

    setIsBroadcastModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div
        className="w-full max-w-2xl rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden animate-in zoom-in-95 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4 bg-muted/40 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-emerald/15 text-emerald grid place-items-center">
              <Radio className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Front Desk Broadcast Center</h2>
              <p className="text-[11px] text-muted-foreground">
                Dispatch announcements, festival offers, and timing updates with attached flyer image.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsBroadcastModalOpen(false)}
            className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
          {/* Quick Template Presets */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-muted-foreground uppercase font-mono">
              Quick Announcement Presets
            </label>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() =>
                  handleApplyTemplate(
                    "🎉 Festival Upgrade Offer - 25% Off Annual Pass",
                    "Promotion",
                    `Hi {name}! Celebrate this festive season with 25% OFF on all 6-Month & Annual gym passes. Includes free nutrition guide and guest passes. Visit the reception to claim before Sunday!`
                  )
                }
                className="px-2.5 py-1.5 rounded-lg border border-border bg-canvas hover:bg-muted font-medium shrink-0 transition"
              >
                🎉 Festival Promo
              </button>
              <button
                type="button"
                onClick={() =>
                  handleApplyTemplate(
                    "⏰ Gym Holiday Operating Hours Advisory",
                    "Gym Closure",
                    `Dear Members, please note that gym floor hours will be 06:00 AM - 01:00 PM on the upcoming public holiday. Normal slots resume next day. Stay dedicated!`
                  )
                }
                className="px-2.5 py-1.5 rounded-lg border border-border bg-canvas hover:bg-muted font-medium shrink-0 transition"
              >
                ⏰ Holiday Timings
              </button>
              <button
                type="button"
                onClick={() =>
                  handleApplyTemplate(
                    "🔥 30-Day Shred & Transformation Challenge",
                    "Class Update",
                    `Get ready! Our 30-Day Body Recomposition Challenge kicks off this Monday. Includes body fat tracking, weekly coach check-ins, and cash prizes for top transformations.`
                  )
                }
                className="px-2.5 py-1.5 rounded-lg border border-border bg-canvas hover:bg-muted font-medium shrink-0 transition"
              >
                🔥 30-Day Challenge
              </button>
              <button
                type="button"
                onClick={() =>
                  handleApplyTemplate(
                    "🛠️ Steam & Sauna Maintenance Notice",
                    "Urgent Alert",
                    `Notice: Steam room and sauna will be offline for periodic sanitization tomorrow between 11 AM - 3 PM. Gym floor and showers remain open as usual.`
                  )
                }
                className="px-2.5 py-1.5 rounded-lg border border-border bg-canvas hover:bg-muted font-medium shrink-0 transition"
              >
                🛠️ Sauna Maintenance
              </button>
            </div>
          </div>

          {/* Target Audience Selector */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-muted-foreground uppercase font-mono">
              Target Audience ({currentCount} Recipients)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <button
                type="button"
                onClick={() => setAudience("active")}
                className={`p-2.5 rounded-xl border text-left transition ${
                  audience === "active"
                    ? "border-emerald bg-emerald/10 text-emerald font-semibold"
                    : "border-border bg-canvas hover:bg-muted text-muted-foreground"
                }`}
              >
                <div className="font-bold text-sm text-foreground">{activeCount}</div>
                <div className="text-[10px]">Active Members</div>
              </button>

              <button
                type="button"
                onClick={() => setAudience("expiring")}
                className={`p-2.5 rounded-xl border text-left transition ${
                  audience === "expiring"
                    ? "border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold"
                    : "border-border bg-canvas hover:bg-muted text-muted-foreground"
                }`}
              >
                <div className="font-bold text-sm text-foreground">{expiringCount}</div>
                <div className="text-[10px]">Expiring (7 Days)</div>
              </button>

              <button
                type="button"
                onClick={() => setAudience("expired")}
                className={`p-2.5 rounded-xl border text-left transition ${
                  audience === "expired"
                    ? "border-destructive bg-destructive/10 text-destructive font-semibold"
                    : "border-border bg-canvas hover:bg-muted text-muted-foreground"
                }`}
              >
                <div className="font-bold text-sm text-foreground">{expiredCount}</div>
                <div className="text-[10px]">Expired / Lapsed</div>
              </button>

              <button
                type="button"
                onClick={() => setAudience("partial_due")}
                className={`p-2.5 rounded-xl border text-left transition ${
                  audience === "partial_due"
                    ? "border-purple-500 bg-purple-500/10 text-purple-600 dark:text-purple-400 font-semibold"
                    : "border-border bg-canvas hover:bg-muted text-muted-foreground"
                }`}
              >
                <div className="font-bold text-sm text-foreground">{dueCount}</div>
                <div className="text-[10px]">Balance Due</div>
              </button>

              <button
                type="button"
                onClick={() => setAudience("all")}
                className={`p-2.5 rounded-xl border text-left transition ${
                  audience === "all"
                    ? "border-foreground bg-foreground/10 text-foreground font-semibold"
                    : "border-border bg-canvas hover:bg-muted text-muted-foreground"
                }`}
              >
                <div className="font-bold text-sm text-foreground">{allCount}</div>
                <div className="text-[10px]">Entire Roster</div>
              </button>
            </div>
          </div>

          {/* Announcement Title & Category */}
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase font-mono">
                Broadcast Subject / Headline
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Festive Discount 25% Off Annual Pass"
                className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase font-mono">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
              >
                <option value="Announcement">General Announcement</option>
                <option value="Promotion">Special Promo / Discount</option>
                <option value="Gym Closure">Holiday / Closure Notice</option>
                <option value="Class Update">Fitness Challenge / Class</option>
                <option value="Renewal Notice">Renewal Reminder Batch</option>
                <option value="Urgent Alert">Urgent Facility Advisory</option>
              </select>
            </div>
          </div>

          {/* Flyer / Poster Image Attachment Dropzone */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase font-mono flex items-center gap-1.5">
                <ImageIcon className="h-3.5 w-3.5 text-emerald" />
                <span>Flyer / Poster Image Attachment (Auto-Compressed)</span>
              </label>
              {compressedSizeKB && (
                <span className="text-[10px] font-mono text-emerald font-semibold">
                  Compressed: {compressedSizeKB} KB
                </span>
              )}
            </div>

            {imageAttachment ? (
              <div className="p-3 rounded-xl border border-border bg-canvas flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 overflow-hidden">
                  <img
                    src={imageAttachment}
                    alt="Broadcast flyer preview"
                    className="h-14 w-14 rounded-lg object-cover border border-border bg-white shrink-0"
                  />
                  <div className="space-y-0.5 overflow-hidden">
                    <div className="font-semibold text-foreground truncate">Flyer / Poster Attached</div>
                    <div className="text-[11px] text-emerald font-medium">Ready for WhatsApp & In-App broadcast</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setImageAttachment(undefined);
                    setCompressedSizeKB(null);
                  }}
                  className="p-1.5 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition"
                  title="Remove flyer image"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-border hover:border-foreground/40 bg-canvas/60 cursor-pointer transition text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={compressing}
                />
                <UploadCloud className="h-5 w-5 text-muted-foreground mb-1" />
                <span className="font-medium text-foreground">
                  {compressing ? "Compressing flyer..." : "Upload Poster, Holiday Flyer, or Promo Graphic"}
                </span>
                <span className="text-[10px] text-muted-foreground mt-0.5">
                  High-readability compression to keep WhatsApp delivery instant & crisp
                </span>
              </label>
            )}
          </div>

          {/* Message Body */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase font-mono">
                Message Body
              </label>
              <span className="text-[10px] text-muted-foreground font-mono">{message.length} characters</span>
            </div>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your broadcast announcement..."
              className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-foreground resize-none leading-relaxed"
            />
          </div>

          {/* Dispatch Channels */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-muted-foreground uppercase font-mono">
              Broadcast Channels
            </label>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={channels.includes("WhatsApp")}
                  onChange={(e) => {
                    if (e.target.checked) setChannels([...channels, "WhatsApp"]);
                    else setChannels(channels.filter((c) => c !== "WhatsApp"));
                  }}
                  className="rounded border-border"
                />
                <span className="font-medium text-foreground">WhatsApp Broadcast & Web Share</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={channels.includes("In-App")}
                  onChange={(e) => {
                    if (e.target.checked) setChannels([...channels, "In-App"]);
                    else setChannels(channels.filter((c) => c !== "In-App"));
                  }}
                  className="rounded border-border"
                />
                <span className="font-medium text-foreground">In-App Noticeboard & Timeline</span>
              </label>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-border px-6 py-3.5 bg-muted/40 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-muted-foreground font-mono">
            Targeting: <strong className="text-foreground">{currentCount} Members</strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsBroadcastModalOpen(false)}
              className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-medium text-muted-foreground"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDispatch}
              className="px-4 py-1.5 rounded-lg bg-emerald text-white text-xs font-medium hover:bg-emerald-600 transition flex items-center gap-1.5 shadow-xs"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send Broadcast with Image</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
