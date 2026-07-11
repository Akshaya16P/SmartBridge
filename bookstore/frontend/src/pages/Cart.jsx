import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/api";

export default function Cart() {
  const { items, updateQuantity, removeFromCart, clearCart, total } = useCart();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState("purchase");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const checkout = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    setError("");
    setPlacing(true);
    try {
      const payload = {
        items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
        orderType,
        shippingAddress: address,
      };
      const { order } = await api.placeOrder(payload, token);
      setConfirmedOrder(order);
      clearCart();
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="container" style={{ padding: "60px 24px", maxWidth: 600 }}>
        <div className="form-success">Order placed successfully.</div>
        <h1>Thank you!</h1>
        <p style={{ color: "var(--ink-soft)" }}>
          Your {confirmedOrder.orderType === "reservation" ? "reservation" : "order"} #
          {confirmedOrder._id.slice(-6).toUpperCase()} is confirmed. Total: $
          {confirmedOrder.totalAmount.toFixed(2)}
        </p>
        <button className="btn btn-primary" onClick={() => navigate("/books")}>
          Continue browsing
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: "60px 24px", textAlign: "center" }}>
        <h1>Your cart is empty</h1>
        <p style={{ color: "var(--ink-soft)" }}>Find your next great read in the catalog.</p>
        <button className="btn btn-primary" onClick={() => navigate("/books")}>
          Browse books
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "40px 24px 70px", display: "flex", gap: 40, flexWrap: "wrap" }}>
      <div style={{ flex: "2 1 400px" }}>
        <h1>Your cart</h1>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {items.map((i) => (
            <div key={i.bookId} className="card" style={{ padding: 16, display: "flex", gap: 16, alignItems: "center" }}>
              <div style={{ flex: 1 }}>
                <strong>{i.title}</strong>
                <p style={{ margin: "2px 0 0", fontSize: "0.85rem", color: "var(--ink-soft)" }}>{i.author}</p>
              </div>
              <input
                type="number"
                min={1}
                max={i.stock}
                value={i.quantity}
                onChange={(e) => updateQuantity(i.bookId, Number(e.target.value))}
                className="input"
                style={{ width: 64 }}
              />
              <span style={{ width: 70, textAlign: "right", fontWeight: 600 }}>
                ${(i.price * i.quantity).toFixed(2)}
              </span>
              <button className="btn btn-ghost" onClick={() => removeFromCart(i.bookId)}>
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      <div style={{ flex: "1 1 280px" }}>
        <div className="card" style={{ padding: 22, position: "sticky", top: 90 }}>
          <h2 style={{ fontSize: "1.2rem" }}>Order summary</h2>
          <div style={{ display: "flex", justifyContent: "space-between", margin: "12px 0" }}>
            <span>Subtotal</span>
            <strong>${total.toFixed(2)}</strong>
          </div>

          <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Order type</label>
          <select className="input" value={orderType} onChange={(e) => setOrderType(e.target.value)} style={{ margin: "6px 0 14px" }}>
            <option value="purchase">Buy now</option>
            <option value="reservation">Reserve for pickup</option>
          </select>

          {orderType === "purchase" && (
            <>
              <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Shipping address</label>
              <textarea
                className="input"
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, city, postal code"
                style={{ margin: "6px 0 14px" }}
              />
            </>
          )}

          {error && <div className="form-error">{error}</div>}

          <button className="btn btn-primary" style={{ width: "100%" }} onClick={checkout} disabled={placing}>
            {placing ? "Placing order..." : user ? "Confirm order" : "Log in to check out"}
          </button>
        </div>
      </div>
    </div>
  );
}
