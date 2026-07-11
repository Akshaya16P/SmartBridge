import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/api";
import BookCard from "../components/BookCard";

const genreChips = ["Fiction", "Science Fiction", "Mystery", "Poetry", "Non-Fiction", "Historical"];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getBooks({ limit: 4, sort: "-ratingAverage" })
      .then((data) => setFeatured(data.books))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section style={{ background: "linear-gradient(180deg, var(--parchment) 0%, var(--parchment-deep) 100%)" }}>
        <div
          className="container"
          style={{
            padding: "80px 24px 60px",
            display: "flex",
            alignItems: "center",
            gap: 48,
            flexWrap: "wrap",
          }}
        >
          <div style={{ flex: "1 1 420px" }}>
            <span className="eyebrow">Every genre · every language</span>
            <h1 style={{ fontSize: "clamp(2.2rem, 4vw, 3.4rem)", lineHeight: 1.08 }}>
              A whole library,
              <br />
              one click away.
            </h1>
            <p style={{ fontSize: "1.05rem", color: "var(--ink-soft)", maxWidth: 480 }}>
              Browse thousands of titles, read honest reviews from real readers, and reserve or
              buy your next favorite book in minutes.
            </p>
            <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
              <Link to="/books" className="btn btn-primary">
                Browse the catalog
              </Link>
              <Link to="/register" className="btn btn-outline">
                Create an account
              </Link>
            </div>
          </div>

          <div style={{ flex: "1 1 320px", display: "flex", gap: 10, justifyContent: "center" }}>
            {["#8c2f39", "#c89b3c", "#3b4664", "#5c7a5e", "#a15843"].map((c, i) => (
              <div
                key={c}
                style={{
                  width: 42,
                  height: 220 - i * 14,
                  background: c,
                  borderRadius: "4px 4px 2px 2px",
                  boxShadow: "var(--shadow)",
                  alignSelf: "flex-end",
                }}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: "50px 24px" }}>
        <span className="eyebrow">Browse by genre</span>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
          {genreChips.map((g) => (
            <Link
              key={g}
              to={`/books?genre=${encodeURIComponent(g)}`}
              className="badge"
              style={{ padding: "8px 16px", fontSize: "0.85rem" }}
            >
              {g}
            </Link>
          ))}
        </div>
      </section>

      <section className="container" style={{ padding: "10px 24px 70px" }}>
        <span className="eyebrow">Reader favorites</span>
        <h2 style={{ marginTop: 8 }}>Top-rated right now</h2>
        {loading ? (
          <div className="grid grid-books">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton" style={{ height: 190 }} />
            ))}
          </div>
        ) : (
          <div className="grid grid-books">
            {featured.map((b) => (
              <BookCard key={b._id} book={b} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
