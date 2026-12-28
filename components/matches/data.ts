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

function ground(fromCity: string, toCity: string, duration: string, price: number, provider = "FlixBus", url = FLIXBUS_URL, returnPrice?: number): GroundConnection {
  return { fromCity, toCity, duration, provider, price, returnPrice, url };
}

const B = (id: number) => `/crests/${id}.svg`;
const W = (url: string) => url;

// ═══════════════════════════════════════════════════════════════════
// Všetky zápasy nižšie sú OVERENÉ reálne fixtures z footballticketnet.com
// (live fixture list k 18.12.2026, okno 1.–31.1.2027), nie vymyslené dátumy.
// ticketFrom = najnižšia cena na FTN k 28.12.2026 bez poplatkov (GBP prepočítané na EUR).
// Lety overené na Kiwi.com (len priame, stopNumber=0, tam deň pred zápasom,
// späť 2 dni po zápase). Autobusy z FlixBus (najlacnejší priamy spoj v ten deň;
// ak priamy neexistuje, uvedený je počet prestupov). Hotely overené na
// Booking.com (1 dospelý, 3 noci, najlacnejšie pri hodnotení 8.0+).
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
    ticketFrom: 25, flightFrom: 29,
    transportType: "bus", busDuration: "10 h", busProvider: "FlixBus", busTransfers: 1,
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-lipsko",
    returnBus: { price: 33, duration: "9 h 25 min", transfers: 1 },
    kiwiCity: "leipzig-germany", dateISO: "2027-01-20",
    featured: true,
    hotels: [
      { name: "Jahrhunderthotel Leipzig", stars: 3, distanceKm: 3.2, pricePerNight: 55, url: "https://www.booking.com/hotel/de/jahrhunderthotel-leipzig.sk.html?checkin=2027-01-19&checkout=2027-01-22&group_adults=1" },
      { name: "Hotel Adagio", stars: 3, distanceKm: 1.1, pricePerNight: 56, url: "https://www.booking.com/hotel/de/adagio.sk.html?checkin=2027-01-19&checkout=2027-01-22&group_adults=1" },
      { name: "Wombat's City Hostel Leipzig", stars: 0, distanceKm: 0.6, pricePerNight: 13, isHostel: true, url: "https://www.booking.com/hotel/de/sleepy-lion-hostel-youth-amp-apartments-leipzig.sk.html?checkin=2027-01-19&checkout=2027-01-22&group_adults=1" },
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
    ticketFrom: 50, flightFrom: 52,
    kiwiCity: "rome-italy", dateISO: "2027-01-27",
    featured: true,
    hotels: [
      { name: "Hotel Il Papavero", stars: 1, distanceKm: 1.9, pricePerNight: 54, url: "https://www.booking.com/hotel/it/il-papavero.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "Hotel San Remo", stars: 3, distanceKm: 1.3, pricePerNight: 58, url: "https://www.booking.com/hotel/it/san-remo.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "Melting Pot Rome", stars: 0, distanceKm: 2.2, pricePerNight: 24, isHostel: true, url: "https://www.booking.com/hotel/it/melting-pot-rome.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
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
    ticketFrom: 97, flightFrom: 22,
    transportType: "bus", busDuration: "7 h", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-mnichov",
    returnBus: { price: 26, duration: "6 h 51 min", transfers: 0 },
    kiwiCity: "munich-germany", dateISO: "2027-01-27",
    featured: true,
    hotels: [
      { name: "Hotel Am Moosfeld", stars: 4, distanceKm: 6.4, pricePerNight: 52, url: "https://www.booking.com/hotel/de/am-moosfeld.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "Vonder Munich", stars: 4, distanceKm: 12.3, pricePerNight: 59, url: "https://www.booking.com/hotel/de/my-home-munchen-freiham.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "Wombat's City Hostel Munich Werksviertel", stars: 0, distanceKm: 2.6, pricePerNight: 18, isHostel: true, url: "https://www.booking.com/hotel/de/wombats-the-city-hostel-munich-werksviertel.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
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
    ticketFrom: 43, flightFrom: 42,
    transportType: "bus", busDuration: "16 h 55 min", busProvider: "FlixBus", busTransfers: 2,
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-dortmund",
    returnBus: { price: 47, duration: "16 h 40 min", transfers: 2 },
    kiwiCity: "dortmund-germany", dateISO: "2027-01-27",
    featured: true,
    hotels: [
      { name: "Hotel Biedermeier", stars: 3, distanceKm: 10.2, pricePerNight: 67, url: "https://www.booking.com/hotel/de/sunshine.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "The Grey Design Hotel", stars: 3, distanceKm: 0.7, pricePerNight: 142, url: "https://www.booking.com/hotel/de/the-grey.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "PM-AM Apartments Reinoldikirche", stars: 4, distanceKm: 0.05, pricePerNight: 144, url: "https://www.booking.com/hotel/de/pm-am-apartments-reinoldikirche.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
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
    returnBus: { price: 67, duration: "20 h", transfers: 0 },
    kiwiCity: "paris-france", dateISO: "2027-01-27",
    featured: true,
    hotels: [
      { name: "Villa Montmartre - Nouvellement Rénové", stars: 4, distanceKm: 3.4, pricePerNight: 89, url: "https://www.booking.com/hotel/fr/villa-montmartre-nouvellement-renove.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "Amadeus Hotel", stars: 3, distanceKm: 2.9, pricePerNight: 90, url: "https://www.booking.com/hotel/fr/amadeus-hotel.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
      { name: "FRATERNiTY-HOTEL", stars: 0, distanceKm: 2.4, pricePerNight: 38, isHostel: true, url: "https://www.booking.com/hotel/fr/fraternity.sk.html?checkin=2027-01-26&checkout=2027-01-29&group_adults=1" },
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
    ticketFrom: 129, flightFrom: 174,
    kiwiCity: "london-united-kingdom", dateISO: "2027-01-02",
    featured: true,
    hotels: [
      { name: "Hotel DC, Stratford", stars: 3, distanceKm: 10.9, pricePerNight: 72, url: "https://www.booking.com/hotel/gb/dc-london1.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
      { name: "Homefield Lodge", stars: 2, distanceKm: 10, pricePerNight: 72, url: "https://www.booking.com/hotel/gb/homefield-lodge.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
      { name: "Palmers Lodge Swiss Cottage", stars: 0, distanceKm: 5.4, pricePerNight: 24, isHostel: true, url: "https://www.booking.com/hotel/gb/palmers-lodge-swiss-cottage.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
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
    ticketFrom: 157, flightFrom: 202,
    kiwiCity: "london-united-kingdom", dateISO: "2027-01-03",
    featured: true,
    hotels: [
      { name: "Homefield Lodge", stars: 2, distanceKm: 10, pricePerNight: 60, url: "https://www.booking.com/hotel/gb/homefield-lodge.sk.html?checkin=2027-01-02&checkout=2027-01-05&group_adults=1" },
      { name: "London Visitors Hotel", stars: 2, distanceKm: 5.6, pricePerNight: 62, url: "https://www.booking.com/hotel/gb/london-visitors.sk.html?checkin=2027-01-02&checkout=2027-01-05&group_adults=1" },
      { name: "Astor Kensington Hostel", stars: 0, distanceKm: 4, pricePerNight: 21, isHostel: true, url: "https://www.booking.com/hotel/gb/astor-queensway.sk.html?checkin=2027-01-02&checkout=2027-01-05&group_adults=1" },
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
    ticketFrom: 115, flightFrom: 197,
    kiwiCity: "london-united-kingdom", dateISO: "2027-01-05",
    featured: true,
    hotels: [
      { name: "Homefield Lodge", stars: 2, distanceKm: 10, pricePerNight: 58, url: "https://www.booking.com/hotel/gb/homefield-lodge.sk.html?checkin=2027-01-04&checkout=2027-01-07&group_adults=1" },
      { name: "Hotel DC, Stratford", stars: 3, distanceKm: 10.9, pricePerNight: 59, url: "https://www.booking.com/hotel/gb/dc-london1.sk.html?checkin=2027-01-04&checkout=2027-01-07&group_adults=1" },
      { name: "Astor Kensington Hostel", stars: 0, distanceKm: 4, pricePerNight: 19, isHostel: true, url: "https://www.booking.com/hotel/gb/astor-queensway.sk.html?checkin=2027-01-04&checkout=2027-01-07&group_adults=1" },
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
    ticketFrom: 156, flightFrom: 67,
    kiwiCity: "london-united-kingdom", dateISO: "2027-01-23",
    featured: true,
    hotels: [
      { name: "Hotel DC, Stratford", stars: 3, distanceKm: 10.9, pricePerNight: 54, url: "https://www.booking.com/hotel/gb/dc-london1.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
      { name: "Homefield Lodge", stars: 2, distanceKm: 10, pricePerNight: 55, url: "https://www.booking.com/hotel/gb/homefield-lodge.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
      { name: "Palmers Lodge Swiss Cottage", stars: 0, distanceKm: 5.4, pricePerNight: 24, isHostel: true, url: "https://www.booking.com/hotel/gb/palmers-lodge-swiss-cottage.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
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
    ticketFrom: 128, flightFrom: 86,
    kiwiCity: "london-united-kingdom", dateISO: "2027-01-30",
    featured: true,
    hotels: [
      { name: "Homefield Lodge", stars: 2, distanceKm: 10, pricePerNight: 53, url: "https://www.booking.com/hotel/gb/homefield-lodge.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
      { name: "London Visitors Hotel", stars: 2, distanceKm: 5.6, pricePerNight: 64, url: "https://www.booking.com/hotel/gb/london-visitors.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
      { name: "Palmers Lodge Swiss Cottage", stars: 0, distanceKm: 5.4, pricePerNight: 26, isHostel: true, url: "https://www.booking.com/hotel/gb/palmers-lodge-swiss-cottage.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
    ],
  },

  // ─── LA LIGA (Barcelona priamo; Valencia let do Alicante + autobus; Sevilla let do Málagy + autobus — v januári len 4 termíny s priamym letom) ───
  {
    home: "LEVANTE", away: "VALENCIA",
    homeAbbr: "LEV", awayAbbr: "VAL",
    homeCl: "#B4053F", awayCl: "#EE3524",
    homeBadge: B(88),
    awayBadge: W("https://upload.wikimedia.org/wikipedia/en/c/ce/Valenciacf.svg"),
    stadium: "Estadi Ciutat de València", city: "Valencia", country: "ESP",
    date: "2 JAN", time: "16:15", league: "DERBI VALENCIANO · LA LIGA",
    ticketFrom: 140, flightFrom: 152,
    flightCity: "Alicante",
    groundConnection: ground("Alicante", "Valencia", "2 h 15 min", 14, "ALSA", ALSA_URL),
    kiwiCity: "alicante-spain", dateISO: "2027-01-02",
    featured: true,
    hotels: [
      { name: "B48 Valencia Feria", stars: 4, distanceKm: 5.7, pricePerNight: 88, url: "https://www.booking.com/hotel/es/b48-valencia-feria.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
      { name: "Bob W Valencia Patraix", stars: 4, distanceKm: 2.6, pricePerNight: 91, url: "https://www.booking.com/hotel/es/bob-w-valencia-patraix.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
      { name: "Room Valencia", stars: 0, distanceKm: 0.9, pricePerNight: 20, isHostel: true, url: "https://www.booking.com/hotel/es/center-valencia.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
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
    ticketFrom: 211, flightFrom: 90,
    kiwiCity: "barcelona-spain", dateISO: "2027-01-02",
    featured: true,
    hotels: [
      { name: "Hotel Medicis", stars: 2, distanceKm: 2.6, pricePerNight: 97, url: "https://www.booking.com/hotel/es/medicis.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
      { name: "Hotel BESTPRICE Diagonal", stars: 1, distanceKm: 4.1, pricePerNight: 100, url: "https://www.booking.com/hotel/es/diagonal-mar-suites.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
      { name: "Unite Hostel Barcelona", stars: 0, distanceKm: 2.2, pricePerNight: 29, isHostel: true, url: "https://www.booking.com/hotel/es/unite-hostel-barcelona.sk.html?checkin=2027-01-01&checkout=2027-01-04&group_adults=1" },
    ],
  },
  {
    home: "REAL BETIS", away: "ALAVÉS",
    homeAbbr: "BET", awayAbbr: "ALA",
    homeCl: "#00954C", awayCl: "#0761AF",
    homeBadge: B(90),
    awayBadge: B(263),
    stadium: "Estadio de La Cartuja", city: "Seville", country: "ESP",
    date: "4 JAN", time: "21:00", league: "LA LIGA",
    ticketFrom: 54, flightFrom: 336,
    flightCity: "Málaga",
    groundConnection: ground("Málaga", "Sevilla", "2 h 30 min", 19, "ALSA", ALSA_URL),
    kiwiCity: "malaga-spain", dateISO: "2027-01-04",
    featured: true,
    hotels: [
      { name: "Eurostars Al-Ándalus Palace", stars: 4, distanceKm: 4.1, pricePerNight: 59, url: "https://www.booking.com/hotel/es/alandalus.sk.html?checkin=2027-01-03&checkout=2027-01-06&group_adults=1" },
      { name: "B&B HOTEL Sevilla San Jeronimo", stars: 2, distanceKm: 4.2, pricePerNight: 61, url: "https://www.booking.com/hotel/es/b-amp-b-sevilla-san-jeronimo-sevilla.sk.html?checkin=2027-01-03&checkout=2027-01-06&group_adults=1" },
      { name: "Room Salvador", stars: 0, distanceKm: 0.4, pricePerNight: 17, isHostel: true, url: "https://www.booking.com/hotel/es/koisi-hostel-sevilla.sk.html?checkin=2027-01-03&checkout=2027-01-06&group_adults=1" },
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
    ticketFrom: 43, flightFrom: 63,
    flightCity: "Alicante",
    groundConnection: ground("Alicante", "Valencia", "2 h 15 min", 14, "ALSA", ALSA_URL),
    kiwiCity: "alicante-spain", dateISO: "2027-01-10", departDaysBefore: 2, returnDaysAfter: 1,
    featured: true,
    hotels: [
      { name: "Livensa Malvarrosa Hotel - Apartamento", stars: 4, distanceKm: 3.9, pricePerNight: 53, url: "https://www.booking.com/hotel/es/nido-malvarrosa.sk.html?checkin=2027-01-08&checkout=2027-01-11&group_adults=1" },
      { name: "YOU & CO. Saler Beach Boutique", stars: 3, distanceKm: 10.3, pricePerNight: 66, url: "https://www.booking.com/hotel/es/you-amp-co-saler-beach-boutique.sk.html?checkin=2027-01-08&checkout=2027-01-11&group_adults=1" },
      { name: "Room Valencia", stars: 0, distanceKm: 0.9, pricePerNight: 18, isHostel: true, url: "https://www.booking.com/hotel/es/center-valencia.sk.html?checkin=2027-01-08&checkout=2027-01-11&group_adults=1" },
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
    ticketFrom: 50, flightFrom: 95,
    kiwiCity: "rome-italy", dateISO: "2027-01-06",
    featured: true,
    hotels: [
      { name: "Hotel Casa Tra Noi", stars: 3, distanceKm: 2.5, pricePerNight: 50, url: "https://www.booking.com/hotel/it/casa-tra-noi.sk.html?checkin=2027-01-05&checkout=2027-01-08&group_adults=1" },
      { name: "Hotel Principe Di Piemonte", stars: 3, distanceKm: 2.6, pricePerNight: 59, url: "https://www.booking.com/hotel/it/principe-di-piemonte-roma.sk.html?checkin=2027-01-05&checkout=2027-01-08&group_adults=1" },
      { name: "Melting Pot Rome", stars: 0, distanceKm: 2.2, pricePerNight: 25, isHostel: true, url: "https://www.booking.com/hotel/it/melting-pot-rome.sk.html?checkin=2027-01-05&checkout=2027-01-08&group_adults=1" },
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
    ticketFrom: 89, flightFrom: 62,
    kiwiCity: "rome-italy", dateISO: "2027-01-09",
    featured: true,
    hotels: [
      { name: "Hotel Casa Tra Noi", stars: 3, distanceKm: 2.5, pricePerNight: 46, url: "https://www.booking.com/hotel/it/casa-tra-noi.sk.html?checkin=2027-01-08&checkout=2027-01-11&group_adults=1" },
      { name: "Hotel San Marco", stars: 3, distanceKm: 2.1, pricePerNight: 58, url: "https://www.booking.com/hotel/it/hotelsanmarco.sk.html?checkin=2027-01-08&checkout=2027-01-11&group_adults=1" },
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
    ticketFrom: 22, flightFrom: 68,
    kiwiCity: "naples-italy", dateISO: "2027-01-16",
    featured: true,
    hotels: [
      { name: "CX Naples Centrale", stars: 3, distanceKm: 2.1, pricePerNight: 30, url: "https://www.booking.com/hotel/it/cx-naples-centrale.sk.html?checkin=2027-01-15&checkout=2027-01-18&group_adults=1" },
      { name: "Hotel Nettuno", stars: 1, distanceKm: 0.3, pricePerNight: 54, url: "https://www.booking.com/hotel/it/nettuno.sk.html?checkin=2027-01-15&checkout=2027-01-18&group_adults=1" },
      { name: "La Controra Hostel Naples", stars: 0, distanceKm: 1.4, pricePerNight: 22, isHostel: true, url: "https://www.booking.com/hotel/it/hostel-naples-la-controra.sk.html?checkin=2027-01-15&checkout=2027-01-18&group_adults=1" },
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
    ticketFrom: 52, flightFrom: 49,
    kiwiCity: "rome-italy", dateISO: "2027-01-23",
    featured: true,
    hotels: [
      { name: "Hotel San Remo", stars: 3, distanceKm: 1.3, pricePerNight: 58, url: "https://www.booking.com/hotel/it/san-remo.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
      { name: "Hotel San Marco", stars: 3, distanceKm: 2.1, pricePerNight: 58, url: "https://www.booking.com/hotel/it/hotelsanmarco.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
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
    ticketFrom: 50, flightFrom: 40,
    kiwiCity: "naples-italy", dateISO: "2027-01-31",
    featured: true,
    hotels: [
      { name: "CX Naples Centrale", stars: 3, distanceKm: 2.1, pricePerNight: 40, url: "https://www.booking.com/hotel/it/cx-naples-centrale.sk.html?checkin=2027-01-30&checkout=2027-02-02&group_adults=1" },
      { name: "Hotel Palazzo Argenta", stars: 3, distanceKm: 5.9, pricePerNight: 48, url: "https://www.booking.com/hotel/it/palazzo-argenta.sk.html?checkin=2027-01-30&checkout=2027-02-02&group_adults=1" },
      { name: "Safestay Naples Materdei", stars: 0, distanceKm: 1.4, pricePerNight: 22, isHostel: true, url: "https://www.booking.com/hotel/it/safestay-naples-materdei.sk.html?checkin=2027-01-30&checkout=2027-02-02&group_adults=1" },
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
    ticketFrom: 118, flightFrom: 49,
    transportType: "bus", busDuration: "14 h 5 min", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-kolin-nad-rynom",
    returnBus: { price: 46, duration: "14 h 5 min", transfers: 0 },
    kiwiCity: "cologne-germany", dateISO: "2027-01-12",
    featured: true,
    hotels: [
      { name: "Jotica Colonia", stars: 3, distanceKm: 0.9, pricePerNight: 85, url: "https://www.booking.com/hotel/de/jotica-colonia.sk.html?checkin=2027-01-11&checkout=2027-01-14&group_adults=1" },
      { name: "Hotel Servatius", stars: 3, distanceKm: 6.3, pricePerNight: 91, url: "https://www.booking.com/hotel/de/minotelservatius.sk.html?checkin=2027-01-11&checkout=2027-01-14&group_adults=1" },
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
    ticketFrom: 65, flightFrom: 23,
    transportType: "bus", busDuration: "7 h", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-mnichov",
    returnBus: { price: 24, duration: "7 h 20 min", transfers: 0 },
    kiwiCity: "munich-germany", dateISO: "2027-01-13",
    featured: true,
    hotels: [
      { name: "The Stay.residence", stars: 3, distanceKm: 9.6, pricePerNight: 161, url: "https://www.booking.com/hotel/de/the-stay-residence.sk.html?checkin=2027-01-12&checkout=2027-01-15&group_adults=1" },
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
    transportType: "bus", busDuration: "15 h 20 min", busProvider: "FlixBus", busTransfers: 1,
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-dortmund",
    returnBus: { price: 40, duration: "15 h 54 min", transfers: 1 },
    kiwiCity: "dortmund-germany", dateISO: "2027-01-16",
    featured: true,
    hotels: [
      { name: "Hotel Biedermeier", stars: 3, distanceKm: 10.2, pricePerNight: 60, url: "https://www.booking.com/hotel/de/sunshine.sk.html?checkin=2027-01-15&checkout=2027-01-18&group_adults=1" },
      { name: "The Grey Design Hotel", stars: 3, distanceKm: 0.7, pricePerNight: 110, url: "https://www.booking.com/hotel/de/the-grey.sk.html?checkin=2027-01-15&checkout=2027-01-18&group_adults=1" },
      { name: "DJH Jugendgästehaus Adolph Kolping", stars: 0, distanceKm: 0.5, pricePerNight: 90, isHostel: true, url: "https://www.booking.com/hotel/de/djh-jugendga-stehaus-adolph-kolping.sk.html?checkin=2027-01-15&checkout=2027-01-18&group_adults=1" },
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
      { name: "Hotel im Bunker", stars: 4, distanceKm: 9.9, pricePerNight: 59, url: "https://www.booking.com/hotel/de/im-bunker.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
      { name: "Vonder Munich", stars: 4, distanceKm: 12.3, pricePerNight: 59, url: "https://www.booking.com/hotel/de/my-home-munchen-freiham.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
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
    returnBus: { price: 28, duration: "14 h", transfers: 1 },
    kiwiCity: "leipzig-germany", dateISO: "2027-01-30",
    featured: true,
    hotels: [
      { name: "Jahrhunderthotel Leipzig", stars: 3, distanceKm: 3.2, pricePerNight: 55, url: "https://www.booking.com/hotel/de/jahrhunderthotel-leipzig.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
      { name: "Ibis Budget Leipzig City", stars: 1, distanceKm: 0.25, pricePerNight: 63, url: "https://www.booking.com/hotel/de/ibis-budget-leipzig-city.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
      { name: "Wombat's City Hostel Leipzig", stars: 0, distanceKm: 0.6, pricePerNight: 13, isHostel: true, url: "https://www.booking.com/hotel/de/sleepy-lion-hostel-youth-amp-apartments-leipzig.sk.html?checkin=2027-01-29&checkout=2027-02-01&group_adults=1" },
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
    ticketFrom: 15, flightFrom: 157,
    transportType: "bus", busDuration: "20 h 50 min", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-pariz",
    returnBus: { price: 83, duration: "20 h", transfers: 0 },
    kiwiCity: "paris-france", dateISO: "2027-01-03",
    featured: true,
    hotels: [
      { name: "Hotel Luna Park", stars: 1, distanceKm: 1.8, pricePerNight: 60, url: "https://www.booking.com/hotel/fr/luna-park.sk.html?checkin=2027-01-02&checkout=2027-01-05&group_adults=1" },
      { name: "Hôtel du Quai de Seine", stars: 2, distanceKm: 3.8, pricePerNight: 74, url: "https://www.booking.com/hotel/fr/du-quai-de-seine.sk.html?checkin=2027-01-02&checkout=2027-01-05&group_adults=1" },
      { name: "JO&JOE Paris - Nation", stars: 0, distanceKm: 3.6, pricePerNight: 33, isHostel: true, url: "https://www.booking.com/hotel/fr/jo-amp-joe-paris-nation.sk.html?checkin=2027-01-02&checkout=2027-01-05&group_adults=1" },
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
    ticketFrom: 20, flightFrom: 65,
    transportType: "bus", busDuration: "20 h 50 min", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-pariz",
    returnBus: { price: 61, duration: "20 h", transfers: 0 },
    kiwiCity: "paris-france", dateISO: "2027-01-17",
    featured: true,
    hotels: [
      { name: "Hôtel du Quai de Seine", stars: 2, distanceKm: 3.8, pricePerNight: 74, url: "https://www.booking.com/hotel/fr/du-quai-de-seine.sk.html?checkin=2027-01-16&checkout=2027-01-19&group_adults=1" },
      { name: "Hôtel De La Perdrix Rouge", stars: 2, distanceKm: 3.4, pricePerNight: 84, url: "https://www.booking.com/hotel/fr/perdrix-rouge.sk.html?checkin=2027-01-16&checkout=2027-01-19&group_adults=1" },
      { name: "JO&JOE Paris - Nation", stars: 0, distanceKm: 3.6, pricePerNight: 31, isHostel: true, url: "https://www.booking.com/hotel/fr/jo-amp-joe-paris-nation.sk.html?checkin=2027-01-16&checkout=2027-01-19&group_adults=1" },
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
    ticketFrom: 32, flightFrom: 66,
    transportType: "bus", busDuration: "18 h 35 min", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-lyon",
    returnBus: { price: 58, duration: "18 h 55 min", transfers: 0 },
    kiwiCity: "lyon-france", dateISO: "2027-01-17",
    featured: true,
    hotels: [
      { name: "Hôtel Chromatics & Restaurant Hill Club by HappyCulture", stars: 3, distanceKm: 1.5, pricePerNight: 67, url: "https://www.booking.com/hotel/fr/perrache.sk.html?checkin=2027-01-16&checkout=2027-01-19&group_adults=1" },
      { name: "Hotel Elysée", stars: 2, distanceKm: 0.25, pricePerNight: 70, url: "https://www.booking.com/hotel/fr/elysee-lyon.sk.html?checkin=2027-01-16&checkout=2027-01-19&group_adults=1" },
      { name: "SLO Hostel Lyon les Pentes", stars: 0, distanceKm: 1.5, pricePerNight: 31, isHostel: true, url: "https://www.booking.com/hotel/fr/away-hostel.sk.html?checkin=2027-01-16&checkout=2027-01-19&group_adults=1" },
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
    ticketFrom: 70, flightFrom: 65,
    transportType: "bus", busDuration: "20 h 50 min", busProvider: "FlixBus",
    transportUrl: "https://www.flixbus.sk/autobusove-spoje/bratislava-pariz",
    returnBus: { price: 61, duration: "20 h", transfers: 0 },
    kiwiCity: "paris-france", dateISO: "2027-01-23",
    featured: true,
    hotels: [
      { name: "Hôtel De La Perdrix Rouge", stars: 2, distanceKm: 3.4, pricePerNight: 77, url: "https://www.booking.com/hotel/fr/perdrix-rouge.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
      { name: "Residhome Paris Rosa Parks", stars: 3, distanceKm: 4.6, pricePerNight: 84, url: "https://www.booking.com/hotel/fr/residhome-paris-rosa-parks.sk.html?checkin=2027-01-22&checkout=2027-01-25&group_adults=1" },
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
    returnBus: { price: 60, duration: "18 h 55 min", transfers: 0 },
    kiwiCity: "lyon-france", dateISO: "2027-01-31",
    featured: true,
    hotels: [
      { name: "Hôtel Chromatics & Restaurant Hill Club by HappyCulture", stars: 3, distanceKm: 1.5, pricePerNight: 41, url: "https://www.booking.com/hotel/fr/perrache.sk.html?checkin=2027-01-30&checkout=2027-02-02&group_adults=1" },
      { name: "Lagrange Aparthotel Lyon Lumière", stars: 4, distanceKm: 3.1, pricePerNight: 72, url: "https://www.booking.com/hotel/fr/lagrange-city-apartha-tel-lyon-lumia-re.sk.html?checkin=2027-01-30&checkout=2027-02-02&group_adults=1" },
      { name: "HO36 Hostel Lyon", stars: 0, distanceKm: 0.9, pricePerNight: 26, isHostel: true, url: "https://www.booking.com/hotel/fr/ho36-hostels-lyon.sk.html?checkin=2027-01-30&checkout=2027-02-02&group_adults=1" },
    ],
  },

];
