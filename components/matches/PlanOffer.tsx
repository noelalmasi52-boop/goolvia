import { planUrl } from "@/lib/inquiry";
import s from "./PlanOffer.module.css";

const FREE = [
  "Najlacnejší let alebo autobus z Bratislavy, hotel aj vstupenka",
  "Cena spočítaná vopred, aj s poplatkami",
  "Odkazy, kde si všetko kúpiš priamo u predajcu",
];

const PLAN = [
  "Mapa celej trasy od dverí na štadión a späť",
  "Ktorý spoj, kedy a odkiaľ ide a kde vystúpiť",
  "Čo si vybaviť vopred, napríklad check-in a doklady",
  "Platíš za plán, nie za osobu",
];

export default function PlanOffer() {
  return (
    <section id="plan-cesty" className={s.section}>
      <div className={s.grid}>
        <div className={s.free}>
          <p className={s.price}>Zadarmo</p>
          <h2 className={s.title}>Nájdeme ti cestu na zápas</h2>
          <ul className={s.list}>{FREE.map(t => <li key={t}>{t}</li>)}</ul>
          <a href="#zapasy" className={s.outline}>Vybrať zápas</a>
        </div>
        <div className={s.plan}>
          <p className={s.price}>30 €</p>
          <h2 className={s.title}>Napíšeme ti celý plán</h2>
          <ul className={s.list}>{PLAN.map(t => <li key={t}>{t}</li>)}</ul>
          <a href={planUrl()} target="_blank" rel="noopener noreferrer" className={s.solid}>Chcem plán za 30 €</a>
        </div>
      </div>
    </section>
  );
}
