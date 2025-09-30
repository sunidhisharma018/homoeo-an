import express from "express";
import {
  cancelOrder,
  getUserOrders,
  placeOrder,
} from "../controllers/orderController.js";
import { isAuthenticated } from "../middleware/auth.js";

const orderRouter = express.Router();

orderRouter.post("/place-order", isAuthenticated, placeOrder);
orderRouter.post("/cancel-order", isAuthenticated, cancelOrder);
orderRouter.get("/get-orders", isAuthenticated, getUserOrders);

export default orderRouter;
