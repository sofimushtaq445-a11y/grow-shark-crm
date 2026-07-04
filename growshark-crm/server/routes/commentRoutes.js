import express from "express";
import { addComment, getComments, deleteComment } from "../controllers/commentController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:ticketId", protect, getComments);
router.post("/:ticketId", protect, addComment);
router.delete("/:commentId", protect, deleteComment);

export default router;
