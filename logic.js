export const LB_PER_KG = 2.2046226218;

export const toKg = (value, unit) => (unit === "lb" ? value / LB_PER_KG : value);
export const fromKg = (kg, unit) => (unit === "lb" ? kg * LB_PER_KG : kg);

/** Accepts "85", "85.5" and "85,5". Returns null when empty, NaN when invalid. */
export function parseWeight(text) {
  const t = String(text).trim().replace(",", ".");
  if (t === "") return null;
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

/** Totals the load in kg, or returns the first problem found. */
export function checkLoad({ rider, passenger, hasPassenger, luggage, hasBags = false, unit }, model) {
  const r = parseWeight(rider);
  if (r === null || Number.isNaN(r) || r <= 0)
    return { error: "Enter the rider's weight as a number.", field: "rider" };
  const p = hasPassenger ? parseWeight(passenger) : 0;
  if (p === null || Number.isNaN(p) || (hasPassenger && p <= 0))
    return { error: "Enter the passenger's weight as a number.", field: "passenger" };
  if (hasBags && !parseWeight(luggage))
    return { error: "Enter what the luggage weighs, including the cases themselves.", field: "luggage" };
  const l = parseWeight(luggage) ?? 0;
  if (Number.isNaN(l)) return { error: "Enter the luggage weight as a number, or leave it empty.", field: "luggage" };

  const total = r + p + l;
  // Compare in the unit the rider typed, against the limit the manual prints for it.
  const over = total - model.maxLoad[unit];
  return { total, totalKg: toKg(total, unit), over: over > 1e-9 ? over : 0 };
}

/** Unofficial: Yamaha's standard plus or minus clicks for the load, kept inside Yamaha's range. */
export function ruleOfThumbClicks(totalKg, model) {
  const { baseKg, kgPerClick } = model.rearRuleOfThumb;
  const clicks = Math.round(model.rear.standard + (totalKg - baseKg) / kgPerClick);
  return Math.min(model.rear.max, Math.max(model.rear.min, clicks));
}

const wholeInRange = (v, { min, max }) => Number.isInteger(v) && v >= min && v <= max;

/** True for a favourite that is safe to show and store. */
export function isValidFavourite(f, model) {
  return Boolean(
    f && typeof f.id === "string" &&
    typeof f.name === "string" && f.name.trim() &&
    typeof f.note === "string" &&
    wholeInRange(f.front, model.front) &&
    wholeInRange(f.rear, model.rear) &&
    Object.hasOwn(model.modes, f.mode)
  );
}
