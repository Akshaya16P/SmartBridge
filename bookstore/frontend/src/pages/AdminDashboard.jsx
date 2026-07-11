import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/api";

const emptyBook = {
  title: "",
  author: "",
  genre: "",
  language: "English",
  price: "",
  stock: "",
  description: "",
  publishedYear: "",
};

export default function AdminDashboard() {
  const { token } = useAuth();
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [books, setBooks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyBook);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAll = () => {
    api.adminStats(token).then(setStats).catch(() => {});
    api.getBooks({ limit: 50 }).then((d) => setBooks(d.books)).catch(() => {});
    api.allOrders(token).then((d) => setOrders(d.orders)).catch(() => {});
  };

  useEffect(loadAll, [token]);

  const resetForm = () => {
    setForm(emptyBook);
    setEditingId(null);
  };

  const submitBook = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        publishedYear: form.publishedYear ? Number(form.publishedYear) : undefined,
      };
      if (editingId) {
        await api.updateBook(editingId, payload, token);
      } else {
        await api.createBook(payload, token);
      }
      resetForm();
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const editBook = (b) => {
    setEditingId(b._id);
    setForm({
      title: b.title,
      author: b.author,
      genre: b.genre,
      language: b.language,
      price: b.price,
      stock: b.stock,
      description: b.description || "",
      publishedYear: b.publishedYear || "",
    });
    setTab("books");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteBook = async (id) => {
    if (!confirm("Delete this book?")) return;
    await api.deleteBook(id, token);
    loadAll();
  };

  const changeOrderStatus = async (id, status) => {
    await api.updateOrderStatus(id, status, token);
    loadAll();
  };

  return (
    <div className="container" style={{ padding: "40px 24px 80px" }}>
      <h1>Admin dashboard</h1>

      <div style={{ display: "flex", gap: 10, margin: "20px 0 30px" }}>
        {["overview", "books", "orders"].map((t) => (
          <button
            key={t}
            className="btn"
            style={{
              background: tab === t ? "var(--ink)" : "var(--white)",
              color: tab === t ? "var(--white)" : "var(--ink)",
              border: "1px solid rgba(31,42,68,0.15)",
            }}
            onClick={() => setTab(t)}
          >
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === "overview" && stats && (
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          {[
            ["Total books", stats.totalBooks],
            ["Registered users", stats.totalUsers],
            ["Total orders", stats.totalOrders],
            ["Revenue", `$${stats.revenue.toFixed(2)}`],
          ].map(([label, value]) => (
            <div key={label} className="card" style={{ padding: 20 }}>
              <p style={{ fontSize: "0.8rem", color: "var(--ink-soft)", margin: 0 }}>{label}</p>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", margin: "6px 0 0" }}>
                {value}
              </p>
            </div>
          ))}
          {stats.lowStock.length > 0 && (
            <div className="card" style={{ padding: 20, gridColumn: "1 / -1" }}>
              <p style={{ fontWeight: 600, marginBottom: 8 }}>Low stock alerts</p>
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {stats.lowStock.map((b) => (
                  <li key={b._id}>
                    {b.title} — {b.stock} left
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {tab === "books" && (
        <div style={{ display: "flex", gap: 30, flexWrap: "wrap" }}>
          <form onSubmit={submitBook} className="card" style={{ padding: 22, flex: "1 1 320px", height: "fit-content" }}>
            <h3 style={{ fontSize: "1.05rem" }}>{editingId ? "Edit book" : "Add a new book"}</h3>
            {error && <div className="form-error">{error}</div>}
            {[
              ["title", "Title"],
              ["author", "Author"],
              ["genre", "Genre"],
              ["language", "Language"],
            ].map(([key, label]) => (
              <div key={key} style={{ marginBottom: 10 }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>{label}</label>
                <input
                  className="input"
                  required
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  style={{ marginTop: 4 }}
                />
              </div>
            ))}
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>Price ($)</label>
                <input
                  className="input"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  style={{ marginTop: 4 }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>Stock</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  required
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  style={{ marginTop: 4 }}
                />
              </div>
            </div>
            <div style={{ margin: "10px 0" }}>
              <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>Published year</label>
              <input
                className="input"
                type="number"
                value={form.publishedYear}
                onChange={(e) => setForm({ ...form, publishedYear: e.target.value })}
                style={{ marginTop: 4 }}
              />
            </div>
            <div style={{ margin: "10px 0" }}>
              <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>Description</label>
              <textarea
                className="input"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                style={{ marginTop: 4 }}
              />
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              <button className="btn btn-primary" disabled={saving} style={{ flex: 1 }}>
                {saving ? "Saving..." : editingId ? "Update book" : "Add book"}
              </button>
              {editingId && (
                <button type="button" className="btn btn-outline" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div style={{ flex: "2 1 400px" }}>
            <h3 style={{ fontSize: "1.05rem" }}>Catalog ({books.length})</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {books.map((b) => (
                <div
                  key={b._id}
                  className="card"
                  style={{ padding: 14, display: "flex", alignItems: "center", gap: 14 }}
                >
                  <div style={{ flex: 1 }}>
                    <strong>{b.title}</strong>
                    <p style={{ margin: "2px 0 0", fontSize: "0.82rem", color: "var(--ink-soft)" }}>
                      {b.author} · {b.genre} · ${b.price.toFixed(2)} · {b.stock} in stock
                    </p>
                  </div>
                  <button className="btn btn-ghost" onClick={() => editBook(b)}>
                    Edit
                  </button>
                  <button className="btn btn-ghost" style={{ color: "var(--burgundy)" }} onClick={() => deleteBook(b._id)}>
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {orders.length === 0 ? (
            <p style={{ color: "var(--ink-soft)" }}>No orders yet.</p>
          ) : (
            orders.map((o) => (
              <div key={o._id} className="card" style={{ padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <strong>#{o._id.slice(-6).toUpperCase()}</strong>{" "}
                    <span style={{ color: "var(--ink-soft)", fontSize: "0.85rem" }}>
                      {o.user?.name} ({o.user?.email})
                    </span>
                    <p style={{ margin: "4px 0 0", fontSize: "0.85rem", color: "var(--ink-soft)" }}>
                      {o.orderType} · {o.items.length} item(s) · ${o.totalAmount.toFixed(2)}
                    </p>
                  </div>
                  <select
                    className="input"
                    style={{ width: 160 }}
                    value={o.status}
                    onChange={(e) => changeOrderStatus(o._id, e.target.value)}
                  >
                    {["pending", "confirmed", "shipped", "completed", "cancelled"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
