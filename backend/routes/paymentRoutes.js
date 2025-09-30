import express from "express";
import {
  createRazorpayOrder,
  verifyPayment,
} from "../controllers/paymentController.js";
import { isAuthenticated } from "../middleware/auth.js";

const router = express.Router();

router.post("/create-order", isAuthenticated, createRazorpayOrder);
router.post("/verify", isAuthenticated, verifyPayment);

export default router;
