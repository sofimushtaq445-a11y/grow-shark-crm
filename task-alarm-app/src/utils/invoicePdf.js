import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { logoBase64 } from "./logoBase64.js";

export const COMPANY = {
  name: "GROWSHARKS",
  tagline: "Together We Grow",
  email: "info@growsharks.com",
  phone: "+91 9596103066",
  address: "Near Paras Hospital, Srinagar, Jammu & Kashmir - 190001, India",
  website: "www.growsharks.com",
};

export const createPdfDoc = (invoiceNo, invoiceDate, clientInfo, itemList) => {
  const doc = new jsPDF();
  const pageW = 210;

  const safeClientInfo = clientInfo || {};
  const safeItemList = itemList || [];

  const subtotal = safeItemList.reduce((sum, item) => sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0), 0);
  const afterDiscount = subtotal;
  const taxPercent = 18;
  const taxAmount = afterDiscount * (taxPercent / 100);
  const grandTotal = afterDiscount + taxAmount;

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageW, 52, "F");

  doc.setFillColor(59, 130, 246);
  doc.rect(0, 48, pageW, 4, "F");

  try {
    doc.addImage(logoBase64, "PNG", 14, 8, 16, 16);
  } catch (e) {}

  doc.setFontSize(26);
  doc.setTextColor(255, 255, 255);
  doc.setFont(undefined, "bold");
  doc.text(COMPANY.name, 34, 20);

  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.setFont(undefined, "italic");
  doc.text(COMPANY.tagline, 34, 28);

  doc.setFontSize(8);
  doc.setFont(undefined, "normal");
  doc.setTextColor(148, 163, 184);
  doc.text(COMPANY.email, 34, 35);
  doc.text(COMPANY.phone, 34, 40);
  doc.text(COMPANY.address, 34, 47);

  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.setFont(undefined, "bold");
  doc.text("INVOICE", 155, 20);

  doc.setFontSize(9);
  doc.setFont(undefined, "normal");
  doc.setTextColor(203, 213, 225);
  doc.text(`No: ${invoiceNo}`, 155, 27);
  doc.text(`Date: ${invoiceDate}`, 155, 33);
  doc.text(`Due: 30 Days`, 155, 39);

  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, 60, 85, 32, 2, 2, "F");
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(110, 60, 86, 32, 2, 2, "F");

  doc.setFillColor(59, 130, 246);
  doc.roundedRect(14, 60, 85, 8, 2, 2, "F");
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.setFont(undefined, "bold");
  doc.text("FROM", 18, 65);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text(COMPANY.name, 18, 74);
  doc.setFont(undefined, "normal");
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(8);
  doc.text(COMPANY.email, 18, 79);
  doc.text(COMPANY.phone, 18, 84);
  doc.text(COMPANY.address.split(",")[0] + ",", 18, 89);
  doc.text(COMPANY.address.split(",").slice(1).join(",").trim(), 18, 93);

  doc.setFillColor(59, 130, 246);
  doc.roundedRect(110, 60, 86, 8, 2, 2, "F");
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.setFont(undefined, "bold");
  doc.text("BILL TO", 114, 65);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.setFont(undefined, "bold");
  doc.text(safeClientInfo.name || "Client", 114, 74);
  doc.setFont(undefined, "normal");
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(8);
  if (safeClientInfo.email) doc.text(safeClientInfo.email, 114, 79);
  if (safeClientInfo.phone) doc.text(safeClientInfo.phone, 114, 84);
  if (safeClientInfo.address) {
    const addrLines = doc.splitTextToSize(safeClientInfo.address, 78);
    doc.text(addrLines, 114, 89);
  }

  const tableBody = safeItemList.map((item, i) => {
    const qty = parseFloat(item.quantity) || 0;
    const rate = parseFloat(item.rate) || 0;
    const amount = qty * rate;
    return [String(i + 1), item.service || "-", item.description || "-", String(qty), `₹${rate.toLocaleString("en-IN")}`, `₹${amount.toLocaleString("en-IN")}`];
  });

  autoTable(doc, {
    startY: 102,
    head: [["#", "Service", "Description", "Qty", "Rate", "Amount"]],
    body: tableBody,
    styles: { halign: "center", fontSize: 9, cellPadding: 4, textColor: [71, 85, 105] },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: "bold", cellPadding: 5 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { cellWidth: 12, halign: "center" },
      1: { halign: "left", cellWidth: 38, fontStyle: "bold" },
      2: { halign: "left", cellWidth: 48 },
      3: { cellWidth: 14 },
      4: { cellWidth: 26 },
      5: { cellWidth: 28, fontStyle: "bold" },
    },
  });

  let y = doc.lastAutoTable.finalY + 12;

  doc.setFillColor(241, 245, 249);
  doc.roundedRect(120, y - 4, 76, 52, 2, 2, "F");

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text("Subtotal", 125, y + 4);
  doc.setTextColor(15, 23, 42);
  doc.setFont(undefined, "bold");
  doc.text(`₹${subtotal.toLocaleString("en-IN")}`, 190, y + 4, { align: "right" });

  doc.setFont(undefined, "normal");
  doc.setTextColor(100, 116, 139);

  doc.setTextColor(100, 116, 139);
  doc.text(`Tax (${taxPercent}%)`, 125, y + 12);
  doc.setTextColor(15, 23, 42);
  doc.text(`₹${taxAmount.toLocaleString("en-IN")}`, 190, y + 12, { align: "right" });

  const totalY = y + 24;
  doc.line(125, totalY, 194, totalY);

  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.setFont(undefined, "bold");
  doc.text("TOTAL", 125, totalY + 7);
  doc.setTextColor(59, 130, 246);
  doc.text(`₹${grandTotal.toLocaleString("en-IN")}`, 190, totalY + 7, { align: "right" });

  let footerY = y + 36;
  doc.line(14, footerY, 196, footerY);

  footerY += 7;
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.setFont(undefined, "bold");
  doc.text("PAYMENT TERMS", 14, footerY);
  doc.setFont(undefined, "normal");
  doc.text("Payment due within 30 days of invoice date. Late payments may incur additional charges.", 14, footerY + 5);

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 280, pageW, 17, "F");
  doc.setFillColor(59, 130, 246);
  doc.rect(0, 278, pageW, 2, "F");

  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(COMPANY.website, 14, 290);
  doc.text("Page 1 of 1", 180, 290);

  return doc;
};

export const downloadPaymentInvoice = (invoice) => {
  const invoiceNo = invoice.invoiceNo;
  const invoiceDate = new Date(invoice.date || invoice.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const itemList = (invoice.items || []).map((item) => ({
    service: item.service || "Service",
    description: item.description || "",
    quantity: String(item.quantity || 1),
    rate: String(item.rate || 0),
  }));

  const doc = createPdfDoc(invoiceNo, invoiceDate, { name: invoice.clientName || "Client", email: invoice.clientEmail || "", phone: invoice.clientPhone || "", address: invoice.clientAddress || "" }, itemList);
  doc.save(`Invoice_${invoiceNo}_${(invoice.clientName || "Client").replace(/\s+/g, "_")}.pdf`);
};
