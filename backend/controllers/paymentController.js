import razorpay from "razorpay";
import crypto from "crypto";
import Order from "../models/Order.js";

const instance = new razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export const createRazorpayOrder = async (req, res) => {
  try {
    const { total } = req.body;

    const options = {
      amount: total * 100, // amount in paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await instance.orders.create(options);
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id, // only present if you created order via backend
      razorpay_signature,
      cart,
      shippingInfo,
      total,
      subtotal,
      shipping,
      tax,
      paymentMethod,
    } = req.body;

    // 🔹 Verify signature only if order_id exists
    if (razorpay_order_id) {
      const sign = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(razorpay_order_id + "|" + razorpay_payment_id)
        .digest("hex");

      if (sign !== razorpay_signature) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment signature",
        });
      }
    }

    // ✅ Save Order in DB
    const newOrder = new Order({
      shippingInfo,
      paymentMethod,
      orderItems: cart,
      subtotal,
      shipping,
      tax,
      total,
      paymentId: razorpay_payment_id || null,
      status: paymentMethod === "razorpay" ? "Paid" : "Processing",
    });

    await newOrder.save();

    res.json({
      success: true,
      message: "Payment verified & order placed successfully",
      order: newOrder,
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    res.status(500).json({ message: error.message });
  }
};
