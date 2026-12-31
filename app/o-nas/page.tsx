"use client";

import SubPageNav from "@/components/layout/SubPageNav";

const VALUES = [
  {
    title: "Futbal je zážitok",
    desc: "Vieme, aký je rozdiel medzi sledovaním zápasu doma a byť priamo na štadióne. Goolvia existuje preto, aby si tento rozdiel mohol zažiť každý.",
  },
  {
    title: "Férová cena",
    desc: "Porovnávame reálne ceny letov, hotelov a vstupeniek. Žiadne skryté poplatky, žiadne prehnané prirážky — len najlepšia dostupná ponuka.",
  },
  {
    title: "Menej stresu",
    desc: "Vieme, aké zdĺhavé je hľadať lety, hotel aj vstupenky zvlášť. Preto ich dávame na jedno miesto, od odchodu až po návrat domov.",
  },
  {
    title: "Nie sme cestovná kancelária",
    desc: "Zájazdy neorganizujeme ani nepredávame. Ukážeme ti najlacnejšiu cestu a kupuješ priamo u predajcov. Ak chceš, za 30 € ti k nej napíšeme podrobný plán.",
  },
  {
    title: "Dôvera",
    desc: "Spolupracujeme len s overenými partnermi — Kiwi.com, Booking.com, Football Ticket Net. Každé odporúčanie stojí za našou reputáciou.",
  },
];

const STATS = [
  { value: "13+", label: "Zápasov v ponuke" },
  { value: "5", label: "Európske ligy" },
  { value: "100%", label: "Overení partneri" },
];

export default function ONasPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#F4F1EA", color: "#1A1208" }}>
      <SubPageNav />

      {/* Hero */}
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "80px 40px 60px" }}>
        <p style={{
          fontFamily: "var(--font-antonio)", fontSize: "0.92rem",
          letterSpacing: "0.16em", color: "#8C7A56",
          textTransform: "uppercase", marginBottom: "14px",
        }}>
          O nás
        </p>
        <h1 style={{
          fontFamily: "var(--font-antonio)", fontWeight: 700,
          fontSize: "clamp(3.6rem, 8.4vw, 7.2rem)",
          lineHeight: 0.92, letterSpacing: "-0.02em",
          textTransform: "uppercase", color: "#1A1208",
          marginBottom: "32px", maxWidth: "700px",
        }}>
          Futbal naživo.<br />
          <span style={{ color: "#D8B35A" }}>Pre každého.</span>
        </h1>
        <p style={{
          fontFamily: "var(--font-geist)", fontSize: "1rem",
          color: "#8C7A56", lineHeight: 1.75, maxWidth: "560px",
        }}>
          Goolvia je platforma pre futbalových fanúšikov, ktorí chcú zažiť európske zápasy naživo — bez komplikácií a za najlepšiu cenu. Spájame lacné lety, hotely pri štadióne a vstupenky do jednej jednoduchej ponuky.
        </p>
      </div>

      {/* Stats */}
      <div style={{ borderTop: "1px solid #DDD7C8", borderBottom: "1px solid #DDD7C8", background: "#EDE9DF" }}>
        <div style={{
          maxWidth: "1280px", margin: "0 auto", padding: "0 40px",
          display: "flex", flexWrap: "wrap",
        }}>
          {STATS.map(({ value, label }, i) => (
            <div key={label} style={{
              flex: "1 1 200px",
              padding: "40px 32px",
              borderRight: i < STATS.length - 1 ? "1px solid #DDD7C8" : "none",
            }}>
              <div style={{
                fontFamily: "var(--font-antonio)", fontWeight: 700,
                fontSize: "4.2rem", color: "#D8B35A", lineHeight: 1,
                marginBottom: "8px",
              }}>
                {value}
              </div>
              <div style={{
                fontFamily: "var(--font-geist)", fontSize: "0.78rem",
                color: "#8C7A56", textTransform: "uppercase",
                letterSpacing: "0.1em",
              }}>
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Story */}
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "80px 40px" }}>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "80px", alignItems: "start" }}
          className="story-grid"
        >
          <div>
            <h2 style={{
              fontFamily: "var(--font-antonio)", fontWeight: 700,
              fontSize: "clamp(2.4rem, 4.8vw, 3.6rem)",
              textTransform: "uppercase", color: "#1A1208",
              lineHeight: 1, marginBottom: "24px",
            }}>
              Prečo<br />
              <span style={{ color: "#D8B35A" }}>Goolvia?</span>
            </h2>
            <p style={{
              fontFamily: "var(--font-geist)", fontSize: "0.92rem",
              color: "#8C7A56", lineHeight: 1.75, marginBottom: "20px",
            }}>
              Ísť na európsky futbalový zápas nie je jednoduché. Treba nájsť letenku, zarezervovať hotel v správnej lokácii, zohnať vstupenku — a to všetko v správnom čase a za rozumnú cenu.
            </p>
            <p style={{
              fontFamily: "var(--font-geist)", fontSize: "0.92rem",
              color: "#8C7A56", lineHeight: 1.75,
            }}>
              Goolvia to robí za teba. Vyber zápas, pozri si konkrétne ceny a klikni. Žiadne hodiny googlovania, žiadne porovnávanie desiatok stránok.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {VALUES.map(({ title, desc }) => (
              <div key={title} style={{
                background: "#fff",
                border: "1px solid #EBE6DA",
                borderRadius: "14px", padding: "22px 24px",
              }}>
                <div style={{ width: "20px", height: "2px", background: "#D8B35A", marginBottom: "12px", borderRadius: "2px" }} />
                <div>
                  <div style={{
                    fontFamily: "var(--font-antonio)", fontWeight: 700,
                    fontSize: "1.08rem", color: "#1A1208",
                    textTransform: "uppercase", letterSpacing: "0.05em",
                    marginBottom: "6px",
                  }}>
                    {title}
                  </div>
                  <p style={{
                    fontFamily: "var(--font-geist)", fontSize: "0.78rem",
                    color: "#8C7A56", lineHeight: 1.65, margin: 0,
                  }}>
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{
        borderTop: "1px solid #DDD7C8", background: "#1A1208",
        padding: "80px 40px", textAlign: "center",
      }}>
        <p style={{
          fontFamily: "var(--font-antonio)", fontSize: "0.92rem",
          letterSpacing: "0.16em", color: "#8C7A56",
          textTransform: "uppercase", marginBottom: "14px",
        }}>
          Začni hneď
        </p>
        <h2 style={{
          fontFamily: "var(--font-antonio)", fontWeight: 700,
          fontSize: "clamp(2.4rem, 6vw, 4.2rem)",
          textTransform: "uppercase", color: "#eef0f6",
          lineHeight: 1, marginBottom: "32px",
        }}>
          Pripravený na<br />
          <span style={{ color: "#D8B35A" }}>prvý zápas?</span>
        </h2>
        <a href="/#zapasy" style={{
          display: "inline-flex", alignItems: "center", gap: "10px",
          fontFamily: "var(--font-antonio)", fontSize: "0.9rem",
          fontWeight: 700, letterSpacing: "0.13em", textTransform: "uppercase",
          textDecoration: "none", color: "#1A1208",
          background: "#D8B35A", padding: "16px 36px",
          borderRadius: "8px",
          transition: "opacity 0.2s",
        }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = "0.88"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = "1"; }}
        >
          Pozrieť zápasy →
        </a>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .story-grid { grid-template-columns: 1fr !important; gap: 40px !important; }
        }
      `}</style>
    </div>
  );
}
