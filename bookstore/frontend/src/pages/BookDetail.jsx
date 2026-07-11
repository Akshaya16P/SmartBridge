import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { addToCart } = useCart();

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = () => api.getReviews(id).then((d) => setReviews(d.reviews));

  useEffect(() => {
    setLoading(true);
    Promise.all([api.getBook(id), api.getReviews(id)])
      .then(([b, r]) => {
        setBook(b.book);
        setReviews(r.reviews);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    addToCart(book, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setReviewError("");
    setSubmitting(true);
    try {
      await api.addReview(id, { rating: Number(rating), comment }, token);
      setComment("");
      setRating(5);
      await loadReviews();
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: "50px 24px" }}>
        <div className="skeleton" style={{ height: 300 }} />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="container" style={{ padding: "50px 24px" }}>
        <p>Book not found.</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "40px 24px 70px" }}>
      <button className="btn btn-ghost" onClick={() => navigate(-1)} style={{ paddingLeft: 0 }}>
        ← Back
      </button>

      <div style={{ display: "flex", gap: 40, flexWrap: "wrap", marginTop: 10 }}>
        <div
          style={{
            width: 220,
            height: 320,
            borderRadius: 8,
            background: "linear-gradient(135deg, var(--ink), var(--ink-soft))",
            boxShadow: "var(--shadow)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--gold)",
            fontFamily: "var(--font-display)",
            fontSize: "1.3rem",
            textAlign: "center",
            padding: 20,
          }}
        >
          {book.title}
        </div>

        <div style={{ flex: "1 1 380px" }}>
          <span className="badge">{book.genre}</span>
          <h1 style={{ marginTop: 10 }}>{book.title}</h1>
          <p style={{ color: "var(--ink-soft)", fontSize: "1.05rem" }}>by {book.author}</p>

          {book.ratingCount > 0 && (
            <p style={{ color: "var(--gold)" }}>
              {"★".repeat(Math.round(book.ratingAverage))}
              {"☆".repeat(5 - Math.round(book.ratingAverage))}{" "}
              <span style={{ color: "var(--ink-soft)", fontSize: "0.85rem" }}>
                {book.ratingAverage} ({book.ratingCount} reviews)
              </span>
            </p>
          )}

          <p style={{ margin: "18px 0", lineHeight: 1.7 }}>
            {book.description || "No description available for this title yet."}
          </p>

          <div style={{ display: "flex", gap: 24, fontSize: "0.88rem", color: "var(--ink-soft)", marginBottom: 20 }}>
            <span>Language: {book.language}</span>
            {book.publishedYear && <span>Published: {book.publishedYear}</span>}
            <span>{book.stock > 0 ? `${book.stock} in stock` : "Out of stock"}</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", fontWeight: 700 }}>
              ${book.price.toFixed(2)}
            </span>
            <input
              type="number"
              min={1}
              max={Math.max(book.stock, 1)}
              value={qty}
              onChange={(e) => setQty(Math.min(Number(e.target.value) || 1, book.stock))}
              className="input"
              style={{ width: 70 }}
              disabled={book.stock === 0}
            />
            <button
              className="btn btn-primary"
              onClick={handleAddToCart}
              disabled={book.stock === 0}
            >
              {added ? "Added ✓" : "Add to cart"}
            </button>
          </div>
        </div>
      </div>

      <section style={{ marginTop: 60, maxWidth: 700 }}>
        <h2>Reader reviews</h2>

        {user ? (
          <form onSubmit={submitReview} className="card" style={{ padding: 20, marginBottom: 26 }}>
            {reviewError && <div className="form-error">{reviewError}</div>}
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
              <label style={{ fontSize: "0.9rem" }}>Your rating:</label>
              <select className="input" style={{ width: 90 }} value={rating} onChange={(e) => setRating(e.target.value)}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} ★
                  </option>
                ))}
              </select>
            </div>
            <textarea
              className="input"
              rows={3}
              placeholder="Share your thoughts about this book..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button className="btn btn-primary" style={{ marginTop: 12 }} disabled={submitting}>
              {submitting ? "Posting..." : "Post review"}
            </button>
          </form>
        ) : (
          <p style={{ color: "var(--ink-soft)", marginBottom: 20 }}>
            <a href="/login" style={{ color: "var(--burgundy)", fontWeight: 600 }}>
              Log in
            </a>{" "}
            to leave a review.
          </p>
        )}

        {reviews.length === 0 ? (
          <p style={{ color: "var(--ink-soft)" }}>No reviews yet — be the first to share your thoughts.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {reviews.map((r) => (
              <div key={r._id} className="card" style={{ padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <strong>{r.userName}</strong>
                  <span style={{ color: "var(--gold)" }}>{"★".repeat(r.rating)}</span>
                </div>
                {r.comment && <p style={{ margin: "6px 0 0", color: "var(--ink-soft)" }}>{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
