import test from "node:test";
import assert from "node:assert/strict";
import { MODELS } from "../data.js";
import { checkLoad, isValidFavourite, parseWeight, ruleOfThumbClicks } from "../logic.js";

const m = MODELS["tracer9gt-2021"];
const load = (o) => checkLoad({ rider: "", passenger: "", hasPassenger: false, luggage: "", unit: "kg", ...o }, m);

test("values match the owner's manual", () => {
  assert.deepEqual([m.front.min, m.front.standard, m.front.max], [0, 2, 10]);
  assert.deepEqual([m.rear.min, m.rear.standard, m.rear.max], [1, 11, 24]);
  assert.deepEqual([m.maxLoad.kg, m.maxLoad.lb], [193, 425]);
});
test("weights accept a point or comma, and nothing else", () => {
  assert.equal(parseWeight("85,5"), 85.5);
  assert.equal(parseWeight(" 85.5 "), 85.5);
  assert.equal(parseWeight(""), null);
  for (const bad of ["-5", "abc", "1e3", "8 5"]) assert.ok(Number.isNaN(parseWeight(bad)), bad);
});
test("load limit is exact in both units", () => {
  assert.equal(load({ rider: "193" }).over, 0);
  assert.ok(load({ rider: "193.1" }).over > 0);
  assert.equal(load({ rider: "425", unit: "lb" }).over, 0);
  assert.ok(load({ rider: "426", unit: "lb" }).over > 0);
});
test("passenger only counts when selected, and is then required", () => {
  assert.equal(load({ rider: "80", passenger: "60" }).total, 80);
  assert.equal(load({ rider: "80", passenger: "60", hasPassenger: true, luggage: "10" }).total, 150);
  assert.equal(load({ rider: "80", hasPassenger: true }).field, "passenger");
  assert.equal(load({ rider: "0" }).field, "rider");
  assert.equal(load({ rider: "80", luggage: "x" }).field, "luggage");
});
test("selected bags need a weight", () => {
  assert.equal(load({ rider: "80", hasBags: true }).field, "luggage");
  assert.equal(load({ rider: "80", hasBags: true, luggage: "0" }).field, "luggage");
  assert.equal(load({ rider: "80", hasBags: true, luggage: "12" }).total, 92);
});
test("rule of thumb starts at the standard and stays in range", () => {
  const cases = [[1, 3], [60, 9], [75, 11], [84, 12], [100, 14], [150, 19], [193, 24], [500, 24]];
  for (const [kg, clicks] of cases) assert.equal(ruleOfThumbClicks(kg, m), clicks, `${kg} kg`);
});
test("broken favourites are rejected", () => {
  const ok = { id: "1", name: "Solo", note: "", front: 2, rear: 11, mode: "A-1" };
  assert.ok(isValidFavourite(ok, m));
  for (const bad of [null, { ...ok, rear: 25 }, { ...ok, rear: 0 }, { ...ok, front: 11 }, { ...ok, mode: "toString" }, { ...ok, name: " " }])
    assert.equal(isValidFavourite(bad, m), false);
});
