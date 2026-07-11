import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: "70px 24px", maxWidth: 420 }}>
      <h1>Join BookStore</h1>
      <p style={{ color: "var(--ink-soft)" }}>Create an account to buy, reserve, and review books.</p>

      <form onSubmit={onSubmit} className="card" style={{ padding: 24, marginTop: 20 }}>
        {error && <div className="form-error">{error}</div>}
        <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Full name</label>
        <input className="input" required value={name} onChange={(e) => setName(e.target.value)} style={{ margin: "6px 0 14px" }} />
        <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Email</label>
        <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} style={{ margin: "6px 0 14px" }} />
        <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Password</label>
        <input
          className="input"
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ margin: "6px 0 18px" }}
        />
        <button className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p style={{ marginTop: 16, fontSize: "0.9rem" }}>
        Already have an account?{" "}
        <Link to="/login" style={{ color: "var(--burgundy)", fontWeight: 600 }}>
          Log in
        </Link>
      </p>
    </div>
  );
}
