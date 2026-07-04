import express from "express";
import {
  createPayment,
  getPayments,
  getPaymentById,
  updatePayment,
  deletePayment,
} from "../controllers/paymentController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Create Payment
router.post("/", protect, createPayment);

// Get All Payments
router.get("/", protect, getPayments);

// Get Single Payment
router.get("/:id", protect, getPaymentById);

// Update Payment
router.put("/:id", protect, updatePayment);

// Delete Payment
router.delete("/:id", protect, deletePayment);

export default router;