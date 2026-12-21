export type Lang = "sq" | "en";

const sq = {
  nav: { stock: "Stoku", journey: "Rruga", price: "Çmimi", places: "Lokacionet", call: "Thirr", menu: "Navigimi kryesor" },
  hero: {
    l1: "Nga Korea", l2: "në Kosovë",
    lead: "Vetura të zgjedhura nga tregu korean, me kilometra të garantuara dhe transport 35⁠–⁠45 ditë.",
    cta: "Shiko stokun", prev: "Vetura e mëparshme", next: "Vetura tjetër", pause: "Ndalo ndërrimin", play: "Vazhdo ndërrimin",
    toDurres: "deri në Durrës",
  },
  promo: { a: "Super zbritje", b: "deri më 31 dhjetor 2026", days: (n: number) => (n === 1 ? "edhe 1 ditë" : `edhe ${n} ditë`), link: "Shiko ofertat" },
  stock: {
    h: "Në stok", note: "Çmimet janë deri në Durrës. Deri në Kosovë shtohen 350 €.",
    f: { all: "Të gjitha", low: "Deri 10.000 €", mid: "10.000–20.000 €", high: "Mbi 80.000 €" },
    filter: "Filtro sipas çmimit", more: "Stoku ndryshon çdo ditë. Krejt veturat i gjeni në Instagram.", moreLink: "Hap Instagramin", open: "Shiko në Instagram",
  },
  journey: {
    h: "Rruga e veturës suaj", day: "Dita", route: ["Korea", "Durrës", "Kosovë"],
    s: [
      ["Zgjedhja dhe inspektimi", "Ju e zgjidhni veturën. Inspektimi i detajuar është falas."],
      ["Niset me tracking number", "E ndiqni rrugën e saj, me asistencë deri në pranim."],
      ["35 deri në 45 ditë", "Aq zgjat transporti, nga nisja deri te pranimi."],
      ["Arrin në Durrës", "Çmimi që shihni te çdo veturë vlen deri këtu."],
      ["Në Kosovë për 350 €", "Ju asistojmë edhe me homologimin dhe doganimin."],
    ],
  },
  inspect: {
    h: "Transparencë totale. Garanci në çdo hap.",
    lead: "Lëvizni mbi veturë për ta parë përmes skanimit.",
    p: [
      ["Pa aksident", "E garantuar për çdo veturë."],
      ["Kilometra të garantuara", "Shifra që shihni është ajo e vërteta."],
      ["Inspektim i detajuar", "Falas."],
      ["Homologim dhe doganim", "Me asistencën tonë."],
    ],
  },
  price: {
    h: "Sa kushton deri në Kosovë?", pick: "Zgjidhni veturën", a: "Çmimi deri në Durrës", b: "Transporti Durrës–Kosovë", c: "Gjithsej deri në Kosovë",
    note: "Dogana dhe homologimi nuk janë në këtë llogari. Pyetni ekipin për koston e veturës suaj.", ask: "Pyet për këtë veturë",
  },
  places: { h: "Katër lokacione", hours: "E hënë – e shtunë, 09:00 – 19:00", open: "Hapur tani", closed: "Mbyllur tani", map: "Hap në hartë", pump: "afër pompës B3" },
  end: { h1: "Zgjidheni.", h2: "E sjellim.", dm: "Shkruaj në Instagram", src: "Stoku dhe çmimet sipas postimeve në Instagram, 22 dhjetor 2026." },
};

const en: typeof sq = {
  nav: { stock: "Stock", journey: "Journey", price: "Price", places: "Locations", call: "Call", menu: "Main navigation" },
  hero: {
    l1: "From Korea", l2: "to Kosovo",
    lead: "Hand-picked cars from the Korean market, with guaranteed mileage and 35⁠–⁠45 day shipping.",
    cta: "See the stock", prev: "Previous car", next: "Next car", pause: "Pause rotation", play: "Resume rotation",
    toDurres: "to Durrës",
  },
  promo: { a: "Super sale", b: "until 31 December 2026", days: (n: number) => (n === 1 ? "1 day left" : `${n} days left`), link: "See the offers" },
  stock: {
    h: "In stock", note: "Prices are to Durrës. Delivery to Kosovo adds €350.",
    f: { all: "All", low: "Up to €10,000", mid: "€10,000–20,000", high: "Over €80,000" },
    filter: "Filter by price", more: "Stock changes daily. Every car is on Instagram.", moreLink: "Open Instagram", open: "View on Instagram",
  },
  journey: {
    h: "Your car’s journey", day: "Day", route: ["Korea", "Durrës", "Kosovo"],
    s: [
      ["Choice and inspection", "You pick the car. The detailed inspection is free."],
      ["Leaves with a tracking number", "Follow it all the way, with support until handover."],
      ["35 to 45 days", "That is the transport time, from departure to handover."],
      ["Arrives in Durrës", "The price shown on every car covers it up to here."],
      ["To Kosovo for €350", "We also help with homologation and customs."],
    ],
  },
  inspect: {
    h: "Total transparency. Guaranteed at every step.",
    lead: "Move over the car to see through the scan.",
    p: [
      ["Accident-free", "Guaranteed on every car."],
      ["Guaranteed mileage", "The number you see is the real one."],
      ["Detailed inspection", "Free of charge."],
      ["Homologation and customs", "With our support."],
    ],
  },
  price: {
    h: "What does it cost to Kosovo?", pick: "Choose a car", a: "Price to Durrës", b: "Transport Durrës–Kosovo", c: "Total to Kosovo",
    note: "Customs and homologation are not in this sum. Ask the team about the cost for your car.", ask: "Ask about this car",
  },
  places: { h: "Four locations", hours: "Monday – Saturday, 09:00 – 19:00", open: "Open now", closed: "Closed now", map: "Open in Maps", pump: "near the B3 petrol station" },
  end: { h1: "You pick it.", h2: "We bring it.", dm: "Message on Instagram", src: "Stock and prices as posted on Instagram, 22 December 2026." },
};

export const DICT = { sq, en };
export type Dict = typeof sq;
