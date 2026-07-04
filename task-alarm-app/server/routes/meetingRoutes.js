import express from "express";
import {
  createMeeting,
  getMeetings,
  updateMeeting,
  deleteMeeting,
} from "../controllers/meetingController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Create Meeting
router.post("/", protect, createMeeting);

// Get All Meetings
router.get("/", protect, getMeetings);

// Update Meeting
router.put("/:id", protect, updateMeeting);

// Delete Meeting
router.delete("/:id", protect, deleteMeeting);

export default router;