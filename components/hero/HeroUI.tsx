"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import MobileNavMenu from "@/components/layout/MobileNavMenu";
import { LEAGUES, MATCHES } from "@/components/matches/data";
import { PLAY_EVENT } from "./Explainer";
import s from "./Hero.module.css";

const NAV_LINKS = [
  { label: "O nás",           href: "/o-nas" },
  { label: "Ponuky",          href: "/#zapasy" },
  { label: "Vstupenky",       href: "/vstupenky" },
  { label: "Kontakt",         href: "/kontakt" },
];

// Garancia vstupeniek: footballticketnet.com/guarantee. Ubytovanie: Booking.com, hodnotenie 8.0+.
const TRUST = ["100% garancia vstupeniek", "Overené ubytovanie", "Podpora v slovenčine"];

type OptionGroup = { title?: string; options: string[] };

const CITY_OPTIONS: OptionGroup[] = [
  { options: Array.from(new Set(MATCHES.map(m => m.city))).sort() },
];

const TEAM_OPTIONS: OptionGroup[] = [
  { title: "Súťaže", options: LEAGUES.filter(l => MATCHES.some(m => m.league.includes(l))) },
  { title: "Tímy", options: Array.from(new Set(MATCHES.flatMap(m => [m.home, m.away]))).sort((a, b) => a.localeCompare(b, "sk")) },
];

// Zoradené podľa dateISO, aby januárové zápasy nasledovali po decembrových.
const DATE_OPTIONS: OptionGroup[] = [
  { options: Array.from(new Set([...MATCHES].sort((a, b) => a.dateISO.localeCompare(b.dateISO)).map(m => m.date))) },
];

// team = súťaž alebo tím
export type SearchFilter = { city: string; team: string; date: string };

type Props = { onSearch?: (filter: SearchFilter) => void };

const iconProps = {
  width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true,
} as const;

const PinIcon = <svg {...iconProps}><path d="M12 22s8-7.2 8-13a8 8 0 1 0-16 0c0 5.8 8 13 8 13z" /><circle cx="12" cy="9" r="3" /></svg>;
const BallIcon = <svg {...iconProps}><circle cx="12" cy="12" r="10" /><path d="M12 7.500l4.3 3.1-1.6 5H9.300l-1.6-5z" /><path d="M12 7.500V2.200M16.3 10.600l5-1.600M14.7 15.600l3.1 4.300M9.3 15.600l-3.1 4.300M7.7 10.600l-5-1.6" /></svg>;
const CalendarIcon = <svg {...iconProps}><rect x="3" y="4.5" width="18" height="17" rx="2" /><path d="M3 10h18M8 2.500v4M16 2.500v4" /></svg>;

function SearchDropdown({ label, icon, groups, value, onChange, placeholder }: {
  label: string;
  icon: React.ReactNode;
  groups: OptionGroup[];
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const option = (opt: string) => (
    <button
      key={opt || "__all__"}
      type="button"
      role="option"
      aria-selected={opt === value}
      className={s.option}
      onClick={() => { onChange(opt); setOpen(false); }}
    >
      {opt || "Všetky"}
    </button>
  );

  return (
    <div ref={ref} className={s.field}>
      <button
        type="button"
        className={s.fieldButton}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
      >
        <span className={s.fieldText}>
          <span className={s.fieldLabel}>{icon}{label}</span>
          <span className={s.fieldValue}>{value || placeholder}</span>
        </span>
        <svg {...iconProps} width={16} height={16} className={s.chevron}><path d="M5 9l7 7 7-7" /></svg>
      </button>

      {open && (
        <div className={s.menu} role="listbox" aria-label={label}>
          {option("")}
          {groups.map((g, i) => (
            <div key={g.title ?? i}>
              {g.title && <div className={s.menuGroup}>{g.title}</div>}
              {g.options.map(option)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function playExplainer() {
  document.getElementById("ako-funguje-goolvia")?.scrollIntoView({ behavior: "smooth", block: "center" });
  window.dispatchEvent(new Event(PLAY_EVENT));
}

export default function HeroUI({ onSearch }: Props) {
  const [city, setCity] = useState("");
  const [team, setTeam] = useState("");
  const [date, setDate] = useState("");

  function handleSearch() {
    onSearch?.({ city, team, date });
    document.getElementById("zapasy")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <header className={s.hero}>
      <div className={s.scrim} />

      <div className={s.navWrap}>
        <nav className={`${s.container} ${s.nav}`}>
          <div className={s.brand}>
            <div className={s.burger}><MobileNavMenu links={NAV_LINKS} activeHref="/" /></div>
            <span className={s.logo}>GOOLVIA</span>
          </div>

          <div className={s.links}>
            {NAV_LINKS.map(({ label, href }) => (
              <Link key={label} href={href} className={s.link}>{label}</Link>
            ))}
          </div>

          <a
            href="#iny-zapas"
            className={s.cta}
            onClick={(e) => { e.preventDefault(); document.getElementById("iny-zapas")?.scrollIntoView({ behavior: "smooth" }); }}
          >
            Chcem iný zápas
          </a>
        </nav>
      </div>

      <div className={`${s.container} ${s.body}`}>
        <p className={s.tag}>Futbalové výlety</p>
        <h1 className={s.title}>
          <span>Zaži to</span>
          <span className={s.titleGold}>Naživo.</span>
        </h1>
        <p className={s.lead}>Nájdeme ti najlacnejšiu cestu na zápas, a to zadarmo. Let, hotel aj vstupenka na jednom mieste.</p>
        <ul className={s.trust}>
          {TRUST.map((t) => (
            <li key={t}><svg {...iconProps} width={12} height={12} strokeWidth={2.6}><path d="M3 13l6 6L21 5" /></svg>{t}</li>
          ))}
        </ul>
        <button type="button" className={s.how} onClick={playExplainer}>
          <svg width="11" height="12" viewBox="0 0 11 12" fill="currentColor" aria-hidden="true"><path d="M1 0L11 6L1 12Z" /></svg>
          Ako to funguje? Pozri za 40 sekúnd
        </button>
      </div>

      <div className={`${s.container} ${s.searchWrap}`}>
        <div className={s.search}>
          <SearchDropdown label="Mesto" icon={PinIcon} placeholder="Všetky mestá" groups={CITY_OPTIONS} value={city} onChange={setCity} />
          <SearchDropdown label="Zápas / súťaž" icon={BallIcon} placeholder="Vyberte ligu alebo tím" groups={TEAM_OPTIONS} value={team} onChange={setTeam} />
          <SearchDropdown label="Termín" icon={CalendarIcon} placeholder="Všetky termíny" groups={DATE_OPTIONS} value={date} onChange={setDate} />
          <button type="button" className={s.searchButton} onClick={handleSearch}>
            Hľadať zápasy
            <svg {...iconProps} width={16} height={16} strokeWidth={2}><path d="M4 12h16M13 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </header>
  );
}
