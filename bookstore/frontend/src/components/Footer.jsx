export default function Footer() {
  return (
    <footer style={{ background: "var(--ink)", color: "var(--parchment-deep)", marginTop: 60 }}>
      <div
        className="container"
        style={{
          padding: "36px 24px",
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", color: "var(--white)" }}>
            <span style={{ color: "var(--gold)" }}>Book</span>Store
          </div>
          <p style={{ fontSize: "0.85rem", maxWidth: 340, opacity: 0.85 }}>
            Every genre, every author, every language — brought to your fingertips.
          </p>
        </div>
        <p style={{ fontSize: "0.8rem", opacity: 0.7 }}>
          Built with the MERN stack — MongoDB · Express · React · Node.js
        </p>
      </div>
    </footer>
  );
}
