import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { logoBase64 } from "./logoBase64.js";

// QR Code image encoded to link directly to https://www.growsharksworld.com/
const QR_CODE_BASE64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJYAAACWAQMAAAAGz+OhAAAABlBMVEX///8AAABVwtN+AAAACXBIWXMAAA7EAAAOxAGVKw4bAAABE0lEQVRIib2Vsa3DMAxEKaRQ6RE8ihYLYnuzjKIRVKowwH9HKcBPkDI+wo1eY+qOPJl9qc1RT7OSa+orD/3n7I7/LM9zAd76upslEVsc4MYWzNbD/VAyfLy9nEF73l7JQnvY3j/9uJaNWUM7aOR9/q5lo+A5DH+dFAy9nJDfCtuoj1wfItYsDC80nEDEbs7Fou01bKhb17Bmp1nEWIpekobdrUB7b8B75lr7JcxbGfn88lfCIqyYVwBTZwnj4hTqvO6ZIOkYcnLxURFZCjbKZ25AftOwkZP8+O4fMWsKNjWI3IhekoiN99csT+0PLSvUnu8v50DI0AunLPt7f9ex0J5xsnKh//lxLZuz1krcnicN+1J/wx28quhAjdkAAAAASUVORK5CYII=";

// Signature image encoded for "Omair Amin."
const SIGNATURE_BASE64 = "data:image/jpeg;base64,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";

export const COMPANY = {
  name: "GrowSharks",
  tagline: "Together We Grow",
  email: "info@growsharks.com",
  phone: "+91 60058 33001",
  address: "Dal Gate, Srinagar, Opposite Paras Hospital",
  pincode: "19001",
  website: "www.growsharksworld.com",
  gstin: "01AAACG4148B1Z6",
};

const drawValueText = (doc, text, x, y, fontStyle, defaultSize, maxW = 35) => {
  let size = defaultSize;
  doc.setFont(undefined, fontStyle);
  doc.setFontSize(size);
  
  while (doc.getTextWidth(text) > maxW && size > 6) {
    size -= 0.5;
    doc.setFontSize(size);
  }
  doc.text(text, x, y, { align: "right" });
};

export const createPdfDoc = (invoiceNo, invoiceDate, clientInfo, itemList, financials = {}) => {
  const doc = new jsPDF();
  
  const safeClientInfo = clientInfo || {};
  let finalItemList = itemList || [];

  // Populate default services table if no items are provided in the invoice
  if (finalItemList.length === 0) {
    finalItemList = [
      {
        service: "Brand & Digital Experience",
        quantity: 1,
        rate: 25000,
      },
      {
        service: "Web/App Development",
        quantity: 1,
        rate: 80000,
      },
      {
        service: "SEO & Performance Growth",
        quantity: 1,
        rate: 45000,
      },
      {
        service: "Content/Media Production",
        quantity: 1,
        rate: 30000,
      }
    ];
  }

  const subtotal = financials.subtotal !== undefined 
    ? Number(financials.subtotal) 
    : finalItemList.reduce((sum, item) => sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0), 0);

  const discount = financials.discount !== undefined ? Number(financials.discount) : 0;
  const discountAmount = financials.discountAmount !== undefined 
    ? Number(financials.discountAmount) 
    : subtotal * (discount / 100);

  const taxPercent = financials.taxPercent !== undefined ? Number(financials.taxPercent) : 18;
  const taxAmount = financials.taxAmount !== undefined 
    ? Number(financials.taxAmount) 
    : (subtotal - discountAmount) * (taxPercent / 100);

  const grandTotal = financials.grandTotal !== undefined 
    ? Number(financials.grandTotal) 
    : (subtotal - discountAmount) + taxAmount;

  const notes = financials.notes || "";

  // 1. HEADER SECTION
  // Draw Logo (Left side)
  try {
    doc.addImage(logoBase64, "PNG", 12, 15, 12, 12);
  } catch (e) {}

  // Title: GrowSharks (Left next to logo)
  doc.setFontSize(18);
  doc.setTextColor(27, 59, 90); // Dark Blue matching branding
  doc.setFont(undefined, "bold");
  doc.text(COMPANY.name, 26, 21);

  // Subtitle: Together We Grow (Italic)
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139); // slate-500
  doc.setFont(undefined, "italic");
  doc.text(COMPANY.tagline, 26, 26);

  // INVOICE (Right side)
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.setFont(undefined, "bold");
  doc.text("INVOICE", 198, 20, { align: "right" });

  // Invoice details (Right side underneath)
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.setFont(undefined, "normal");
  doc.text(`Invoice No: ${invoiceNo}`, 198, 26, { align: "right" });
  doc.text(`Date: ${invoiceDate}`, 198, 31, { align: "right" });
  
  // Calculate Due Date: Invoice Date + 15 days
  const due = new Date(financials.date || financials.createdAt || new Date());
  due.setDate(due.getDate() + 15);
  const dueDateStr = due.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  doc.text(`Due Date: ${dueDateStr}`, 198, 36, { align: "right" });

  // Separator Line below Header (Aligned to reduced margins)
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.5);
  doc.line(12, 43, 198, 43);

  // 2. BILLING & DETAILS SECTION
  // Left Column: Agency Info
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.setFont(undefined, "bold");
  doc.text(COMPANY.name, 12, 50);

  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.setFont(undefined, "normal");
  doc.text(`${COMPANY.address},`, 12, 55);
  doc.text(`Pincode: ${COMPANY.pincode}, India |`, 12, 60);
  doc.text(`India | ${COMPANY.phone}`, 12, 65);
  doc.text(COMPANY.website, 12, 70);
  doc.text(`GSTIN: ${COMPANY.gstin}`, 12, 75);

  // Right Column: Bill To (Right Aligned to reduced margins)
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.setFont(undefined, "bold");
  doc.text("Bill To:", 198, 50, { align: "right" });

  doc.setFontSize(9.5);
  doc.setFont(undefined, "normal");
  doc.text(safeClientInfo.name || "Client Name", 198, 56, { align: "right" });

  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  let billY = 61;
  if (safeClientInfo.company) {
    doc.text(safeClientInfo.company, 198, billY, { align: "right" });
    billY += 5;
  }
  if (safeClientInfo.address) {
    const addrLines = doc.splitTextToSize(safeClientInfo.address, 75);
    for (let line of addrLines) {
      doc.text(line, 198, billY, { align: "right" });
      billY += 5;
    }
  }
  if (safeClientInfo.email) {
    doc.text(safeClientInfo.email, 198, billY, { align: "right" });
  }

  // 3. TABLE SECTION
  const tableBody = finalItemList.map((item) => {
    const qty = parseFloat(item.quantity) || 1;
    const rate = parseFloat(item.rate) || 0;
    const amount = qty * rate;
    return [
      item.service || item.description || "Service",
      String(qty),
      `₹${rate.toLocaleString("en-IN")}`,
      `₹${amount.toLocaleString("en-IN")}`
    ];
  });

  // Append Subtotal, GST, and Total rows into table body using colSpan
  tableBody.push([
    { content: "", colSpan: 2 },
    { content: "Subtotal:", styles: { halign: "right", fontStyle: "bold", textColor: [71, 85, 105] } },
    { content: `₹${subtotal.toLocaleString("en-IN")}`, styles: { halign: "right", fontStyle: "bold", textColor: [15, 23, 42] } }
  ]);
  tableBody.push([
    { content: "", colSpan: 2 },
    { content: `GST (${taxPercent}%):`, styles: { halign: "right", fontStyle: "bold", textColor: [71, 85, 105] } },
    { content: `₹${taxAmount.toLocaleString("en-IN")}`, styles: { halign: "right", fontStyle: "bold", textColor: [15, 23, 42] } }
  ]);
  tableBody.push([
    { content: "", colSpan: 2 },
    { content: "Total Amount (INR):", styles: { halign: "right", fontStyle: "bold", textColor: [15, 23, 42] } },
    { content: `₹${grandTotal.toLocaleString("en-IN")}`, styles: { halign: "right", fontStyle: "bold", textColor: [15, 23, 42] } }
  ]);

  autoTable(doc, {
    startY: 85,
    margin: { left: 12, right: 12 }, // Reduced margins to span 186mm width
    theme: "grid",
    head: [["Description", "Qty", "Price (INR)", "Total (INR)"]],
    body: tableBody,
    styles: { 
      halign: "left", 
      fontSize: 9.5, 
      cellPadding: 6, 
      textColor: [51, 65, 85], // slate-700
      lineColor: [226, 232, 240], // slate-200
      lineWidth: 0.5
    },
    headStyles: { 
      fillColor: [27, 59, 90], // Deep Blue Header
      textColor: [255, 255, 255], 
      fontStyle: "bold", 
      cellPadding: 6,
      halign: "left",
      lineColor: [27, 59, 90]
    },
    columnStyles: {
      0: { cellWidth: 96 },
      1: { cellWidth: 16, halign: "left" },
      2: { cellWidth: 37, halign: "right" },
      3: { cellWidth: 37, halign: "right" }
    },
    didParseCell: function (data) {
      const totalRowsCount = 3;
      const isTotalRow = data.row.index >= data.table.body.length - totalRowsCount;
      if (isTotalRow) {
        data.cell.styles.fillColor = [255, 255, 255]; // White BG
        
        // Hide borders for spanned column cell
        if (data.column.index === 0) {
          data.cell.styles.lineWidth = 0;
        }
      }
    }
  });

  let y = doc.lastAutoTable.finalY;

  // Add new page if content overflows bottom
  if (y + 55 > 265) {
    doc.addPage();
    y = 15;
  }

  // Draw separator line below table
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.setLineWidth(0.5);
  doc.line(10, y, 200, y);

  // Draw vertical box divider
  doc.line(110, y, 110, 267);

  // 4. LOWER INFORMATION & QR SECTION
  // Left: Notes & QR Code website redirect (NO bank details)
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.setFont(undefined, "bold");
  doc.text("NOTES & PAYMENT TERMS", 13, y + 8);

  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105); // slate-600
  doc.setFont(undefined, "normal");
  const defaultTerms = "Payment due within 30 days of invoice date. Thank you for your partnership!";
  const notesText = notes ? `${notes}\n\n${defaultTerms}` : defaultTerms;
  const splitNotes = doc.splitTextToSize(notesText, 90);
  doc.text(splitNotes, 13, y + 14);

  // Embed website QR Code on the bottom-left inside notes (NO "Scan to Pay" pill)
  try {
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.5);
    doc.roundedRect(13, y + 28, 22, 22, 1.5, 1.5, "S");
    doc.addImage(QR_CODE_BASE64, "PNG", 14, y + 29, 20, 20);
    
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text("Scan to visit website", 39, y + 38);
    
    doc.setFontSize(7.5);
    doc.setTextColor(37, 99, 235);
    doc.text("https://www.growsharksworld.com/", 39, y + 43);
  } catch (e) {}

  // Right Side: Totals & Signature
  let currentY = y + 8;
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text("Subtotal", 115, currentY);
  doc.setTextColor(15, 23, 42);
  drawValueText(doc, `₹${subtotal.toLocaleString("en-IN")}`, 198, currentY, "bold", 9, 35);

  currentY += 7;

  if (discount > 0) {
    doc.setFont(undefined, "normal");
    doc.setTextColor(100, 116, 139);
    doc.text(`Discount (${discount}%)`, 115, currentY);
    doc.setTextColor(220, 38, 38);
    drawValueText(doc, `-₹${discountAmount.toLocaleString("en-IN")}`, 198, currentY, "bold", 9, 35);
    currentY += 7;
  }

  doc.setFont(undefined, "normal");
  doc.setTextColor(100, 116, 139);
  doc.text(`Tax (GST ${taxPercent}%)`, 115, currentY);
  doc.setTextColor(15, 23, 42);
  drawValueText(doc, `₹${taxAmount.toLocaleString("en-IN")}`, 198, currentY, "bold", 9, 35);

  currentY += 6;
  doc.line(110, currentY, 200, currentY);
  
  currentY += 7;
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.setFont(undefined, "bold");
  doc.text("Total Due (INR)", 115, currentY);
  doc.setTextColor(37, 99, 235); // Accent Blue (#2563EB)
  drawValueText(doc, `₹${grandTotal.toLocaleString("en-IN")}`, 198, currentY, "bold", 10.5, 35);

  // Signature image & line below the Totals ledger (Aligned to X = 198)
  try {
    doc.addImage(SIGNATURE_BASE64, "JPEG", 155, y + 23, 35, 15);
    doc.setDrawColor(203, 213, 225);
    doc.line(150, y + 40, 198, y + 40);
    
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.setFont(undefined, "normal");
    doc.text("Authorized Signatory", 174, y + 44, { align: "center" });
  } catch (e) {}

  // 5. POST-PROCESSING (Borders and Page numbers on all pages)
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    
    // Draw board frame outline around the entire page details boundary (X: 10 to 200)
    doc.setDrawColor(203, 213, 225); // slate-300
    doc.setLineWidth(0.5);
    doc.rect(10, 10, 190, 277, "S");
    
    // Draw footer line inside the frame
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.line(10, 267, 200, 267);
    
    // Draw footer details inside border bounds
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.setFont(undefined, "normal");
    doc.text(`GrowSharks Srinagar   |   ${COMPANY.website}`, 15, 274);
    doc.text(`Page ${i} of ${pageCount}`, 195, 274, { align: "right" });
  }

  return doc;
};

export const downloadPaymentInvoice = (invoice) => {
  // Generate invoice number formatted like GS20230088
  const invoiceNo = invoice.invoiceNo || `GS${new Date().getFullYear()}${String(Date.now()).slice(-4)}`;
  const invoiceDate = new Date(invoice.date || invoice.createdAt || new Date()).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  
  const itemList = (invoice.items || []).map((item) => ({
    service: item.service || "Service Description",
    description: item.description || "",
    quantity: String(item.quantity || 1),
    rate: String(item.rate || 0),
  }));

  const doc = createPdfDoc(
    invoiceNo, 
    invoiceDate, 
    { 
      name: invoice.clientName || invoice.client || "Client Name", 
      email: invoice.clientEmail || invoice.email || "", 
      phone: invoice.clientPhone || invoice.phone || "", 
      address: invoice.clientAddress || invoice.address || "" 
    }, 
    itemList,
    {
      subtotal: invoice.subtotal,
      discount: invoice.discount,
      discountAmount: invoice.discountAmount,
      taxPercent: invoice.taxPercent || 18,
      taxAmount: invoice.taxAmount,
      grandTotal: invoice.grandTotal,
      notes: invoice.notes,
    }
  );
  doc.save(`Invoice_${invoiceNo}_${(invoice.clientName || invoice.client || "Client").replace(/\s+/g, "_")}.pdf`);
};
