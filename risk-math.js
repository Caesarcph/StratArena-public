(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.QARisk = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // Inputs are decimal numbers in the units shown by each form. No broker
  // settings, rates, or conversions are inferred from the symbol.
  function number(raw, min = 0, max = 1e12, integer = false, reason = "invalid") {
    if (typeof raw === "string") {
      raw = raw.trim();
      if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw) || raw.length > 64) throw Error(reason);
      const parsed = Number(raw);
      if (!parsed && /[1-9]/.test(raw.split(/e/i)[0])) throw Error(reason);
      raw = parsed;
    }
    if (!Number.isFinite(raw) || raw < min || raw > max || (integer && !Number.isInteger(raw)) ||
        (raw !== 0 && Math.abs(raw) < 1e-12)) throw Error(reason);
    return raw;
  }

  function positive(raw) {
    return number(raw, 1e-12);
  }

  function bound(value) {
    if (!Number.isFinite(value) || Math.abs(value) > 1e15) throw Error("overflow");
    return value === 0 ? 0 : value;
  }

  // Use the input numbers' decimal representations at step boundaries. A
  // floating-point division such as 0.3 / 0.1 can otherwise drop a whole lot step.
  function decimal(n) {
    const [mantissa, exponent] = n.toExponential().split("e");
    const places = (mantissa.split(".")[1] || "").length;
    return { units: BigInt(mantissa.replace(".", "")), power: Number(exponent) - places };
  }

  function product(values) {
    let units = 1n, power = 0;
    for (const n of values) {
      const part = decimal(n);
      units *= part.units;
      power += part.power;
    }
    return { units, power };
  }

  function amount({ units, power }) {
    const value = Number(units + "e" + power);
    if (!value && units !== 0n) throw Error("overflow");
    return bound(value);
  }

  function multiply(...values) {
    return amount(product(values));
  }

  function sum(...values) {
    const parts = values.map(decimal);
    const power = Math.min(...parts.map(p => p.power));
    const units = parts.reduce((total, p) => total + p.units * 10n ** BigInt(p.power - power), 0n);
    return amount({ units, power });
  }

  function recovery(input) {
    const capital = positive(input?.capital);
    const loss = number(input.loss, 0, 100);
    const rate = number(input.rate, -100);
    if (rate <= -100) throw Error("invalid");
    const deposit = number(input.deposit);
    const periods = number(input.periods, 1, 600, true);
    const retained = sum(100, -loss);
    const start = multiply(capital, retained, 0.01);
    const required = retained === 0 ? null : bound(100 * loss / retained);
    const growth = multiply(sum(100, rate), 0.01);
    const path = [start];
    let recovered = loss === 0 ? 0 : null;
    for (let month = 1; month <= periods; month++) {
      const balance = sum(multiply(path[month - 1], growth), deposit);
      path.push(balance);
      if (recovered === null && balance >= capital) recovered = month;
    }
    const final = path[periods];
    const contributed = multiply(deposit, periods);
    return { start, required, final, contributed, profit: sum(final, -start, -contributed), recovered, path };
  }

  function sizing(input) {
    const equity = positive(input?.equity);
    const risk = number(input.risk, 0, 100);
    const stop = positive(input.stop);
    const pip = positive(input.pip);
    const contract = positive(input.contract);
    const price = positive(input.price);
    const conversion = number(input.conversion, 1e-12, 1e12, false, "conversion");
    const leverage = positive(input.leverage);
    const step = positive(input.step);
    const pipFactors = input.pipValue == null ? [pip, contract, conversion] : [positive(input.pipValue)];
    const pipValue = multiply(...pipFactors);
    const cash = product([equity, risk, 0.01]);
    const unitRisk = product([step, stop, ...pipFactors]);
    const shift = cash.power - unitRisk.power;
    const steps = shift >= 0 ? cash.units * 10n ** BigInt(shift) / unitRisk.units
      : cash.units / (unitRisk.units * 10n ** BigInt(-shift));
    if (steps > BigInt(Number.MAX_SAFE_INTEGER)) throw Error("overflow");
    const budget = amount(cash);
    const lots = multiply(Number(steps), step);
    const loss = multiply(Number(steps), step, stop, ...pipFactors);
    const notional = multiply(lots, contract, price, conversion);
    const margin = bound(notional / leverage);
    return { budget, pipValue, lots, loss, notional, margin, shortfall: Math.max(0, sum(margin, -equity)) };
  }

  function costs(input) {
    const lots = positive(input?.lots);
    const pipValue = positive(input.pipValue);
    const sides = number(input.sides, 1, 2, true);
    const nights = number(input.nights, 0, 1e12, true);
    const trades = number(input.trades, 0, 1e12, true);
    // Spread once, slippage per leg, commission only on the declared charged legs.
    const spread = multiply(number(input.spread), lots, pipValue);
    const slip = multiply(2, number(input.slip), lots, pipValue);
    const commission = multiply(sides, number(input.commission), lots);
    const swap = multiply(nights, number(input.swap, -1e12), lots);
    const total = sum(spread, slip, commission, swap);
    const monthly = multiply(total, trades);
    const breakeven = bound(total / (lots * pipValue));
    return { spread, slip, commission, swap, total, monthly, breakeven };
  }

  function grid(input) {
    const equity = positive(input?.equity);
    const multiplier = number(input.multiplier, 1);
    const spacing = positive(input.spacing);
    const levels = number(input.levels, 1, 50, true);
    const pipValue = positive(input.pipValue);
    const marginPerLot = positive(input.marginPerLot);
    let lots = positive(input.lots), totalLots = 0, loss = 0, blocked = null;
    const rows = [];
    for (let level = 1; level <= levels; level++) {
      // Existing layers absorb the next adverse interval. The proposed new
      // layer starts with no price loss, but consumes margin immediately.
      if (level > 1) {
        loss = sum(loss, multiply(totalLots, spacing, pipValue));
        lots = multiply(lots, multiplier);
      }
      totalLots = sum(totalLots, lots);
      const margin = multiply(totalLots, marginPerLot);
      const remaining = sum(equity, -loss, -margin);
      rows.push({ level, lots, totalLots, loss, margin, remaining });
      if (remaining <= 0) {
        blocked = level;
        break;
      }
    }
    return { rows, blocked };
  }

  function kelly(input) {
    const win = number(input?.win, 0, 100);
    const avgWin = positive(input.avgWin);
    const avgLoss = positive(input.avgLoss);
    const cost = number(input.cost);
    const sample = number(input.sample, 1, 1e12, true);
    const payoff = sum(avgWin, -cost);
    const expectancy = sum(multiply(win, avgWin, 0.01), -multiply(sum(100, -win), avgLoss, 0.01), -cost);
    const full = payoff > 0 && expectancy > 0 ? bound(100 * (expectancy / payoff)) : 0;
    return { expectancy, full, half: full / 2, quarter: full / 4, small: sample < 30 };
  }

  return { recovery, sizing, costs, grid, kelly };
});
