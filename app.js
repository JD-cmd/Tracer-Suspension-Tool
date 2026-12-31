import { MODELS } from "./data.js";
import { checkLoad, fromKg, isValidFavourite, parseWeight, ruleOfThumbClicks, toKg } from "./logic.js";

const MODEL_ID = "tracer9gt-2021";
const model = MODELS[MODEL_ID];
const STORE = `suspension-favourites:${MODEL_ID}`;
const $ = (id) => document.getElementById(id);

const state = { unit: "kg", load: null, mode: null, draft: null };

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const fmt = (n) => String(Math.round(n * 10) / 10);
function showError(id, text) {
  $(id).textContent = text || "";
  $(id).hidden = !text;
}

/* ---------- Navigation: every screen is a #hash, so the back button works ---------- */
const screens = [...document.querySelectorAll("main > section")].map((s) => s.id);

function route(moveFocus = true) {
  let id = location.hash.slice(1) || "start";
  if (!screens.includes(id)) id = "start";
  if (id === "road" && !state.load) id = "load";
  if (id === "result" && !(state.load && state.mode)) id = "load";
  if (id === "edit" && !state.draft) id = "saved";
  if (location.hash.slice(1) !== id && location.hash) history.replaceState(null, "", `#${id}`);

  if (id === "load" || id === "result") $(`stage-${id}`).append($("bike"));
  if (id === "result") renderResult();
  if (id === "saved") renderSaved();
  if (id === "edit") fillEditForm();
  for (const s of screens) $(s).hidden = s !== id;
  scrollTo(0, 0);
  if (moveFocus) $(id).querySelector("h1").focus({ preventScroll: true });
}
const go = (id) => { location.hash = id; };
addEventListener("hashchange", () => route());

/* ---------- Step 1: load ---------- */
const weightFields = ["rider", "passenger", "luggage"];
const bags = { top: "top case", side: "side cases", tank: "tank bag" };
const chosenBags = () => Object.keys(bags).filter((b) => $(`bag-${b}`).checked);
const bagText = () => new Intl.ListFormat("en").format(chosenBags().map((b) => bags[b]));

/** The drawing is one element that moves to the screen that needs it. */
function drawBike() {
  for (const b of Object.keys(bags)) $("bike").classList.toggle(`has-${b}`, $(`bag-${b}`).checked);
  $("bag-all").checked = chosenBags().length === Object.keys(bags).length;
  $("bike-title").textContent = `Side view of a sport touring motorcycle, ${bagText() ? `with ${bagText()}` : "without luggage"}`;
}

const readLoad = () => checkLoad({
  rider: $("rider").value,
  passenger: $("passenger").value,
  hasPassenger: $("has-passenger").checked,
  luggage: $("luggage").value,
  hasBags: chosenBags().length > 0,
  unit: state.unit,
}, model);

function overText(load) {
  return `That is ${fmt(load.over)} ${state.unit} over the maximum load of ${model.maxLoad.kg} kg (${model.maxLoad.lb} lb). ` +
    "Do not ride overloaded: it could cause an accident. Take weight off to continue.";
}

function updateLoad() {
  state.load = null; // answers changed, so an earlier result no longer counts
  const load = readLoad();
  $("total").textContent = load.error
    ? `– of ${model.maxLoad[state.unit]} ${state.unit}`
    : `${fmt(load.total)} of ${model.maxLoad[state.unit]} ${state.unit}`;
  weightFields.forEach((f) => $(f).removeAttribute("aria-invalid"));
  showError("load-error", load.over ? overText(load) : "");
}

$("load-form").addEventListener("input", (e) => {
  if (e.target.name === "unit") {
    const from = state.unit;
    state.unit = e.target.value;
    for (const f of weightFields) {
      const v = parseWeight($(f).value);
      if (v) $(f).value = fmt(fromKg(toKg(v, from), state.unit));
    }
    document.querySelectorAll("[data-unit]").forEach((n) => { n.textContent = state.unit; });
  }
  if (e.target.id === "bag-all")
    for (const b of Object.keys(bags)) $(`bag-${b}`).checked = e.target.checked;
  drawBike();
  $("passenger-field").hidden = !$("has-passenger").checked;
  updateLoad();
});

$("load-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const load = readLoad();
  if (load.error) {
    showError("load-error", load.error);
    $(load.field).setAttribute("aria-invalid", "true");
    $(load.field).focus();
    return;
  }
  if (load.over) return showError("load-error", overText(load));
  state.load = load;
  go("road");
});

/* ---------- Step 2: road ---------- */
document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
  state.mode = b.dataset.mode;
  go("result");
}));

/* ---------- Result ---------- */
function setting(label, value, range, page) {
  const scale = el("div", { className: "scale", ariaHidden: "true" });
  for (let i = range.min; i <= range.max; i++)
    scale.append(el("i", { className: i === value ? "on" : i < value ? "below" : "" }));
  return el("div", { className: "setting" },
    el("p", { className: "label", textContent: label }),
    el("p", { className: "value" }, el("b", { textContent: value }), ` ${range.unit} from soft`),
    scale,
    el("p", { className: "ends" },
      el("span", { textContent: `Softest ${range.min}` }), el("span", { textContent: `Hardest ${range.max}` })),
    ...(page ? [el("p", { className: "small", textContent: `Manual page ${page}` })] : []));
}

function renderResult() {
  const { front, rear, tyres } = model;
  const mode = model.modes[state.mode];
  const thumb = ruleOfThumbClicks(state.load.totalKg, model);
  $("result-summary").textContent =
    `${fmt(state.load.total)} ${state.unit} on board, ${state.mode === "A-1" ? "mostly smooth" : "mostly rough"} roads${bagText() ? `, with ${bagText()}` : ""}.`;

  $("official").replaceChildren(
    setting("Rear preload", rear.standard, rear, rear.page),
    setting("Front preload, both legs", front.standard, front, front.page),
    el("div", { className: "setting" },
      el("p", { className: "label", textContent: "Damping (SUS-MODE)" }),
      el("p", { className: "value" }, el("b", { textContent: state.mode }), ` ${mode.name}`),
      el("p", { textContent: mode.text }),
      el("p", { className: "small", textContent: `Manual page ${mode.page}` })));

  const diff = thumb - rear.standard;
  $("thumb").replaceChildren(
    setting("Rear preload", thumb, rear),
    el("p", { textContent: diff === 0
      ? "The same as the Yamaha standard."
      : `${Math.abs(diff)} ${Math.abs(diff) === 1 ? "click" : "clicks"} ${diff > 0 ? "harder" : "softer"} than the Yamaha standard.` }),
    el("p", { textContent: "Leave the front preload and damping mode as above." }));

  const psi = (t) => `${t.bar} bar (${t.psi} psi)`;
  $("tyres").replaceChildren(
    el("p", { textContent: `Front ${psi(tyres.front)}, rear ${psi(tyres.rear)}. The same with or without a passenger.` }),
    el("p", { className: "small", textContent: `Check with cold tyres. Manual page ${tyres.page}.` }));

  $("save-official").onclick = () => startDraft({ rear: rear.standard, mode: state.mode });
  $("save-thumb").onclick = () => startDraft({ rear: thumb, mode: state.mode });
}

/* ---------- Saved setups (localStorage only) ---------- */
function readRaw() {
  try {
    const list = JSON.parse(localStorage.getItem(STORE) || "[]");
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}
const loadFavourites = () => readRaw().filter((f) => isValidFavourite(f, model));
function storeFavourites(list) {
  try {
    localStorage.setItem(STORE, JSON.stringify(list));
    return true;
  } catch { return false; }
}
const STORAGE_FAILED = "Your browser blocked saving. Private browsing or full storage can cause this.";
const updateCount = () => { $("saved-count").textContent = loadFavourites().length || ""; };

function startDraft(values = {}) {
  state.draft = { id: null, name: "", note: "", front: model.front.standard, rear: model.rear.standard, mode: "A-1", ...values };
  go("edit");
}
$("add").addEventListener("click", () => startDraft());

function renderSaved() {
  const list = loadFavourites();
  showError("storage-error", "");
  $("saved-empty").hidden = list.length > 0;
  $("saved-list").replaceChildren(...list.map((f) => {
    const edit = el("button", { className: "btn quiet", textContent: "Edit", ariaLabel: `Edit ${f.name}` });
    edit.onclick = () => startDraft(f);
    const del = el("button", { className: "btn quiet", textContent: "Delete", ariaLabel: `Delete ${f.name}` });
    del.onclick = () => {
      if (!confirm(`Delete "${f.name}"?`)) return;
      const ok = storeFavourites(loadFavourites().filter((x) => x.id !== f.id));
      renderSaved();
      updateCount();
      if (!ok) showError("storage-error", STORAGE_FAILED);
      $("saved").querySelector("h1").focus();
    };
    const cell = (k, v) => el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v }));
    return el("li", { className: "card" },
      el("h2", { textContent: f.name }),
      el("dl", {}, cell("Rear", `${f.rear} clicks`), cell("Front", `${f.front} turns`), cell("Mode", f.mode)),
      ...(f.note ? [el("p", { className: "note", textContent: f.note })] : []),
      el("div", { className: "actions row" }, edit, del));
  }));
}

function fillEditForm() {
  const d = state.draft;
  $("edit").querySelector("h1").textContent = d.id ? "Edit setup" : "Save a setup";
  $("f-name").value = d.name;
  $("f-rear").value = d.rear;
  $("f-front").value = d.front;
  $("f-note").value = d.note;
  document.querySelector(`[name="f-mode"][value="${d.mode}"]`).checked = true;
  showError("edit-error", "");
}

$("edit-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const int = (id) => (/^\d+$/.test($(id).value.trim()) ? Number($(id).value) : NaN);
  const f = {
    id: state.draft.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: $("f-name").value.trim(),
    note: $("f-note").value.trim(),
    front: int("f-front"),
    rear: int("f-rear"),
    mode: document.querySelector('[name="f-mode"]:checked').value,
  };
  const fail = (field, text) => { showError("edit-error", text); $(field).focus(); };
  const bad = (v, r) => !(v >= r.min && v <= r.max);
  if (!f.name) return fail("f-name", "Give this setup a name.");
  if (bad(f.rear, model.rear)) return fail("f-rear", `Rear preload must be a whole number from ${model.rear.min} to ${model.rear.max}.`);
  if (bad(f.front, model.front)) return fail("f-front", `Front preload must be a whole number from ${model.front.min} to ${model.front.max}.`);

  const list = loadFavourites();
  const at = list.findIndex((x) => x.id === f.id);
  if (at >= 0) list[at] = f; else list.push(f);
  if (!storeFavourites(list)) return showError("edit-error", STORAGE_FAILED);
  state.draft = null;
  updateCount();
  // Replace the form in history, so "back" does not reopen it.
  location.replace("#saved");
});

/* ---------- Start ---------- */
$("f-rear-label").textContent = `Rear preload (${model.rear.min}–${model.rear.max})`;
$("f-front-label").textContent = `Front preload, both legs (${model.front.min}–${model.front.max})`;
$("manual-link").textContent = model.manual.title;
$("manual-link").href = model.manual.url;
$("thumb-link").href = model.rearRuleOfThumb.url;
// Browsers may restore form fields after a reload; start from a known state.
$("load-form").reset();
drawBike();
updateLoad();
updateCount();
route(false);

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
