"use client";

import { useState, useEffect } from "react";
import type { FtnPrice, Match } from "./data";
import { buildKiwiUrl, buildTicketUrl, cheapestHotelPrice, ftnPriceEur, ticketWithFees, tripTotal } from "./data";
import { planUrl } from "@/lib/inquiry";

function Stars({ n }: { n: number }) {
  return (
    <span style={{ color: "#D8B35A", fontSize: "0.6rem", letterSpacing: "1px" }}>
      {"★".repeat(n)}{"☆".repeat(5 - n)}
    </span>
  );
}

export function Badge({ src, abbr, color, size = 44 }: { src: string; abbr: string; color: string; size?: number }) {
  const [err, setErr] = useState(false);
  const imgSize = Math.round(size * 0.64);
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: color + "18", border: `1.5px solid ${color}44`,
      display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0, overflow: "hidden",
    }}>
      {!err ? (
        <img src={src} alt={abbr} width={imgSize} height={imgSize}
          style={{ objectFit: "contain", display: "block" }}
          onError={() => setErr(true)}
        />
      ) : (
        <span style={{ fontFamily: "var(--font-antonio)", fontSize: size * 0.24 + "px", fontWeight: 700, color }}>
          {abbr}
        </span>
      )}
    </div>
  );
}

const AXA_URL = "https://www.tkqlhce.com/click-101856071-15851439";
const AXA_PIXEL = "https://www.ftjcfx.com/image-101856071-15851439";

type Tab = "hotel" | "let" | "listok" | "poistenie";

type FtnEvent = {
  id: number;
  name: string;
  date: string;
  min_price: FtnPrice;
  link: string;
};

export default function MatchCard({ match }: { match: Match }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("hotel");
  const [ftnEvents, setFtnEvents] = useState<FtnEvent[] | null>(null);
  const [ftnLoading, setFtnLoading] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    if (tab !== "listok" || ftnEvents !== null) return;
    setFtnLoading(true);
    fetch(`/api/tickets?home=${encodeURIComponent(match.home)}&away=${encodeURIComponent(match.away)}&date=${match.dateISO}`)
      .then((r) => r.json())
      .then((data) => {
        const events: FtnEvent[] = Array.isArray(data?.events) ? data.events : (Array.isArray(data) ? data : []);
        setFtnEvents(events);
      })
      .catch(() => setFtnEvents([]))
      .finally(() => setFtnLoading(false));
  }, [tab, ftnEvents, match.home, match.away, match.dateISO]);

  const isBus = match.transportType === "bus";
  const flightUrl = match.transportUrl ?? buildKiwiUrl(match.kiwiCity, match.dateISO, match.returnDaysAfter, match.departDaysBefore);
  const ticketUrl = buildTicketUrl(match.home, match.away);
  const cheapestHotel = cheapestHotelPrice(match);
  const livePrices = (ftnEvents ?? []).slice(0, 4).map((ev) => ftnPriceEur(ev.min_price)).filter((p) => p > 0);
  const ticketPrice = ticketWithFees(livePrices.length > 0 ? Math.min(...livePrices) : match.ticketFrom);
  const groundPrice = (match.groundConnection?.price ?? 0) + (match.groundConnection?.returnPrice ?? 0);
  const busPrice = match.flightFrom + (match.returnBus?.price ?? 0);
  const total = tripTotal(match, ticketPrice);

  return (
    <>
      {/* ── CARD ── */}
      <div
        onClick={() => { setOpen(true); setTab("hotel"); }}
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          overflow: "hidden",
          boxShadow: match.isCL ? "0 2px 20px rgba(11,29,90,0.18)" : "0 2px 16px rgba(0,0,0,0.06)",
          border: match.isCL ? "1px solid #1E3A8A33" : "1px solid transparent",
          cursor: "pointer",
          transition: "transform 0.22s ease, box-shadow 0.22s ease",
        }}
        onMouseEnter={(e) => {
          const el = e.currentTarget as HTMLElement;
          el.style.transform = "translateY(-4px)";
          el.style.boxShadow = "0 12px 40px rgba(0,0,0,0.13)";
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget as HTMLElement;
          el.style.transform = "translateY(0)";
          el.style.boxShadow = "0 2px 16px rgba(0,0,0,0.06)";
        }}
      >
        {/* Stadium image */}
        <div style={{
          height: "160px",
          backgroundImage: "url(/stadium.avif)",
          backgroundSize: "cover",
          backgroundPosition: "center 40%",
          position: "relative",
        }}>
          <div style={{
            position: "absolute", inset: 0,
            background: match.isCL
              ? "linear-gradient(135deg, #0B1D5A99 0%, #0B1D5A22 55%, #1E3A8A55 100%)"
              : `linear-gradient(135deg, ${match.homeCl}55 0%, transparent 55%, ${match.awayCl}33 100%)`,
          }} />
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(to top, rgba(0,0,0,0.60) 0%, transparent 55%)",
          }} />
          <div style={{
            position: "absolute", top: "12px", left: "14px",
            fontFamily: "var(--font-antonio)", fontSize: "0.72rem", letterSpacing: "0.09em",
            textTransform: "uppercase",
            color: match.isCL ? "#A8C4FF" : "#D8B35A",
            background: match.isCL ? "linear-gradient(135deg, #0B1D5A, #1E3A8A)" : "rgba(8,11,13,0.72)",
            backdropFilter: "blur(4px)",
            borderRadius: "5px", padding: "3px 9px",
            display: "flex", alignItems: "center", gap: "5px",
          }}>{match.isCL && <span style={{ fontSize: "0.55rem" }}>★</span>}{match.league}</div>
          <div style={{
            position: "absolute", bottom: "10px", right: "12px",
            fontFamily: "var(--font-geist)", fontSize: "0.6rem",
            color: "rgba(255,255,255,0.72)",
          }}>{match.date} · {match.time}</div>
        </div>

        {/* Content */}
        <div style={{ padding: "18px 20px 20px" }}>
          <div style={{
            fontFamily: "var(--font-geist)", fontSize: "0.64rem",
            color: "#9E8B68", marginBottom: "14px",
          }}>
            {match.stadium} · {match.city}
          </div>

          <div style={{
            display: "grid", gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center", gap: "8px", marginBottom: "16px",
          }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
              <Badge src={match.homeBadge} abbr={match.homeAbbr} color={match.homeCl} size={48} />
              <div style={{
                fontFamily: "var(--font-antonio)", fontSize: "0.86rem", fontWeight: 700,
                color: "#1A1208", textTransform: "uppercase", textAlign: "center", lineHeight: 1.15,
              }}>{match.home}</div>
            </div>
            <div style={{ fontFamily: "var(--font-antonio)", fontSize: "0.74rem", color: "#C0B090", letterSpacing: "0.1em" }}>VS</div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
              <Badge src={match.awayBadge} abbr={match.awayAbbr} color={match.awayCl} size={48} />
              <div style={{
                fontFamily: "var(--font-antonio)", fontSize: "0.86rem", fontWeight: 700,
                color: "#1A1208", textTransform: "uppercase", textAlign: "center", lineHeight: 1.15,
              }}>{match.away}</div>
            </div>
          </div>

          <div style={{
            borderTop: "1px solid #EBE6DA", paddingTop: "14px",
            display: "flex", alignItems: "flex-end", justifyContent: "space-between",
          }}>
            <div>
              <div style={{
                fontFamily: "var(--font-antonio)", fontSize: "0.72rem", letterSpacing: "0.1em",
                color: "#8C7A56", textTransform: "uppercase", marginBottom: "4px",
              }}>od osoby</div>
              <div style={{
                fontFamily: "var(--font-antonio)", fontSize: "1.8rem",
                fontWeight: 700, color: match.isCL ? "#1E3A8A" : "#D8B35A", lineHeight: 1,
              }}>€{total}</div>
              <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.55rem", color: "#9E8B68", marginTop: "3px" }}>
                {isBus ? "bus tam aj späť" : "let"} + 3 noci + vstupenka
              </div>
            </div>
            <div style={{
              fontFamily: "var(--font-antonio)", fontSize: "0.88rem", letterSpacing: "0.06em",
              textTransform: "uppercase", color: match.isCL ? "#1E3A8A" : "#D8B35A",
              border: `1px solid ${match.isCL ? "#1E3A8A" : "#D8B35A"}`, padding: "7px 14px", borderRadius: "7px",
            }}>
              Mám záujem →
            </div>
          </div>
        </div>
      </div>

      {/* ── MODAL (cream/white) ── */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: "fixed", inset: 0, zIndex: 1000,
            background: "rgba(26,18,8,0.55)", backdropFilter: "blur(10px)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: "20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#F4F1EA", borderRadius: "20px",
              width: "100%", maxWidth: "560px",
              maxHeight: "90vh", display: "flex", flexDirection: "column",
              boxShadow: "0 40px 100px rgba(0,0,0,0.25)",
              overflow: "hidden",
            }}
          >
            {/* Modal header */}
            <div style={{
              padding: "0 24px 18px", flexShrink: 0,
              background: match.isCL ? "#0B1230" : "#1A1208", position: "relative",
            }}>
              {/* Team color strip */}
              <div style={{
                position: "absolute", top: 0, left: 0, right: 0, height: "3px",
                background: match.isCL ? "linear-gradient(90deg, #0B1D5A, #1E3A8A, #A8C4FF)" : `linear-gradient(90deg, ${match.homeCl}, ${match.awayCl})`,
              }} />
              <div style={{ paddingTop: "20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1, minWidth: 0 }}>
                  <Badge src={match.homeBadge} abbr={match.homeAbbr} color={match.homeCl} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: "var(--font-antonio)", fontSize: "0.72rem", letterSpacing: "0.1em", color: match.isCL ? "#7B9EFF" : "#8C7A56", textTransform: "uppercase", marginBottom: "4px", display: "flex", alignItems: "center", gap: "5px" }}>
                      {match.isCL && <span>★</span>}{match.league} · {match.date}
                    </div>
                    <div style={{ fontFamily: "var(--font-antonio)", fontSize: "1.38rem", fontWeight: 700, color: "#eef0f6", textTransform: "uppercase", lineHeight: 1.1 }}>
                      {match.home} <span style={{ color: "#4a3820" }}>vs</span> {match.away}
                    </div>
                    <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.66rem", color: "#8C7A56", marginTop: "4px" }}>
                      {match.stadium} · {match.city}
                    </div>
                  </div>
                  <Badge src={match.awayBadge} abbr={match.awayAbbr} color={match.awayCl} />
                </div>
                <button
                  onClick={() => setOpen(false)}
                  style={{
                    background: "#2a1e0e", border: "1px solid #3a2e1a", color: "#8C7A56",
                    borderRadius: "8px", width: "30px", height: "30px", cursor: "pointer",
                    fontSize: "0.85rem", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}
                >✕</button>
              </div>

              {/* Tabs */}
              <div style={{ display: "flex", gap: "4px", marginTop: "16px" }}>
                {([
                  { key: "hotel", label: "Ubytovanie" },
                  { key: "let", label: isBus ? "Autobus" : "Let" },
                  { key: "listok", label: "Vstupenka" },
                  { key: "poistenie", label: "Poistenie", badge: "-50%" },
                ] as { key: Tab; label: string; badge?: string }[]).map(({ key, label, badge }) => (
                  <button
                    key={key}
                    onClick={() => setTab(key)}
                    style={{
                      fontFamily: "var(--font-antonio)", fontSize: "0.86rem", letterSpacing: "0.1em",
                      padding: "7px 14px", borderRadius: "6px", cursor: "pointer",
                      border: tab === key ? "1px solid #D8B35A88" : "1px solid #3a2e1a",
                      background: tab === key ? "#D8B35A20" : "transparent",
                      color: tab === key ? "#D8B35A" : "#8C7A56",
                      transition: "all 0.15s", position: "relative",
                    }}
                  >
                    {label}
                    {badge && (
                      <span style={{
                        position: "absolute", top: "-7px", right: "-6px",
                        background: "#16a34a", color: "#fff",
                        fontFamily: "var(--font-antonio)", fontSize: "0.72rem",
                        letterSpacing: "0.05em", padding: "1px 4px", borderRadius: "4px", lineHeight: 1.5,
                      }}>{badge}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab content */}
            <div style={{ overflowY: "auto", flex: 1, background: "#F4F1EA" }}>

              {/* HOTEL TAB */}
              {tab === "hotel" && (
                <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.68rem", color: "#8C7A56", marginBottom: "4px", paddingLeft: "4px" }}>
                    Hotely v meste · 3 noci
                  </div>
                  {match.hotels.map((hotel, i) => (
                    <a key={i} href={hotel.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                      <div
                        style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          padding: "14px 16px",
                          background: hotel.isHostel ? "#FFF8ED" : "#fff",
                          border: hotel.isHostel ? "1px solid #F59E0B55" : "1px solid #EBE6DA",
                          borderRadius: "10px", transition: "border-color 0.15s, box-shadow 0.15s", cursor: "pointer", gap: "12px",
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.borderColor = hotel.isHostel ? "#F59E0B" : "#D8B35A88";
                          (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.borderColor = hotel.isHostel ? "#F59E0B55" : "#EBE6DA";
                          (e.currentTarget as HTMLElement).style.boxShadow = "none";
                        }}
                      >
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                            {!hotel.isHostel && hotel.pricePerNight === cheapestHotel && (
                              <span style={{
                                fontFamily: "var(--font-antonio)", fontSize: "0.72rem", letterSpacing: "0.07em",
                                color: "#fff", background: "#D8B35A", padding: "2px 6px", borderRadius: "3px",
                              }}>NAJLACNEJŠÍ</span>
                            )}
                            {!hotel.isHostel && <Stars n={hotel.stars} />}
                          </div>
                          <div style={{ fontFamily: "var(--font-antonio)", fontSize: "1.08rem", fontWeight: 700, color: "#1A1208", lineHeight: 1.2 }}>
                            {hotel.name}
                          </div>
                          <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.62rem", color: "#9E8B68", marginTop: "4px" }}>
                            {hotel.distanceKm} km od centra
                          </div>
                          {hotel.isHostel && (
                            <div style={{
                              marginTop: "8px", background: "#FEF3C7", border: "1px solid #F59E0B55",
                              borderRadius: "5px", padding: "5px 10px",
                              fontFamily: "var(--font-antonio)", fontSize: "0.78rem",
                              letterSpacing: "0.06em", color: "#92400E", textTransform: "uppercase", lineHeight: 1.4,
                            }}>
                              ⚠️ ZDIEĽANÉ IZBY S CUDZÍMI ĽUĎMI — preto je cena taká nízka
                            </div>
                          )}
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <div style={{ fontFamily: "var(--font-antonio)", fontSize: "1.32rem", fontWeight: 700, color: hotel.isHostel ? "#D97706" : (!hotel.isHostel && hotel.pricePerNight === cheapestHotel ? "#D8B35A" : "#1A1208") }}>
                            €{hotel.pricePerNight * 3}
                          </div>
                          <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.58rem", color: "#9E8B68" }}>3 noci (€{hotel.pricePerNight}/noc)</div>
                          <div style={{ fontFamily: "var(--font-antonio)", fontSize: "0.78rem", color: "#D8B35A", marginTop: "6px", letterSpacing: "0.1em" }}>
                            Rezervovať →
                          </div>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}

              {/* LET TAB */}
              {tab === "let" && (
                <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  {match.groundConnection && (
                    <div style={{
                      display: "flex", alignItems: "center", gap: "8px",
                      background: "#FBF3DC", border: "1px solid #D8B35A55", borderRadius: "8px",
                      padding: "9px 12px", marginBottom: "2px",
                    }}>
                      <span style={{ fontSize: "0.85rem" }}>✈️→🚌</span>
                      <span style={{ fontFamily: "var(--font-geist)", fontSize: "0.66rem", color: "#8C6A1F", lineHeight: 1.4 }}>
                        Bez prestupu v lietadle — priamy let do {match.flightCity}, odtiaľ autobus do {match.city}.
                      </span>
                    </div>
                  )}
                  {isBus && !match.groundConnection && (
                    <div style={{
                      display: "flex", alignItems: "center", gap: "8px",
                      background: "#FBF3DC", border: "1px solid #D8B35A55", borderRadius: "8px",
                      padding: "9px 12px", marginBottom: "2px",
                    }}>
                      <span style={{ fontSize: "0.85rem" }}>🚌</span>
                      <span style={{ fontFamily: "var(--font-geist)", fontSize: "0.66rem", color: "#8C6A1F", lineHeight: 1.4 }}>
                        {match.busTransfers
                          ? `Bez lietadla — diaľkový autobus z Bratislavy do ${match.city} (${match.busDuration}, ${match.busTransfers}× prestup).`
                          : `Bez lietadla — priamy diaľkový autobus z Bratislavy až do ${match.city} (${match.busDuration}), bez prestupu.`}
                      </span>
                    </div>
                  )}
                  <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.68rem", color: "#8C7A56", marginBottom: "4px", paddingLeft: "4px" }}>
                    {match.groundConnection
                      ? `1. Priamy let z Bratislavy · spiatočný`
                      : (isBus ? `Autobus tam a späť · spolu od €${busPrice} · dostatočná rezerva pred zápasom` : `Let z Bratislavy · spiatočný · ${match.departDaysBefore === 2 ? "2 dni" : "deň"} pred zápasom`)}
                  </div>
                  {(isBus ? [
                    { airline: match.busProvider ?? "FlixBus", badge: "TAM", desc: `BTS → ${match.city} · ${match.busDuration} · ${match.busTransfers ? `s prestupom (${match.busTransfers}×)` : "bez prestupu"}`, price: match.flightFrom },
                    ...(match.returnBus ? [{
                      airline: match.busProvider ?? "FlixBus", badge: "SPÄŤ",
                      desc: `${match.city} → BTS · ${match.returnBus.duration} · ${match.returnBus.transfers ? `s prestupom (${match.returnBus.transfers}×)` : "bez prestupu"}`,
                      price: match.returnBus.price,
                    }] : []),
                  ] : [
                    { airline: "Priamy let · Kiwi.com", badge: "NAJLACNEJŠÍ", desc: `BTS → ${match.flightCity ?? match.city} · spiatočný · časy a dopravcu uvidíš na Kiwi`, price: match.flightFrom },
                  ]).map((flight, i) => (
                    <a key={i} href={flightUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                      <div
                        style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          padding: "14px 16px", background: "#fff",
                          border: "1px solid #EBE6DA", borderRadius: "10px",
                          transition: "border-color 0.15s, box-shadow 0.15s", cursor: "pointer", gap: "12px",
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.borderColor = "#D8B35A88";
                          (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.borderColor = "#EBE6DA";
                          (e.currentTarget as HTMLElement).style.boxShadow = "none";
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <span style={{
                            fontFamily: "var(--font-antonio)", fontSize: "0.72rem", letterSpacing: "0.07em",
                            color: "#fff", background: "#D8B35A", padding: "2px 6px", borderRadius: "3px",
                            display: "inline-block", marginBottom: "6px",
                          }}>{flight.badge}</span>
                          <div style={{ fontFamily: "var(--font-antonio)", fontSize: "1.08rem", fontWeight: 700, color: "#1A1208" }}>
                            {flight.airline}
                          </div>
                          <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.62rem", color: "#9E8B68", marginTop: "4px" }}>
                            {flight.desc}
                          </div>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <div style={{ fontFamily: "var(--font-antonio)", fontSize: "1.32rem", fontWeight: 700, color: "#D8B35A" }}>
                            od €{flight.price}
                          </div>
                          <div style={{ fontFamily: "var(--font-antonio)", fontSize: "0.78rem", color: "#D8B35A", marginTop: "6px", letterSpacing: "0.1em" }}>
                            Hľadať →
                          </div>
                        </div>
                      </div>
                    </a>
                  ))}

                  {match.groundConnection && (
                    <>
                      <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.68rem", color: "#8C7A56", margin: "10px 0 4px", paddingLeft: "4px" }}>
                        2. Autobus {match.groundConnection.fromCity} ⇄ {match.groundConnection.toCity} · {match.groundConnection.returnPrice != null ? "tam aj späť" : "cena za jednu cestu"}
                      </div>
                      <a href={match.groundConnection.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                        <div style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          padding: "14px 16px", background: "#fff",
                          border: "1px solid #EBE6DA", borderRadius: "10px",
                          transition: "border-color 0.15s, box-shadow 0.15s", cursor: "pointer", gap: "12px",
                        }}
                          onMouseEnter={(e) => {
                            (e.currentTarget as HTMLElement).style.borderColor = "#D8B35A88";
                            (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)";
                          }}
                          onMouseLeave={(e) => {
                            (e.currentTarget as HTMLElement).style.borderColor = "#EBE6DA";
                            (e.currentTarget as HTMLElement).style.boxShadow = "none";
                          }}
                        >
                          <div style={{ flex: 1 }}>
                            <div style={{ fontFamily: "var(--font-antonio)", fontSize: "1.08rem", fontWeight: 700, color: "#1A1208" }}>
                              {match.groundConnection.provider}
                            </div>
                            <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.62rem", color: "#9E8B68", marginTop: "4px" }}>
                              {match.groundConnection.fromCity} → {match.groundConnection.toCity} · ~{match.groundConnection.duration} · {match.groundConnection.transfers ? `s prestupom (${match.groundConnection.transfers}×)` : "priamy spoj"}
                            </div>
                          </div>
                          <div style={{ textAlign: "right", flexShrink: 0 }}>
                            <div style={{ fontFamily: "var(--font-antonio)", fontSize: "1.32rem", fontWeight: 700, color: "#1A1208" }}>
                              od €{match.groundConnection.price}
                            </div>
                            {match.groundConnection.returnPrice != null && (
                              <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.6rem", color: "#9E8B68", marginTop: "2px" }}>
                                + späť €{match.groundConnection.returnPrice}
                              </div>
                            )}
                            <div style={{ fontFamily: "var(--font-antonio)", fontSize: "0.78rem", color: "#D8B35A", marginTop: "6px", letterSpacing: "0.1em" }}>
                              Hľadať →
                            </div>
                          </div>
                        </div>
                      </a>
                    </>
                  )}
                </div>
              )}

              {/* LISTOK TAB */}
              {tab === "listok" && (
                <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.68rem", color: "#8C7A56", marginBottom: "4px", paddingLeft: "4px" }}>
                    Vstupenky — Football Ticket Net · {match.date} · ceny vrátane poplatkov
                  </div>

                  {ftnLoading && (
                    <div style={{ textAlign: "center", padding: "30px", fontFamily: "var(--font-antonio)", fontSize: "0.84rem", color: "#9E8B68", letterSpacing: "0.1em" }}>
                      Hľadám vstupenky...
                    </div>
                  )}

                  {!ftnLoading && ftnEvents && ftnEvents.length > 0 && ftnEvents.slice(0, 4).map((ev, i) => (
                    <a key={ev.id} href={ev.link} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                      <div
                        style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          padding: "14px 16px", background: "#fff",
                          border: "1px solid #EBE6DA", borderRadius: "10px",
                          transition: "border-color 0.15s, box-shadow 0.15s", cursor: "pointer", gap: "12px",
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.borderColor = "#D8B35A88";
                          (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.borderColor = "#EBE6DA";
                          (e.currentTarget as HTMLElement).style.boxShadow = "none";
                        }}
                      >
                        <div style={{ flex: 1, minWidth: 0 }}>
                          {i === 0 && (
                            <span style={{
                              fontFamily: "var(--font-antonio)", fontSize: "0.72rem", letterSpacing: "0.07em",
                              color: "#fff", background: "#D8B35A", padding: "2px 6px", borderRadius: "3px",
                              display: "inline-block", marginBottom: "6px",
                            }}>NAJLACNEJŠÍ</span>
                          )}
                          <div style={{ fontFamily: "var(--font-antonio)", fontSize: "1.08rem", fontWeight: 700, color: "#1A1208", lineHeight: 1.2 }}>
                            Football Ticket Net
                          </div>
                          <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.62rem", color: "#9E8B68", marginTop: "4px" }}>
                            {ev.name} · {ev.date}
                          </div>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <div style={{ fontFamily: "var(--font-antonio)", fontSize: "1.32rem", fontWeight: 700, color: i === 0 ? "#D8B35A" : "#1A1208" }}>
                            od €{ticketWithFees(ftnPriceEur(ev.min_price))}
                          </div>
                          <div style={{ fontFamily: "var(--font-antonio)", fontSize: "0.78rem", color: "#D8B35A", marginTop: "6px", letterSpacing: "0.1em" }}>
                            Kúpiť →
                          </div>
                        </div>
                      </div>
                    </a>
                  ))}

                  {!ftnLoading && ftnEvents && ftnEvents.length === 0 && (
                    <a href={ticketUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                      <div
                        style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          padding: "20px 18px", background: "#fff",
                          border: "1px solid #EBE6DA", borderRadius: "10px", cursor: "pointer",
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.borderColor = "#D8B35A88";
                          (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.borderColor = "#EBE6DA";
                          (e.currentTarget as HTMLElement).style.boxShadow = "none";
                        }}
                      >
                        <div>
                          <div style={{ fontFamily: "var(--font-antonio)", fontSize: "1.08rem", fontWeight: 700, color: "#1A1208", marginBottom: "6px" }}>
                            Football Ticket Net — {match.home} vs {match.away}
                          </div>
                          <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.62rem", color: "#9E8B68" }}>
                            {match.stadium} · {match.date} · {match.time}
                          </div>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <div style={{ fontFamily: "var(--font-antonio)", fontSize: "1.32rem", fontWeight: 700, color: "#D8B35A" }}>
                            od €{ticketWithFees(match.ticketFrom)}
                          </div>
                          <div style={{ fontFamily: "var(--font-antonio)", fontSize: "0.78rem", color: "#D8B35A", marginTop: "6px", letterSpacing: "0.1em" }}>
                            Kúpiť →
                          </div>
                        </div>
                      </div>
                    </a>
                  )}
                </div>
              )}

              {/* POISTENIE TAB */}
              {tab === "poistenie" && (
                <div style={{ padding: "14px 18px" }}>
                  <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.68rem", color: "#8C7A56", marginBottom: "12px", paddingLeft: "4px" }}>
                    Cestovné poistenie na výlet · AXA Assistance
                  </div>
                  <a href={AXA_URL} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                    <div
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        padding: "20px 18px", background: "#fff",
                        border: "1px solid #EBE6DA", borderRadius: "10px",
                        transition: "border-color 0.15s, box-shadow 0.15s", cursor: "pointer",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.borderColor = "#D8B35A88";
                        (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.borderColor = "#EBE6DA";
                        (e.currentTarget as HTMLElement).style.boxShadow = "none";
                      }}
                    >
                      <div>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#DCFCE7", border: "1px solid #16a34a44", borderRadius: "4px", padding: "2px 8px", marginBottom: "8px" }}>
                          <span style={{ fontFamily: "var(--font-antonio)", fontSize: "0.72rem", letterSpacing: "0.07em", color: "#16a34a" }}>50% ZĽAVA</span>
                        </div>
                        <div style={{ fontFamily: "var(--font-antonio)", fontSize: "1.08rem", fontWeight: 700, color: "#1A1208", marginBottom: "6px" }}>
                          AXA Assistance — Cestovné poistenie SK
                        </div>
                        <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.62rem", color: "#9E8B68" }}>
                          Krytie počas celého výletu · úraz, storno, batožina
                        </div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div style={{ fontFamily: "var(--font-antonio)", fontSize: "0.78rem", color: "#D8B35A", letterSpacing: "0.1em" }}>
                          Zistiť cenu →
                        </div>
                      </div>
                    </div>
                  </a>
                  <img src={AXA_PIXEL} width="1" height="1" style={{ border: 0, display: "block" }} alt="" />
                </div>
              )}
            </div>

            {/* Plán cesty */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: "14px",
              padding: "12px 18px", flexShrink: 0, background: "#fff", borderTop: "1px solid #EBE6DA",
            }}>
              <p style={{ fontFamily: "var(--font-geist)", fontSize: "0.8rem", lineHeight: 1.45, color: "#5F5642" }}>
                Cestu sme ti našli zadarmo. Chceš k nej aj mapu, spoje a časy?
              </p>
              <a
                href={planUrl(`${match.home} vs ${match.away}, ${match.date}`)}
                target="_blank" rel="noopener noreferrer"
                style={{
                  fontFamily: "var(--font-antonio)", fontSize: "1rem", letterSpacing: "0.04em", whiteSpace: "nowrap",
                  textDecoration: "none", color: "#15110A", background: "#D8AE3C", padding: "10px 15px 8px", borderRadius: "8px",
                }}
              >
                Plán za 30 €
              </a>
            </div>

            {/* Footer */}
            <div style={{
              padding: "14px 18px 18px", borderTop: "1px solid #EBE6DA", flexShrink: 0,
              background: "#F4F1EA",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <div>
                <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.58rem", color: "#9E8B68", marginBottom: "2px" }}>Celkovo od / na osobu</div>
                <div style={{ fontFamily: "var(--font-antonio)", fontSize: "1.8rem", fontWeight: 700, color: match.isCL ? "#1E3A8A" : "#D8B35A" }}>€{total}</div>
                <div style={{ fontFamily: "var(--font-geist)", fontSize: "0.48rem", color: "#C0B090", marginTop: "2px" }}>
                  {isBus ? (match.returnBus ? `bus tam €${match.flightFrom} + späť €${match.returnBus.price}` : `bus €${match.flightFrom}`) : `let €${match.flightFrom}`}{match.groundConnection ? ` + bus €${groundPrice}` : ""} + 3 noci €{cheapestHotel * 3} + vstupenka €{ticketPrice}
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                style={{
                  fontFamily: "var(--font-antonio)", fontSize: "0.86rem", letterSpacing: "0.06em",
                  padding: "10px 20px", background: "#fff", border: "1px solid #DDD7C8",
                  color: "#9E8B68", borderRadius: "8px", cursor: "pointer", textTransform: "uppercase",
                }}
              >Zavrieť</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
