// Every value shown in the app comes from this file.
// Add a new model by adding an entry with its own manual reference; never
// copy values from another model without checking that model's manual.
export const MODELS = {
  "tracer9gt-2021": {
    name: "Yamaha Tracer 9 GT / GT+",
    years: "2021–2024",
    manual: {
      title: "MTT890D (Tracer 9 GT) Owner's Manual, BAP-28199-E0, December 2020",
      url: "https://cdn2.yamaha-motor.eu/prod/owner-manuals/Motorcycles/PBAP28199E0E.PDF",
    },
    maxLoad: { kg: 193, lb: 425, page: "7-15" },
    front: { unit: "turns", min: 0, standard: 2, max: 10, page: "4-33" },
    rear: { unit: "clicks", min: 1, standard: 11, max: 24, page: "4-34" },
    modes: {
      "A-1": { name: "Sport", text: "More damping force, for smoother roads.", page: "3-4" },
      "A-2": { name: "Comfort", text: "Softer damping force, for rougher roads.", page: "3-4" },
    },
    // Cold pressures. The manual lists the same values for 1 and 2 persons.
    tyres: {
      front: { bar: "2.5", psi: 36 },
      rear: { bar: "2.9", psi: 42 },
      page: "7-15",
    },
    // UNOFFICIAL. From a rider on an Italian Tracer forum: the standard setting
    // suits a rider of about 75 kg, and each click is worth about 9 kg.
    // The post only mentions extra clicks; going softer below 75 kg is our extension.
    rearRuleOfThumb: {
      baseKg: 75,
      kgPerClick: 9,
      url: "https://mt-series.it/forums/topic/25219-tracer-9-gt-come-regolare-precarico-anteriore-e-posteriore/",
    },
  },
};
