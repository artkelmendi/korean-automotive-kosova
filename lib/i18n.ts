export type Lang = "sq" | "en";

const sq = {
  nav: { cars: "Veturat", check: "Kontrolli", journey: "Rruga", places: "Lokacionet", call: "Thirr", menu: "Navigimi kryesor" },
  hero: {
    l1: "Nga Korea", l2: "në Kosovë",
    lead: "Vetura të zgjedhura nga tregu korean, me kilometra të garantuara dhe transport 35⁠–⁠45 ditë.",
    cta: "Shiko veturat",
  },
  cars: { h: "Veturat", note: "Disa nga modelet që sjellim nga Korea.", ask: "Kërkoni një model tjetër? Na shkruani." },
  journey: {
    h: "Rruga e veturës suaj", day: "Dita", route: ["Korea", "Durrës", "Kosovë"],
    s: [
      ["Zgjedhja dhe inspektimi", "Ju e zgjidhni veturën. Inspektimi i detajuar është falas."],
      ["Niset me tracking number", "E ndiqni rrugën e saj, me asistencë deri në pranim."],
      ["35 deri në 45 ditë", "Aq zgjat transporti, nga nisja deri te pranimi."],
      ["Arrin në Durrës", "Porti ku vetura juaj prek tokën shqiptare."],
      ["On to Kosovo", "Ju asistojmë edhe me homologimin dhe doganimin."],
    ],
  },
  inspect: {
    h: "Transparencë totale. Garanci në çdo hap.",
    p: [
      ["Pa aksident", "E garantuar për çdo veturë."],
      ["Kilometra të garantuara", "Shifra që shihni është ajo e vërteta."],
      ["Inspektim i detajuar", "Falas."],
      ["Homologim dhe doganim", "Me asistencën tonë."],
    ],
  },
  places: { h: "Katër lokacione", hours: "E hënë – e shtunë, 09:00 – 19:00", open: "Hapur tani", closed: "Mbyllur tani", map: "Hap në hartë", pump: "afër pompës B3" },
  end: { h1: "Zgjidheni.", h2: "E sjellim.", dm: "Shkruaj në Instagram" },
};

const en: typeof sq = {
  nav: { cars: "Cars", check: "Inspection", journey: "Journey", places: "Locations", call: "Call", menu: "Main navigation" },
  hero: {
    l1: "From Korea", l2: "to Kosovo",
    lead: "Hand-picked cars from the Korean market, with guaranteed mileage and 35⁠–⁠45 day shipping.",
    cta: "See the cars",
  },
  cars: { h: "The cars", note: "Some of the models we bring from Korea.", ask: "Looking for another model? Write to us." },
  journey: {
    h: "Your car’s journey", day: "Day", route: ["Korea", "Durrës", "Kosovo"],
    s: [
      ["Choice and inspection", "You pick the car. The detailed inspection is free."],
      ["Leaves with a tracking number", "Follow it all the way, with support until handover."],
      ["35 to 45 days", "That is the transport time, from departure to handover."],
      ["Arrives in Durrës", "The port where your car first touches land."],
      ["On to Kosovo", "We also help with homologation and customs."],
    ],
  },
  inspect: {
    h: "Total transparency. Guaranteed at every step.",
    p: [
      ["Accident-free", "Guaranteed on every car."],
      ["Guaranteed mileage", "The number you see is the real one."],
      ["Detailed inspection", "Free of charge."],
      ["Homologation and customs", "With our support."],
    ],
  },
  places: { h: "Four locations", hours: "Monday – Saturday, 09:00 – 19:00", open: "Open now", closed: "Closed now", map: "Open in Maps", pump: "near the B3 petrol station" },
  end: { h1: "You pick it.", h2: "We bring it.", dm: "Message on Instagram" },
};

export const DICT = { sq, en };
export type Dict = typeof sq;
