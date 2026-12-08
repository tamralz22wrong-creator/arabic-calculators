/* Pure calculation functions. No DOM access, so they can be tested in Node. */
const Calc = {
  /** Monthly payment for a fixed-rate loan. annualRate in percent, months > 0. */
  loan(principal, annualRate, months) {
    if (!(principal > 0) || !(months > 0) || annualRate < 0) return null;
    const r = annualRate / 100 / 12;
    const payment = r === 0 ? principal / months
      : principal * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
    const total = payment * months;
    return { payment, total, interest: total - principal };
  },
  /** Flat-rate installment (common in Egyptian retail): interest = principal * rate * years. */
  flat(principal, annualRate, months) {
    if (!(principal > 0) || !(months > 0) || annualRate < 0) return null;
    const interest = principal * (annualRate / 100) * (months / 12);
    const total = principal + interest;
    return { payment: total / months, total, interest };
  },
  /** Amortization schedule for the reducing-balance loan. */
  schedule(principal, annualRate, months) {
    const l = Calc.loan(principal, annualRate, months);
    if (!l) return [];
    const r = annualRate / 100 / 12;
    let bal = principal; const rows = [];
    for (let i = 1; i <= months; i++) {
      const interest = bal * r;
      const part = l.payment - interest;
      bal = Math.max(0, bal - part);
      rows.push({ n: i, payment: l.payment, interest, principal: part, balance: i === months ? 0 : bal });
    }
    return rows;
  },
  percentOf(p, x) { return (p / 100) * x; },
  whatPercent(a, b) { return b === 0 ? null : (a / b) * 100; },
  change(from, to) { return from === 0 ? null : ((to - from) / Math.abs(from)) * 100; },
  /** mode: 'add' (price excludes tax) or 'extract' (price includes tax). */
  vat(amount, rate, mode) {
    if (!(amount >= 0) || !(rate >= 0)) return null;
    if (mode === 'extract') {
      const net = amount / (1 + rate / 100);
      return { net, tax: amount - net, gross: amount };
    }
    const tax = amount * rate / 100;
    return { net: amount, tax, gross: amount + tax };
  },
  /** Simple net salary: gross minus percentage deductions and fixed deductions. */
  salary(gross, insurancePct, taxPct, fixed) {
    if (!(gross >= 0)) return null;
    const insurance = gross * insurancePct / 100;
    const tax = (gross - insurance) * taxPct / 100;
    const net = gross - insurance - tax - (fixed || 0);
    return { insurance, tax, fixed: fixed || 0, net };
  },
  bmi(kg, cm) {
    if (!(kg > 0) || !(cm > 0)) return null;
    const m = cm / 100; const v = kg / (m * m);
    let cat = 'وزن طبيعي';
    if (v < 18.5) cat = 'نحافة'; else if (v >= 30) cat = 'سمنة'; else if (v >= 25) cat = 'وزن زائد';
    return { bmi: v, category: cat, minHealthy: 18.5 * m * m, maxHealthy: 24.9 * m * m };
  },
  units: {
    length: { label: 'الطول', base: { 'متر': 1, 'كيلومتر': 1000, 'سنتيمتر': 0.01, 'مليمتر': 0.001, 'ميل': 1609.344, 'ياردة': 0.9144, 'قدم': 0.3048, 'بوصة': 0.0254 } },
    weight: { label: 'الوزن', base: { 'كيلوجرام': 1, 'جرام': 0.001, 'طن': 1000, 'رطل': 0.45359237, 'أونصة': 0.028349523125 } },
    area: { label: 'المساحة', base: { 'متر مربع': 1, 'كيلومتر مربع': 1e6, 'هكتار': 1e4, 'فدان': 4200.833, 'قيراط': 175.0347, 'قدم مربع': 0.09290304 } },
    volume: { label: 'الحجم', base: { 'لتر': 1, 'مليلتر': 0.001, 'متر مكعب': 1000, 'جالون (أمريكي)': 3.785411784, 'كوب': 0.2365882365 } },
    speed: { label: 'السرعة', base: { 'كم/س': 1, 'م/ث': 3.6, 'ميل/س': 1.609344, 'عقدة': 1.852 } }
  },
  convert(value, from, to, type) {
    if (type === 'temp') {
      const c = from === 'سلزيوس' ? value : from === 'فهرنهايت' ? (value - 32) * 5 / 9 : value - 273.15;
      return to === 'سلزيوس' ? c : to === 'فهرنهايت' ? c * 9 / 5 + 32 : c + 273.15;
    }
    const b = Calc.units[type].base;
    return value * b[from] / b[to];
  },
  /** Difference between two ISO dates (yyyy-mm-dd). Uses UTC so DST cannot skew the day count. */
  dateDiff(a, b) {
    const d1 = new Date(a + 'T00:00:00Z'), d2 = new Date(b + 'T00:00:00Z');
    if (isNaN(d1) || isNaN(d2)) return null;
    let [s, e] = d1 <= d2 ? [d1, d2] : [d2, d1];
    const days = Math.round((e - s) / 864e5);
    let y = e.getUTCFullYear() - s.getUTCFullYear();
    let m = e.getUTCMonth() - s.getUTCMonth();
    let d = e.getUTCDate() - s.getUTCDate();
    if (d < 0) { m--; d += new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth(), 0)).getUTCDate(); }
    if (m < 0) { y--; m += 12; }
    return { days, weeks: Math.floor(days / 7), years: y, months: m, remDays: d, reversed: d1 > d2 };
  },
  addDays(iso, n) {
    const d = new Date(iso + 'T00:00:00Z'); if (isNaN(d)) return null;
    d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10);
  }
};
if (typeof module !== 'undefined') module.exports = Calc;
