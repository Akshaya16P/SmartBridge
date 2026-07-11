const express = require("express");
const User = require("../models/User");
const Book = require("../models/Book");
const Order = require("../models/Order");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.use(protect, adminOnly);

// @route  GET /api/admin/stats
router.get("/stats", async (req, res) => {
  const [totalBooks, totalUsers, totalOrders, revenueAgg] = await Promise.all([
    Book.countDocuments(),
    User.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: null, revenue: { $sum: "$totalAmount" } } },
    ]),
  ]);
  const lowStock = await Book.find({ stock: { $lte: 5 } }).select("title stock");

  res.json({
    totalBooks,
    totalUsers,
    totalOrders,
    revenue: revenueAgg[0]?.revenue || 0,
    lowStock,
  });
});

// @route  GET /api/admin/users
router.get("/users", async (req, res) => {
  const users = await User.find().select("-password").sort("-createdAt");
  res.json({ users });
});

// @route  PUT /api/admin/users/:id/role
router.put("/users/:id/role", async (req, res) => {
  const { role } = req.body;
  if (!["user", "admin"].includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select(
    "-password"
  );
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user });
});

module.exports = router;
