import express from "express";
import {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
} from "../controllers/employeeController.js";

import protect, { authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, authorize("admin", "cto", "marketing_manager"), createEmployee);
router.get("/", protect, authorize("admin", "cto", "marketing_manager"), getEmployees);
router.get("/:id", protect, authorize("admin", "cto", "marketing_manager"), getEmployeeById);
router.put("/:id", protect, authorize("admin", "cto", "marketing_manager"), updateEmployee);
router.delete("/:id", protect, authorize("admin", "cto", "marketing_manager"), deleteEmployee);

export default router;
