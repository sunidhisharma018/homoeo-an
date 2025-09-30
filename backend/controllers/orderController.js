import Order from "../models/Order.js";
import Medicine from "../models/Medicine.js";
import User from "../models/User.js";
import { sendEmail } from "../config/nodemailer.js";

export const placeOrder = async (req, res) => {
  try {
    const { userId } = req.user;
    const { items, shippingAddress, paymentMethod } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const medicine = await Medicine.findById(item.medicine);
      if (!medicine) {
        return res.status(404).json({
          success: false,
          message: `Medicine with id ${item.medicine} not found`,
        });
      }

      const itemTotal = medicine.salePrice * item.quantity;
      total += itemTotal;

      orderItems.push({
        medicine: medicine._id,
        name: medicine.productName,
        quantity: item.quantity,
        price: medicine.salePrice,
      });
    }

    const order = new Order({
      user: user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      total,
      paymentStatus: paymentMethod === "COD" ? "Pending" : "Paid",
    });

    await order.save();

    const emailHtml = `
      <h2>Order Confirmation</h2>
      <p>Hi ${user.name || "Customer"},</p>
      <p>Thank you for your order! Here are the details:</p>
      <ul>
        ${orderItems
          .map(
            (item) =>
              `<li>${item.name} (x${item.quantity}) - ₹${
                item.price * item.quantity
              }</li>`
          )
          .join("")}
      </ul>
      <p><b>Total:</b> ₹${total}</p>
      <p><b>Payment Method:</b> ${paymentMethod}</p>
      <p><b>Shipping Address:</b> ${shippingAddress.address}, ${
      shippingAddress.city
    }, ${shippingAddress.state} - ${shippingAddress.postalCode}</p>
      <p>We will notify you once your order is shipped.</p>
      <br/>
      <p>Best regards,<br/>Homopathy Store Team</p>
    `;

    await sendEmail(
      user.email,
      "Your Order Confirmation - Homopathy Store",
      emailHtml
    );

    res.status(201).json({
      success: true,
      message: "Order placed successfully. Confirmation email sent!",
      order,
    });
  } catch (error) {
    console.error("Error placing order:", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Find the latest active (non-cancelled) order & populate user info
    const order = await Order.findOne({
      user: userId,
      status: { $ne: "Cancelled" },
    })
      .sort({ createdAt: -1 })
      .populate("user", "name email");

    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "No active order found to cancel" });
    }

    order.status = "Cancelled";
    await order.save();

    const emailHtml = `
      <h2>Order Cancelled</h2>
      <p>Hi ${order.user.name || "Customer"},</p>
      <p>Your recent order <b>#${
        order._id
      }</b> has been cancelled successfully.</p>
      
      <p><b>Cancelled Items:</b></p>
      <ul>
        ${order.items
          .map(
            (item) =>
              `<li>${item.name} (x${item.quantity}) - ₹${
                item.price * item.quantity
              }</li>`
          )
          .join("")}
      </ul>

      <p><b>Total Refunded:</b> ₹${order.total}</p>

      <br/>
      <p>If this was a mistake, please place a new order again from our store.</p>
      <p>Best regards,<br/>Homopathy Store Team</p>
    `;

    await sendEmail(
      order.user.email,
      "Your Order has been Cancelled - Homopathy Store",
      emailHtml
    );

    res
      .status(200)
      .json({ success: true, message: "Order cancelled successfully", order });
  } catch (error) {
    console.error("Cancel order error:", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
};

export const getUserOrders = async (req, res) => {
  try {
    const { userId } = req.user;

    const orders = await Order.find({ user: userId })
      .populate("items.medicine", "productName brand salePrice images") // fetch medicine info
      .sort({ createdAt: -1 }); // latest first

    if (!orders || orders.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "No orders found for this user" });
    }

    res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error("Error fetching user orders:", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
};
