const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Book = require("../models/Book");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// @route  POST /api/orders  (checkout cart -> purchase or reservation)
// body: { items: [{ bookId, quantity }], orderType, shippingAddress }
router.post("/", protect, async (req, res) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    const { items, orderType = "purchase", shippingAddress = "" } = req.body;
    if (!items || !items.length) {
      throw new Error("Cart is empty");
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const line of items) {
      const book = await Book.findById(line.bookId).session(session);
      if (!book) throw new Error(`Book not found: ${line.bookId}`);
      if (book.stock < line.quantity) {
        throw new Error(`Not enough stock for "${book.title}"`);
      }
      book.stock -= line.quantity;
      await book.save({ session });

      orderItems.push({
        book: book._id,
        title: book.title,
        price: book.price,
        quantity: line.quantity,
      });
      totalAmount += book.price * line.quantity;
    }

    const [order] = await Order.create(
      [
        {
          user: req.user._id,
          items: orderItems,
          totalAmount,
          orderType,
          shippingAddress,
          status: "pending",
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();
    res.status(201).json({ order });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ message: err.message });
  }
});

// @route  GET /api/orders/my
router.get("/my", protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort("-createdAt");
  res.json({ orders });
});

// @route  GET /api/orders  (admin: all orders)
router.get("/", protect, adminOnly, async (req, res) => {
  const orders = await Order.find().populate("user", "name email").sort("-createdAt");
  res.json({ orders });
});

// @route  PUT /api/orders/:id/status  (admin only)
router.put("/:id/status", protect, adminOnly, async (req, res) => {
  const { status } = req.body;
  const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json({ order });
});

module.exports = router;
