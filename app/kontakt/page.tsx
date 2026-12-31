"use client";

import SubPageNav from "@/components/layout/SubPageNav";

const CONTACTS = [
  {
    icon: "✉️",
    title: "Email",
    value: "goolviaztn@gmail.com",
    href: "mailto:goolviaztn@gmail.com",
    note: "Odpovieme do 24 hodín",
  },
  {
    icon: "📸",
    title: "Instagram",
    value: "@goolviaztn",
    href: "https://www.instagram.com/goolviaztn/",
    note: "Sleduj nás a píš nám v DM",
  },
  {
    icon: "💬",
    title: "WhatsApp",
    value: "+421 903 118 569",
    href: "https://wa.me/421903118569?text=Ahoj%2C+m%C3%A1m+z%C3%A1ujem+o+futbalov%C3%BD+v%C3%BDlet+cez+Goolvia.",
    note: "Rýchla odpoveď, nonstop",
  },
  {
    icon: "🤝",
    title: "Spolupráca & partneri",
    value: "goolviaztn@gmail.com",
    href: "mailto:goolviaztn@gmail.com",
    note: "Affiliate, médiá, biznis ponuky",
  },
];

const FAQ = [
  {
    q: "Ako funguje Goolvia?",
    a: "Vyber zápas, pozri si ceny letov, hotelov a vstupeniek a klikni na odkaz. Presmerujeme ťa na overenú platformu, kde dokončíš nákup.",
  },
  {
    q: "Ste cestovná kancelária?",
    a: "Nie. Zájazdy neorganizujeme, nepredávame a nič za teba nerezervujeme. Nájdeme najlacnejšiu cestu na konkrétny zápas a letenku, hotel aj vstupenku si kúpiš priamo u predajcu.",
  },
  {
    q: "Čo dostanem v pláne cesty za 30 €?",
    a: "Všetko, čo potrebuješ vedieť, na jednom mieste: mapu, spoje a časy od dverí až domov, kde nastúpiť, prestúpiť a vystúpiť a čo si vybaviť vopred. Pošleme ti ho cez WhatsApp alebo email. Cena je za plán, nie za osobu. Cestu si kupuješ a riadiš ty, plán ti ušetrí hľadanie a stres.",
  },
  {
    q: "Platíte extra za rezerváciu?",
    a: "Nie. Ceny, ktoré vidíš, sú priamo od partnerov — Kiwi.com, Booking.com a Football Ticket Net. Goolvia k nim nič nepripočítava. Platený je len plán cesty za 30 €, ak si ho vyžiadaš.",
  },
  {
    q: "Kde môžem nájsť viac zápasov?",
    a: "Priebežne pridávame nové zápasy z európskych líg. Sleduj nás na sociálnych sieťach alebo sa vráť neskôr.",
  },
  {
    q: "Čo ak môj zápas nie je v ponuke?",
    a: "Napíš nám ho cez WhatsApp, Instagram alebo email. Pozrieme dopravu, hotel aj vstupenky a pošleme ti najlacnejšiu cestu, akú nájdeme.",
  },
];

export default function KontaktPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#F4F1EA", color: "#1A1208" }}>
      <SubPageNav />

      {/* Header */}
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "80px 40px 60px" }}>
        <p style={{
          fontFamily: "var(--font-antonio)", fontSize: "0.92rem",
          letterSpacing: "0.16em", color: "#8C7A56",
          textTransform: "uppercase", marginBottom: "14px",
        }}>
          Kontakt
        </p>
        <h1 style={{
          fontFamily: "var(--font-antonio)", fontWeight: 700,
          fontSize: "clamp(3.6rem, 8.4vw, 7.2rem)",
          lineHeight: 0.92, letterSpacing: "-0.02em",
          textTransform: "uppercase", color: "#1A1208",
          marginBottom: "20px",
        }}>
          Píš nám.<br />
          <span style={{ color: "#D8B35A" }}>Odíšeme hneď.</span>
        </h1>
        <p style={{
          fontFamily: "var(--font-geist)", fontSize: "0.95rem",
          color: "#8C7A56", lineHeight: 1.65, maxWidth: "480px",
        }}>
          Otázka, spolupráca alebo zápas, ktorý nemáme v ponuke. Napíš nám.
        </p>
      </div>

      {/* Contact cards */}
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 40px 80px" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "12px", marginBottom: "80px",
        }}>
          {CONTACTS.map(({ icon, title, value, href, note }) => (
            <a key={title} href={href} style={{ textDecoration: "none" }}>
              <div
                style={{
                  background: "#fff", border: "1px solid #EBE6DA",
                  borderRadius: "16px", padding: "32px 28px",
                  transition: "border-color 0.2s, transform 0.18s, box-shadow 0.18s",
                  height: "100%", boxSizing: "border-box",
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.borderColor = "#D8B35A88";
                  el.style.transform = "translateY(-4px)";
                  el.style.boxShadow = "0 12px 40px rgba(0,0,0,0.09)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.borderColor = "#EBE6DA";
                  el.style.transform = "translateY(0)";
                  el.style.boxShadow = "none";
                }}
              >
                <div style={{ fontSize: "1.8rem", marginBottom: "16px" }}>{icon}</div>
                <div style={{
                  fontFamily: "var(--font-antonio)", fontSize: "0.78rem",
                  letterSpacing: "0.13em", color: "#8C7A56",
                  textTransform: "uppercase", marginBottom: "8px",
                }}>
                  {title}
                </div>
                <div style={{
                  fontFamily: "var(--font-antonio)", fontWeight: 700,
                  fontSize: "1.26rem", color: "#D8B35A",
                  marginBottom: "8px", wordBreak: "break-all",
                }}>
                  {value}
                </div>
                <div style={{
                  fontFamily: "var(--font-geist)", fontSize: "0.72rem",
                  color: "#9E8B68",
                }}>
                  {note}
                </div>
              </div>
            </a>
          ))}
        </div>

        {/* Divider */}
        <div style={{ height: "1px", background: "#DDD7C8", marginBottom: "80px" }} />

        {/* FAQ */}
        <div style={{ maxWidth: "720px" }}>
          <p style={{
            fontFamily: "var(--font-antonio)", fontSize: "0.92rem",
            letterSpacing: "0.16em", color: "#8C7A56",
            textTransform: "uppercase", marginBottom: "14px",
          }}>
            Časté otázky
          </p>
          <h2 style={{
            fontFamily: "var(--font-antonio)", fontWeight: 700,
            fontSize: "clamp(2.4rem, 4.8vw, 3.6rem)",
            textTransform: "uppercase", color: "#1A1208",
            lineHeight: 1, marginBottom: "40px",
          }}>
            Máš otázku?
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {FAQ.map(({ q, a }) => (
              <div key={q} style={{
                background: "#fff", border: "1px solid #EBE6DA",
                borderRadius: "12px", padding: "24px 28px",
              }}>
                <div style={{
                  fontFamily: "var(--font-antonio)", fontWeight: 700,
                  fontSize: "1.14rem", color: "#1A1208",
                  textTransform: "uppercase", letterSpacing: "0.03em",
                  marginBottom: "10px",
                }}>
                  {q}
                </div>
                <p style={{
                  fontFamily: "var(--font-geist)", fontSize: "0.82rem",
                  color: "#8C7A56", lineHeight: 1.7, margin: 0,
                }}>
                  {a}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div style={{ paddingBottom: "100px" }} />
      </div>
    </div>
  );
}
