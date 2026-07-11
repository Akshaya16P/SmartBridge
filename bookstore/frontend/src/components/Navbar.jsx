import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const onSearch = (e) => {
    e.preventDefault();
    navigate(q ? `/books?search=${encodeURIComponent(q)}` : "/books");
  };

  return (
    <header
      style={{
        background: "var(--ink)",
        color: "var(--white)",
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        className="container"
        style={{ display: "flex", alignItems: "center", gap: 24, padding: "14px 24px" }}
      >
        <Link
          to="/"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "1.4rem",
            fontWeight: 700,
            color: "var(--white)",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span style={{ color: "var(--gold)" }}>Book</span>Store
        </Link>

        <form onSubmit={onSearch} style={{ flex: 1, maxWidth: 420, display: "flex" }}>
          <input
            className="input"
            placeholder="Search title, author, genre..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ borderRadius: "8px 0 0 8px" }}
          />
          <button
            type="submit"
            className="btn btn-primary"
            style={{ borderRadius: "0 8px 8px 0" }}
          >
            Search
          </button>
        </form>

        <nav style={{ display: "flex", alignItems: "center", gap: 18, marginLeft: "auto" }}>
          <Link to="/books" style={{ fontSize: "0.92rem", opacity: 0.9 }}>
            Browse
          </Link>
          <Link to="/cart" style={{ fontSize: "0.92rem", opacity: 0.9 }}>
            Cart{count > 0 ? ` (${count})` : ""}
          </Link>
          {isAdmin && (
            <Link to="/admin" style={{ fontSize: "0.92rem", opacity: 0.9 }}>
              Admin
            </Link>
          )}
          {user ? (
            <>
              <Link to="/profile" style={{ fontSize: "0.92rem", opacity: 0.9 }}>
                {user.name.split(" ")[0]}
              </Link>
              <button
                onClick={logout}
                className="btn btn-outline"
                style={{ borderColor: "var(--white)", color: "var(--white)", padding: "7px 14px" }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ fontSize: "0.92rem", opacity: 0.9 }}>
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: "8px 16px" }}>
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
