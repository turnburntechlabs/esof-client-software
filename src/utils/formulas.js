// ─────────────────────────────────────────────────────────────
// FORMULA ENGINE  — mirrors every Excel formula exactly
// Column references from the original spreadsheet noted inline
// ─────────────────────────────────────────────────────────────

/**
 * Core computed fields for a client record.
 * All formulas match the Excel sheet exactly.
 */
export function compute(c) {
  const contribution = c.contribution ?? 0;
  const total_target = c.total_target ?? 0;
  const commitment   = c.commitment ?? 0;
  const man_fee_pct  = c.man_fee_pct ?? 0;
  const dist_pct     = c.dist_pct ?? 0;
  const perf_fee_pct = c.perf_fee_pct ?? 0;

  // Col AT:  Units = Contribution / 1,00,000  (face value ₹1L)
  const units = contribution / 100000;

  // Col AU:  NAV = Contribution / Units  (always ₹1,00,000 for new sub)
  const nav = units > 0 ? contribution / units : 100000;

  // Col AV:  AUM = Units × NAV  (cross-check equals Contribution)
  const aum = units * nav;

  // Col AC:  To Be Invest = Total Target − Contribution − Commitment
  const to_invest = total_target - contribution - commitment;

  // Col AX:  Man Fee (Annual) = Contribution × Man Fee %
  const man_fee_y = contribution * man_fee_pct;

  // Col AY:  Man Fee (Monthly) = Annual / 12
  const man_fee_m = man_fee_y / 12;

  // Col BA:  Dist Amt = Man Fee Monthly × Dist %
  const dist_amt = man_fee_m * dist_pct;

  // Col BB:  Net Man Fee (Monthly) = Man Fee Monthly − Dist Amt
  const net_man_fee = man_fee_m - dist_amt;

  // Col BD:  Perf Fee = Contribution × Perf Fee %
  const perf_fee = contribution * perf_fee_pct;

  // Derived progress
  const progress_pct = total_target > 0
    ? Math.min(100, (contribution / total_target) * 100)
    : contribution > 0 ? 100 : 0;

  return {
    units, nav, aum,
    to_invest,
    man_fee_y, man_fee_m,
    dist_amt, net_man_fee,
    perf_fee,
    progress_pct,
  };
}

/**
 * Portfolio-level aggregates across a list of clients.
 */
export function aggregatePortfolio(clients) {
  return clients.reduce((acc, c) => {
    const f = compute(c);
    acc.total_contribution += c.contribution;
    acc.total_target       += c.total_target;
    acc.total_commitment   += c.commitment;
    acc.total_units        += f.units;
    acc.total_aum          += f.aum;
    acc.total_man_fee_y    += f.man_fee_y;
    acc.total_man_fee_m    += f.man_fee_m;
    acc.total_dist_amt     += f.dist_amt;
    acc.total_net_man_fee  += f.net_man_fee;
    acc.total_perf_fee     += f.perf_fee;
    acc.total_to_invest    += Math.max(0, f.to_invest);
    return acc;
  }, {
    total_contribution: 0, total_target: 0, total_commitment: 0,
    total_units: 0, total_aum: 0,
    total_man_fee_y: 0, total_man_fee_m: 0,
    total_dist_amt: 0, total_net_man_fee: 0,
    total_perf_fee: 0, total_to_invest: 0,
  });
}

// ─────────────────────────────────────────────────────────────
// FORMATTING HELPERS
// ─────────────────────────────────────────────────────────────

export function fmtINR(val, compact = false) {
  if (val === 0 || val === null || val === undefined) return '—';
  if (compact) {
    if (Math.abs(val) >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (Math.abs(val) >= 100000)  return `₹${(val / 100000).toFixed(2)} L`;
  }
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
}

export function fmtCr(val) { return fmtINR(val, true); }

export function fmtPct(val) {
  if (val === 0 || val == null) return '0.00%';
  return (val * 100).toFixed(2) + '%';
}

export function fmtUnits(val) {
  if (!val) return '—';
  return val.toFixed(2);
}

// ─────────────────────────────────────────────────────────────
// CONDITIONAL FORMATTING RULES (mirrors Excel CF)
// Returns one of: 'danger' | 'warning' | 'info' | null
// ─────────────────────────────────────────────────────────────
export function cellFlag(value) {
  if (!value || typeof value !== 'string') return null;
  const v = value.toLowerCase();
  if (v.startsWith('require') || v === 'required') return 'danger';
  if (v.startsWith('to be'))                        return 'warning';
  if (v.includes('pending'))                         return 'warning';
  return null;
}

// Avatar colour (deterministic from name)
const AVATAR_COLORS = [
  '#1a56a4','#047857','#b45309','#6d28d9',
  '#be185d','#0e7490','#374151','#92400e',
  '#0369a1','#15803d','#c2410c','#7c3aed',
];
export function avatarColor(name = '') {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % AVATAR_COLORS.length;
  return AVATAR_COLORS[h];
}
export function initials(name = '') {
  return name.trim().slice(0, 2).toUpperCase();
}
