import Invoice from "../models/Invoice.js";

const generateInvoiceNo = async () => {
  const year = new Date().getFullYear();
  const lastInvoice = await Invoice.findOne({
    invoiceNo: new RegExp(`^GS-${year}-`)
  }).sort({ invoiceNo: -1 });

  let nextNum = 1;
  if (lastInvoice) {
    const parts = lastInvoice.invoiceNo.split("-");
    const lastNum = parseInt(parts[parts.length - 1], 10);
    if (!isNaN(lastNum)) {
      nextNum = lastNum + 1;
    }
  }
  return `GS-${year}-${String(nextNum).padStart(3, "0")}`;
};

// ==========================================
// Helper: Create Automated Invoice from Payment
// ==========================================
export const createAutomatedInvoice = async (payment) => {
  try {
    const invoiceNo = await generateInvoiceNo();
    const subtotal = payment.total || 0;
    const taxPercent = 18;
    const taxAmount = Math.round(subtotal * (taxPercent / 100));
    const grandTotal = subtotal + taxAmount;

    const invoice = await Invoice.create({
      invoiceNo,
      payment: payment._id,
      clientName: payment.clientName,
      projectName: payment.projectName,
      serviceType: payment.service,
      items: [
        {
          service: payment.service || "Services Rendered",
          description: payment.projectName || "CRM Project Allocation",
          quantity: 1,
          rate: payment.total || 0,
        }
      ],
      subtotal,
      taxPercent,
      taxAmount,
      discount: 0,
      grandTotal,
      status: payment.status || "Unpaid",
      date: payment.date || new Date(),
      notes: payment.notes || "Automated invoice generated upon payment recording.",
    });

    console.log(`Automated Invoice Created: ${invoice.invoiceNo}`);
    return invoice;
  } catch (error) {
    console.error("Failed to generate automated invoice:", error.message);
    throw error;
  }
};

// Update Automated Invoice from Payment
export const updateAutomatedInvoice = async (payment) => {
  try {
    const subtotal = payment.total || 0;
    const taxPercent = 18;
    const taxAmount = Math.round(subtotal * (taxPercent / 100));
    const grandTotal = subtotal + taxAmount;

    const invoice = await Invoice.findOneAndUpdate(
      { payment: payment._id },
      {
        clientName: payment.clientName,
        projectName: payment.projectName,
        serviceType: payment.service,
        items: [
          {
            service: payment.service || "Services Rendered",
            description: payment.projectName || "CRM Project Allocation",
            quantity: 1,
            rate: payment.total || 0,
          }
        ],
        subtotal,
        taxPercent,
        taxAmount,
        grandTotal,
        status: payment.status || "Unpaid",
        date: payment.date || new Date(),
        notes: payment.notes || "Automated invoice updated upon payment revision.",
      },
      { new: true }
    );

    if (invoice) {
      console.log(`Automated Invoice Updated: ${invoice.invoiceNo}`);
    }
    return invoice;
  } catch (error) {
    console.error("Failed to update automated invoice:", error.message);
  }
};

// Delete Automated Invoice from Payment ID
export const deleteAutomatedInvoice = async (paymentId) => {
  try {
    await Invoice.deleteOne({ payment: paymentId });
    console.log(`Automated Invoice Deleted for Payment: ${paymentId}`);
  } catch (error) {
    console.error("Failed to delete automated invoice:", error.message);
  }
};

// ==========================================
// Controller Actions
// ==========================================

// Create Manual Invoice
export const createInvoice = async (req, res) => {
  try {
    const invoiceNo = await generateInvoiceNo();
    const {
      clientName,
      clientEmail,
      clientPhone,
      clientAddress,
      projectName,
      serviceType,
      items,
      taxPercent,
      discount,
      notes,
    } = req.body;

    const parsedItems = (items || []).map((item) => ({
      service: item.service || "",
      description: item.description || "",
      quantity: Number(item.quantity) || 1,
      rate: Number(item.rate) || 0,
    }));

    const subtotal = parsedItems.reduce((sum, item) => sum + item.quantity * item.rate, 0);
    const discountAmount = subtotal * ((Number(discount) || 0) / 100);
    const afterDiscount = subtotal - discountAmount;
    const taxAmount = afterDiscount * ((Number(taxPercent) || 18) / 100);
    const grandTotal = afterDiscount + taxAmount;

    const invoice = await Invoice.create({
      invoiceNo,
      clientName,
      clientEmail,
      clientPhone,
      clientAddress,
      projectName,
      serviceType,
      items: parsedItems,
      subtotal,
      taxPercent: Number(taxPercent) || 18,
      taxAmount,
      discount: Number(discount) || 0,
      grandTotal,
      status: "Unpaid",
      notes,
    });

    res.status(201).json({
      success: true,
      message: "Invoice created successfully",
      invoice,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
};

// Get All Invoices
export const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .populate("payment")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: invoices.length,
      invoices,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// Get Single Invoice
export const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate("payment");
    if (!invoice) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    res.status(200).json({
      success: true,
      invoice,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// Delete Invoice
export const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    await invoice.deleteOne();
    res.status(200).json({ success: true, message: "Invoice deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
