// A grid or martingale basket in one direction: which orders open, and at which
// price the broker closes everything. Pure arithmetic, no page access.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.QAGridMath = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // Contract sizes most MT5 brokers use for one lot; profit is in US dollars.
  const MARKETS = {
    XAUUSD: { contract: 100, unit: 1, digits: 2 },
    EURUSD: { contract: 100000, unit: 0.0001, digits: 5 },
    GBPUSD: { contract: 100000, unit: 0.0001, digits: 5 },
    USDJPY: { contract: 100000, unit: 0.01, digits: 3, inverse: true }
  };

  function within(value, low, high, whole) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < low || value > high || (whole && !Number.isInteger(value))) {
      throw new Error("range");
    }
    return value;
  }

  // Profit of a set of orders at one price. USD/JPY earns yen, converted at that price.
  function profit(orders, price, direction, market) {
    const gain = orders.reduce((sum, order) => sum + order.lots * (price - order.price), 0) * market.contract * direction;
    return market.inverse ? gain / price : gain;
  }

  function run(input) {
    const market = MARKETS[input.symbol];
    if (!market) throw new Error("range");
    const direction = input.side === "short" ? -1 : 1;
    const start = within(input.price, market.unit, 1e6), balance = within(input.balance, 1, 1e9);
    const first = within(input.lots, 0.01, 1000), multiplier = within(input.multiplier, 1, 10);
    const step = within(input.spacing, 0.1, 1e6) * market.unit;
    const count = within(input.orders, 1, 50, true), leverage = within(input.leverage, 1, 5000);
    const stopOut = within(input.stopOut, 0, 100) / 100;
    const marginOf = order => order.lots * market.contract * (market.inverse ? 1 : order.price) / leverage;

    // The price where equity falls to the stop-out share of the margin in use.
    function stopPrice(orders, margin) {
      const lots = orders.reduce((sum, order) => sum + order.lots, 0) * market.contract;
      const cost = orders.reduce((sum, order) => sum + order.lots * order.price, 0) * market.contract;
      const room = balance - stopOut * margin;
      let price;
      if (market.inverse) price = direction * cost / (room + direction * lots);
      else price = (direction * cost - room) / (direction * lots);
      return Number.isFinite(price) && price > 0 ? price : null;
    }

    const orders = [], rows = [];
    let margin = 0, stop = null, refused = null, needed = 0, all = [];
    for (let i = 0; i < count; i++) {
      const price = start - direction * i * step;
      if (price <= 0) break;
      const lots = Math.max(0.01, Math.round(first * multiplier ** i * 100 + 1e-9) / 100);
      const order = { price, lots };
      // What the full plan would take, whether or not this account can pay for it.
      const loss = -profit(all, price, direction, market);
      all = [...all, order];
      needed = Math.max(needed, loss + all.reduce((sum, item) => sum + marginOf(item), 0));
      if (stop !== null || refused !== null) continue;
      if (orders.length) {
        const hit = stopPrice(orders, margin);
        if (hit !== null && (hit - price) * direction >= 0) { stop = hit; continue; }
      }
      const equity = balance + profit(orders, price, direction, market);
      if (equity - margin < marginOf(order)) { refused = i + 1; continue; }
      orders.push(order);
      margin += marginOf(order);
      rows.push({ order: i + 1, price, lots, totalLots: orders.reduce((sum, item) => sum + item.lots, 0), loss: equity - balance, margin, equity });
    }
    if (!orders.length) throw new Error("margin");
    if (stop === null) stop = stopPrice(orders, margin);
    const last = all[all.length - 1].price - direction * step;
    if (last > 0) {
      needed = Math.max(needed, -profit(all, last, direction, market) + stopOut * all.reduce((sum, item) => sum + marginOf(item), 0));
    }
    const distance = stop === null ? null : Math.abs(start - stop);
    return { rows, refused, stop, needed, planned: all.length, distance, distanceUnits: distance === null ? null : distance / market.unit,
      percent: distance === null ? null : distance / start * 100,
      lossAtStop: stop === null ? null : -profit(orders, stop, direction, market) };
  }

  // Share of past starts whose worst move reached `percent`. `worst` holds the
  // 0%, 1%, ... 100% points of that worst move. Null means: never in the data.
  function reached(worst, percent) {
    const top = worst.length - 1;
    if (percent > worst[top]) return null;
    if (percent <= worst[0]) return 1;
    let i = worst.findIndex(value => value >= percent);
    const low = worst[i - 1], high = worst[i];
    return 1 - (i - 1 + (percent - low) / (high - low)) / top;
  }

  return { MARKETS, run, reached, profit };
});
