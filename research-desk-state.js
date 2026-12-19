// Public research selections only. The caller owns storage, sign-off and the
// verified catalog. No metrics, search terms or account fields cross this API.
(function () {
  "use strict";

  const KEY = "quant-arena:research-desk";
  const LIMIT = 50;
  const LIST_BYTES = 8192;
  const STORAGE_BYTES = 16384;
  const VERSION = 1;
  const PAIR = ["strategy", "symbol"];
  const ENTRY = [...PAIR, "run", "through", "publication", "series"];

  function requireValue(ok, reason = "invalid") {
    if (!ok) throw new Error(reason);
  }

  function fields(item, names, exact = true) {
    requireValue(item && typeof item === "object" && !Array.isArray(item) &&
      (!exact || Object.keys(item).length === names.length) &&
      names.every(name => Object.hasOwn(item, name)));
  }

  function pair(item) {
    fields(item, PAIR, false);
    const {strategy, symbol} = item;
    requireValue(typeof strategy === "string" && /^[A-Z]{1,16}-[0-9]{2}$/.test(strategy));
    requireValue(typeof symbol === "string" && symbol.length <= 32 &&
      /^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*(?:=X)?$/.test(symbol));
    return {strategy, symbol};
  }

  function key(item) {
    const {strategy, symbol} = pair(item);
    return strategy + "/" + symbol;
  }

  function entry(item) {
    fields(item, ENTRY, false);
    const {run, through, publication, series} = item;
    requireValue([run,series].every(value => typeof value === "string" && /^[0-9a-f]{64}$/.test(value)));
    requireValue(typeof through === "string" && /^(?!0000)\d{4}-\d{2}-\d{2}$/.test(through) &&
      Number.isFinite(Date.parse(through)) && new Date(through).toISOString().slice(0,10) === through);
    requireValue(typeof publication === "string" &&
      /^(?!0000)\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(publication) &&
      Number.isFinite(Date.parse(publication)) && new Date(publication).toISOString() === publication);
    return {...pair(item), run, through, publication, series};
  }

  function collect(items, project, exactFields) {
    requireValue(Array.isArray(items));
    requireValue(items.length <= LIMIT, "limit");
    const seen = new Set();
    const result = [];
    for (const item of items) {
      if (exactFields) fields(item, exactFields);
      const row = project(item);
      const id = key(row);
      requireValue(!seen.has(id), "duplicate");
      seen.add(id);
      result.push(row);
    }
    return result;
  }

  function parse(raw, portable) {
    const name = portable ? "pairs" : "items";
    requireValue(typeof raw === "string" && raw.length > 0 && raw.length <= (portable ? LIST_BYTES : STORAGE_BYTES));
    let data;
    try { data = JSON.parse(raw); }
    catch (_) { throw new Error("invalid"); }
    fields(data, ["version", name]);
    requireValue(data.version === VERSION, "version");
    const rows = portable ? collect(data.pairs, pair, PAIR) : collect(data.items, entry, ENTRY);
    // All allowed fields use plain ASCII and contain no whitespace or escapes.
    // Re-serialize only after bounding the shape. This catches duplicate keys
    // that JSON.parse would silently merge, including escaped spellings.
    requireValue(raw.replace(/[\x20\t\r\n]/g, "") === JSON.stringify(data));
    return rows;
  }

  function decode(raw) {
    return raw === null ? [] : parse(raw, false);
  }

  function encode(items) {
    return JSON.stringify({version: VERSION, items: collect(items, entry, ENTRY)});
  }

  function exportList(items) {
    return JSON.stringify({version: VERSION, pairs: collect(items, pair)}, null, 2);
  }

  function readList(raw) {
    return parse(raw, true);
  }

  // Canonical UTC timestamps and days sort in chronological order. An older
  // release must not replace a baseline even if its observations extend later.
  function older(saved, current) {
    return current.publication < saved.publication || current.through < saved.through;
  }

  function status(saved, current) {
    const previous = entry(saved);
    if (current == null) return "missing";
    const next = entry(current);
    if (key(previous) !== key(next)) return "missing";
    if (older(previous, next)) return "older";
    // A run identifies one immutable observation set. A fresh run can also
    // reflect a metadata change without any change to the daily records.
    if (previous.run === next.run) {
      return previous.through === next.through && previous.series === next.series ? "same" : "inconsistent";
    }
    if (next.through > previous.through) return "updated";
    return previous.series === next.series ? "metadata" : "revised";
  }

  function upsert(items, current) {
    const result = collect(items, entry, ENTRY);
    const next = entry(current);
    const id = key(next);
    const i = result.findIndex(row => key(row) === id);
    if (i < 0) {
      requireValue(result.length < LIMIT, "limit");
      result.push(next);
    } else {
      const change = status(result[i], next);
      requireValue(change !== "older" && change !== "inconsistent", change);
      if (change !== "same") result[i] = next;
    }
    return result;
  }

  const api = Object.freeze({KEY, LIMIT, LIST_BYTES, key, decode, encode, status, upsert, exportList, readList});
  if (typeof module === "object" && module.exports) module.exports = api;
  else globalThis.QADeskState = api;
})();
