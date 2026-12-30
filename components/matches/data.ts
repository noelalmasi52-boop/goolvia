export type Hotel = {
  name: string;
  stars: number;
  distanceKm: number;
  pricePerNight: number;
  url: string;
  isHostel?: boolean;
};

export type GroundConnection = {
  fromCity: string;
  toCity: string;
  duration: string;
  provider: string;
  price: number;
  // Cena spiatočného spoja (toCity → fromCity) v deň odchodu domov.
  returnPrice?: number;
  // Počet prestupov (0/undefined = priamy spoj).
  transfers?: number;
  url: string;
};

// Spiatočný autobus domov do Bratislavy (deň odchodu = dateISO + 2, ako checkout v hoteli).
export type ReturnBus = {
  price: number;
  duration: string;
  transfers: number;
};

export type Match = {
  home: string;
  away: string;
  homeAbbr: string;
  awayAbbr: string;
  homeCl: string;
  awayCl: string;
  homeBadge: string;
  awayBadge: string;
  stadium: string;
  city: string;
  country: string;
  date: string;
  time: string;
  league: string;
  isCL?: boolean;
  ticketFrom: number;
  flightFrom: number;
  // Koľko dní pred zápasom sa letí tam (predvolene 1) a po zápase späť (predvolene 2).
  departDaysBefore?: number;
  returnDaysAfter?: number;
  transportType?: "flight" | "bus" | "train";
  transportUrl?: string;
  // Skutočné trvanie priameho spoja z Bratislavy (napr. "15 h 20 min") —
  // používa sa pri transportType "bus", kde cesta trvá výrazne dlhšie ako let.
  busDuration?: string;
  busProvider?: string;
  // Počet prestupov na ceste tam, keď FlixBus nemá priamy spoj (0/undefined = priamy).
  busTransfers?: number;
  returnBus?: ReturnBus;
  hotels: Hotel[];
  kiwiCity: string;
  // Keď v meste zápasu nie je priame letisko, lietadlo smeruje sem
  // (najbližšie mesto s priamym letom z Bratislavy) a odtiaľ pokračuje
  // pozemná doprava (groundConnection) do mesta zápasu — nikdy prestup v lietadle.
  flightCity?: string;
  groundConnection?: GroundConnection;
  dateISO: string;
  featured?: boolean;
};

// Celková cena dopravy tam aj späť. flightFrom je pri letoch už spiatočná cena (Kiwi),
// pri autobuse len cesta tam — spiatočný spoj sa pripočíta z returnBus.
export function transportTotal(m: Match) {
  return m.flightFrom + (m.returnBus?.price ?? 0)
    + (m.groundConnection?.price ?? 0) + (m.groundConnection?.returnPrice ?? 0);
}

const GBP_TO_EUR = 1.17;
// Football Ticket Net pripočíta pri objednávke rezervačný a servisný poplatok (spolu 37 %).
const FTN_FEE = 1.37;

export type FtnPrice = { price: number; currency_code: string } | number | null | undefined;

// Cena z FTN bez poplatkov, prepočítaná na EUR.
export function ftnPriceEur(p: FtnPrice): number {
  if (typeof p === "object" && p !== null) {
    return p.currency_code === "GBP" ? p.price * GBP_TO_EUR : p.price;
  }
  return typeof p === "number" ? p : 0;
}

// Konečná cena vstupenky vrátane poplatkov — jediná cena, ktorú ukazujeme zákazníkovi.
export function ticketWithFees(eur: number) {
  return Math.round(eur * FTN_FEE);
}

export function cheapestHotelPrice(m: Match) {
  return Math.min(...m.hotels.filter((h) => !h.isHostel).map((h) => h.pricePerNight));
}

// Cena celého výletu na osobu: vstupenka s poplatkami + 3 noci v hoteli + doprava.
export function tripTotal(m: Match, ticketPrice = ticketWithFees(m.ticketFrom)) {
  return ticketPrice + cheapestHotelPrice(m) * 3 + transportTotal(m);
}

export const CJ_CLICK_URL = "https://www.dpbolvw.net/click-101856071-12624156";
export const FLIXBUS_URL = "https://www.flixbus.sk/search";

export function buildKiwiUrl(toCity: string, dateISO: string, returnDaysAfter = 2, departDaysBefore = 1) {
  const match = new Date(dateISO);
  const dep = new Date(match);
  dep.setDate(dep.getDate() - departDaysBefore);
  const ret = new Date(match);
  ret.setDate(ret.getDate() + returnDaysAfter);
  const depDate = dep.toISOString().split("T")[0];
  const retDate = ret.toISOString().split("T")[0];
  const kiwiUrl = `https://www.kiwi.com/en/search/results/bratislava-slovakia/${encodeURIComponent(toCity)}/${depDate}/${retDate}?sortBy=price&stopNumber=0`;
  return `${CJ_CLICK_URL}?url=${encodeURIComponent(kiwiUrl)}`;
}

// Fallback keď FTN API nevráti live event pre daný zápas — smeruje na
// vyhľadávanie priamo na footballticketnet.com (partnerský program Goolvia).
export function buildTicketUrl(home: string, away: string) {
  const query = encodeURIComponent(`${home} vs ${away}`);
  return `https://www.footballticketnet.com/search-results?q=${query}&aff=goolvia`;
}

const ALSA_URL = "https://www.alsa.com/en/web/bus/search";

function ground(fromCity: string, toCity: string, duration: string, price: number, provider = "FlixBus", url = FLIXBUS_URL, returnPrice?: number, transfers?: number): GroundConnection {
  return { fromCity, toCity, duration, provider, price, returnPrice, transfers, url };
}

const B = (id: number) => `/crests/${id}.svg`;
const W = (url: string) => url;

// ═══════════════════════════════════════════════════════════════════
// Všetky zápasy nižšie sú OVERENÉ reálne fixtures z footballticketnet.com
// (live fixture list k 30.12.2026, okno 1.–31.1.2027), nie vymyslené dátumy.
// ticketFrom = najnižšia cena na FTN k 30.12.2026 bez poplatkov (GBP prepočítané na EUR).
// Lety overené na Kiwi.com (len priame, stopNumber=0, tam deň pred zápasom,
// späť 2 dni po zápase). Autobusy z FlixBus (najlacnejší priamy spoj v ten deň;
// ak priamy neexistuje, uvedený je počet prestupov). Hotely overené na
// Booking.com (1 dospelý, 3 noci, najlacnejšia vlastná izba s vlastnou kúpeľňou
// pri hodnotení 8.0+; lôžka v zdieľaných izbách patria len k isHostel).
// ═══════════════════════════════════════════════════════════════════
export const MATCHES: Match[] = [

  // ─── UEFA CHAMPIONS LEAGUE (matchday 7: 20. JAN, matchday 8: 27. JAN) ───
  {
    home: "RB LEIPZIG", away: "SHAKHTAR DONETSK",
    homeAbbr: "RBL", awayAbbr: "SHA",
    homeCl: "#DD0741", awayCl: "#E2761C",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/0/04/RB_Leipzig_2014_logo.svg"),
    awayBadge: W("https://upload.wikimedia.org/wikipedia/en/a/a1/FC_Shakhtar_Donetsk.svg"),
    stadium: "Red Bull Arena", city: "Leipzig", country: "GER",
    date: "20 JAN", time: "21:00", league: "UEFA CHAMPIONS LEAGUE",
    isCL: true,
    ticketFrom: 25, flightFrom: 28,
    transportType: "bus", busDuration: "10 h", busProvider: "FlixBus", busTransfers: 1,
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-lipsko",
    returnBus: { price: 34, duration: "8 h 35 min", transfers: 1 },
    kiwiCity: "leipzig-germany", dateISO: "2027-01-20",
    featured: true,
    hotels: [
      { name: "Jahrhunderthotel Leipzig", stars: 3, distanceKm: 3.2, pricePerNight: 55, url: "https://www.booking.com/hotel/de/jahrhunderthotel-leipzig.sk.html?checkin=2027-01-19&checkout=2027-01-22&group_adults=1" },
      { name: "Hotel Adagio", stars: 3, distanceKm: 1.1, pricePerNight: 56, url: "https://www.booking.com/hotel/de/adagio.sk.html?checkin=2027-01-19&checkout=2027-01-22&group_adults=1" },
      { name: "GRONERS Leipzig City Center", stars: 0, distanceKm: 0.15, pricePerNight: 13, isHostel: true, url: "https://www.booking.com/hotel/de/groners-leipzig.sk.html?checkin=2027-01-19&checkout=2027-01-22&group_adults=1" },
    ],
  },
  {
    home: "AS ROMA", away: "LILLE",
    homeAbbr: "ROM", awayAbbr: "LOSC",
    homeCl: "#CC0000", awayCl: "#E01E13",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/f/f7/AS_Roma_logo_%282017%29.svg"),
    awayBadge: B(521),
    stadium: "Stadio Olimpico", city: "Rome", country: "ITA",
    date: "27 JAN", time: "21:00", league: "UEFA CHAMPIONS LEAGUE",
    isCL: true,
    ticketFrom: 50, flightFrom: 48,
    kiwiCity: "rome-italy", dateISO: "2027-01-27",
    featured: true,
    hotels: [
      { name: "Hotel Al SanPietrino", stars: 2, distanceKm: 2.8, pricePerNight: 51, url: "https://www.booking.com/hotel/it/al-sanpietrino.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "Hotel Pyramid", stars: 3, distanceKm: 2.7, pricePerNight: 54, url: "https://www.booking.com/hotel/it/hotelpyramidroma.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "Colosseo Palace Inn", stars: 0, distanceKm: 1.6, pricePerNight: 25, isHostel: true, url: "https://www.booking.com/hotel/it/colosseo-palace-inn.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
    ],
  },
  {
    home: "BAYERN MUNICH", away: "REAL BETIS",
    homeAbbr: "BAY", awayAbbr: "BET",
    homeCl: "#DC052D", awayCl: "#00954C",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/commons/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg"),
    awayBadge: B(90),
    stadium: "Allianz Arena", city: "Munich", country: "GER",
    date: "27 JAN", time: "21:00", league: "UEFA CHAMPIONS LEAGUE",
    isCL: true,
    ticketFrom: 96, flightFrom: 22,
    transportType: "bus", busDuration: "7 h", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-mnichov",
    returnBus: { price: 27, duration: "6 h 55 min", transfers: 0 },
    kiwiCity: "munich-germany", dateISO: "2027-01-27",
    featured: true,
    hotels: [
      { name: "Hotel Am Moosfeld", stars: 4, distanceKm: 6.4, pricePerNight: 57, url: "https://www.booking.com/hotel/de/am-moosfeld.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "Vonder Munich", stars: 4, distanceKm: 12.3, pricePerNight: 59, url: "https://www.booking.com/hotel/de/my-home-munchen-freiham.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "Wombat's City Hostel Munich Hauptbahnhof", stars: 0, distanceKm: 1.2, pricePerNight: 19, isHostel: true, url: "https://www.booking.com/hotel/de/wombats-hostel-munich.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
    ],
  },
  {
    home: "BORUSSIA DORTMUND", away: "AEK ATHENS",
    homeAbbr: "BVB", awayAbbr: "AEK",
    homeCl: "#FDE100", awayCl: "#F2C500",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/commons/6/67/Borussia_Dortmund_logo.svg"),
    awayBadge: W("https://upload.wikimedia.org/wikipedia/en/0/04/AEK_Athens_FC_logo.svg"),
    stadium: "Signal Iduna Park", city: "Dortmund", country: "GER",
    date: "27 JAN", time: "21:00", league: "UEFA CHAMPIONS LEAGUE",
    isCL: true,
    ticketFrom: 38, flightFrom: 44,
    transportType: "bus", busDuration: "19 h 2 min", busProvider: "FlixBus", busTransfers: 2,
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-dortmund",
    returnBus: { price: 49, duration: "16 h", transfers: 1 },
    kiwiCity: "dortmund-germany", dateISO: "2027-01-27",
    featured: true,
    hotels: [
      { name: "PM-AM Apartments Reinoldikirche", stars: 4, distanceKm: 0.05, pricePerNight: 145, url: "https://www.booking.com/hotel/de/pm-am-apartments-reinoldikirche.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "Akzent Hotel Körner Hof", stars: 3, distanceKm: 2.3, pricePerNight: 151, url: "https://www.booking.com/hotel/de/koernhofdortmund.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "Hotel der Lennhof", stars: 4, distanceKm: 5.1, pricePerNight: 154, url: "https://www.booking.com/hotel/de/der-lennhof.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
    ],
  },
  {
    home: "PSG", away: "GALATASARAY",
    homeAbbr: "PSG", awayAbbr: "GAL",
    homeCl: "#004170", awayCl: "#A90432",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/a/a7/Paris_Saint-Germain_F.C..svg"),
    awayBadge: B(610),
    stadium: "Parc des Princes", city: "Paris", country: "FRA",
    date: "27 JAN", time: "21:00", league: "UEFA CHAMPIONS LEAGUE",
    isCL: true,
    ticketFrom: 160, flightFrom: 58,
    transportType: "bus", busDuration: "20 h 50 min", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-pariz",
    returnBus: { price: 69, duration: "20 h", transfers: 0 },
    kiwiCity: "paris-france", dateISO: "2027-01-27",
    featured: true,
    hotels: [
      { name: "Villa Montmartre - Nouvellement Rénové", stars: 4, distanceKm: 3.4, pricePerNight: 90, url: "https://www.booking.com/hotel/fr/villa-montmartre-nouvellement-renove.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "Suite Cocoon Paris", stars: 4, distanceKm: 2.8, pricePerNight: 91, url: "https://www.booking.com/hotel/fr/suite-cocoon-paris.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "JO&JOE Paris - Nation", stars: 0, distanceKm: 3.6, pricePerNight: 34, isHostel: true, url: "https://www.booking.com/hotel/fr/jo-amp-joe-paris-nation.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
    ],
  },

  // ─── PREMIER LEAGUE (Londýn — priamy let overený na Kiwi) ───
  {
    home: "ARSENAL", away: "IPSWICH TOWN",
    homeAbbr: "ARS", awayAbbr: "IPS",
    homeCl: "#EF0107", awayCl: "#0044A9",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/5/53/Arsenal_FC.svg"),
    awayBadge: B(349),
    stadium: "Emirates Stadium", city: "London", country: "GBR",
    date: "2 JAN", time: "15:00", league: "PREMIER LEAGUE",
    ticketFrom: 109, flightFrom: 178,
    kiwiCity: "london-united-kingdom", dateISO: "2027-01-02",
    featured: true,
    hotels: [
      { name: "Homefield Lodge", stars: 2, distanceKm: 10, pricePerNight: 60, url: "https://www.booking.com/hotel/gb/homefield-lodge.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
      { name: "Abbey Point Hotel", stars: 3, distanceKm: 10.7, pricePerNight: 72, url: "https://www.booking.com/hotel/gb/abbey-point.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
      { name: "Onefam Notting Hill", stars: 0, distanceKm: 4.6, pricePerNight: 26, isHostel: true, url: "https://www.booking.com/hotel/gb/notting-hill-hostel.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
    ],
  },
  {
    home: "CHELSEA", away: "NEWCASTLE",
    homeAbbr: "CHE", awayAbbr: "NEW",
    homeCl: "#034694", awayCl: "#241F20",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/c/cc/Chelsea_FC.svg"),
    awayBadge: B(67),
    stadium: "Stamford Bridge", city: "London", country: "GBR",
    date: "3 JAN", time: "14:00", league: "PREMIER LEAGUE",
    ticketFrom: 141, flightFrom: 268,
    kiwiCity: "london-united-kingdom", dateISO: "2027-01-03",
    featured: true,
    hotels: [
      { name: "Homefield Lodge", stars: 2, distanceKm: 10, pricePerNight: 51, url: "https://www.booking.com/hotel/gb/homefield-lodge.sk.html?checkin=2027-01-02&checkout=2027-01-05&group_adults=1" },
      { name: "NOX Golders Green", stars: 4, distanceKm: 9, pricePerNight: 57, url: "https://www.booking.com/hotel/gb/mstay-golders-green.sk.html?checkin=2027-01-02&checkout=2027-01-05&group_adults=1" },
      { name: "Palmers Lodge Swiss Cottage", stars: 0, distanceKm: 5.4, pricePerNight: 20, isHostel: true, url: "https://www.booking.com/hotel/gb/palmers-lodge-swiss-cottage.sk.html?checkin=2027-01-02&checkout=2027-01-05&group_adults=1" },
    ],
  },
  {
    home: "ARSENAL", away: "BRENTFORD",
    homeAbbr: "ARS", awayAbbr: "BRE",
    homeCl: "#EF0107", awayCl: "#E30613",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/5/53/Arsenal_FC.svg"),
    awayBadge: W("https://upload.wikimedia.org/wikipedia/en/2/2a/Brentford_FC_crest.svg"),
    stadium: "Emirates Stadium", city: "London", country: "GBR",
    date: "5 JAN", time: "19:30", league: "PREMIER LEAGUE",
    ticketFrom: 113, flightFrom: 184,
    kiwiCity: "london-united-kingdom", dateISO: "2027-01-05",
    featured: true,
    hotels: [
      { name: "Hotel DC, Stratford", stars: 3, distanceKm: 10.9, pricePerNight: 43, url: "https://www.booking.com/hotel/gb/dc-london1.sk.html?checkin=2027-01-04&checkout=2027-01-07&group_adults=1" },
      { name: "Homefield Lodge", stars: 2, distanceKm: 10, pricePerNight: 55, url: "https://www.booking.com/hotel/gb/homefield-lodge.sk.html?checkin=2027-01-04&checkout=2027-01-07&group_adults=1" },
      { name: "Astor Oxford Street", stars: 0, distanceKm: 1, pricePerNight: 18, isHostel: true, url: "https://www.booking.com/hotel/gb/yha-london-oxford-street.sk.html?checkin=2027-01-04&checkout=2027-01-07&group_adults=1" },
    ],
  },
  {
    home: "ARSENAL", away: "NEWCASTLE",
    homeAbbr: "ARS", awayAbbr: "NEW",
    homeCl: "#EF0107", awayCl: "#241F20",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/5/53/Arsenal_FC.svg"),
    awayBadge: B(67),
    stadium: "Emirates Stadium", city: "London", country: "GBR",
    date: "23 JAN", time: "17:30", league: "PREMIER LEAGUE",
    ticketFrom: 149, flightFrom: 58,
    kiwiCity: "london-united-kingdom", dateISO: "2027-01-23",
    featured: true,
    hotels: [
      { name: "Homefield Lodge", stars: 2, distanceKm: 10, pricePerNight: 49, url: "https://www.booking.com/hotel/gb/homefield-lodge.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
      { name: "Hotel DC, Stratford", stars: 3, distanceKm: 10.9, pricePerNight: 54, url: "https://www.booking.com/hotel/gb/dc-london1.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
      { name: "Palmers Lodge Swiss Cottage", stars: 0, distanceKm: 5.4, pricePerNight: 22, isHostel: true, url: "https://www.booking.com/hotel/gb/palmers-lodge-swiss-cottage.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
    ],
  },
  {
    home: "CHELSEA", away: "NOTTINGHAM FOREST",
    homeAbbr: "CHE", awayAbbr: "NFO",
    homeCl: "#034694", awayCl: "#DD0000",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/c/cc/Chelsea_FC.svg"),
    awayBadge: B(351),
    stadium: "Stamford Bridge", city: "London", country: "GBR",
    date: "30 JAN", time: "17:30", league: "PREMIER LEAGUE",
    ticketFrom: 135, flightFrom: 59,
    kiwiCity: "london-united-kingdom", dateISO: "2027-01-30",
    featured: true,
    hotels: [
      { name: "Homefield Lodge", stars: 2, distanceKm: 10, pricePerNight: 47, url: "https://www.booking.com/hotel/gb/homefield-lodge.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
      { name: "Hotel Unique", stars: 3, distanceKm: 8.8, pricePerNight: 68, url: "https://www.booking.com/hotel/gb/unique.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
      { name: "Palmers Lodge Swiss Cottage", stars: 0, distanceKm: 5.4, pricePerNight: 26, isHostel: true, url: "https://www.booking.com/hotel/gb/palmers-lodge-swiss-cottage.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
    ],
  },

  // ─── LA LIGA (Barcelona priamo; Valencia let do Alicante + autobus; Sevilla let do Málagy + autobus — v januári len 3 termíny s použiteľným priamym letom) ───
  {
    home: "LEVANTE", away: "VALENCIA",
    homeAbbr: "LEV", awayAbbr: "VAL",
    homeCl: "#B4053F", awayCl: "#EE3524",
    homeBadge: B(88),
    awayBadge: W("https://upload.wikimedia.org/wikipedia/en/c/ce/Valenciacf.svg"),
    stadium: "Estadi Ciutat de València", city: "Valencia", country: "ESP",
    date: "2 JAN", time: "16:15", league: "DERBI VALENCIANO · LA LIGA",
    ticketFrom: 140, flightFrom: 219,
    flightCity: "Alicante",
    groundConnection: ground("Alicante", "Valencia", "3 h 30 min", 28, "ALSA", ALSA_URL, 28, 1),
    kiwiCity: "alicante-spain", dateISO: "2027-01-02",
    featured: true,
    hotels: [
      { name: "Sweet Hotel Renasa", stars: 3, distanceKm: 2, pricePerNight: 86, url: "https://www.booking.com/hotel/es/renasa.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
      { name: "Arena Zone Hotel", stars: 3, distanceKm: 2.6, pricePerNight: 88, url: "https://www.booking.com/hotel/es/arena-zone-amp-cafe.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
      { name: "Room Valencia", stars: 0, distanceKm: 0.9, pricePerNight: 18, isHostel: true, url: "https://www.booking.com/hotel/es/center-valencia.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
    ],
  },
  {
    home: "ESPANYOL", away: "BARCELONA",
    homeAbbr: "ESP", awayAbbr: "FCB",
    homeCl: "#007FC8", awayCl: "#A50044",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/9/92/RCD_Espanyol_crest.svg"),
    awayBadge: W("https://upload.wikimedia.org/wikipedia/en/4/47/FC_Barcelona_%28crest%29.svg"),
    stadium: "Estadi Cornellà-El Prat", city: "Barcelona", country: "ESP",
    date: "2 JAN", time: "21:00", league: "DERBI BARCELONÍ · LA LIGA",
    ticketFrom: 182, flightFrom: 171,
    kiwiCity: "barcelona-spain", dateISO: "2027-01-02",
    featured: true,
    hotels: [
      { name: "Hotel Nuevo Triunfo", stars: 2, distanceKm: 1.5, pricePerNight: 96, url: "https://www.booking.com/hotel/es/nuevotriunfo.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
      { name: "Hotel Travessera", stars: 2, distanceKm: 3, pricePerNight: 100, url: "https://www.booking.com/hotel/es/travessera.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
      { name: "Rocket Hostels Gracia", stars: 0, distanceKm: 3.1, pricePerNight: 30, isHostel: true, url: "https://www.booking.com/hotel/es/the-hostel-box-gaudi.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
    ],
  },
  {
    home: "VALENCIA", away: "MÁLAGA",
    homeAbbr: "VAL", awayAbbr: "MAL",
    homeCl: "#EE3524", awayCl: "#0A6BB4",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/c/ce/Valenciacf.svg"),
    awayBadge: B(84),
    stadium: "Mestalla", city: "Valencia", country: "ESP",
    date: "10 JAN", time: "16:15", league: "LA LIGA",
    ticketFrom: 43, flightFrom: 132,
    flightCity: "Alicante",
    groundConnection: ground("Alicante", "Valencia", "3 h 30 min", 28, "ALSA", ALSA_URL, 28, 1),
    kiwiCity: "alicante-spain", dateISO: "2027-01-10", departDaysBefore: 2, returnDaysAfter: 1,
    featured: true,
    hotels: [
      { name: "Livensa Malvarrosa Hotel - Apartamento", stars: 4, distanceKm: 3.9, pricePerNight: 53, url: "https://www.booking.com/hotel/es/nido-malvarrosa.sk.html?checkin=2027-01-08&checkout=2027-01-11&group_adults=1" },
      { name: "Limehome Valencia Carrer d'Ernest Anastasio", stars: 4, distanceKm: 3.7, pricePerNight: 63, url: "https://www.booking.com/hotel/es/limehome-valencia-carrer-d-ernest-anastasio.sk.html?checkin=2027-01-08&checkout=2027-01-11&group_adults=1" },
      { name: "Room Valencia", stars: 0, distanceKm: 0.9, pricePerNight: 13, isHostel: true, url: "https://www.booking.com/hotel/es/center-valencia.sk.html?checkin=2027-01-08&checkout=2027-01-11&group_adults=1" },
    ],
  },

  // ─── SERIE A (Rím, Neapol priamo — do Milána v januári žiadny vhodný priamy let) ───
  {
    home: "LAZIO", away: "INTER",
    homeAbbr: "LAZ", awayAbbr: "INT",
    homeCl: "#87D8F7", awayCl: "#0068A8",
    homeBadge: B(110),
    awayBadge: B(108),
    stadium: "Stadio Olimpico", city: "Rome", country: "ITA",
    date: "6 JAN", time: "20:45", league: "SERIE A",
    ticketFrom: 46, flightFrom: 114,
    kiwiCity: "rome-italy", dateISO: "2027-01-06",
    featured: true,
    hotels: [
      { name: "Hotel Moscatello", stars: 2, distanceKm: 2.1, pricePerNight: 44, url: "https://www.booking.com/hotel/it/moscatello.sk.html?checkin=2027-01-05&checkout=2027-01-08&group_adults=1" },
      { name: "Hotel Pyramid", stars: 3, distanceKm: 2.7, pricePerNight: 49, url: "https://www.booking.com/hotel/it/hotelpyramidroma.sk.html?checkin=2027-01-05&checkout=2027-01-08&group_adults=1" },
      { name: "Generator Rome", stars: 0, distanceKm: 1.9, pricePerNight: 28, isHostel: true, url: "https://www.booking.com/hotel/it/generator-rome.sk.html?checkin=2027-01-05&checkout=2027-01-08&group_adults=1" },
    ],
  },
  {
    home: "AS ROMA", away: "AC MILAN",
    homeAbbr: "ROM", awayAbbr: "MIL",
    homeCl: "#CC0000", awayCl: "#CC0000",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/f/f7/AS_Roma_logo_%282017%29.svg"),
    awayBadge: W("https://upload.wikimedia.org/wikipedia/commons/d/d0/Logo_of_AC_Milan.svg"),
    stadium: "Stadio Olimpico", city: "Rome", country: "ITA",
    date: "9 JAN", time: "18:00", league: "SERIE A",
    ticketFrom: 89, flightFrom: 55,
    kiwiCity: "rome-italy", dateISO: "2027-01-09",
    featured: true,
    hotels: [
      { name: "Hotel Moscatello", stars: 2, distanceKm: 2.1, pricePerNight: 51, url: "https://www.booking.com/hotel/it/moscatello.sk.html?checkin=2027-01-08&checkout=2027-01-11&group_adults=1" },
      { name: "Zaccardi Palace", stars: 3, distanceKm: 4, pricePerNight: 55, url: "https://www.booking.com/hotel/it/casa-per-ferie-canobi-18.sk.html?checkin=2027-01-08&checkout=2027-01-11&group_adults=1" },
      { name: "Melting Pot Rome", stars: 0, distanceKm: 2.2, pricePerNight: 25, isHostel: true, url: "https://www.booking.com/hotel/it/melting-pot-rome.sk.html?checkin=2027-01-08&checkout=2027-01-11&group_adults=1" },
    ],
  },
  {
    home: "NAPOLI", away: "FIORENTINA",
    homeAbbr: "NAP", awayAbbr: "FIO",
    homeCl: "#12A0D7", awayCl: "#482E92",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/commons/b/ba/SSC_Napoli.svg"),
    awayBadge: W("https://upload.wikimedia.org/wikipedia/commons/8/8c/ACF_Fiorentina_-_logo_%28Italy%2C_2022%29.svg"),
    stadium: "Stadio Diego Armando Maradona", city: "Naples", country: "ITA",
    date: "16 JAN", time: "20:45", league: "SERIE A",
    ticketFrom: 22, flightFrom: 50,
    kiwiCity: "naples-italy", dateISO: "2027-01-16",
    featured: true,
    hotels: [
      { name: "Best Western Hotel dei Mille", stars: 3, distanceKm: 2, pricePerNight: 51, url: "https://www.booking.com/hotel/it/dei-mille-napoli.sk.html?checkin=2027-01-15&checkout=2027-01-18&group_adults=1" },
      { name: "Hotel Nettuno", stars: 1, distanceKm: 0.3, pricePerNight: 54, url: "https://www.booking.com/hotel/it/nettuno.sk.html?checkin=2027-01-15&checkout=2027-01-18&group_adults=1" },
      { name: "La Controra Hostel Naples", stars: 0, distanceKm: 1.4, pricePerNight: 25, isHostel: true, url: "https://www.booking.com/hotel/it/hostel-naples-la-controra.sk.html?checkin=2027-01-15&checkout=2027-01-18&group_adults=1" },
    ],
  },
  {
    home: "AS ROMA", away: "UDINESE",
    homeAbbr: "ROM", awayAbbr: "UDI",
    homeCl: "#CC0000", awayCl: "#000000",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/f/f7/AS_Roma_logo_%282017%29.svg"),
    awayBadge: B(115),
    stadium: "Stadio Olimpico", city: "Rome", country: "ITA",
    date: "23 JAN", time: "20:45", league: "SERIE A",
    ticketFrom: 52, flightFrom: 45,
    kiwiCity: "rome-italy", dateISO: "2027-01-23",
    featured: true,
    hotels: [
      { name: "Zaccardi Palace", stars: 3, distanceKm: 4, pricePerNight: 55, url: "https://www.booking.com/hotel/it/casa-per-ferie-canobi-18.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
      { name: "Hotel Al SanPietrino", stars: 2, distanceKm: 2.8, pricePerNight: 55, url: "https://www.booking.com/hotel/it/al-sanpietrino.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
      { name: "Melting Pot Rome", stars: 0, distanceKm: 2.2, pricePerNight: 25, isHostel: true, url: "https://www.booking.com/hotel/it/melting-pot-rome.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
    ],
  },
  {
    home: "NAPOLI", away: "INTER",
    homeAbbr: "NAP", awayAbbr: "INT",
    homeCl: "#12A0D7", awayCl: "#0068A8",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/commons/b/ba/SSC_Napoli.svg"),
    awayBadge: B(108),
    stadium: "Stadio Diego Armando Maradona", city: "Naples", country: "ITA",
    date: "31 JAN", time: "15:00", league: "SERIE A",
    ticketFrom: 50, flightFrom: 41,
    kiwiCity: "naples-italy", dateISO: "2027-01-31",
    featured: true,
    hotels: [
      { name: "Hotel Cineholiday", stars: 3, distanceKm: 1.7, pricePerNight: 42, url: "https://www.booking.com/hotel/it/cineholiday.sk.html?checkin=2027-01-30&checkout=2027-02-02&group_adults=1" },
      { name: "Caravaggio Domus", stars: 4, distanceKm: 2.5, pricePerNight: 51, url: "https://www.booking.com/hotel/it/caravaggio-domus.sk.html?checkin=2027-01-30&checkout=2027-02-02&group_adults=1" },
      { name: "Safestay Naples Materdei", stars: 0, distanceKm: 1.4, pricePerNight: 18, isHostel: true, url: "https://www.booking.com/hotel/it/safestay-naples-materdei.sk.html?checkin=2027-01-30&checkout=2027-02-02&group_adults=1" },
    ],
  },

  // ─── BUNDESLIGA (žiadny priamy let z Bratislavy → FlixBus) ───
  {
    home: "1. FC KÖLN", away: "BORUSSIA DORTMUND",
    homeAbbr: "KOE", awayAbbr: "BVB",
    homeCl: "#ED1C24", awayCl: "#FDE100",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/commons/d/d8/Emblem_1.FC_K%C3%B6ln.svg"),
    awayBadge: W("https://upload.wikimedia.org/wikipedia/commons/6/67/Borussia_Dortmund_logo.svg"),
    stadium: "RheinEnergieStadion", city: "Cologne", country: "GER",
    date: "12 JAN", time: "20:30", league: "BUNDESLIGA",
    ticketFrom: 108, flightFrom: 52,
    transportType: "bus", busDuration: "14 h 5 min", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-kolin-nad-rynom",
    returnBus: { price: 49, duration: "14 h 5 min", transfers: 0 },
    kiwiCity: "cologne-germany", dateISO: "2027-01-12",
    featured: true,
    hotels: [
      { name: "Hotel Spiegel", stars: 4, distanceKm: 12.5, pricePerNight: 95, url: "https://www.booking.com/hotel/de/spiegel.sk.html?checkin=2027-01-11&checkout=2027-01-14&group_adults=1" },
      { name: "Garten-Hotel Ponick", stars: 3, distanceKm: 8.2, pricePerNight: 97, url: "https://www.booking.com/hotel/de/garten-ponick.sk.html?checkin=2027-01-11&checkout=2027-01-14&group_adults=1" },
      { name: "Weltempfänger Backpacker Hostel", stars: 0, distanceKm: 2.3, pricePerNight: 25, isHostel: true, url: "https://www.booking.com/hotel/de/weltempfanger-hostel.sk.html?checkin=2027-01-11&checkout=2027-01-14&group_adults=1" },
    ],
  },
  {
    home: "BAYERN MUNICH", away: "BAYER LEVERKUSEN",
    homeAbbr: "BAY", awayAbbr: "B04",
    homeCl: "#DC052D", awayCl: "#E32221",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/commons/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg"),
    awayBadge: B(3),
    stadium: "Allianz Arena", city: "Munich", country: "GER",
    date: "13 JAN", time: "20:30", league: "BUNDESLIGA",
    ticketFrom: 65, flightFrom: 25,
    transportType: "bus", busDuration: "7 h", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-mnichov",
    returnBus: { price: 24, duration: "7 h 20 min", transfers: 0 },
    kiwiCity: "munich-germany", dateISO: "2027-01-13",
    featured: true,
    hotels: [
      { name: "The Stay.residence", stars: 3, distanceKm: 9.6, pricePerNight: 154, url: "https://www.booking.com/hotel/de/the-stay-residence.sk.html?checkin=2027-01-12&checkout=2027-01-15&group_adults=1" },
      { name: "Hotel Stadt Pasing", stars: 3, distanceKm: 8.5, pricePerNight: 162, url: "https://www.booking.com/hotel/de/stadt-pasing.sk.html?checkin=2027-01-12&checkout=2027-01-15&group_adults=1" },
      { name: "Estelada Hostel Berg am Laim", stars: 0, distanceKm: 3.5, pricePerNight: 35, isHostel: true, url: "https://www.booking.com/hotel/de/estelada-boarding-houses-munchen.sk.html?checkin=2027-01-12&checkout=2027-01-15&group_adults=1" },
    ],
  },
  {
    home: "BORUSSIA DORTMUND", away: "SC FREIBURG",
    homeAbbr: "BVB", awayAbbr: "SCF",
    homeCl: "#FDE100", awayCl: "#E2001A",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/commons/6/67/Borussia_Dortmund_logo.svg"),
    awayBadge: B(17),
    stadium: "Signal Iduna Park", city: "Dortmund", country: "GER",
    date: "16 JAN", time: "15:30", league: "BUNDESLIGA",
    ticketFrom: 51, flightFrom: 52,
    transportType: "bus", busDuration: "14 h 37 min", busProvider: "FlixBus", busTransfers: 1,
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-dortmund",
    returnBus: { price: 41, duration: "18 h 6 min", transfers: 2 },
    kiwiCity: "dortmund-germany", dateISO: "2027-01-16",
    featured: true,
    hotels: [
      { name: "Hotel Biedermeier", stars: 3, distanceKm: 10.2, pricePerNight: 81, url: "https://www.booking.com/hotel/de/sunshine.sk.html?checkin=2027-01-15&checkout=2027-01-18&group_adults=1" },
      { name: "PM-AM Apartments Reinoldikirche", stars: 4, distanceKm: 0.05, pricePerNight: 123, url: "https://www.booking.com/hotel/de/pm-am-apartments-reinoldikirche.sk.html?checkin=2027-01-15&checkout=2027-01-18&group_adults=1" },
      { name: "Courtyard by Marriott Dortmund", stars: 4, distanceKm: 3.7, pricePerNight: 124, url: "https://www.booking.com/hotel/de/courtyard-by-marriott-dortmund.sk.html?checkin=2027-01-15&checkout=2027-01-18&group_adults=1" },
    ],
  },
  {
    home: "BAYERN MUNICH", away: "SCHALKE 04",
    homeAbbr: "BAY", awayAbbr: "S04",
    homeCl: "#DC052D", awayCl: "#004D9D",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/commons/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg"),
    awayBadge: W("https://upload.wikimedia.org/wikipedia/commons/6/6d/FC_Schalke_04_Logo.svg"),
    stadium: "Allianz Arena", city: "Munich", country: "GER",
    date: "30 JAN", time: "18:30", league: "BUNDESLIGA",
    ticketFrom: 124, flightFrom: 26,
    transportType: "bus", busDuration: "7 h", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-mnichov",
    returnBus: { price: 22, duration: "7 h 20 min", transfers: 0 },
    kiwiCity: "munich-germany", dateISO: "2027-01-30",
    featured: true,
    hotels: [
      { name: "Aparthotel Adagio access München City Olympiapark", stars: 4, distanceKm: 6.1, pricePerNight: 56, url: "https://www.booking.com/hotel/de/adagio-access-muenchen-city-nord.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
      { name: "München Messe Apartment", stars: 3, distanceKm: 6.8, pricePerNight: 59, url: "https://www.booking.com/hotel/de/munchen-messe-apartment.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
      { name: "Wombat's City Hostel Munich Werksviertel", stars: 0, distanceKm: 2.6, pricePerNight: 15, isHostel: true, url: "https://www.booking.com/hotel/de/wombats-the-city-hostel-munich-werksviertel.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
    ],
  },
  {
    home: "RB LEIPZIG", away: "WERDER BREMEN",
    homeAbbr: "RBL", awayAbbr: "SVW",
    homeCl: "#DD0741", awayCl: "#1D9053",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/0/04/RB_Leipzig_2014_logo.svg"),
    awayBadge: B(12),
    stadium: "Red Bull Arena", city: "Leipzig", country: "GER",
    date: "30 JAN", time: "15:30", league: "BUNDESLIGA",
    ticketFrom: 73, flightFrom: 35,
    transportType: "bus", busDuration: "10 h", busProvider: "FlixBus", busTransfers: 1,
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-lipsko",
    returnBus: { price: 27, duration: "10 h", transfers: 1 },
    kiwiCity: "leipzig-germany", dateISO: "2027-01-30",
    featured: true,
    hotels: [
      { name: "Jahrhunderthotel Leipzig", stars: 3, distanceKm: 3.2, pricePerNight: 55, url: "https://www.booking.com/hotel/de/jahrhunderthotel-leipzig.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
      { name: "Ibis Budget Leipzig City", stars: 1, distanceKm: 0.25, pricePerNight: 63, url: "https://www.booking.com/hotel/de/ibis-budget-leipzig-city.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
      { name: "Wombat's City Hostel Leipzig", stars: 0, distanceKm: 0.6, pricePerNight: 14, isHostel: true, url: "https://www.booking.com/hotel/de/sleepy-lion-hostel-youth-amp-apartments-leipzig.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
    ],
  },

  // ─── LIGUE 1 (žiadny priamy let z Bratislavy → FlixBus) ───
  {
    home: "PARIS FC", away: "LE HAVRE",
    homeAbbr: "PFC", awayAbbr: "HAC",
    homeCl: "#004A93", awayCl: "#1E73BE",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/9/9f/Paris_FC_logo.svg"),
    awayBadge: B(533),
    stadium: "Stade Jean-Bouin", city: "Paris", country: "FRA",
    date: "3 JAN", time: "17:15", league: "LIGUE 1",
    ticketFrom: 15, flightFrom: 144,
    transportType: "bus", busDuration: "20 h 50 min", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-pariz",
    returnBus: { price: 97, duration: "20 h", transfers: 0 },
    kiwiCity: "paris-france", dateISO: "2027-01-03",
    featured: true,
    hotels: [
      { name: "Hôtel du Quai de Seine", stars: 2, distanceKm: 3.8, pricePerNight: 68, url: "https://www.booking.com/hotel/fr/du-quai-de-seine.sk.html?checkin=2027-01-02&checkout=2027-01-05&group_adults=1" },
      { name: "Hotel De L'Horloge", stars: 2, distanceKm: 2.5, pricePerNight: 70, url: "https://www.booking.com/hotel/fr/de-l-39-horloge-paris.sk.html?checkin=2027-01-02&checkout=2027-01-05&group_adults=1" },
      { name: "JO&JOE Paris - Nation", stars: 0, distanceKm: 3.6, pricePerNight: 32, isHostel: true, url: "https://www.booking.com/hotel/fr/jo-amp-joe-paris-nation.sk.html?checkin=2027-01-02&checkout=2027-01-05&group_adults=1" },
    ],
  },
  {
    home: "PARIS FC", away: "TOULOUSE",
    homeAbbr: "PFC", awayAbbr: "TFC",
    homeCl: "#004A93", awayCl: "#5B2C83",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/9/9f/Paris_FC_logo.svg"),
    awayBadge: B(511),
    stadium: "Stade Jean-Bouin", city: "Paris", country: "FRA",
    date: "17 JAN", time: "15:00", league: "LIGUE 1",
    ticketFrom: 20, flightFrom: 67,
    transportType: "bus", busDuration: "20 h 50 min", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-pariz",
    returnBus: { price: 61, duration: "20 h", transfers: 0 },
    kiwiCity: "paris-france", dateISO: "2027-01-17",
    featured: true,
    hotels: [
      { name: "Hôtel du Quai de Seine", stars: 2, distanceKm: 3.8, pricePerNight: 82, url: "https://www.booking.com/hotel/fr/du-quai-de-seine.sk.html?checkin=2027-01-16&checkout=2027-01-19&group_adults=1" },
      { name: "Hotel Paris Villette", stars: 3, distanceKm: 4.3, pricePerNight: 84, url: "https://www.booking.com/hotel/fr/hotelparisvillette.sk.html?checkin=2027-01-16&checkout=2027-01-19&group_adults=1" },
      { name: "JO&JOE Paris - Nation", stars: 0, distanceKm: 3.6, pricePerNight: 29, isHostel: true, url: "https://www.booking.com/hotel/fr/jo-amp-joe-paris-nation.sk.html?checkin=2027-01-16&checkout=2027-01-19&group_adults=1" },
    ],
  },
  {
    home: "LYON", away: "LORIENT",
    homeAbbr: "OL", awayAbbr: "FCL",
    homeCl: "#0D3CA1", awayCl: "#F58113",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/1/1c/Olympique_Lyonnais_logo.svg"),
    awayBadge: B(525),
    stadium: "Groupama Stadium", city: "Lyon", country: "FRA",
    date: "17 JAN", time: "20:45", league: "LIGUE 1",
    ticketFrom: 31, flightFrom: 66,
    transportType: "bus", busDuration: "18 h 35 min", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-lyon",
    returnBus: { price: 58, duration: "18 h 55 min", transfers: 0 },
    kiwiCity: "lyon-france", dateISO: "2027-01-17",
    featured: true,
    hotels: [
      { name: "Hotel Elysée", stars: 2, distanceKm: 0.25, pricePerNight: 70, url: "https://www.booking.com/hotel/fr/elysee-lyon.sk.html?checkin=2027-01-16&checkout=2027-01-19&group_adults=1" },
      { name: "Adagio Access Lyon Centre Université", stars: 3, distanceKm: 1.1, pricePerNight: 72, url: "https://www.booking.com/hotel/fr/comfort-suite-rive-gauche-lyon-centre.sk.html?checkin=2027-01-16&checkout=2027-01-19&group_adults=1" },
      { name: "YASI Hostel", stars: 0, distanceKm: 2.8, pricePerNight: 30, isHostel: true, url: "https://www.booking.com/hotel/fr/yasi-hostel.sk.html?checkin=2027-01-16&checkout=2027-01-19&group_adults=1" },
    ],
  },
  {
    home: "PSG", away: "AUXERRE",
    homeAbbr: "PSG", awayAbbr: "AJA",
    homeCl: "#004170", awayCl: "#004B9E",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/a/a7/Paris_Saint-Germain_F.C..svg"),
    awayBadge: B(519),
    stadium: "Parc des Princes", city: "Paris", country: "FRA",
    date: "23 JAN", time: "20:45", league: "LIGUE 1",
    ticketFrom: 70, flightFrom: 67,
    transportType: "bus", busDuration: "20 h 50 min", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-pariz",
    returnBus: { price: 61, duration: "20 h", transfers: 0 },
    kiwiCity: "paris-france", dateISO: "2027-01-23",
    featured: true,
    hotels: [
      { name: "Campanile Prime Paris 19 - La Villette", stars: 3, distanceKm: 4.6, pricePerNight: 84, url: "https://www.booking.com/hotel/fr/campanile-prime-paris19-lavillette.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
      { name: "B&B HOTEL Paris Porte des Lilas", stars: 2, distanceKm: 4.9, pricePerNight: 86, url: "https://www.booking.com/hotel/fr/b-amp-b-porte-des-lilas.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
      { name: "JO&JOE Paris - Nation", stars: 0, distanceKm: 3.6, pricePerNight: 31, isHostel: true, url: "https://www.booking.com/hotel/fr/jo-amp-joe-paris-nation.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
    ],
  },
  {
    home: "LYON", away: "LILLE",
    homeAbbr: "OL", awayAbbr: "LOSC",
    homeCl: "#0D3CA1", awayCl: "#E01E13",
    homeBadge: W("https://upload.wikimedia.org/wikipedia/en/1/1c/Olympique_Lyonnais_logo.svg"),
    awayBadge: B(521),
    stadium: "Groupama Stadium", city: "Lyon", country: "FRA",
    date: "31 JAN", time: "20:45", league: "LIGUE 1",
    ticketFrom: 40, flightFrom: 66,
    transportType: "bus", busDuration: "18 h 35 min", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-lyon",
    returnBus: { price: 58, duration: "18 h 55 min", transfers: 0 },
    kiwiCity: "lyon-france", dateISO: "2027-01-31",
    featured: true,
    hotels: [
      { name: "Adagio Access Lyon Centre Université", stars: 3, distanceKm: 1.1, pricePerNight: 75, url: "https://www.booking.com/hotel/fr/comfort-suite-rive-gauche-lyon-centre.sk.html?checkin=2027-01-30&checkout=2027-02-02&group_adults=1" },
      { name: "Residhome Lyon Gerland", stars: 3, distanceKm: 2.3, pricePerNight: 75, url: "https://www.booking.com/hotel/fr/residence-park-avenue.sk.html?checkin=2027-01-30&checkout=2027-02-02&group_adults=1" },
      { name: "HO36 Hostel Lyon", stars: 0, distanceKm: 0.9, pricePerNight: 26, isHostel: true, url: "https://www.booking.com/hotel/fr/ho36-hostels-lyon.sk.html?checkin=2027-01-30&checkout=2027-02-02&group_adults=1" },
    ],
  },

];

// Možnosti do výberu zápasu vo formulároch — skladajú sa z MATCHES, aby nezastarali.
export const MATCH_CHOICES = [
  ...MATCHES.map((m) => `${m.home} vs ${m.away} – ${m.date} ${m.dateISO.slice(0, 4)}${m.isCL ? " (Liga majstrov)" : ""}`),
  "Iný zápas (napíš do správy)",
];
