/* Versioned personal data stays in the player's browser. */
(function (root) {
  "use strict";
  const local = typeof module !== "undefined" && module.exports;
  const map = local ? require("./manual-map-model.js") : root.LeonidaMap;
  const nearby = local ? require("./nearby-model.js") : root.LeonidaNearby;
  const journal = local ? require("./money-journal.js") : root.LeonidaJournal;
  const key = "leonida-personal-v1";
  const recoveryKey = "leonida-personal-before-import-v1";
  const maxBytes = 4_500_000;
  const own = (object, property) => Object.hasOwn(object, property);
  const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const id = value => typeof value === "string" && value.length > 0 && value.length <= 180;
  const date = value => typeof value === "string" && value.length === 24 && Number.isFinite(Date.parse(value));
  const recordTypes = {
    progress: value => typeof value === "boolean",
    favorites: value => typeof value === "boolean",
    notes: value => typeof value === "string" && value.length <= 1000,
  };

  function records(value, check) {
    if (!object(value) || Object.keys(value).length > 20_000) throw Error("records");
    const result = Object.create(null);
    for (const [key, entry] of Object.entries(value)) {
      if (!id(key) || !object(entry) || !check(entry.value) || (entry.at !== null && !date(entry.at))) throw Error("record");
      result[key] = { value: entry.value, at: entry.at };
    }
    return result;
  }

  function normalize(state) {
    if (!object(state) || !object(state.map) || !object(state.prefs) || !object(state.journal) || !object(state.journal.entries)) throw Error("state");
    if (!Array.isArray(state.map.points) || state.map.points.length > 500 || !own(state.map, "position")) throw Error("map");
    if (state.map.position !== null && !map.valid(state.map.position)) throw Error("position");
    const normalizedMap = map.read(JSON.stringify(state.map));
    if (normalizedMap.points.length !== state.map.points.length || normalizedMap.points.some(p => !id(p.id)) ||
        new Set(normalizedMap.points.map(p => p.id)).size !== normalizedMap.points.length) throw Error("points");
    const normalizedJournal = journal.read(JSON.stringify(state.journal));
    if (Object.keys(normalizedJournal.entries).length !== Object.keys(state.journal.entries).length ||
        Object.entries(normalizedJournal.entries).some(([key, value]) => value.runs.length !== state.journal.entries[key].runs.length)) throw Error("journal");
    if (!object(state.circuit) || typeof state.circuit.enabled !== "boolean") throw Error("circuit");
    const result = {
      map: normalizedMap, prefs: nearby.options(state.prefs), journal: normalizedJournal,
      circuit: { enabled: state.circuit.enabled }, theme: state.theme === "light" ? "light" : "dark",
      locale: state.locale === "en" ? "en" : "fr",
    };
    for (const [name, validate] of Object.entries(recordTypes)) result[name] = records(state[name], validate);
    return result;
  }

  function parsing(value) {
    try { return JSON.parse(value); } catch { return null; }
  }

  function load(storage) {
    const saved = parsing(storage.getItem(key));
    if (saved?.version === 1) return normalize(saved.state);
    const oldMap = map.read(storage.getItem("leonida-manual-v1"));
    const oldDiscovery = parsing(storage.getItem("leonida-discover-v1"));
    const progress = Object.create(null);
    for (const row of oldMap.points) if (row.done && id(row.id)) progress[row.id] = { value: true, at: null };
    for (const key of Array.isArray(oldDiscovery?.completed) ? oldDiscovery.completed : []) {
      if (id(key)) progress[key] = { value: true, at: null };
    }
    return {
      map: oldMap, prefs: nearby.options(oldDiscovery?.prefs), progress,
      favorites: Object.create(null), notes: Object.create(null), journal: journal.read(storage.getItem("leonida-money-journal-v1")),
      circuit: { enabled: false }, theme: "dark", locale: "fr",
    };
  }

  const empty = () => load({ getItem: () => null });

  function encode(state) {
    const raw = JSON.stringify({ format: "leonida-backup", version: 1, state: normalize(state) });
    if (new TextEncoder().encode(raw).length > maxBytes) throw Error("size");
    return raw;
  }

  function decode(raw) {
    if (typeof raw !== "string" || new TextEncoder().encode(raw).length > maxBytes) throw Error("size");
    const data = parsing(raw);
    if (data?.format !== "leonida-backup" || data.version !== 1) throw Error("format");
    return normalize(data.state);
  }

  const instant = entry => Date.parse(entry?.at) || 0;

  function mergeRecords(current, incoming) {
    const result = Object.assign(Object.create(null), current);
    for (const [key, next] of Object.entries(incoming)) {
      if (!own(result, key) || instant(next) > instant(result[key])) result[key] = next;
    }
    return result;
  }

  function merge(current, incoming) {
    const points = new Map(incoming.map.points.map(point => [point.id, point]));
    for (const point of current.map.points) points.set(point.id, point);
    const position = !current.map.position || (incoming.map.position && instant(incoming.map.position) > instant(current.map.position))
      ? incoming.map.position : current.map.position;
    const entries = Object.assign(Object.create(null), current.journal.entries);
    for (const [key, value] of Object.entries(incoming.journal.entries)) {
      if (!own(entries, key)) { entries[key] = value; continue; }
      const old = entries[key];
      const observations = new Map();
      for (const run of [...old.runs, ...value.runs]) observations.set(JSON.stringify([run.at, run.gain, run.cost, run.minutes]), run);
      const runs = [...observations.values()].sort((a, b) => instant(a) - instant(b)).slice(-30);
      const repeat = instant(value.runs.at(-1)) > instant(old.runs.at(-1)) ? value.repeat : old.repeat;
      entries[key] = { repeat, runs };
    }
    const result = { ...current, map: { ...current.map, points: [...points.values()], position }, journal: { entries } };
    for (const name of Object.keys(recordTypes)) result[name] = mergeRecords(current[name], incoming[name]);
    return normalize(result);
  }

  function save(storage, state) {
    storage.setItem(key, encode(state));
  }

  function apply(storage, before, after) {
    const previous = encode(before);
    const next = encode(after);
    storage.setItem(recoveryKey, previous);
    storage.setItem(key, next);
  }

  function summary(state) {
    return {
      points: state.map.points.length, position: Boolean(state.map.position),
      objectives: Object.values(state.progress).filter(x => x.value).length,
      favorites: Object.values(state.favorites).filter(x => x.value).length,
      notes: Object.values(state.notes).filter(x => x.value).length,
      observations: Object.values(state.journal.entries).reduce((total, entry) => total + entry.runs.length, 0),
    };
  }

  const api = { key, recoveryKey, maxBytes, empty, load, encode, decode, merge, save, apply, summary };
  if (local) module.exports = api;
  else root.LeonidaPersonal = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
