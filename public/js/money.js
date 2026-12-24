// Money sums. Everything is counted in whole paise/cents of the trip's main currency,
// so shares always add up exactly to the cost.
export const CURRENCIES = ['INR', 'AUD', 'USD', 'EUR', 'GBP', 'NZD', 'AED', 'SGD', 'THB', 'JPY', 'LKR', 'IDR'];

export function money(minor, cur) {
  const whole = cur === 'JPY' || cur === 'IDR' || Math.abs(minor) >= 100000 || minor % 100 === 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: cur, minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2,
  }).format(minor / 100);
}

// A cost in the main currency. cost.rate is how many main-currency units one unit of cost.cur was worth.
export const inMain = c => Math.round(c.amount * (c.rate || 1) * 100);

// Splits `total` in proportion to `weights` ({id: number}); leftover paise go to the largest remainders.
export function share(total, weights) {
  const ids = Object.keys(weights).filter(id => weights[id] > 0);
  const sum = ids.reduce((s, id) => s + weights[id], 0);
  if (!sum) return {};
  const rows = ids.map(id => { const x = total * weights[id] / sum; return { id, n: Math.floor(x), r: x - Math.floor(x) }; });
  let left = total - rows.reduce((s, r) => s + r.n, 0);
  for (const r of [...rows].sort((a, b) => b.r - a.r)) { if (left <= 0) break; r.n++; left--; }
  return Object.fromEntries(rows.map(r => [r.id, r.n]));
}

export function sharesOf(c) {
  const w = c.parts && Object.keys(c.parts).length ? c.parts : Object.fromEntries((c.among || []).map(id => [id, 1]));
  return share(inMain(c), w);
}

// Positive: this person is owed money. Negative: this person owes.
export function balances(costs) {
  const b = {};
  const add = (id, n) => { b[id] = (b[id] || 0) + n; };
  for (const c of costs) {
    const total = inMain(c);
    if (c.kind === 'payment') { add(c.paidBy, total); add(c.to, -total); continue; }
    const s = sharesOf(c);
    if (!Object.keys(s).length) continue;
    add(c.paidBy, total);
    for (const id in s) add(id, -s[id]);
  }
  return b;
}

// The fewest-payments-first way to square everyone up.
export function settle(b) {
  const owe = [], due = [];
  for (const id in b) { if (b[id] < 0) owe.push({ id, n: -b[id] }); else if (b[id] > 0) due.push({ id, n: b[id] }); }
  owe.sort((x, y) => y.n - x.n); due.sort((x, y) => y.n - x.n);
  const out = [];
  while (owe.length && due.length) {
    const n = Math.min(owe[0].n, due[0].n);
    out.push({ from: owe[0].id, to: due[0].id, n });
    owe[0].n -= n; due[0].n -= n;
    if (!owe[0].n) owe.shift();
    if (!due[0].n) due.shift();
  }
  return out;
}

export const spent = costs => costs.filter(c => c.kind !== 'payment').reduce((s, c) => s + inMain(c), 0);

// One line per person, in main currency: what they paid for, their share, money paid back either way, and what is left.
export function ledger(costs) {
  const all = {}, of = id => (all[id] ||= { paid: 0, share: 0, sent: 0, got: 0, net: 0 });
  for (const c of costs) {
    const n = inMain(c);
    if (c.kind === 'payment') { of(c.paidBy).sent += n; of(c.to).got += n; continue; }
    const s = sharesOf(c); if (!Object.keys(s).length) continue;
    of(c.paidBy).paid += n; for (const id in s) of(id).share += s[id];
  }
  for (const x of Object.values(all)) x.net = x.paid + x.sent - x.share - x.got;
  return all;
}
