import { Link } from "react-router-dom";

const spineColors = ["#8c2f39", "#c89b3c", "#5c7a5e", "#3b4664", "#a15843"];
const colorFor = (id) => spineColors[id.charCodeAt(id.length - 1) % spineColors.length];

export default function BookCard({ book }) {
  return (
    <Link
      to={`/books/${book._id}`}
      className="card"
      style={{ display: "flex", overflow: "hidden", height: 190 }}
    >
      <div className="spine" style={{ background: colorFor(book._id) }} />
      <div style={{ padding: "16px 18px", display: "flex", flexDirection: "column", flex: 1 }}>
        <span className="badge">{book.genre}</span>
        <h3 style={{ fontSize: "1.05rem", marginTop: 10, marginBottom: 4 }}>{book.title}</h3>
        <p style={{ fontSize: "0.85rem", color: "var(--ink-soft)", margin: 0 }}>{book.author}</p>
        <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "1.1rem" }}>
            ${book.price.toFixed(2)}
          </span>
          <span style={{ fontSize: "0.8rem", color: book.stock > 0 ? "var(--sage)" : "var(--burgundy)" }}>
            {book.stock > 0 ? `${book.stock} in stock` : "Out of stock"}
          </span>
        </div>
        {book.ratingCount > 0 && (
          <span style={{ fontSize: "0.78rem", color: "var(--gold)", marginTop: 4 }}>
            {"★".repeat(Math.round(book.ratingAverage))}
            {"☆".repeat(5 - Math.round(book.ratingAverage))} ({book.ratingCount})
          </span>
        )}
      </div>
    </Link>
  );
}
