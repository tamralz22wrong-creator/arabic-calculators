# حاسبات يومية | Arabic Calculators

Arabic-first (RTL) calculator suite. Plain HTML, CSS and JavaScript. No backend, no build step, no dependencies. Works offline once loaded.

**Live demo:** https://tamralz22wrong-creator.github.io/arabic-calculators/

## Calculators
- Loan / installment: reducing-balance (bank) and flat-rate (retail), with a full amortization schedule
- Percentage: percent of a number, what percent, increase / decrease
- VAT: add or extract tax (default 14%)
- Net salary: simple estimate from insurance %, tax % and fixed deductions
- BMI with healthy-weight range
- Unit conversion: length, weight, area (incl. feddan, qirat), volume, speed, temperature
- Date difference, age, and add-days

## Structure
- `calc.js`: pure calculation functions, no DOM
- `app.js`: UI
- `test.js`: Node tests for the formulas, run with `node test.js`

## Notes
Results are estimates for guidance, not financial or medical advice. Author: Tamer Abdelhamed Ali.
