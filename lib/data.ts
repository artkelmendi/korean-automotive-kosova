export const INSTAGRAM = "https://www.instagram.com/koreanautomotivekosova/";
export const INSTAGRAM_DM = "https://ig.me/m/koreanautomotivekosova";
export const MAIN_PHONE = { label: "049 120 275", href: "tel:+38349120275" };

/** Example models for the catalogue. The id is the image name in public/cars. */
export const CARS = [
  { id: "bentley-continental-gt", make: "Bentley", model: "Continental GT" },
  { id: "bmw-xm", make: "BMW", model: "XM" },
  { id: "bmw-x7", make: "BMW", model: "X7 M60i" },
  { id: "maserati-levante", make: "Maserati", model: "Levante GranSport" },
  { id: "bmw-530d", make: "BMW", model: "530d M Sport" },
  { id: "volvo-s90", make: "Volvo", model: "S90" },
  { id: "volvo-xc60", make: "Volvo", model: "XC60" },
  { id: "ford-explorer", make: "Ford", model: "Explorer Limited" },
  { id: "ford-taurus", make: "Ford", model: "Taurus Limited" },
];

const map = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export const LOCATIONS: { city: string; address: string; note?: "pump"; phone: string; href: string; map: string }[] = [
  { city: "Prishtinë", address: "Rruga A", phone: "049 120 275", href: "tel:+38349120275", map: map("Korean Automotive Kosova, Rruga A, Prishtinë") },
  { city: "Mitrovicë", address: "Rr. Bislim Bajgora", phone: "049 120 275", href: "tel:+38349120275", map: "https://maps.app.goo.gl/fXi3NzRxHoGThjMX7" },
  { city: "Gjakovë", address: "Rr. Wesley Clark", note: "pump", phone: "048 448 000", href: "tel:+38348448000", map: map("Korean Automotive Kosova, Rr. Wesley Clark, Gjakovë") },
  { city: "Berlin", address: "Buckower Damm 110", phone: "+49 177 9700693", href: "tel:+491779700693", map: map("Buckower Damm 110, Berlin") },
];

/** Folder the site is served from, e.g. "/korean-automotive-kosova" on GitHub Pages. */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
