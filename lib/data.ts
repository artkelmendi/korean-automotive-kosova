export type Wall = "flame" | "cobalt" | "pine" | "sun" | "silver";

export type Car = {
  id: string;
  make: string;
  model: string;
  /** Price in EUR delivered to Durrës, as published on Instagram. */
  price: number;
  km: number;
  /** Production date, MM/YYYY */
  date: string;
  wall: Wall;
  post: string;
};

/** Added on top of the Durrës price to reach Kosovo. */
export const KOSOVO_LEG = 350;

export const INSTAGRAM = "https://www.instagram.com/koreanautomotivekosova/";
export const INSTAGRAM_DM = "https://ig.me/m/koreanautomotivekosova";
export const MAIN_PHONE = { label: "049 120 275", href: "tel:+38349120275" };

/** Last day of the "Super zbritje" campaign (Kosovo time). The banner hides itself afterwards. */
export const PROMO_END = "2026-12-31T23:59:59+01:00";

const p = (code: string) => `${INSTAGRAM}p/${code}/`;

/** Stock as published on Instagram between 14 and 21 December 2026. */
export const CARS: Car[] = [
  { id: "bmw-xm", make: "BMW", model: "XM 4.4", price: 85900, km: 38273, date: "06/2023", wall: "flame", post: p("DhBV_8lAGoi") },
  { id: "bentley-continental-gt", make: "Bentley", model: "Continental GT 6.0", price: 97900, km: 78344, date: "06/2019", wall: "cobalt", post: p("DhH7ttgEYHB") },
  { id: "bmw-530d", make: "BMW", model: "530d M Sport", price: 18500, km: 163487, date: "06/2017", wall: "silver", post: p("DhOHy5ajb8i") },
  { id: "bmw-x7", make: "BMW", model: "X7 M60i xDrive", price: 85900, km: 32789, date: "01/2024", wall: "pine", post: p("DhA52X2EmS5") },
  { id: "maserati-levante", make: "Maserati", model: "Levante 3.0 GranSport", price: 14500, km: 199883, date: "12/2017", wall: "sun", post: p("DhH7X-tI_Sw") },
  { id: "ford-explorer", make: "Ford", model: "Explorer 2.3 Limited", price: 8300, km: 215929, date: "03/2017", wall: "cobalt", post: p("DhN51hhAHDi") },
  { id: "ford-taurus", make: "Ford", model: "Taurus 2.0 Limited", price: 5400, km: 144688, date: "07/2017", wall: "flame", post: p("DhOA0AtodTM") },
  { id: "volvo-s90", make: "Volvo", model: "S90 D4 Momentum", price: 9000, km: 370365, date: "08/2017", wall: "silver", post: p("DhBPBEnDIDa") },
  { id: "volvo-xc60", make: "Volvo", model: "XC60 D4", price: 7500, km: 173177, date: "06/2017", wall: "sun", post: p("Dg-pa7tAWW8") },
];

export const HERO_IDS = ["bmw-xm", "bentley-continental-gt", "bmw-530d", "bmw-x7", "maserati-levante"];

const map = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export const LOCATIONS: { city: string; address: string; note?: "pump"; phone: string; href: string; map: string; wall: Wall }[] = [
  { city: "Prishtinë", address: "Rruga A", phone: "049 120 275", href: "tel:+38349120275", map: map("Korean Automotive Kosova, Rruga A, Prishtinë"), wall: "flame" },
  { city: "Mitrovicë", address: "Rr. Bislim Bajgora", phone: "049 120 275", href: "tel:+38349120275", map: "https://maps.app.goo.gl/fXi3NzRxHoGThjMX7", wall: "cobalt" },
  { city: "Gjakovë", address: "Rr. Wesley Clark", note: "pump", phone: "048 448 000", href: "tel:+38348448000", map: map("Korean Automotive Kosova, Rr. Wesley Clark, Gjakovë"), wall: "sun" },
  { city: "Berlin", address: "Buckower Damm 110", phone: "+49 177 9700693", href: "tel:+491779700693", map: map("Buckower Damm 110, Berlin"), wall: "pine" },
];

/** 18500 -> "18.500" (written by hand so server and browser always agree). */
export const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** Folder the site is served from, e.g. "/korean-automotive-kosova" on GitHub Pages. */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
