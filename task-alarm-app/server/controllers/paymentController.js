import Payment from "../models/Payment.js";
import { createAutomatedInvoice, updateAutomatedInvoice, deleteAutomatedInvoice } from "./invoiceController.js";

export const createPayment = async (req, res) => {
  try {
    const { clientName, projectName, service, total, paid, method, status, date, notes } = req.body;

    const remaining = Math.max((total || 0) - (paid || 0), 0);

    const payment = await Payment.create({
      clientName,
      projectName,
      service,
      total,
      paid,
      remaining,
      method,
      status,
      date,
      notes,
    });

    // Auto-generate invoice from payment
    const invoice = await createAutomatedInvoice(payment);

    res.status(201).json({
      success: true,
      message: "Payment added successfully",
      payment,
      invoice,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("assignedTo", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate("assignedTo", "name email role");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    res.status(200).json({
      success: true,
      payment,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const updatePayment = async (req, res) => {
  try {
    const { total, paid } = req.body;
    if (total !== undefined || paid !== undefined) {
      req.remaining = Math.max((total || 0) - (paid || 0), 0);
    }

    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      { ...req.body, remaining: req.remaining },
      { new: true, runValidators: true }
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Auto-update associated invoice
    await updateAutomatedInvoice(payment);

    res.status(200).json({
      success: true,
      message: "Payment updated successfully",
      payment,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    await payment.deleteOne();

    // Auto-delete associated invoice
    await deleteAutomatedInvoice(payment._id);

    res.status(200).json({
      success: true,
      message: "Payment deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
