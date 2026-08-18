import React from "react";
import { X, Download, ExternalLink, Receipt, CheckCircle2 } from "lucide-react";

interface ReceiptViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  amount?: number;
  currencySymbol?: string;
  receiptNumber?: string;
  paymentMethod?: string;
  imageUrl?: string;
}

export const ReceiptViewerModal: React.FC<ReceiptViewerModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  amount,
  currencySymbol = "₹",
  receiptNumber,
  paymentMethod,
  imageUrl,
}) => {
  if (!isOpen || !imageUrl) return null;

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = `receipt-${receiptNumber || Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-xl rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-surface shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald/15 text-emerald">
              <Receipt className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-foreground">{title}</h3>
              {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleDownload}
              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition"
              title="Download Screenshot"
            >
              <Download className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition"
              title="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Info Meta Banner */}
        <div className="px-5 py-2.5 bg-muted/40 border-b border-border flex flex-wrap items-center justify-between gap-2 text-xs font-mono shrink-0">
          {amount !== undefined && (
            <div className="flex items-center gap-1.5">
              <span className="text-muted-foreground">Amount:</span>
              <strong className="text-foreground text-sm font-bold">
                {currencySymbol}{amount.toLocaleString("en-IN")}
              </strong>
            </div>
          )}
          {paymentMethod && (
            <div className="flex items-center gap-1.5">
              <span className="text-muted-foreground">Method:</span>
              <span className="px-2 py-0.5 rounded bg-surface text-foreground font-semibold text-[11px]">
                {paymentMethod}
              </span>
            </div>
          )}
          {receiptNumber && (
            <div className="flex items-center gap-1.5">
              <span className="text-muted-foreground">Ref / Txn:</span>
              <span className="text-foreground font-semibold">{receiptNumber}</span>
            </div>
          )}
        </div>

        {/* Screenshot Image Display Container */}
        <div className="p-4 flex-1 overflow-auto bg-black/10 flex items-center justify-center min-h-[300px]">
          <img
            src={imageUrl}
            alt={title}
            className="max-h-[60vh] max-w-full rounded-lg object-contain shadow-md border border-border/50 bg-white"
          />
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border bg-surface flex items-center justify-between text-xs text-muted-foreground shrink-0">
          <div className="flex items-center gap-1.5 text-emerald font-medium text-[11px]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>High-Clarity Compressed Screenshot</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition"
          >
            Close Viewer
          </button>
        </div>
      </div>
    </div>
  );
};
