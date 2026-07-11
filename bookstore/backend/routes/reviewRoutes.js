const express = require("express");
const Review = require("../models/Review");
const Book = require("../models/Book");
const { protect } = require("../middleware/auth");

const router = express.Router();

const recalcBookRating = async (bookId) => {
  const stats = await Review.aggregate([
    { $match: { book: bookId } },
    { $group: { _id: "$book", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  const { avg = 0, count = 0 } = stats[0] || {};
  await Book.findByIdAndUpdate(bookId, {
    ratingAverage: Math.round(avg * 10) / 10,
    ratingCount: count,
  });
};

// @route  GET /api/reviews/book/:bookId
router.get("/book/:bookId", async (req, res) => {
  const reviews = await Review.find({ book: req.params.bookId }).sort("-createdAt");
  res.json({ reviews });
});

// @route  POST /api/reviews/book/:bookId
router.post("/book/:bookId", protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const review = await Review.create({
      book: req.params.bookId,
      user: req.user._id,
      userName: req.user.name,
      rating,
      comment,
    });
    await recalcBookRating(req.params.bookId);
    res.status(201).json({ review });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "You already reviewed this book" });
    }
    res.status(400).json({ message: "Could not add review", error: err.message });
  }
});

// @route  DELETE /api/reviews/:id  (owner only)
router.delete("/:id", protect, async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: "Review not found" });
  if (String(review.user) !== String(req.user._id) && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not authorized to delete this review" });
  }
  const bookId = review.book;
  await review.deleteOne();
  await recalcBookRating(bookId);
  res.json({ message: "Review deleted" });
});

module.exports = router;
