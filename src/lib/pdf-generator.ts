import { jsPDF } from "jspdf";
import { Payment, GymSettings, Member } from "./gym-store";
import { toast } from "sonner";

/**
 * Generate a professional Tax Invoice / Payment Receipt PDF
 */
export function generateInvoicePDF(payment: Payment, settings: GymSettings): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const currency = settings.currencySymbol || "₹";
  const taxRate = settings.taxRatePercent || 18;
  const baseAmount = Math.round((payment.amount * 100) / (100 + taxRate));
  const taxAmount = payment.amount - baseAmount;
  const halfTax = Math.round(taxAmount / 2);

  // Background Header Bar
  doc.setFillColor(24, 24, 27); // Zinc 900
  doc.rect(0, 0, 210, 38, "F");

  // Gym Brand & Title
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(settings.name.toUpperCase(), 14, 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(212, 212, 216); // Zinc 300
  doc.text(`${settings.address || settings.location} | Phone: ${settings.phone}`, 14, 25);
  doc.text(`GSTIN: ${settings.gstNumber || "Unregistered"} | UPI VPA: ${settings.upiVpa || "reception@bank"}`, 14, 30);

  // Invoice Title Badge
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text("TAX INVOICE / RECEIPT", 145, 18, { align: "left" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(52, 211, 153); // Emerald 400
  doc.text(`STATUS: ${payment.status.toUpperCase()}`, 145, 25);
  doc.setTextColor(255, 255, 255);
  doc.text(`Invoice #: ${payment.invoiceNumber}`, 145, 30);

  // Bill To & Metadata Section
  doc.setTextColor(24, 24, 27);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("BILLED TO / MEMBER DETAILS", 14, 48);
  doc.text("TRANSACTION DETAILS", 120, 48);

  doc.setDrawColor(228, 228, 231);
  doc.setLineWidth(0.3);
  doc.line(14, 50, 196, 50);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(39, 39, 42);
  doc.text(`Member Name: ${payment.member}`, 14, 56);
  doc.text(`Category: ${payment.category || "Membership Plan"}`, 14, 62);
  doc.text(`Installment: #${payment.installmentIndex || 1} of ${payment.totalInstallments || 1}`, 14, 68);

  doc.text(`Issue Date: ${payment.date}`, 120, 56);
  doc.text(`Payment Mode: ${payment.method} Transfer`, 120, 62);
  doc.text(`Reference: ${payment.notes || "Counter Cash/UPI Receipt"}`, 120, 68);

  // Table Header
  const tableTop = 78;
  doc.setFillColor(244, 244, 245);
  doc.rect(14, tableTop, 182, 8, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(63, 63, 70);
  doc.text("DESCRIPTION / SERVICE INCLUDED", 18, tableTop + 5.5);
  doc.text("HSN/SAC", 105, tableTop + 5.5);
  doc.text("RATE", 130, tableTop + 5.5);
  doc.text("TAX", 155, tableTop + 5.5);
  doc.text("AMOUNT", 190, tableTop + 5.5, { align: "right" });

  // Table Row
  const rowTop = tableTop + 14;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(24, 24, 27);
  doc.text(`${payment.category} - Access & Facility Pass`, 18, rowTop);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("999723", 105, rowTop);
  doc.text(`${currency}${baseAmount.toLocaleString("en-IN")}`, 130, rowTop);
  doc.text(`${taxRate}%`, 155, rowTop);
  doc.setFont("helvetica", "bold");
  doc.text(`${currency}${payment.amount.toLocaleString("en-IN")}`, 190, rowTop, { align: "right" });

  doc.setDrawColor(244, 244, 245);
  doc.line(14, rowTop + 5, 196, rowTop + 5);

  // Tax Breakdown & Summary Box
  const summaryTop = rowTop + 18;
  doc.setFillColor(250, 250, 250);
  doc.roundedRect(110, summaryTop, 86, 45, 2, 2, "F");
  doc.setDrawColor(228, 228, 231);
  doc.roundedRect(110, summaryTop, 86, 45, 2, 2, "S");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(113, 113, 122);
  doc.text("Taxable Value (Base):", 115, summaryTop + 8);
  doc.text(`${currency}${baseAmount.toLocaleString("en-IN")}`, 190, summaryTop + 8, { align: "right" });

  doc.text(`CGST (${taxRate / 2}%):`, 115, summaryTop + 15);
  doc.text(`${currency}${halfTax.toLocaleString("en-IN")}`, 190, summaryTop + 15, { align: "right" });

  doc.text(`SGST (${taxRate / 2}%):`, 115, summaryTop + 22);
  doc.text(`${currency}${halfTax.toLocaleString("en-IN")}`, 190, summaryTop + 22, { align: "right" });

  doc.setDrawColor(228, 228, 231);
  doc.line(115, summaryTop + 26, 191, summaryTop + 26);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(24, 24, 27);
  doc.text("Total Paid Amount:", 115, summaryTop + 35);
  doc.text(`${currency}${payment.amount.toLocaleString("en-IN")}`, 190, summaryTop + 35, { align: "right" });

  // Receipt Screenshot attachment (if present)
  if (payment.receiptImage) {
    try {
      const imgTop = summaryTop + 52;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(113, 113, 122);
      doc.text("ATTACHED TRANSACTION VOUCHER PROOF:", 14, imgTop);
      doc.addImage(payment.receiptImage, "JPEG", 14, imgTop + 3, 50, 45);
    } catch {
      // ignore image rendering error
    }
  }

  // Terms & Footer
  const footerTop = 265;
  doc.setDrawColor(228, 228, 231);
  doc.line(14, footerTop, 196, footerTop);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(113, 113, 122);
  doc.text("Terms & Conditions: Subscriptions are non-transferable. Please carry your digital pass for access control.", 14, footerTop + 5);
  doc.text(`Generated by PEAKREP Gym OS on ${new Date().toLocaleString()} | Thank you for training with us!`, 14, footerTop + 10);

  // Digital Signature
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(24, 24, 27);
  doc.text("Authorized Signatory", 160, footerTop + 12);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(7);
  doc.text(`For ${settings.name}`, 160, footerTop + 16);

  return doc;
}

/**
 * Generate a clean Renewal Notice PDF
 */
export function generateRenewalNoticePDF(member: Member, settings: GymSettings): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const currency = settings.currencySymbol || "₹";

  // Header
  doc.setFillColor(24, 24, 27);
  doc.rect(0, 0, 210, 36, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(settings.name.toUpperCase(), 14, 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(212, 212, 216);
  doc.text(`${settings.address || settings.location} | Phone: ${settings.phone}`, 14, 23);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(251, 191, 36); // Amber
  doc.text("MEMBERSHIP RENEWAL NOTICE", 130, 18);

  // Body
  doc.setTextColor(24, 24, 27);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(`Dear ${member.name},`, 14, 48);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(63, 63, 70);
  doc.text(
    `We hope you are enjoying your fitness journey with us. This is a gentle reminder that your`,
    14,
    55
  );
  doc.text(
    `current gym membership (${member.plan}) is scheduled to expire on ${member.expiry || "soon"}.`,
    14,
    61
  );

  // Renewal Summary Box
  doc.setFillColor(244, 244, 245);
  doc.roundedRect(14, 70, 182, 45, 2, 2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(24, 24, 27);
  doc.text("SUBSCRIPTION DETAILS:", 20, 80);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(`Member ID: ${member.id}`, 20, 88);
  doc.text(`Registered Phone: ${member.phone}`, 20, 94);
  doc.text(`Active Plan: ${member.plan}`, 20, 100);
  doc.text(`Current Status: ${member.status}`, 20, 106);

  doc.setFont("helvetica", "bold");
  doc.text(`Expiry Date: ${member.expiry}`, 110, 88);
  doc.text(`Outstanding Balance: ${currency}${member.due.toLocaleString("en-IN")}`, 110, 94);
  doc.text(`Renewal UPI VPA: ${settings.upiVpa || "reception@bank"}`, 110, 100);

  // Call to action
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(39, 39, 42);
  doc.text("How to renew:", 14, 126);
  doc.text("1. Pay online via UPI to the VPA above, or scan QR at front desk.", 18, 133);
  doc.text("2. Visit reception during open hours to renew with cash, card, or custom installments.", 18, 139);
  doc.text("3. Retain your continuous access card & locker allocation without interruption.", 18, 145);

  // Footer
  doc.setDrawColor(228, 228, 231);
  doc.line(14, 260, 196, 260);
  doc.setFontSize(8);
  doc.setTextColor(113, 113, 122);
  doc.text(`Thank you for choosing ${settings.name}. Stay strong!`, 14, 266);

  return doc;
}

/**
 * Universal Share Helper:
 * Attempts native Web Share API with actual .pdf file attachment on WhatsApp/Mobile.
 * Falls back to instant PDF download + WhatsApp chat link with pre-filled receipt note.
 */
export async function sharePDFDocument({
  title,
  text,
  fileName,
  pdfDoc,
  phoneNumber,
}: {
  title: string;
  text: string;
  fileName: string;
  pdfDoc: jsPDF;
  phoneNumber?: string;
}) {
  const pdfBlob = pdfDoc.output("blob");
  const pdfFile = new File([pdfBlob], fileName, { type: "application/pdf" });

  const cleanPhone = phoneNumber ? phoneNumber.replace(/[^0-9]/g, "") : "";

  // 1. Try Native Web Share with PDF file (Supported on Mobile WhatsApp & Modern Browsers)
  if (typeof navigator !== "undefined" && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
    try {
      await navigator.share({
        title,
        text,
        files: [pdfFile],
      });
      toast.success("Shared PDF document successfully!");
      return;
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        console.log("Web Share error, falling back to download + WhatsApp link", err);
      }
    }
  }

  // 2. Fallback: Automatically download the actual PDF file
  pdfDoc.save(fileName);
  toast.success(`Generated & downloaded ${fileName}`);

  // 3. Open WhatsApp with formatted context
  const waMessage = encodeURIComponent(
    `${text}\n\n📄 Official PDF Document (${fileName}) has been downloaded and ready to attach.`
  );

  const waUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${waMessage}`
    : `https://wa.me/?text=${waMessage}`;

  window.open(waUrl, "_blank");
}
