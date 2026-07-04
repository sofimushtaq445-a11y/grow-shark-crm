import express from "express";
import { body, validationResult } from "express-validator";
import {
  registerUser,
  loginUser,
  getProfile,
  forgotPassword,
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";
import { authLimiter, forgotPasswordLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array().map((e) => e.msg).join(", "),
    });
  }
  next();
};

router.post(
  "/register",
  authLimiter,
  [
    body("name").trim().notEmpty().withMessage("Name is required").isLength({ max: 100 }).withMessage("Name too long"),
    body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  validate,
  registerUser
);

router.post(
  "/login",
  authLimiter,
  [
    body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  loginUser
);

router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  [
    body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
    body("newPassword").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  validate,
  forgotPassword
);

router.get("/profile", protect, getProfile);

export default router;
