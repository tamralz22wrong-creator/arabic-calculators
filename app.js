(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const nf = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 });
  const nf6 = new Intl.NumberFormat('ar-EG', { maximumSignificantDigits: 8 });
  const fmtU = n => (n == null || !isFinite(n)) ? '—' : nf6.format(n);
  const fmt = n => (n == null || !isFinite(n)) ? '—' : nf.format(n);
  const num = el => el.value === '' ? NaN : parseFloat(el.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',', '.'));
  const today = new Date().toISOString().slice(0, 10);

  const field = (id, label, opts = {}) => `<label class="f"><span>${label}</span>
    <input id="${id}" type="${opts.type || 'text'}" inputmode="${opts.type === 'date' ? '' : 'decimal'}" value="${opts.value ?? ''}" placeholder="${opts.ph || ''}"></label>`;
  const select = (id, label, items, sel) => `<label class="f"><span>${label}</span><select id="${id}">${items.map(i => `<option${i === sel ? ' selected' : ''}>${i}</option>`).join('')}</select></label>`;
  const out = (label, val, big) => `<div class="r${big ? ' big' : ''}"><span>${label}</span><b>${val}</b></div>`;

  const tools = [
    { id: 'loan', title: 'القسط الشهري',
      html: () => select('mode', 'نوع الفائدة', ['متناقصة (قرض بنكي)', 'ثابتة (تقسيط تجاري)']) +
        field('p', 'المبلغ', { value: 100000 }) + field('rate', 'الفائدة السنوية %', { value: 18 }) + field('m', 'المدة بالشهور', { value: 36 }) +
        '<div class="res" id="res"></div><details id="sch"><summary>جدول السداد</summary><div class="tw"><table id="tbl"></table></div></details>',
      run() {
        const p = num($('#p')), r = num($('#rate')), m = num($('#m'));
        const flat = $('#mode').selectedIndex === 1;
        const x = (flat ? Calc.flat : Calc.loan)(p, r, m);
        $('#res').innerHTML = x ? out('القسط الشهري', fmt(x.payment), 1) + out('إجمالي المدفوع', fmt(x.total)) + out('إجمالي الفوائد', fmt(x.interest)) : '<p class="hint">أدخل قيماً صحيحة.</p>';
        const rows = !flat && x && m <= 360 ? Calc.schedule(p, r, m) : [];
        $('#sch').hidden = !rows.length;
        $('#tbl').innerHTML = rows.length ? '<tr><th>#</th><th>القسط</th><th>أصل</th><th>فائدة</th><th>الرصيد</th></tr>' +
          rows.map(w => `<tr><td>${fmt(w.n)}</td><td>${fmt(w.payment)}</td><td>${fmt(w.principal)}</td><td>${fmt(w.interest)}</td><td>${fmt(w.balance)}</td></tr>`).join('') : '';
      } },
    { id: 'pct', title: 'النسبة المئوية',
      html: () => `<div class="grp"><h3>كم تساوي نسبة من رقم؟</h3><div class="row2">${field('a1', 'النسبة %', { value: 15 })}${field('b1', 'الرقم', { value: 2000 })}</div><div class="res" id="r1"></div></div>
        <div class="grp"><h3>كم نسبة رقم من رقم؟</h3><div class="row2">${field('a2', 'الرقم', { value: 30 })}${field('b2', 'من', { value: 120 })}</div><div class="res" id="r2"></div></div>
        <div class="grp"><h3>نسبة الزيادة أو النقص</h3><div class="row2">${field('a3', 'من', { value: 80 })}${field('b3', 'إلى', { value: 100 })}</div><div class="res" id="r3"></div></div>`,
      run() {
        $('#r1').innerHTML = out('الناتج', fmt(Calc.percentOf(num($('#a1')), num($('#b1')))), 1);
        const w = Calc.whatPercent(num($('#a2')), num($('#b2')));
        $('#r2').innerHTML = out('النسبة', w == null ? '—' : fmt(w) + '٪', 1);
        const c = Calc.change(num($('#a3')), num($('#b3')));
        $('#r3').innerHTML = out(c >= 0 ? 'زيادة' : 'نقص', c == null ? '—' : fmt(Math.abs(c)) + '٪', 1);
      } },
    { id: 'vat', title: 'ضريبة القيمة المضافة',
      html: () => select('vm', 'الحالة', ['السعر قبل الضريبة (إضافة)', 'السعر شامل الضريبة (استخراج)']) + field('amt', 'المبلغ', { value: 1000 }) + field('vr', 'نسبة الضريبة %', { value: 14 }) +
        '<p class="hint">النسبة الافتراضية ١٤٪ (مصر). غيّرها حسب بلدك.</p><div class="res" id="res"></div>',
      run() {
        const x = Calc.vat(num($('#amt')), num($('#vr')), $('#vm').selectedIndex === 1 ? 'extract' : 'add');
        $('#res').innerHTML = x ? out('الصافي بدون ضريبة', fmt(x.net)) + out('قيمة الضريبة', fmt(x.tax)) + out('الإجمالي شامل الضريبة', fmt(x.gross), 1) : '';
      } },
    { id: 'sal', title: 'صافي المرتب',
      html: () => field('g', 'إجمالي المرتب الشهري', { value: 15000 }) + field('ins', 'التأمينات %', { value: 11 }) + field('tx', 'ضريبة الدخل % (تقديرية)', { value: 10 }) + field('fx', 'خصومات ثابتة', { value: 0 }) +
        '<p class="hint">حساب مبسط بنسب تدخلها بنفسك. لا يطبق شرائح الضريبة الرسمية.</p><div class="res" id="res"></div>',
      run() {
        const x = Calc.salary(num($('#g')), num($('#ins')) || 0, num($('#tx')) || 0, num($('#fx')) || 0);
        $('#res').innerHTML = x ? out('صافي المرتب', fmt(x.net), 1) + out('التأمينات', fmt(x.insurance)) + out('الضريبة', fmt(x.tax)) + out('صافي سنوي', fmt(x.net * 12)) : '';
      } },
    { id: 'bmi', title: 'مؤشر كتلة الجسم',
      html: () => field('kg', 'الوزن (كجم)', { value: 75 }) + field('cm', 'الطول (سم)', { value: 175 }) + '<div class="res" id="res"></div>',
      run() {
        const x = Calc.bmi(num($('#kg')), num($('#cm')));
        $('#res').innerHTML = x ? out('المؤشر', fmt(x.bmi), 1) + out('التصنيف', x.category) + out('الوزن الصحي لطولك', `${fmt(x.minHealthy)} – ${fmt(x.maxHealthy)} كجم`) : '';
      } },
    { id: 'unit', title: 'تحويل الوحدات',
      html: () => select('ut', 'النوع', [...Object.values(Calc.units).map(u => u.label), 'الحرارة']) + field('uv', 'القيمة', { value: 1 }) +
        '<div class="row2"><label class="f"><span>من</span><select id="uf"></select></label><label class="f"><span>إلى</span><select id="uto"></select></label></div><div class="res" id="res"></div>',
      init() {
        const keys = [...Object.keys(Calc.units), 'temp'];
        const fill = () => {
          const k = keys[$('#ut').selectedIndex];
          const names = k === 'temp' ? ['سلزيوس', 'فهرنهايت', 'كلفن'] : Object.keys(Calc.units[k].base);
          $('#uf').innerHTML = names.map(n => `<option>${n}</option>`).join('');
          $('#uto').innerHTML = names.map((n, i) => `<option${i === 1 ? ' selected' : ''}>${n}</option>`).join('');
        };
        $('#ut').addEventListener('change', () => { fill(); this.run(); }); fill();
      },
      run() {
        const k = [...Object.keys(Calc.units), 'temp'][$('#ut').selectedIndex];
        const v = num($('#uv'));
        const x = Calc.convert(v, $('#uf').value, $('#uto').value, k);
        $('#res').innerHTML = isNaN(v) ? '' : out(`${fmt(v)} ${$('#uf').value} =`, `${fmtU(x)} ${$('#uto').value}`, 1);
      } },
    { id: 'date', title: 'فرق التاريخ والعمر',
      html: () => field('d1', 'من تاريخ', { type: 'date', value: '2000-01-01' }) + field('d2', 'إلى تاريخ', { type: 'date', value: today }) + '<div class="res" id="res"></div>' +
        '<div class="grp"><h3>إضافة أيام لتاريخ</h3><div class="row2">' + field('d3', 'التاريخ', { type: 'date', value: today }) + field('n3', 'عدد الأيام', { value: 30 }) + '</div><div class="res" id="r3"></div></div>',
      run() {
        const x = Calc.dateDiff($('#d1').value, $('#d2').value);
        $('#res').innerHTML = x ? out('المدة', `${fmt(x.years)} سنة، ${fmt(x.months)} شهر، ${fmt(x.remDays)} يوم`, 1) + out('إجمالي الأيام', fmt(x.days)) + out('إجمالي الأسابيع', fmt(x.weeks)) : '<p class="hint">اختر تاريخين.</p>';
        const t = Calc.addDays($('#d3').value, Math.trunc(num($('#n3')) || 0));
        $('#r3').innerHTML = t ? out('النتيجة', t, 1) : '';
      } }
  ];

  const nav = $('.tabs'), app = $('#app');
  nav.innerHTML = tools.map(t => `<button role="tab" data-id="${t.id}">${t.title}</button>`).join('');
  function show(id) {
    const t = tools.find(x => x.id === id) || tools[0];
    app.innerHTML = `<section class="card" role="tabpanel"><h2>${t.title}</h2>${t.html()}</section>`;
    nav.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.id === t.id));
    if (t.init) t.init.call(t);
    app.querySelectorAll('input,select').forEach(el => el.addEventListener('input', () => t.run()));
    t.run();
    history.replaceState(null, '', '#' + t.id);
  }
  nav.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.id); });
  show(location.hash.slice(1));
})();
