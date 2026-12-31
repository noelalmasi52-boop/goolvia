"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MATCHES, cheapestHotelPrice, ticketWithFees, transportTotal, tripTotal } from "@/components/matches/data";
import { inquiryLinks } from "@/lib/inquiry";
import s from "./Explainer.module.css";

// Ukážka používa skutočný zápas a jeho aktuálne ceny z data.ts.
const SAMPLE = MATCHES.find(m => m.home === "NAPOLI" && m.away === "INTER") ?? MATCHES[0];
const PLAN_URL = inquiryLinks({ subject: "Ahoj, mám záujem o plán cesty za 30 €.", fields: {} }).whatsapp;

const at = (seconds: number) => ({ animationDelay: `${seconds}s` });

/* ── 1: priveľa okien ── */
const WINDOWS = [
  { label: "Lety", x: 36, y: 40, r: -4 },
  { label: "Hotel", x: 306, y: 26, r: 3 },
  { label: "Vstupenky", x: 170, y: 128, r: -2 },
  { label: "Autobus z letiska", x: 28, y: 224, r: 4 },
  { label: "Metro na štadión", x: 316, y: 206, r: -3 },
  { label: "A čo cesta domov?", x: 176, y: 306, r: 2 },
];

function SceneTabs() {
  return (
    <>
      {WINDOWS.map((w, i) => (
        <g key={w.label} transform={`translate(${w.x} ${w.y}) rotate(${w.r})`}>
          <g className={s.drop} style={at(0.3 + i * 0.55)}>
            <rect width="256" height="112" rx="10" fill="#fbf8ef" stroke="#0d1116" strokeWidth="3" />
            <path d="M0 30V10A10 10 0 0 1 10 0H246A10 10 0 0 1 256 10V30Z" fill="#ddd3b8" />
            <circle cx="17" cy="15" r="4.5" fill="#a4946a" /><circle cx="32" cy="15" r="4.5" fill="#a4946a" /><circle cx="47" cy="15" r="4.5" fill="#a4946a" />
            <text x="18" y="66" className={s.sans} fontSize="25" fontWeight="600" fill="#17140d">{w.label}</text>
            <rect x="18" y="83" width="150" height="8" rx="4" fill="#e4dbc3" />
          </g>
        </g>
      ))}
    </>
  );
}

/* ── 2: za čo platíš navyše ── */
const PARTS = ["Vstupenka", "Hotel", "Doprava"];

function SceneExtra() {
  const column = (x: number, title: string, base: number) => (
    <>
      <text x={x + 105} y="424" textAnchor="middle" className={s.sans} fontSize="23" fill="#c9c6bd">{title}</text>
      {PARTS.map((p, i) => (
        <g key={p} className={s.rise} style={at(base + (2 - i) * 0.3)}>
          <rect x={x} y={180 + i * 72} width="210" height="66" rx="7" fill="#fbf8ef" />
          <text x={x + 105} y={222 + i * 72} textAnchor="middle" className={s.sans} fontSize="24" fontWeight="600" fill="#17140d">{p}</text>
        </g>
      ))}
    </>
  );
  return (
    <>
      {column(56, "Hotový zájazd", 0.3)}
      {column(334, "S Goolviou", 0.8)}
      <g className={s.drop} style={at(2)}>
        <rect x="56" y="56" width="210" height="118" rx="7" fill="#c2482f" />
        <text x="161" y="110" textAnchor="middle" className={s.sans} fontSize="24" fontWeight="600" fill="#fff">Práca okolo</text>
        <text x="161" y="141" textAnchor="middle" className={s.sans} fontSize="22" fill="#ffe2da">platíš navyše</text>
      </g>
      <g className={s.fade} style={at(3)}>
        <path d="M334 174H544" stroke="#d8ae3c" strokeWidth="4" strokeDasharray="10 8" />
        <text x="439" y="150" textAnchor="middle" className={s.display} fontSize="36" fill="#e3bb55">Tu končí cena</text>
      </g>
    </>
  );
}

/* ── 3: účet so skutočnými cenami ── */
const ROWS = [
  { label: SAMPLE.transportType === "bus" ? "Autobus tam a späť" : "Let tam a späť", price: transportTotal(SAMPLE) },
  { label: "3 noci v hoteli", price: cheapestHotelPrice(SAMPLE) * 3 },
  { label: "Vstupenka", price: ticketWithFees(SAMPLE.ticketFrom) },
];

function SceneBill() {
  return (
    <g transform="translate(95 18)">
      <g className={s.rise}>
        <path d="M0 0H410V404L389 390L368 404L347 390L326 404L305 390L284 404L263 390L242 404L221 390L200 404L179 390L158 404L137 390L116 404L95 390L74 404L53 390L32 404L16 393L0 404Z" fill="#fbf8ef" />
        <text x="30" y="60" className={s.display} fontSize="38" fill="#17140d">{SAMPLE.home} vs {SAMPLE.away}</text>
        <text x="30" y="92" className={s.sans} fontSize="22" fill="#6f6550">{SAMPLE.date}, z Bratislavy, 1 osoba</text>
        <path d="M30 116H380" stroke="#d9cfb4" strokeWidth="2" />
      </g>
      {ROWS.map((r, i) => (
        <g key={r.label} className={s.fade} style={at(1 + i * 0.8)}>
          <text x="30" y={160 + i * 48} className={s.sans} fontSize="24" fill="#17140d">{r.label}</text>
          <text x="380" y={160 + i * 48} textAnchor="end" className={s.sans} fontSize="24" fontWeight="600" fill="#17140d">{r.price} €</text>
        </g>
      ))}
      <g className={s.fade} style={at(3.5)}>
        <path d="M30 284H380" stroke="#17140d" strokeWidth="3" />
        <text x="30" y="350" className={s.display} fontSize="40" fill="#17140d">Spolu od</text>
        <text x="380" y="356" textAnchor="end" className={s.display} fontSize="72" fill="#a87a14">{tripTotal(SAMPLE)} €</text>
      </g>
    </g>
  );
}

/* ── 4: mapa Neapola (poloha bodov zodpovedá skutočnosti, tvar je zjednodušený) ── */
const STEPS = [
  "Autobus 61 na letisko Bratislava",
  "Priamy let do Neapola",
  "Alibus z letiska do centra",
  "Pešo do hotela",
  "Metro 2 na Campi Flegrei",
  "Pešo na štadión",
  "A tou istou cestou domov",
];
const STEP = 1.2;

function Pin({ x, y, label, delay, anchor = "start", dx = 17, dy = 8 }: {
  x: number; y: number; label: string; delay: number; anchor?: "start" | "middle" | "end"; dx?: number; dy?: number;
}) {
  return (
    <g className={s.fade} style={at(delay)}>
      <circle cx={x} cy={y} r="10" fill="#fbf8ef" stroke="#17140d" strokeWidth="4" />
      <text x={x + dx} y={y + dy} textAnchor={anchor} className={`${s.sans} ${s.mapLabel}`} fontSize="22" fontWeight="600">{label}</text>
    </g>
  );
}

function SceneMap() {
  const line = (d: string, step: number, color: string, dashed = false) => dashed ? (
    <path d={d} className={s.fade} style={at(step * STEP)} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeDasharray="1 11" />
  ) : (
    <path d={d} pathLength={1} className={s.draw} style={at(step * STEP)} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" />
  );
  return (
    <>
      <clipPath id="explainer-map"><rect x="14" y="14" width="572" height="340" rx="14" /></clipPath>
      <g clipPath="url(#explainer-map)">
        <rect x="14" y="14" width="572" height="340" fill="#e9e2cf" />
        <path d="M14 120C130 96 180 150 300 122S470 60 586 88M210 14C228 90 214 170 250 262M396 14C380 110 410 180 420 236M14 214C100 200 170 214 250 200S500 190 586 220" fill="none" stroke="#d6ccb1" strokeWidth="5" />
        <path d="M14 354V296C40 306 62 330 86 344C112 340 126 306 152 284C186 262 208 282 238 280C262 292 276 276 296 262C330 240 356 244 392 262C450 288 520 300 586 306V354Z" fill="#9fc0c9" />
        <text x="330" y="332" textAnchor="middle" className={s.sans} fontSize="22" fontStyle="italic" fill="#44707c">Neapolský záliv</text>

        {line("M586 14C540 26 500 40 462 62", 1, "#a87a14")}
        {line("M462 62C450 110 420 130 404 176", 2, "#c2482f")}
        {line("M404 176L352 160", 3, "#17140d", true)}
        {line("M352 160C300 214 210 222 112 252", 4, "#2c6e80")}
        {line("M112 252L98 206", 5, "#17140d", true)}

        <Pin x={462} y={62} label="Letisko" delay={1.9} dx={-18} anchor="end" />
        <Pin x={404} y={176} label="Garibaldi" delay={3} dx={18} dy={16} />
        <Pin x={352} y={160} label="Hotel" delay={4.1} dx={0} dy={-20} anchor="middle" />
        <Pin x={112} y={252} label="Campi Flegrei" delay={5.4} dy={14} />
        <Pin x={98} y={206} label="Štadión Maradona" delay={6.6} dx={-50} dy={-22} />
      </g>
      <rect x="14" y="368" width="572" height="58" rx="10" fill="#222933" />
      {STEPS.map((step, i) => (
        <g key={step} className={i === STEPS.length - 1 ? s.fade : s.step} style={at(i * STEP)}>
          <circle cx="46" cy="397" r="17" fill="#d8ae3c" />
          <text x="46" y="405" textAnchor="middle" className={s.sans} fontSize="22" fontWeight="700" fill="#17140d">{i + 1}</text>
          <text x="77" y="405" className={s.sans} fontSize="24" fontWeight="600" fill="#fbf8ef">{step}</text>
        </g>
      ))}
    </>
  );
}

/* ── 5: z čoho žijeme ── */
function SceneMoney() {
  return (
    <>
      <text x="40" y="66" className={`${s.sans} ${s.fade}`} fontSize="24" fill="#c9c6bd">Tvoja cena na Kiwi alebo Football Ticket Net</text>
      <g className={s.rise} style={at(0.3)}>
        <path d="M50 86H494V176H50A10 10 0 0 1 40 166V96A10 10 0 0 1 50 86Z" fill="#fbf8ef" />
        <text x="267" y="140" textAnchor="middle" className={s.sans} fontSize="27" fontWeight="600" fill="#17140d">Ostáva predajcovi</text>
      </g>
      <g className={s.slice} style={at(1.8)}>
        <path d="M498 86H550A10 10 0 0 1 560 96V166A10 10 0 0 1 550 176H498Z" fill="#d8ae3c" />
        <text x="529" y="143" textAnchor="middle" className={s.display} fontSize="40" fill="#17140d">%</text>
      </g>
      <g className={s.fade} style={at(2.8)}>
        <text x="484" y="284" textAnchor="end" className={s.display} fontSize="42" fill="#e3bb55">Pár percent pre nás</text>
      </g>
      <g className={s.fade} style={at(4)}>
        <path d="M40 348L52 360L74 334" fill="none" stroke="#e3bb55" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="92" y="357" className={s.sans} fontSize="26" fontWeight="600" fill="#fbf8ef">Ty platíš rovnako ako bez nás</text>
      </g>
    </>
  );
}

const SCENES = [
  {
    title: "Chceš len ísť na zápas",
    text: "Namiesto toho hľadáš lety, hotel, vstupenku a autobus z letiska. Vieme, aký stres to je.",
    duration: 6, Scene: SceneTabs,
  },
  {
    title: "Pri zájazde platíš aj prácu okolo",
    text: "Niekto ho poskladal a započítal si to do ceny. Túto časť u nás platiť nemusíš.",
    duration: 6.5, Scene: SceneExtra,
  },
  {
    title: "My ukážeme najlacnejšiu cestu",
    text: "Porovnáme dopravu, hotely aj vstupenky a najlacnejšiu kombináciu, ktorú nájdeme, dáme na web. Zadarmo.",
    duration: 7, Scene: SceneBill,
  },
  {
    title: "Za 30 € dostaneš celý plán",
    text: "Mapa, spoje a časy od dverí až domov. Kde nastúpiš, kedy a kde vystúpiš.",
    duration: 10.5, Scene: SceneMap,
  },
  {
    title: "A z čoho žijeme?",
    text: "Keď kúpiš cez naše odkazy, partner nám dá pár percent. Chceme, aby bola cesta na futbal jednoduchá pre každého.",
    duration: 8, Scene: SceneMoney,
  },
];

/** Udalosť, ktorou tlačidlo v úvode spustí animáciu od začiatku. */
export const PLAY_EVENT = "goolvia:play-explainer";

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export default function Explainer() {
  const [index, setIndex] = useState(0);
  // Mení sa pri každom prepnutí, aby sa scéna prehrala odznova.
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  // Kto má v systéme vypnuté animácie, vidí hotové obrázky, kým sám nestlačí prehrať.
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  const [requested, setRequested] = useState(false);
  const still = reduced && !requested;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function playFromStart() {
      setRequested(true);
      setPaused(false);
      setIndex(0);
      setRun(r => r + 1);
    }
    window.addEventListener(PLAY_EVENT, playFromStart);
    return () => window.removeEventListener(PLAY_EVENT, playFromStart);
  }, []);

  function toggle() {
    if (still) {
      setRequested(true);
      setPaused(false);
      setRun(r => r + 1);
    } else {
      setPaused(p => !p);
    }
  }

  function show(i: number) {
    setIndex(i % SCENES.length);
    setRun(r => r + 1);
  }

  const { title, text, duration, Scene } = SCENES[index];

  return (
    <section id="ako-funguje-goolvia" className={s.section}>
      <div className={s.wrap}>
        <div ref={ref} className={s.player} data-paused={paused || !inView} data-requested={requested}>
          <div className={s.copy}>
            <div key={run} className={s.copyText}>
              <h2 className={s.title}>{title}</h2>
              <p className={s.text}>{text}</p>
            </div>
            <div className={s.actions}>
              <a
                href="#zapasy"
                className={s.primary}
                onClick={(e) => { e.preventDefault(); document.getElementById("zapasy")?.scrollIntoView({ behavior: "smooth" }); }}
              >
                Nájsť zápas
              </a>
              <a href={PLAN_URL} target="_blank" rel="noopener noreferrer" className={s.secondary}>Chcem plán za 30 €</a>
            </div>
          </div>

          <svg key={run} className={s.stage} viewBox="0 0 600 440" role="img" aria-label={`${title}. ${text}`}>
            <Scene />
          </svg>

          <div className={s.controls}>
            <button type="button" className={s.toggle} onClick={toggle} aria-label={paused || still ? "Prehrať" : "Pozastaviť"}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
                {paused || still ? <path d="M3 1L13 7L3 13Z" /> : <path d="M2 1H5.500V13H2ZM8.500 1H12V13H8.500Z" />}
              </svg>
            </button>
            {SCENES.map((scene, i) => (
              <button key={scene.title} type="button" className={s.chapter} onClick={() => show(i)} aria-label={scene.title} aria-current={i === index}>
                <span className={s.track}>
                  {i < index && <span className={s.done} />}
                  {i === index && (
                    <span key={run} className={s.progress} style={{ animationDuration: `${duration}s` }} onAnimationEnd={() => show(index + 1)} />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
