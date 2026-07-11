import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/api";

export default function Profile() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .myOrders(token)
      .then((d) => setOrders(d.orders))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="container" style={{ padding: "40px 24px 70px", maxWidth: 720 }}>
      <h1>My account</h1>
      <div className="card" style={{ padding: 20, marginBottom: 30 }}>
        <p style={{ margin: "4px 0" }}>
          <strong>{user.name}</strong>
        </p>
        <p style={{ margin: "4px 0", color: "var(--ink-soft)" }}>{user.email}</p>
        <span className="badge">{user.role}</span>
      </div>

      <h2>Order history</h2>
      {loading ? (
        <div className="skeleton" style={{ height: 100 }} />
      ) : orders.length === 0 ? (
        <p style={{ color: "var(--ink-soft)" }}>No orders yet.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {orders.map((o) => (
            <div key={o._id} className="card" style={{ padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <strong>#{o._id.slice(-6).toUpperCase()}</strong>
                <span className="badge">{o.status}</span>
              </div>
              <p style={{ fontSize: "0.85rem", color: "var(--ink-soft)", margin: "0 0 6px" }}>
                {o.orderType === "reservation" ? "Reservation" : "Purchase"} ·{" "}
                {new Date(o.createdAt).toLocaleDateString()}
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: "0.88rem" }}>
                {o.items.map((it, idx) => (
                  <li key={idx}>
                    {it.title} × {it.quantity}
                  </li>
                ))}
              </ul>
              <p style={{ textAlign: "right", fontWeight: 600, marginTop: 8 }}>
                ${o.totalAmount.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
