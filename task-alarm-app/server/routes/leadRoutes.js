import express from "express";
import {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  convertLead,
  addCommunicationLog,
} from "../controllers/leadController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Create Lead
router.post("/", protect, createLead);

// Get All Leads
router.get("/", protect, getLeads);

// Get Single Lead
router.get("/:id", protect, getLeadById);

// Update Lead
router.put("/:id", protect, updateLead);

// Delete Lead
router.delete("/:id", protect, deleteLead);

// Convert Lead
router.post("/:id/convert", protect, convertLead);

// Add Communication Log
router.post("/:id/communication", protect, addCommunicationLog);

export default router;