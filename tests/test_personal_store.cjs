const { test } = require("node:test");
const assert = require("node:assert/strict");
const P = require("../preview/personal-store.js");

const old = "2026-11-27T00:00:00.000Z", recent = "2026-11-28T00:00:00.000Z";
function storage(first = {}, blocked) {
  const contents = new Map(Object.entries(first));
  return {
    getItem: key => contents.get(key) ?? null,
    setItem(key, value) {
      if (key === blocked) throw Error("quota");
      contents.set(key, value);
    },
  };
}

test("loads legacy position, completed items, preferences and journal together", () => {
  const saved = storage({
    "leonida-manual-v1": JSON.stringify({ position: { x: 3, y: 7, at: old }, points: [{ id: "my-pin", x: 5, y: 8, name: "Un lieu", kind: "other", done: true }] }),
    "leonida-discover-v1": JSON.stringify({ prefs: { goal: "money", rememberGoal: true }, completed: ["game-pin"] }),
    "leonida-money-journal-v1": JSON.stringify({ entries: { "game-pin": { repeat: "unique", runs: [{ at: old, gain: 200, cost: 30, minutes: 5 }] } } }),
  });
  const restored = P.load(saved);
  assert.equal(restored.map.position.at, old);
  assert.equal(restored.progress["my-pin"].value, true);
  assert.equal(restored.progress["game-pin"].value, true);
  assert.equal(restored.prefs.goal, "money");
  assert.equal(P.summary(restored).observations, 1);
  P.save(saved, restored);
  assert.deepEqual(P.load(saved), restored);
});

test("round trips personal notes, favorites, circuit, theme and position", () => {
  const original = P.empty();
  original.map.position = { x: 11, y: 40, at: old, label: "Centre", approximate: true };
  original.notes.saved = { value: "Revenir demain", at: old };
  original.favorites.saved = { value: true, at: recent };
  original.circuit.enabled = true;
  original.theme = "light";
  original.locale = "en";
  assert.deepEqual(P.decode(P.encode(original)), original);
});

test("uses fresh progress and notes without duplicating journal runs", () => {
  const current = P.empty(), incoming = P.empty();
  current.progress.item = { value: true, at: old };
  incoming.progress.item = { value: false, at: recent };
  current.notes.item = { value: "Ma note", at: recent };
  incoming.notes.item = { value: "Autre note", at: old };
  incoming.favorites.item = { value: true, at: old };
  const run = { at: old, gain: 210, cost: 20, minutes: 4 };
  current.journal.entries.item = { repeat: "unknown", runs: [run] };
  incoming.journal.entries.item = { repeat: "repeatable", runs: [run, { ...run, at: recent }] };
  const merged = P.merge(current, incoming);
  assert.equal(merged.progress.item.value, false);
  assert.equal(merged.notes.item.value, "Ma note");
  assert.equal(merged.favorites.item.value, true);
  assert.equal(merged.journal.entries.item.runs.length, 2);
  assert.equal(merged.journal.entries.item.repeat, "repeatable");
});

test("rejects unknown versions, malformed records and invalid coordinates", () => {
  assert.throws(() => P.decode('{"format":"leonida-backup","version":2}'), /format/);
  const incoming = JSON.parse(P.encode(P.empty()));
  incoming.state.map.position = { x: 1025, y: 3 };
  assert.throws(() => P.decode(JSON.stringify(incoming)), /position/);
  incoming.state.map.position = null;
  incoming.state.progress.item = { value: "true", at: old };
  assert.throws(() => P.decode(JSON.stringify(incoming)), /record/);
});

test("backup keeps the previous state and impossible writes leave active data intact", () => {
  const previous = P.empty(), next = P.empty();
  next.progress.a = { value: true, at: old };
  const available = storage();
  P.apply(available, previous, next);
  assert.equal(P.load(available).progress.a.value, true);
  assert.deepEqual(P.decode(available.getItem(P.recoveryKey)), previous);
  for (const key of [P.key, P.recoveryKey]) {
    const quota = storage({ [P.key]: P.encode(previous) }, key);
    assert.throws(() => P.apply(quota, previous, next), /quota/);
    assert.deepEqual(P.load(quota), previous);
  }
});
