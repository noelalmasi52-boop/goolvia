export default function SendError() {
  const link = { color: "inherit", fontWeight: 700 };
  return (
    <p role="alert" style={{
      fontFamily: "var(--font-geist)", fontSize: "0.8rem", lineHeight: 1.6, margin: 0,
      color: "#b91c1c", background: "#fef2f2", border: "1px solid #fecaca",
      borderRadius: "8px", padding: "12px 16px",
    }}>
      Nepodarilo sa odoslať. Skús to znova, alebo nám napíš cez{" "}
      <a href="https://wa.me/421903118569" target="_blank" rel="noopener noreferrer" style={link}>WhatsApp</a>
      {" "}či na{" "}
      <a href="mailto:goolviaztn@gmail.com" style={link}>goolviaztn@gmail.com</a>.
    </p>
  );
}
