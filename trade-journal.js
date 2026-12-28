// Local summaries use the calendar day printed in the report, including offset timestamps.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.QAJournal = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAX_BYTES = 4 * 1024 * 1024, MAX_NOTE = 500, MAX_ROWS = 100000;
  const VERSION = "qa-journal-1";
  const stamp = /^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)?)?$/;

  function check(ok, reason = "invalid") {
    if (!ok) throw Error(reason);
  }

  // Match the report parser's eight decimal places. Sum before converting back to cash.
  function units(n) {
    check(Number.isFinite(n) && Math.abs(n) <= 1e12);
    const fixed = n.toFixed(8);
    check(Math.abs(Number(fixed) - n) <= Math.abs(n) * Number.EPSILON * 8);
    return BigInt(fixed.replace(".", ""));
  }

  function finish(group) {
    check(group.net >= -100000000000000000000n && group.net <= 100000000000000000000n, "overflow");
    return {...group, net:Number(group.net) / 1e8};
  }

  function period() {
    return {net:0n, count:0, wins:0, losses:0, activeDays:0};
  }

  function summarize(trades) {
    check(Array.isArray(trades) && trades.length && trades.length <= MAX_ROWS);
    const byDay = new Map();
    for (const [i, trade] of trades.entries()) {
      const time = trade?.time;
      check(typeof time === "string" && time.length > 0, "undated");
      check(stamp.test(time));
      const date = time.slice(0, 10);
      if (!byDay.has(date)) {
        const ms = Date.parse(date);
        check(Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === date);
        byDay.set(date, {date, net:0n, count:0, wins:0, losses:0, first:i+1, last:i+1});
      }
      const group = byDay.get(date), delta = units(trade.net);
      group.net += delta;
      group.count++;
      if (delta > 0n) group.wins++;
      if (delta < 0n) group.losses++;
      group.last = i+1;
    }
    // Different time offsets can make a printed day recur after another label.
    const days = [], months = [], weekdays = Array.from({length:7}, period);
    for (const date of Array.from(byDay.keys()).sort()) {
      const day = byDay.get(date), month = date.slice(0, 7);
      if (months.at(-1)?.month !== month) months.push({month, ...period()});
      const mondayIndex = (new Date(date).getUTCDay() + 6) % 7;
      for (const target of [months.at(-1), weekdays[mondayIndex]]) {
        target.net += day.net;
        target.count += day.count;
        target.wins += day.wins;
        target.losses += day.losses;
        target.activeDays++;
      }
      days.push(finish(day));
    }
    return {days, months:months.map(finish), weekdays:weekdays.map(finish)};
  }

  // Compare daily totals only with earlier, active dates on the same printed weekday.
  function priorWeekdays(summary, date) {
    const days=summary.days;
    const index=days.findIndex(d=>d.date===date);
    check(index>=0,"invalid");
    const weekday=new Date(date).getUTCDay();
    const prior=[];
    for(let i=index-1;i>=0&&prior.length<8;i--){
      const d=days[i];
      if(new Date(d.date).getUTCDay()===weekday)
        prior.push({date:d.date,count:d.count,net:d.net});
    }
    if(!prior.length)return {prior,median:null,difference:null};
    const sorted=prior.map(d=>d.net).sort((a,b)=>a-b);
    const twice=units(sorted[Math.floor((sorted.length-1)/2)])+units(sorted[Math.floor(sorted.length/2)]);
    return {prior,median:Number(twice)/2e8,difference:Number(2n*units(days[index].net)-twice)/2e8};
  }

  // Compact fixed-order tuples keep long reports small. Never serialize the source object.
  function totals(summary) {
    const days = summary?.days;
    check(Array.isArray(days) && days.length && days.length <= MAX_ROWS, "archive");
    return days.map(({date,net,count,wins,losses}, i) => {
      check(typeof date === "string" && /^\d{4}-\d\d-\d\d$/.test(date) &&
        (!i || date > days[i-1].date) && Number.isFinite(net) &&
        [count,wins,losses].every(n => Number.isInteger(n) && n >= 0 && n <= MAX_ROWS) &&
        count > 0 && wins + losses <= count, "archive");
      return [date,net,count,wins,losses];
    });
  }

  function checkedNotes(entries, days) {
    check(Array.isArray(entries) && entries.length <= days.length, "note");
    const allowed = new Set(days.map(day => day[0])), notes = new Map();
    let total = 0;
    for (const row of entries) {
      check(Array.isArray(row) && row.length === 2, "note");
      const [date, text] = row;
      check(allowed.has(date) && !notes.has(date) && typeof text === "string" &&
        text.length <= MAX_NOTE && !text.includes("\0"), "note");
      // Bound memory before stringifying large collections of repeated notes.
      total += text.length;
      check(total <= MAX_BYTES, "too_large");
      notes.set(date,text);
    }
    return notes;
  }

  function bounded(text) {
    check(typeof text === "string", "archive");
    check(text.length <= MAX_BYTES && new TextEncoder().encode(text).length <= MAX_BYTES, "too_large");
    return text;
  }

  function encode(summary, notes, synthetic) {
    check(typeof synthetic === "boolean", "archive");
    check(notes instanceof Map, "note");
    const days = totals(summary);
    const pairs = Array.from(checkedNotes(Array.from(notes), days));
    return bounded(JSON.stringify({version:VERSION, synthetic, days, notes:pairs}));
  }

  function decode(text, summary, synthetic, allowLaterDays = false) {
    bounded(text);
    let data;
    try { data = JSON.parse(text); } catch { throw Error("archive"); }
    check(data && data.version === VERSION && typeof data.synthetic === "boolean" &&
      Array.isArray(data.days) && Array.isArray(data.notes) && Object.keys(data).length === 4, "archive");
    const days = totals(summary);
    const prefix = allowLaterDays === true && synthetic === false && data.days.length > 0 && data.days.length < days.length;
    check(synthetic === data.synthetic && (days.length === data.days.length || prefix) &&
      days.slice(0, data.days.length).every((day,i) => {
        const saved = data.days[i];
        return Array.isArray(saved) && saved.length === day.length && day.every((n,j) => n === saved[j]);
      }), "mismatch");
    return checkedNotes(data.notes, data.days);
  }

  return Object.freeze({summarize, priorWeekdays, encode, decode, MAX_BYTES, MAX_NOTE});
});
