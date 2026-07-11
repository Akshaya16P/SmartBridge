import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/api";
import BookCard from "../components/BookCard";

export default function Books() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState({ books: [], pages: 1, page: 1, total: 0 });
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get("search") || "";
  const genre = searchParams.get("genre") || "";
  const sort = searchParams.get("sort") || "-createdAt";
  const page = Number(searchParams.get("page") || 1);

  useEffect(() => {
    api.getGenres().then((d) => setGenres(d.genres)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .getBooks({ search, genre, sort, page, limit: 12 })
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, genre, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    setSearchParams(next);
  };

  return (
    <div className="container" style={{ padding: "40px 24px 70px" }}>
      <span className="eyebrow">Catalog</span>
      <h1 style={{ marginTop: 8 }}>
        {search ? `Results for "${search}"` : genre ? genre : "All books"}
      </h1>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "20px 0 28px" }}>
        <select className="input" style={{ width: 200 }} value={genre} onChange={(e) => updateParam("genre", e.target.value)}>
          <option value="">All genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <select className="input" style={{ width: 220 }} value={sort} onChange={(e) => updateParam("sort", e.target.value)}>
          <option value="-createdAt">Newest first</option>
          <option value="price">Price: low to high</option>
          <option value="-price">Price: high to low</option>
          <option value="-ratingAverage">Top rated</option>
          <option value="title">Title: A–Z</option>
        </select>
        {(search || genre) && (
          <button className="btn btn-ghost" onClick={() => setSearchParams({})}>
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-books">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 190 }} />
          ))}
        </div>
      ) : data.books.length === 0 ? (
        <p style={{ color: "var(--ink-soft)" }}>No books match your search. Try another term or genre.</p>
      ) : (
        <>
          <div className="grid grid-books">
            {data.books.map((b) => (
              <BookCard key={b._id} book={b} />
            ))}
          </div>
          {data.pages > 1 && (
            <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 32 }}>
              {Array.from({ length: data.pages }).map((_, i) => (
                <button
                  key={i}
                  className="btn"
                  style={{
                    background: page === i + 1 ? "var(--burgundy)" : "var(--white)",
                    color: page === i + 1 ? "var(--white)" : "var(--ink)",
                    border: "1px solid rgba(31,42,68,0.15)",
                    padding: "8px 14px",
                  }}
                  onClick={() => updateParam("page", String(i + 1))}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
