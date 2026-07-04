import express from "express";
import {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  updateTicketStatus,
  deleteTicket,
  getTicketStats,
} from "../controllers/ticketController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createTicket);
router.get("/", protect, getTickets);
router.get("/stats", protect, getTicketStats);
router.get("/:id", protect, getTicketById);
router.put("/:id", protect, updateTicket);
router.patch("/:id/status", protect, updateTicketStatus);
router.delete("/:id", protect, deleteTicket);

export default router;
