const express = require("express");
const Book = require("../models/Book");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// @route  GET /api/books
// Supports: ?search=&genre=&language=&author=&minPrice=&maxPrice=&sort=&page=&limit=
router.get("/", async (req, res) => {
  try {
    const {
      search,
      genre,
      language,
      author,
      minPrice,
      maxPrice,
      sort = "-createdAt",
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};
    if (search) query.$text = { $search: search };
    if (genre) query.genre = genre;
    if (language) query.language = language;
    if (author) query.author = new RegExp(author, "i");
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [books, total] = await Promise.all([
      Book.find(query).sort(sort).skip(skip).limit(Number(limit)),
      Book.countDocuments(query),
    ]);

    res.json({
      books,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route  GET /api/books/genres  (distinct genre list for filter UI)
router.get("/meta/genres", async (req, res) => {
  const genres = await Book.distinct("genre");
  res.json({ genres });
});

// @route  GET /api/books/:id
router.get("/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json({ book });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route  POST /api/books  (admin only)
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const book = await Book.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ book });
  } catch (err) {
    res.status(400).json({ message: "Could not create book", error: err.message });
  }
});

// @route  PUT /api/books/:id  (admin only)
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json({ book });
  } catch (err) {
    res.status(400).json({ message: "Could not update book", error: err.message });
  }
});

// @route  DELETE /api/books/:id  (admin only)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json({ message: "Book deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
