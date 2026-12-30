import { inquiryLinks, type Inquiry } from "@/lib/inquiry";

// Zobrazí sa po odoslaní formulára. Odkazy sú záloha pre prehliadače (napr. v TikToku),
// ktoré automatické otvorenie WhatsAppu zablokujú.
export default function InquiryHandoff({ inquiry, dark = false, onEdit }: {
  inquiry: Inquiry;
  dark?: boolean;
  onEdit: () => void;
}) {
  const links = inquiryLinks(inquiry);
  const text = dark ? "#F7F7F5" : "#1A1208";
  const muted = dark ? "rgba(247,247,245,0.7)" : "#6F6550";
  const button: React.CSSProperties = {
    fontFamily: "var(--font-antonio)", fontSize: "1.1rem", letterSpacing: "0.04em",
    textDecoration: "none", padding: "13px 24px 11px", borderRadius: "8px",
  };

  return (
    <div role="status" style={{
      background: dark ? "#141b25" : "#fff",
      border: `1px solid ${dark ? "#1e2d40" : "#EBE6DA"}`,
      borderRadius: "16px", padding: "44px 24px", textAlign: "center",
    }}>
      <h3 style={{ fontFamily: "var(--font-antonio)", fontSize: "2.1rem", fontWeight: 400, lineHeight: 1, color: text, marginBottom: "12px" }}>
        Ešte jeden krok
      </h3>
      <p style={{ fontFamily: "var(--font-geist)", fontSize: "0.92rem", lineHeight: 1.65, color: muted, maxWidth: "400px", margin: "0 auto 26px" }}>
        Dopyt je pripravený, stačí ho odoslať vo WhatsApp. Ak sa neotvoril sám, použi tlačidlo. Odpovieme do 24 hodín.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px" }}>
        <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" style={{ ...button, background: "#D8AE3C", color: "#15110A" }}>
          Otvoriť WhatsApp
        </a>
        <a href={links.email} style={{ ...button, color: text, border: `1px solid ${dark ? "#3a4a62" : "#C0B090"}` }}>
          Poslať emailom
        </a>
      </div>
      <button type="button" onClick={onEdit} style={{
        marginTop: "20px", fontFamily: "var(--font-geist)", fontSize: "0.82rem",
        color: muted, background: "none", border: "none", textDecoration: "underline", cursor: "pointer",
      }}>
        Upraviť dopyt
      </button>
    </div>
  );
}
