"use client";

import { useState, useEffect } from "react";
import MatchCard from "./MatchCard";
import { LEAGUES, MATCHES, tripTotal } from "./data";
export type { Hotel, Match } from "./data";
export { buildKiwiUrl, buildTicketUrl } from "./data";

type HeroFilter = { city: string; team: string; date: string } | null;

export default function MatchesSection({ heroFilter = null, onClearFilter }: { heroFilter?: HeroFilter; onClearFilter?: () => void }) {
  const [selectedLeagues, setSelectedLeagues] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"date" | "price">("date");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    setIsMobile(mq.matches);
    const fn = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  function toggleLeague(league: string) {
    setSelectedLeagues(prev =>
      prev.includes(league) ? prev.filter(l => l !== league) : [...prev, league]
    );
  }

  const isHeroActive = heroFilter && (heroFilter.city || heroFilter.team || heroFilter.date);

  const filtered = MATCHES
    .filter(m => {
      if (isHeroActive) {
        const cityOk  = !heroFilter!.city  || m.city === heroFilter!.city;
        const teamOk  = !heroFilter!.team  || m.home === heroFilter!.team || m.away === heroFilter!.team || m.league.includes(heroFilter!.team);
        const dateOk  = !heroFilter!.date  || m.date === heroFilter!.date;
        return cityOk && teamOk && dateOk;
      }
      return selectedLeagues.length === 0 || selectedLeagues.some(l => m.league.includes(l));
    })
    .slice()
    .sort((a, b) => {
      if (sortBy === "price") {
        return tripTotal(a) - tripTotal(b);
      }
      return new Date(a.dateISO).getTime() - new Date(b.dateISO).getTime();
    });

  return (
    <section id="zapasy" style={{ background: "#F3EEE6", position: "relative", zIndex: 4 }}>

      {/* ── Match grid ── */}
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: isMobile ? "60px 20px 80px" : "100px 40px 80px" }}>
        <div style={{ marginBottom: "52px", maxWidth: "640px" }}>
          <p style={{ fontFamily: "var(--font-antonio)", fontSize: "0.92rem", letterSpacing: "0.16em", color: "#8C7A56", textTransform: "uppercase", marginBottom: "14px" }}>
            Najlepšie ponuky tejto sezóny
          </p>
          <h2 style={{ fontFamily: "var(--font-antonio)", fontWeight: 700, fontSize: "clamp(2.88rem, 6vw, 4.8rem)", textTransform: "uppercase", color: "#1A1208", lineHeight: 0.94, letterSpacing: "-0.01em", marginBottom: "20px" }}>
            Najlacnejšie<br /><span style={{ color: "#D8B35A" }}>miesta</span> v Európe.
          </h2>
          <p style={{ fontFamily: "var(--font-geist)", fontSize: "0.95rem", color: "#8C7A56", lineHeight: 1.7 }}>
            Pripravili sme vám tie najlacnejšie možnosti, ako sa dostať na vaše zápasy, o ktorých ste snívali. Vyber zápas — uvidíš konkrétne hotely, lety aj vstupenky s najlepšími cenami, všetko na jednom mieste.
          </p>
        </div>

        {/* Hero filter banner */}
        {isHeroActive && (
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px",
            background: "#D8B35A14", border: "1px solid #D8B35A44", borderRadius: "8px",
            padding: "10px 16px", marginBottom: "20px",
          }}>
            <span style={{ fontFamily: "var(--font-antonio)", fontSize: "0.92rem", letterSpacing: "0.07em", textTransform: "uppercase", color: "#8C5E1A" }}>
              Filter aktívny
              {heroFilter?.city ? ` · ${heroFilter.city}` : ""}
              {heroFilter?.team ? ` · ${heroFilter.team}` : ""}
              {heroFilter?.date ? ` · ${heroFilter.date}` : ""}
            </span>
            <button onClick={onClearFilter} style={{
              fontFamily: "var(--font-antonio)", fontSize: "0.96rem", letterSpacing: "0.06em",
              color: "#8C5E1A", background: "none", border: "none", cursor: "pointer", whiteSpace: "nowrap",
            }}>
              Zobraziť všetky ×
            </button>
          </div>
        )}

        {/* Filters */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center", marginBottom: "40px" }}>
          {/* League checkboxes */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", flex: 1 }}>
            {LEAGUES.map((league) => {
              const on = selectedLeagues.includes(league);
              const isCL = league === "CHAMPIONS LEAGUE";
              const accent = isCL ? "#1E3A8A" : "#D8B35A";
              return (
                <button key={league} onClick={() => toggleLeague(league)} style={{
                  fontFamily: "var(--font-antonio)", fontSize: "0.92rem", letterSpacing: "0.09em",
                  padding: "8px 16px", display: "flex", alignItems: "center", gap: "7px",
                  background: on ? `${accent}18` : "#fff",
                  color: on ? (isCL ? "#1E3A8A" : "#8C5E1A") : "#8C7A56",
                  border: `1px solid ${on ? `${accent}88` : "#DDD7C8"}`,
                  borderRadius: "6px", cursor: "pointer", transition: "all 0.15s ease", textTransform: "uppercase",
                }}>
                  <span style={{
                    width: "13px", height: "13px", borderRadius: "3px", flexShrink: 0,
                    border: `1.5px solid ${on ? accent : "#C0B090"}`,
                    background: on ? accent : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {on && <svg width="8" height="6" viewBox="0 0 8 6" fill="none"><path d="M1 3l2 2 4-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                  </span>
                  {isCL && <span style={{ fontSize: "0.6rem" }}>★</span>}
                  {league}
                </button>
              );
            })}
            {selectedLeagues.length > 0 && (
              <button onClick={() => setSelectedLeagues([])} style={{
                fontFamily: "var(--font-antonio)", fontSize: "0.88rem", letterSpacing: "0.06em",
                padding: "8px 14px", background: "#fff", color: "#9E8B68",
                border: "1px solid #DDD7C8", borderRadius: "6px", cursor: "pointer",
              }}>
                Zrušiť filter ×
              </button>
            )}
          </div>

          {/* Sort */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
            <span style={{ fontFamily: "var(--font-antonio)", fontSize: "0.81rem", letterSpacing: "0.09em", color: "#9E8B68", textTransform: "uppercase" }}>Zoradiť:</span>
            {(["date", "price"] as const).map((opt) => (
              <button key={opt} onClick={() => setSortBy(opt)} style={{
                fontFamily: "var(--font-antonio)", fontSize: "0.88rem", letterSpacing: "0.06em",
                padding: "8px 14px", borderRadius: "6px", cursor: "pointer", textTransform: "uppercase",
                background: sortBy === opt ? "#D8B35A18" : "#fff",
                color: sortBy === opt ? "#8C5E1A" : "#8C7A56",
                border: `1px solid ${sortBy === opt ? "#D8B35A88" : "#DDD7C8"}`,
                transition: "all 0.15s",
              }}>
                {opt === "date" ? "Dátum" : "Cena"}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 && (
          <p style={{ fontFamily: "var(--font-geist)", fontSize: "0.95rem", color: "#6F6550" }}>
            Pre tento výber nemáme žiadny zápas. Skús iné mesto, tím alebo termín, alebo nám <a href="#iny-zapas" style={{ color: "#8C5E1A" }}>napíš, kam chceš ísť</a>.
          </p>
        )}
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(320px, 1fr))", gap: "16px" }}>
          {filtered.map((match, i) => (
            <MatchCard key={`${match.home}-${match.away}-${i}`} match={match} />
          ))}
        </div>
      </div>
    </section>
  );
}
