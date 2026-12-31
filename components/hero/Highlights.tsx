"use client";

import { MATCHES, tripTotal } from "@/components/matches/data";
import { Badge } from "@/components/matches/MatchCard";
import type { SearchFilter } from "./HeroUI";
import s from "./Highlights.module.css";

// Vybrané zápasy sa označujú cez `featured` v data.ts.
const POPULAR = MATCHES.filter(m => m.featured).sort((a, b) => a.dateISO.localeCompare(b.dateISO));

const REASONS = [
  { title: "Jedna cena za všetko", desc: "Doprava, 3 noci v hoteli aj vstupenka spočítané vopred, vrátane poplatkov." },
  { title: "Odchod z Bratislavy", desc: "Priamy let alebo autobus, tam aj späť. Žiadne prestupovanie medzi letiskami." },
  { title: "Hotely s hodnotením 8,0 a viac", desc: "Vlastná izba s vlastnou kúpeľňou, overená na Booking.com." },
  { title: "Nájdeme aj iný zápas", desc: "Nie je v ponuke? Napíš nám ho a do 24 hodín ti pošleme najlacnejšiu cestu, akú nájdeme." },
];

export default function Highlights({ onSelect }: { onSelect: (filter: SearchFilter) => void }) {
  return (
    <section className={s.section}>
      <div className={s.grid}>
        <div className={s.card}>
          <div className={s.head}>
            <h2 className={s.title}>Najpopulárnejšie zápasy</h2>
            <span className={s.badge}>Najlepšie zápasy</span>
          </div>
          <ul className={s.list}>
            {POPULAR.map((m) => (
              <li key={`${m.home}-${m.away}`}>
                <button type="button" className={s.match} onClick={() => onSelect({ city: "", team: m.home, date: m.date })}>
                  <span className={s.crests}>
                    <Badge src={m.homeBadge} abbr={m.homeAbbr} color={m.homeCl} size={30} />
                    <Badge src={m.awayBadge} abbr={m.awayAbbr} color={m.awayCl} size={30} />
                  </span>
                  <span className={s.info}>
                    <span className={s.teams}>{m.home} vs {m.away}</span>
                    <span className={s.meta} style={{ display: "block" }}>{m.date} · {m.time} · {m.city}</span>
                  </span>
                  <span className={s.price}><small>od</small> €{tripTotal(m)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.card}>
          <div className={s.head}>
            <h2 className={s.title}>Prečo cestovať s nami</h2>
          </div>
          <ul className={s.list}>
            {REASONS.map(({ title, desc }) => (
              <li key={title} className={s.reason}>
                <h3>{title}</h3>
                <p>{desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
