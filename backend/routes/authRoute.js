import express from "express";
import {
  register,
  verifyOtp,
  login,
  resendOtp,
  logout,
  requestPasswordReset,
  resetPassword,
} from "../controllers/authController.js";
import { authorizeRoles } from "../middlewares/authMiddleware.js";

const router = express.Router();

//register route
router.post("/register", register);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);
//login route
router.post("/login", login);
//forget password
router.post("/forgot-password", requestPasswordReset);
//request password reset
router.post("/reset-password", resetPassword);

//logout
router.post("/logout", logout);
export default router;
