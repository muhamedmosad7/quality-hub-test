/* ============================================================================
   Quality Hub — Work tools  (QWT)
   شنطة المدقق (auditor kit)  +  متابعة CAPA (CAPA tracker)
   Standalone module: needs the app's globals D, MAIN, ST, save, t, hdr, E, AR,
   proOn, Full, go, route, SES.  No server call, no Sheet, no new key.
   ========================================================================== */
(function () {
  'use strict';

  var KIT_EXPORT_PAID = true;   // main's decision: kit export (PDF/print) is part of the full version
  var CAPA_FREE       = true;   // CAPA stays fully open, including its PDF

  var T  = function (a, e) { return t(a, e); };
  var ES = function (s) { return E(s == null ? '' : s); };
  var NM = function (n) { return AR(n); };
  var CHQ = String.fromCharCode(34);

  /* ---------------------------------------------------------------- store */
  function S() {
    if (!ST.kits) ST.kits = [];
    if (!ST.capa) ST.capa = [];
    fixKev(ST);
    return ST;
  }
  /* 1.15.0 - evidence ticks used to be saved under the clause's first digit ('4' instead of '4.3'),
     so nothing ever showed as ticked. Move any old ticks to the right clause once per load. */
  function fixKev(st) {
    (st.kits || []).forEach(function (a) {
      if (!a || !a.res) return;
      Object.keys(a.res).forEach(function (rk) {
        var r = a.res[rk];
        if (!r || !r.evd) return;
        Object.keys(r.evd).forEach(function (k) {
          var p = String(k).split('.');
          if (p.length < 3) return;
          var cl = p.slice(0, p.length - 2).join('.');
          if (cl === rk) return;
          if (!a.res[cl]) a.res[cl] = {};
          a.res[cl].evd = a.res[cl].evd || {};
          a.res[cl].evd[k] = r.evd[k];
          delete r.evd[k];
        });
        if (!Object.keys(r.evd).length && !r.s && !r.note && !r.desc && !r.ev) delete a.res[rk];
      });
    });
  }
  function persist() { try { save(); } catch (e) {} }
  function byId(id) {
    for (var i = 0; i < D.length; i++) if (D[i].id === id) return D[i];
    return null;
  }
  function kitById(id) {
    var a = S().kits;
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return null;
  }
  function capaById(id) {
    var a = S().capa;
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return null;
  }
  function pad(n, w) { var s = String(n); while (s.length < w) s = '0' + s; return s; }
  function kitNewId() {
    var y = new Date().getFullYear(), n = 1, a = S().kits;
    for (var i = 0; i < a.length; i++) {
      var m = /^A(\d{4})-(\d+)$/.exec(a[i].id);
      if (m && +m[1] === y && +m[2] >= n) n = +m[2] + 1;
    }
    return 'A' + y + '-' + pad(n, 3);
  }
  function capaNewId() {
    var n = 1, a = S().capa;
    for (var i = 0; i < a.length; i++) {
      var m = /^NC-(\d+)$/.exec(a[i].id);
      if (m && +m[1] >= n) n = +m[1] + 1;
    }
    return 'NC-' + pad(n, 3);
  }

  /* ----------------------------------------------------------------- time */
  function isoOf(d) {
    var p = function (n) { return String(n).length < 2 ? '0' + n : String(n); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function todayISO() { return isoOf(new Date()); }
  function dParse(s) {
    if (!s) return null;
    var p = String(s).split('-'), y = +p[0], m = +p[1], d = +p[2];
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }
  function fmtDate(s) {
    var d = dParse(s);
    if (!d) return '—';
    try {
      return d.toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ar-EG', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) { return s; }
  }
  function daysTo(s) {
    var d = dParse(s);
    if (!d) return null;
    var n = new Date(); n.setHours(0, 0, 0, 0);
    return Math.round((d - n) / 86400000);
  }
  function addDays(n) {
    var d = new Date(); d.setDate(d.getDate() + n); return isoOf(d);
  }
  function hm(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return pad(h, 2) + ':' + pad(m, 2);
  }

  /* ------------------------------------------------------------ audit math */
  function kitClauses(a) {
    var out = [];
    (a.clauses || []).forEach(function (id) { var x = byId(id); if (x) out.push(x); });
    return out;
  }
  function kitCounts(a) {
    var c = { ok: 0, nc: 0, obs: 0, na: 0, none: 0, major: 0, minor: 0, done: 0, tot: 0 };
    kitClauses(a).forEach(function (x) {
      var r = (a.res || {})[x.id];
      c.tot++;
      if (!r || !r.s) { c.none++; return; }
      c.done++;
      if (r.s === 'ok') c.ok++;
      else if (r.s === 'na') c.na++;
      else if (r.s === 'obs') c.obs++;
      else if (r.s === 'nc') { c.nc++; if (r.sev === 'major') c.major++; else c.minor++; }
    });
    c.pct = (c.ok + c.nc + c.obs) ? Math.round(c.ok / (c.ok + c.nc + c.obs) * 100) : 0;
    return c;
  }
  function ncList(a) {
    var out = [];
    kitClauses(a).forEach(function (x) {
      var r = (a.res || {})[x.id];
      if (r && r.s === 'nc') out.push({ x: x, r: r, no: out.length + 1 });
    });
    return out;
  }
  var RES = {
    ok:  { ar: 'مطابق',     en: 'Conforms',       cls: 'ok'  },
    nc:  { ar: 'عدم مطابقة', en: 'Nonconformity',  cls: 'bad' },
    obs: { ar: 'ملاحظة',     en: 'Observation',    cls: 'mid' },
    na:  { ar: 'غير منطبق',  en: 'Not applicable', cls: 'na'  }
  };
  function resChip(s) {
    if (!s) return '<span class="cp na">' + T('لسه', 'open') + '</span>';
    var r = RES[s] || RES.na;
    return '<span class="cp ' + r.cls + '">' + T(r.ar, r.en) + '</span>';
  }

  /* -------------------------------------------------------------- CAPA math */
  function capaStat(c) {
    if (c.status === 'closed') return { k: 'closed', ar: 'مقفول', en: 'Closed', cls: 'ok' };
    var d = daysTo(c.due);
    if (d !== null && d < 0) return { k: 'late', ar: 'متأخر', en: 'Overdue', cls: 'bad' };
    if (c.status === 'prog') return { k: 'prog', ar: 'جاري', en: 'In progress', cls: 'mid' };
    return { k: 'open', ar: 'مفتوح', en: 'Open', cls: 'mid' };
  }
  function capaChip(c) {
    var s = capaStat(c);
    return '<span class="cp ' + s.cls + '">' + T(s.ar, s.en) + '</span>';
  }
  function capaSummary() {
    var a = S().capa, o = { open: 0, late: 0, closed: 0, tot: a.length, days: 0, nd: 0 };
    a.forEach(function (c) {
      var s = capaStat(c);
      if (s.k === 'closed') {
        o.closed++;
        var d1 = typeof c.created === 'number' ? new Date(c.created) : dParse(c.created);
        var d2 = dParse(c.closedAt || '');
        if (d1 && d2) { o.days += Math.max(0, Math.round((d2 - d1) / 86400000)); o.nd++; }
      } else {
        o.open++;
        if (s.k === 'late') o.late++;
      }
    });
    o.avg = o.nd ? Math.round(o.days / o.nd) : null;
    return o;
  }
  function capaDue(c) {
    if (c.status === 'closed') return '<span class="sub">' + T('اتقفل ', 'closed ') + fmtDate(c.closedAt) + '</span>';
    var d = daysTo(c.due);
    if (d === null) return '<span class="sub">' + T('من غير ميعاد', 'no due date') + '</span>';
    if (d < 0) return '<span style="color:var(--rd);font-weight:800">' + T('متأخر ' + NM(-d) + ' يوم', -d + 'd overdue') + '</span>';
    if (d === 0) return '<span style="color:var(--am);font-weight:800">' + T('مستحق النهاردة', 'due today') + '</span>';
    return '<span class="sub">' + T('فاضل ' + NM(d) + ' يوم', d + 'd left') + '</span>';
  }

  /* ------------------------------------------------------------ audit plan */
  function kitSchedule(a) {
    var secs = {}, order = [];
    kitClauses(a).forEach(function (x) {
      if (!secs[x.cl]) { secs[x.cl] = []; order.push(x.cl); }
      secs[x.cl].push(x.id);
    });
    order.sort(function (p, q) { return p - q; });
    var rows = [], mins = 9 * 60, day = 1, last = 17 * 60;
    rows.push({ t: hm(mins), d: 15, day: day, name: T('افتتاحية وشرح الخطة', 'Opening meeting and plan'), cl: '' });
    mins += 15;
    var broke = false;
    order.forEach(function (k) {
      var list = secs[k];
      var dur = Math.round((20 + list.length * 10) / 5) * 5;
      if (mins >= 12 * 60 && !broke) {
        if (mins + 30 > last) { day++; mins = 9 * 60; }
        rows.push({ t: hm(mins), d: 30, day: day, name: T('راحة', 'Break'), cl: '' });
        mins += 30; broke = true;
      }
      if (mins + dur > last) { day++; mins = 9 * 60; broke = false; }
      rows.push({ t: hm(mins), d: dur, day: day, name: k + ' — ' + MAIN[k][0], cl: list.join('، ') });
      mins += dur;
    });
    rows.push({ t: hm(mins), d: 30, day: day, name: T('اجتماع الإغلاق', 'Closing meeting'), cl: '' });
    return rows;
  }
  function kitObjectives() {
    return [
      T('التأكد إن نظام الجودة مطابق لمتطلبات ISO 9001:2026 والمتطلبات اللي الشركة حددتها لنفسها.',
        'Confirm the quality system conforms to ISO 9001:2026 and to the requirements the company set for itself.'),
      T('تقييم فاعلية النظام: هل بيحقق نتايجه فعلًا ولا شغال على الورق بس.',
        'Evaluate effectiveness: does the system deliver its intended results, or only exist on paper.'),
      T('تحديد نقاط التحسين وفرص التطوير، وتوثيق عدم المطابقات بالأدلة.',
        'Identify improvement opportunities and record nonconformities with objective evidence.')
    ];
  }
  function kitCriteria() {
    return [
      'ISO 9001:2026',
      T('إجراءات الشركة والمعلومات الموثقة الخاصة بيها', "the company's own procedures and documented information"),
      T('المتطلبات التنظيمية والقانونية المطبقة على المنتج', 'regulatory and legal requirements applicable to the product')
    ];
  }

  /* ------------------------------------------------------------------- css */
  var CSS = ''
    + '.fin{width:100%;padding:11px 12px;border-radius:14px;border:1px solid var(--bd);background:var(--card);'
    + 'color:var(--tx);font:inherit;font-size:14.5px;line-height:1.6;margin:0 0 4px;-webkit-appearance:none;appearance:none}'
    + '.fin:focus{outline:2px solid var(--acc);outline-offset:1px}'
    + 'textarea.fin{resize:vertical;min-height:56px}'
    + '.fld{margin:0 0 13px}.fld>label{display:block;font-size:12.5px;font-weight:800;color:var(--mu);margin:0 0 5px}'
    + '.kchip{display:inline-flex;align-items:center;gap:5px;padding:7px 11px;border-radius:12px;border:1px solid var(--bd);'
    + 'background:var(--card);font:inherit;font-size:12.5px;font-weight:800;color:var(--tx);cursor:pointer}'
    + '.kchip:active{transform:scale(.97)}'
    + '.kchip.on{background:var(--acc);color:#fff;border-color:var(--acc)}'
    + '.kchip.ok.on{background:var(--em);border-color:var(--em)}'
    + '.kchip.bad.on{background:var(--rd);border-color:var(--rd)}'
    + '.kchip.mid.on{background:var(--am);border-color:var(--am)}'
    + '.kchip.na.on{background:var(--mu);border-color:var(--mu)}'
    + '.kt{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 2px}'
    + '.ksec{display:flex;align-items:center;gap:8px;margin:14px 0 6px}'
    + '.ksec b{font-size:13.5px}.ksec .sub{margin-inline-start:auto}'
    + '.kbox{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;border:1px solid var(--bd);'
    + 'background:var(--card);margin:0 0 8px;cursor:pointer}'
    + '.kbox .n{width:26px;height:26px;border-radius:9px;background:var(--soft);display:grid;place-items:center;'
    + 'font-size:12px;font-weight:900;color:var(--acc);direction:ltr;flex:none}'
    + '.kbox .b{flex:1;font-weight:800;font-size:14.5px;line-height:1.4}'
    + '.kbox .s{font-size:12px;color:var(--mu);font-weight:600}'
    + '.knc{border:1px solid rgba(214,69,69,.35);background:rgba(214,69,69,.06)}'
    + '.kstep{display:flex;gap:10px;align-items:flex-start;margin:0 0 10px}'
    + '.kstep i{flex:none;width:24px;height:24px;border-radius:8px;background:var(--acc);color:#fff;font-style:normal;'
    + 'font-size:12px;font-weight:900;display:grid;place-items:center}'
    + '.kbar{display:flex;gap:6px;margin:12px 0 4px}'
    + '.kbar .btn{flex:1}'
    + '.kplan{border:1px solid var(--bd);border-radius:16px;padding:14px;background:var(--card);margin:0 0 12px}'
    + '.kplan h4{margin:0 0 8px;font-size:14px;color:var(--acc)}'
    + '.kplan ul{margin:0;padding-inline-start:18px;font-size:13.5px;line-height:1.9}'
    + '.ktbl{width:100%;border-collapse:collapse;font-size:13px}'
    + '.ktbl th,.ktbl td{padding:7px 8px;border-bottom:1px solid var(--bd);text-align:start;vertical-align:top}'
    + '.ktbl th{color:var(--mu);font-size:11.5px;font-weight:800}'
    + '.ktbl td.n{font-weight:900;color:var(--acc);direction:ltr;white-space:nowrap}'
    + '.kstat{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;margin:12px 0 4px}'
    + '.kstat div{border:1px solid rgba(27,63,99,.25);border-radius:14px;padding:9px 8px;background:#2a5a8c;text-align:center}'
    + '.kstat b{display:block;font-size:19px;line-height:1.2;color:#fff}'
    + '.kstat span{font-size:11px;color:rgba(255,255,255,.84);font-weight:700}'
    + 'html.dk .kstat div{background:radial-gradient(circle at 50% 18%,#171a20,#0b0d11);border:1px solid rgba(212,167,58,.55);box-shadow:0 0 18px rgba(212,167,58,.14)}'
    + 'html.dk .kstat b{color:#f4d98a;text-shadow:0 0 10px rgba(255,182,86,.35)}'
    + 'html.dk .kstat span{color:#c9b98a}'
    + '.ksave{font-size:11.5px;color:var(--mu);font-weight:700;margin:2px 0 0}'
    + '.wkc{display:flex;flex-direction:row;justify-content:center;align-items:flex-start;gap:4px;margin:14px 0 4px}'
    + '.wkc-i{display:flex;flex-direction:column;align-items:center;background:none;border:0;font:inherit;cursor:pointer;padding:0;width:104px}'
    + '.wkc-i:nth-child(2){margin-top:-16px}'
    + '.wkc-c{width:92px;height:92px;border-radius:50%;display:grid;place-items:center;position:relative;'
    + 'background:radial-gradient(circle at 50% 32%,#14181f,#080a0e 74%);'
    + 'box-shadow:0 0 0 1.6px rgba(244,217,138,.85),0 0 20px rgba(255,182,86,.34),0 0 46px rgba(255,140,50,.14),inset 0 0 22px rgba(0,0,0,.85)}'
    + '.wkc-c:before{content:"";position:absolute;inset:0;border-radius:50%;padding:1.6px;'
    + 'background:linear-gradient(145deg,#fdf5cf,#d9a24a 32%,#fff8de 52%,#c8913c 74%,#f7e2a3);'
    + '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}'
    + '.wkc-c svg{width:32px;height:32px;filter:drop-shadow(0 0 8px rgba(255,182,86,.55))}'
    + '.wkc-i b{font-size:12px;font-weight:900;color:#f4d98a;margin-top:9px;text-align:center;text-shadow:0 0 10px rgba(255,182,86,.35)}'
    + '.wkc-i i{font-style:normal;font-size:9px;color:#b3a67f;margin-top:2px;text-align:center;line-height:1.5}'
    + 'html:not(.dk) .wkc-c{background:linear-gradient(160deg,#2a5a8c,#1b3f63);box-shadow:0 0 0 1.6px rgba(27,63,99,.9),0 10px 22px rgba(20,50,90,.28),inset 0 2px 5px rgba(255,255,255,.18)}'
    + 'html:not(.dk) .wkc-c:before{background:none}'
    + 'html:not(.dk) .wkc-c svg{stroke:#fff;filter:none}'
    + 'html:not(.dk) .wkc-i b{background:#1b3f63;color:#fff;text-shadow:none;border-radius:999px;padding:3px 10px;margin-top:9px;box-shadow:0 6px 14px rgba(20,50,90,.18)}'
    + 'html:not(.dk) .wkc-i i{color:#5b6c86}';

  function injectCss() {
    if (document.getElementById('qwt-css')) return;
    var s = document.createElement('style');
    s.id = 'qwt-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------------- ui pieces */
  function fld(label, inner) {
    return '<div class="fld"><label>' + label + '</label>' + inner + '</div>';
  }
  function inp(spec, val, ph, type) {
    return '<input class="fin" data-kb="' + spec + '" value="' + ES(val || '') + '" placeholder="' + ES(ph || '') + '"' +
      (type ? ' type="' + type + '"' : '') + '>';
  }
  function area(spec, val, ph, rows) {
    return '<textarea class="fin" data-kb="' + spec + '" rows="' + (rows || 2) + '" placeholder="' + ES(ph || '') + '">' +
      ES(val || '') + '</textarea>';
  }
  var WKC = {
    kit: '<svg viewBox="0 0 24 24" fill="none" stroke="#f4d98a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7.5" width="18" height="12" rx="2.2"/><path d="M9 7.5V5.6A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.6v1.9"/><path d="M3 12.5h18"/></svg>',
    capa: '<svg viewBox="0 0 24 24" fill="none" stroke="#f4d98a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5A8 8 0 0 1 19.2 7"/><path d="M19.2 7v4.4h-4.4"/><path d="M20 14.5A8 8 0 0 1 4.8 17"/><path d="M4.8 17v-4.4h4.4"/></svg>',
    comp: '<svg viewBox="0 0 24 24" fill="none" stroke="#f4d98a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 12.4c0 3.9-3.8 7-8.5 7a10 10 0 0 1-2.6-.34L4.6 20.5l1.1-3.4A6.6 6.6 0 0 1 3.5 12.4c0-3.9 3.8-7 8.5-7s8.5 3.1 8.5 7z"/><path d="M12 9.3v3.2"/><path d="M12 15.4h.01"/></svg>'
  };
  function wkcBtn(go, ico, title, sub) {
    return '<button type="button" class="wkc-i" data-go="' + go + '"><span class="wkc-c">' + ico + '</span>'
      + '<b>' + title + '</b><i>' + sub + '</i></button>';
  }
  function bigTile(go, ico, title, sub, badge, bad) {
    return '<button class="card" data-go="' + go + '" style="width:100%;text-align:start;margin-bottom:12px;border-color:' +
      (bad ? 'rgba(214,69,69,.45)' : 'var(--bd)') + '">'
      + '<div class="row" style="gap:12px"><div class="cl-num" style="width:48px;height:48px;font-size:22px">' + ico + '</div>'
      + '<div style="flex:1"><b style="font-size:16px">' + title + '</b><div class="sub" style="margin-top:2px">' + sub + '</div></div>'
      + (badge ? '<span class="pill' + (bad ? ' bad' : '') + '" style="' + (bad ? 'background:rgba(214,69,69,.14);color:var(--rd);border-color:rgba(214,69,69,.4)' : '') + '">' + badge + '</span>' : '')
      + '</div></button>';
  }
  function stat4(items) {
    return '<div class="kstat">' + items.map(function (it) {
      return '<div><b style="' + (it.c ? 'color:' + it.c : '') + '">' + it.v + '</b><span>' + it.l + '</span></div>';
    }).join('') + '</div>';
  }

  /* --------------------------------------------------------------- /work */
  function Work(h) {
    var k = S().kits, cs = capaSummary();
    var open = k.filter(function (a) { return kitCounts(a).done > 0; }).length;
    var out = hdr(0, T('أدوات الشغل', 'Work tools'));
    out += '<div class="hero" style="padding:18px"><h1 class="gold" style="font-size:24px;margin:0 0 6px">' +
      T('شغلك اليومي في مكان واحد', 'Your daily work in one place') + '</h1>'
      + '<div class="sub">' + T('تدقيق كامل من الخطة للتقرير، وكل عدم مطابقة متتابعة لحد ما تتقفل، وتحليل شكاوى.',
        'A full audit from plan to report, every nonconformity tracked until it closes, and complaint analysis.') + '</div></div>';
    if (cs.late) {
      out += '<button class="card" data-go="/capa" style="width:100%;text-align:start;margin:12px 0;border-color:rgba(214,69,69,.5);background:rgba(214,69,69,.07)">'
        + '<div class="row"><span style="font-size:22px">⏰</span><div style="flex:1"><b style="color:var(--rd)">'
        + T('عندك ' + NM(cs.late) + ' عدم مطابقة متأخرة', cs.late + (cs.late === 1 ? ' overdue nonconformity' : ' overdue nonconformities')) + '</b>'
        + '<div class="sub">' + T('اضغط تشوفها وتتابعها', 'Tap to review them') + '</div></div></div></button>';
    }
    out += '<div class="sec">' + T('الأدوات', 'The tools') + '</div>';
    out += '<div class="wkc">'
      + wkcBtn('/kit', WKC.kit, T('شنطة المدقق', 'Auditor kit'), T('خطة وقوائم وتقرير', 'Plan, checklists, report'))
      + wkcBtn('/capa', WKC.capa, T('متابعة CAPA', 'CAPA tracker'), T('لحد الإغلاق', 'until closure'))
      + wkcBtn('/comp', WKC.comp, T('تحليل الشكاوى', 'Complaints'), T('سبب وردّ', 'cause and reply'))
      + '</div>';
    out += stat4([
      { v: NM(k.length), l: T('تدقيقات', 'audits') },
      { v: NM(open), l: T('فيها شغل', 'in progress') },
      { v: NM(cs.open), l: T('CAPA مفتوح', 'open CAPA') },
      { v: cs.avg === null ? '—' : NM(cs.avg), l: T('متوسط الإغلاق (يوم)', 'avg days to close') }
    ]);
    out += '<div class="note" style="margin-top:14px">' + T(
      'كل حاجة بتتحفظ على جهازك وشغالة أوفلاين. مفيش سيرفر ومفيش استهلاك من مفتاح المساعد.',
      'Everything is stored on your device and works offline. No server and no use of the assistant key.') + '</div>';
    return out;
  }

  /* ---------------------------------------------------------------- /kit */
  function Kit(h) {
    injectCss();
    var sub = h[1] || '';
    if (sub === 'new') return KitNew(h);
    if (sub === 'a') return KitAudit(h);
    var list = S().kits.slice().sort(function (a, b) { return (b.created || 0) - (a.created || 0); });
    var out = hdr('/work', T('شنطة المدقق', 'Auditor kit'));
    out += '<button class="btn gold-b full" data-go="/kit/new" style="margin-bottom:12px">＋ ' +
      T('تدقيق جديد', 'New audit') + '</button>';
    if (!list.length) {
      out += '<div class="card"><b style="font-size:16px">' + T('إيه اللي بتعمله الشنطة؟', 'What the kit does') + '</b>'
        + '<div class="kstep" style="margin-top:12px"><i>١</i><div>' + T('تكتب اسمك واسم الشركة اللي بتدققها وتختار البنود.',
          'You enter your name, the company you audit, and pick the clauses.') + '</div></div>'
        + '<div class="kstep"><i>٢</i><div>' + T('التطبيق يطلّعلك خطة تدقيق بجدول زمني وقوائم تحقق لكل بند بالأدلة اللي تدوّر عليها.',
          'The app builds an audit plan with a timetable and a checklist per clause with the evidence to look for.') + '</div></div>'
        + '<div class="kstep"><i>٣</i><div>' + T('وإنت بتدقق بتعلّم مطابق / عدم مطابقة / ملاحظة، وفي الآخر تطلّع التقرير وشهادات عدم المطابقة PDF جاهزين للطباعة.',
          'While auditing you mark conform / nonconformity / observation, then export the report and the nonconformity forms as print-ready PDFs.') + '</div></div></div>';
      return out;
    }
    out += '<div class="sec">' + T('تدقيقاتك', 'Your audits') + '</div>';
    list.forEach(function (a) {
      var c = kitCounts(a);
      out += '<button class="card" data-go="/kit/a/' + a.id + '" style="width:100%;text-align:start;margin-bottom:10px">'
        + '<div class="row" style="gap:10px"><div style="flex:1"><b style="font-size:15.5px">' + ES(a.org || T('من غير اسم', 'Untitled')) + '</b>'
        + '<div class="sub" style="margin-top:2px">' + fmtDate(a.date) + ' · ' + T(NM(c.tot) + ' بند', c.tot + ' clauses')
        + (c.nc ? ' · <span style="color:var(--rd);font-weight:800">' + T(NM(c.nc) + ' عدم مطابقة', c.nc + ' NC') + '</span>' : '')
        + '</div><div class="bar" style="margin-top:8px"><i style="width:' + (c.tot ? c.done / c.tot * 100 : 0) + '%"></i></div></div>'
        + '<span class="pill">' + NM(c.done) + '/' + NM(c.tot) + '</span></div></button>';
    });
    return out;
  }

  /* ------------------------------------------------------------ /kit/new */
  var DRAFT = null;
  function draftInit() {
    var sel = {};
    D.forEach(function (x) { sel[x.id] = 1; });
    DRAFT = {
      auditor: (ST && ST.name) || '', org: '', site: '',
      type: 'internal',
      scope: T('كل العمليات المؤثرة على الجودة في الموقع', 'All processes affecting quality at the site'),
      date: todayISO(), days: 1, sel: sel
    };
  }
  function selCount() {
    var n = 0;
    D.forEach(function (x) { if (DRAFT && DRAFT.sel[x.id]) n++; });
    return n;
  }
  function KitNew(h) {
    if (!DRAFT) draftInit();
    var d = DRAFT;
    var out = hdr('/kit', T('تدقيق جديد', 'New audit'));
    out += '<div class="card" style="margin-bottom:12px">'
      + fld(T('اسمك (المدقق)', 'Your name (auditor)'), inp('draft:auditor', d.auditor, T('مثال: محمد مسعد', 'e.g. Mohamed Mosaad')))
      + fld(T('الشركة / المصنع اللي بتدققه *', 'Company / plant you are auditing *'), inp('draft:org', d.org, T('اسم الشركة', 'Company name')))
      + fld(T('الموقع أو الفرع', 'Site or branch'), inp('draft:site', d.site, T('المدينة / الخط / القسم', 'City / line / department')))
      + fld(T('نوع التدقيق', 'Audit type'), '<div class="kt">'
        + [['internal', T('داخلي', 'Internal')], ['external', T('خارجي (طرف تاني)', 'External (second party)')], ['supplier', T('تقييم مورد', 'Supplier')]]
          .map(function (o) {
            return '<button class="kchip' + (d.type === o[0] ? ' on' : '') + '" data-ktype="' + o[0] + '">' + o[1] + '</button>';
          }).join('') + '</div>')
      + fld(T('نطاق التدقيق', 'Audit scope'), area('draft:scope', d.scope, '', 2))
      + '<div class="grid2">' + fld(T('تاريخ التدقيق', 'Audit date'), inp('draft:date', d.date, '', 'date'))
      + fld(T('عدد الأيام', 'Days'), inp('draft:days', d.days, '1', 'number')) + '</div></div>';

    out += '<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between">'
      + '<b>' + T('البنود اللي هتدققها', 'Clauses to audit') + '</b><span class="pill" id="kselcount">' + NM(selCount()) + '</span></div>';
    Object.keys(MAIN).forEach(function (k) {
      var items = D.filter(function (x) { return x.cl === +k; });
      var on = items.filter(function (x) { return d.sel[x.id]; }).length;
      out += '<div class="ksec"><b>' + k + ' — ' + MAIN[k][0] + '</b><span class="sub">' + NM(on) + '/' + NM(items.length) + '</span>'
        + '<button class="kchip' + (on === items.length ? ' on' : '') + '" data-ksec="' + k + '">'
        + (on === items.length ? '✓' : T('اختار الكل', 'all')) + '</button></div><div class="kt">'
        + items.map(function (x) {
          return '<button class="kchip' + (d.sel[x.id] ? ' on' : '') + '" data-kcl="' + x.id + '" style="direction:ltr">' + x.id + '</button>';
        }).join('') + '</div>';
    });
    out += '</div>';
    out += '<button class="btn gold-b full" data-kmk="1">' + T('ابدأ التدقيق', 'Start the audit') + '</button>'
      + '<div class="note" style="margin-top:10px">' + T('الخطة والقوائم بتتبني من محتوى التطبيق نفسه، مش من نص المواصفة المدفوع.',
        "The plan and checklists are built from the app's own content, not the paid standard text.") + '</div>';
    return out;
  }

  /* ------------------------------------------------------- /kit/a/<id>/tab */
  var EXP = {};      // expanded clause cards (session only)
  function KitAudit(h) {
    injectCss();
    var a = kitById(h[2]);
    if (!a) return hdr('/kit', T('تدقيق', 'Audit')) + '<div class="card">' + T('التدقيق ده مش موجود.', 'That audit is not here.') + '</div>';
    var tab = h[3] || 'chk';
    var c = kitCounts(a);
    var out = hdr('/kit', ES(a.org || T('تدقيق', 'Audit')));
    out += '<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between;align-items:flex-start">'
      + '<div><div class="sub">' + fmtDate(a.date) + ' · ' + T(NM(c.tot) + ' بند', c.tot + ' clauses') + '</div>'
      + '<b style="font-size:15px">' + (a.auditor ? ES(a.auditor) : T('من غير اسم مدقق', 'no auditor name')) + '</b></div>'
      + '<span class="pill">' + NM(c.done) + '/' + NM(c.tot) + '</span></div>'
      + '<div class="bar" style="margin-top:10px"><i style="width:' + (c.tot ? c.done / c.tot * 100 : 0) + '%"></i></div>'
      + '<div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">'
      + '<span class="cp ok">' + T('مطابق ', 'ok ') + NM(c.ok) + '</span>'
      + '<span class="cp bad">' + T('عدم مطابقة ', 'NC ') + NM(c.nc) + '</span>'
      + '<span class="cp mid">' + T('ملاحظة ', 'obs ') + NM(c.obs) + '</span>'
      + '<span class="cp na">' + T('لسه ', 'left ') + NM(c.none) + '</span></div></div>';

    out += '<div class="tabs">'
      + [['plan', T('الخطة', 'Plan')], ['chk', T('قوائم التحقق', 'Checklists')], ['rep', T('التقرير', 'Report')]]
        .map(function (x) {
          return '<button data-go="/kit/a/' + a.id + '/' + x[0] + '" class="' + (tab === x[0] ? 'on' : '') + '">' + x[1] + '</button>';
        }).join('') + '</div>';

    if (tab === 'plan') out += KitPlan(a);
    else if (tab === 'rep') out += KitReport(a);
    else out += KitChk(a);
    return out;
  }

  function KitPlan(a) {
    var sched = kitSchedule(a);
    var out = '';
    out += '<div class="kplan"><h4>' + T('بيانات التدقيق', 'Audit details') + '</h4><table class="ktbl">'
      + '<tr><th>' + T('الشركة', 'Company') + '</th><td>' + ES(a.org || '—') + (a.site ? ' — ' + ES(a.site) : '') + '</td></tr>'
      + '<tr><th>' + T('المدقق', 'Auditor') + '</th><td>' + ES(a.auditor || '—') + '</td></tr>'
      + '<tr><th>' + T('النوع', 'Type') + '</th><td>' + T({ internal: 'داخلي', external: 'خارجي', supplier: 'تقييم مورد' }[a.type] || 'داخلي',
        { internal: 'Internal', external: 'External', supplier: 'Supplier' }[a.type] || 'Internal') + '</td></tr>'
      + '<tr><th>' + T('التاريخ', 'Date') + '</th><td>' + fmtDate(a.date) + ' · ' + T(NM(a.days || 1) + ' يوم', NM(a.days || 1) + ' day(s)') + '</td></tr>'
      + '<tr><th>' + T('النطاق', 'Scope') + '</th><td>' + ES(a.scope || '—') + '</td></tr>'
      + '<tr><th>' + T('عدد البنود', 'Clauses') + '</th><td><span dir=' + CHQ + 'ltr' + CHQ + '>' + NM((a.clauses || []).length) + ' · ' + ES((a.clauses || []).join(' · ')) + '</span></td></tr>'
      + '<tr><th>' + T('المعيار', 'Criteria') + '</th><td>' + kitCriteria().join(' · ') + '</td></tr>'
      + '</table></div>';
    out += '<div class="kplan"><h4>' + T('أهداف التدقيق', 'Audit objectives') + '</h4><ul>'
      + kitObjectives().map(function (o) { return '<li>' + o + '</li>'; }).join('') + '</ul></div>';
    out += '<div class="kplan"><h4>' + T('جدول التدقيق', 'Audit timetable') + '</h4><table class="ktbl">'
      + '<tr><th>' + T('اليوم', 'Day') + '</th><th>' + T('الوقت', 'Time') + '</th><th>' + T('الدقيقة', 'Min') + '</th><th>' + T('البند', 'Item') + '</th></tr>'
      + sched.map(function (r) {
        return '<tr><td class="n">' + NM(r.day) + '</td><td class="n">' + r.t + '</td><td class="n">' + NM(r.d) + '</td>'
          + '<td><b>' + ES(r.name) + '</b>' + (r.cl ? '<div class="sub" style="direction:ltr;text-align:start">' + ES(r.cl) + '</div>' : '') + '</td></tr>';
      }).join('') + '</table></div>';
    out += '<div class="kbar"><button class="btn gold-b" data-kpdf="plan">📄 ' + T('خطة التدقيق PDF', 'Audit plan PDF') + '</button>'
      + '<button class="btn" data-kpdf="all">🧰 ' + T('الشنطة كلها', 'Whole kit') + '</button></div>';
    out += '<div class="note" style="margin-top:10px">' + T('الجدول مبني على عدد البنود، وبيتظبط على ١٧:٠٠ كآخر وقت في اليوم.',
      'The timetable is built from the number of clauses and stops at 17:00 each day.') + '</div>';
    return out;
  }

  function KitChk(a) {
    var out = '', c = kitCounts(a);
    if (!c.done) {
      out += '<div class="card" style="margin-bottom:12px;border-color:rgba(232,135,58,.4)"><b>' + T('ابدأ من أول بند', 'Start with the first clause') + '</b>'
        + '<div class="sub" style="margin-top:6px">' + T('اضغط على البند، اسأل سؤال المدقق، علّم على الدليل اللي شفته بنفسك، وبعدها حدد النتيجة.',
          'Tap a clause, ask the auditor question, tick the evidence you saw yourself, then set the result.') + '</div></div>';
    }
    kitClauses(a).forEach(function (x) {
      var r = (a.res || {})[x.id] || {};
      var open = EXP[x.id];
      out += '<div class="kbox' + (r.s === 'nc' ? ' knc' : '') + '" data-kexp="' + x.id + '">'
        + '<span class="n">' + x.id + '</span>'
        + '<span class="b">' + ES(x.t) + (r.note ? '<span class="s" style="display:block">' + ES(r.note.slice(0, 60)) + '</span>' : '') + '</span>'
        + resChip(r.s) + '</div>';
      if (!open) return;
      var evd = r.evd || {};
      out += '<div class="card" style="margin:-4px 0 12px">';
      out += '<div class="sub" style="font-weight:800;color:var(--acc);margin-bottom:6px">' + T('المطلوب في البند', 'What the clause asks for') + '</div>'
        + '<div style="font-size:13.5px;line-height:1.9">' + ES((x.pts && x.pts[0]) || '') + '</div>';
      (x.au || []).forEach(function (au, qi) {
        out += '<div class="sec" style="margin:14px 0 6px">' + T('سؤال المدقق', 'Auditor question') + '</div>'
          + '<div style="font-weight:700;font-size:14.5px;line-height:1.8">' + ES(au.q) + '</div>'
          + '<div class="sec" style="margin:12px 0 4px">' + T('الأدلة اللي تدوّر عليها', 'Evidence to look for') + '</div><ul class="ev">'
          + au.ev.map(function (e, ei) {
            var k = x.id + '.' + qi + '.' + ei;
            return '<li class="' + (evd[k] ? 'on' : '') + '" data-kev="' + k + '"><span class="box">✓</span><span>' + ES(e) + '</span></li>';
          }).join('') + '</ul>';
      });
      out += '<div class="sec" style="margin:14px 0 6px">' + T('النتيجة', 'Result') + '</div><div class="kt">'
        + ['ok', 'nc', 'obs', 'na'].map(function (s) {
          return '<button class="kchip ' + RES[s].cls + (r.s === s ? ' on' : '') + '" data-kres="' + x.id + '|' + s + '">' + T(RES[s].ar, RES[s].en) + '</button>';
        }).join('') + '</div>';
      if (r.s === 'nc') {
        out += '<div class="sec" style="margin:14px 0 6px">' + T('درجة عدم المطابقة', 'Severity') + '</div><div class="kt">'
          + [['major', T('رئيسية', 'Major')], ['minor', T('فرعية', 'Minor')]].map(function (o) {
            return '<button class="kchip ' + (o[0] === 'major' ? 'bad' : '') + (r.sev === o[0] ? ' on' : '') + '" data-ksev="' + x.id + '|' + o[0] + '">' + o[1] + '</button>';
          }).join('') + '</div>'
          + fld(T('وصف عدم المطابقة', 'Nonconformity description'), area('kit:' + a.id + ':res:' + x.id + ':desc', r.desc, T('إيه اللي شفته بالظبط، وفين', 'Exactly what you saw, and where'), 3))
          + fld(T('الدليل الموضوعي', 'Objective evidence'), area('kit:' + a.id + ':res:' + x.id + ':ev', r.ev, T('رقم السجل / التاريخ / اللي قاله المسؤول', 'Record number / date / what the person said'), 2));
      }
      out += fld(T('ملاحظة المدقق', 'Auditor note'), area('kit:' + a.id + ':res:' + x.id + ':note', r.note, T('اختياري', 'optional'), 2));
      out += '</div>';
    });
    out += '<button class="btn gold-b full" data-go="/kit/a/' + a.id + '/rep">' + T('روح للتقرير', 'Go to the report') + ' ←</button>';
    return out;
  }

  function KitReport(a) {
    var c = kitCounts(a), ncs = ncList(a);
    var out = '';
    out += stat4([
      { v: NM(c.ok), l: T('مطابق', 'conforms'), c: 'var(--em)' },
      { v: NM(c.nc), l: T('عدم مطابقة', 'NC'), c: c.nc ? 'var(--rd)' : '' },
      { v: NM(c.obs), l: T('ملاحظة', 'obs'), c: c.obs ? 'var(--am)' : '' },
      { v: NM(c.none), l: T('لسه', 'left') }
    ]);
    out += '<div class="card" style="margin:12px 0"><div class="row" style="justify-content:space-between">'
      + '<b>' + T('نسبة المطابقة', 'Conformity') + '</b><span class="pill">' + NM(c.pct) + '٪</span></div>'
      + '<div class="bar" style="margin-top:8px"><i style="width:' + c.pct + '%"></i></div>'
      + '<div class="sub" style="margin-top:8px">' + T('نسبة المطابقة = البنود المطابقة ÷ (مطابق + عدم مطابقة + ملاحظات).',
        'Conformity = conforming clauses ÷ (conforming + nonconformities + observations).') + '</div></div>';

    out += '<div class="kplan"><h4>' + T('نتيجة كل بند', 'Result per clause') + '</h4><table class="ktbl">'
      + '<tr><th>' + T('البند', 'Clause') + '</th><th>' + T('النتيجة', 'Result') + '</th><th>' + T('ملاحظة', 'Note') + '</th></tr>'
      + kitClauses(a).map(function (x) {
        var r = (a.res || {})[x.id] || {};
        return '<tr><td class="n">' + x.id + '</td><td>' + resChip(r.s) + '</td><td style="font-size:12px">' + ES((r.note || '').slice(0, 80)) + '</td></tr>';
      }).join('') + '</table></div>';

    if (ncs.length) {
      out += '<div class="sec">' + T('عدم المطابقات', 'Nonconformities') + '</div>';
      ncs.forEach(function (n) {
        out += '<div class="card knc" style="margin-bottom:10px"><div class="row" style="justify-content:space-between">'
          + '<b style="direction:ltr">NC ' + NM(n.no) + ' · ' + n.x.id + '</b>'
          + '<span class="cp ' + (n.r.sev === 'major' ? 'bad' : 'mid') + '">' + (n.r.sev === 'major' ? T('رئيسية', 'Major') : T('فرعية', 'Minor')) + '</span></div>'
          + '<div style="margin-top:6px;font-size:13.5px;line-height:1.8">' + ES(n.r.desc || T('من غير وصف', 'no description')) + '</div></div>';
      });
      out += '<button class="btn full" data-kcapa="' + a.id + '" style="margin-bottom:10px">🔁 ' +
        T('حوّل عدم المطابقات لمتابعة CAPA', 'Send nonconformities to the CAPA tracker') + '</button>';
    }

    out += fld(T('استنتاج المدقق', 'Auditor conclusion'),
      area('kit:' + a.id + ':concl', a.concl, T('رأيك في النظام ككل: نقاط القوة، والفجوات اللي محتاجة خطة.', 'Your overall view: strengths, and the gaps that need a plan.'), 3));

    out += '<div class="kbar"><button class="btn gold-b" data-kpdf="rep">📄 ' + T('تقرير التدقيق PDF', 'Audit report PDF') + '</button></div>';
    out += '<div class="kbar"><button class="btn" data-kpdf="nc">📋 ' + T('شهادات عدم المطابقة', 'Nonconformity forms') + '</button>'
      + '<button class="btn" data-kpdf="chk">☑️ ' + T('قوائم التحقق', 'Checklists') + '</button></div>';
    out += '<div class="kbar"><button class="btn" data-kpdf="all">🧰 ' + T('الشنطة كلها PDF', 'Whole kit PDF') + '</button></div>';
    out += '<button class="btn full" data-kdel="' + a.id + '" style="margin-top:10px;color:var(--rd);border-color:rgba(214,69,69,.4)">'
      + T('حذف التدقيق', 'Delete this audit') + '</button>';
    return out;
  }

  /* --------------------------------------------------------------- /capa */
  var CF = 'all';
  function Capa(h) {
    injectCss();
    if (h[1] === 'n') return CapaForm(h[2]);
    if (h[1] === 'new') return CapaNew();
    var s = capaSummary(), all = S().capa.slice();
    var out = hdr('/work', T('متابعة CAPA', 'CAPA tracker'));
    var canNew = capaCanStart();
    out += '<button class="btn gold-b full" data-go="' + (canNew ? '/capa/new' : '/full') + '" style="margin-bottom:12px">＋ ' +
      T('عدم مطابقة جديدة', 'New nonconformity') + '</button>';
    if (!canNew) out += '<div class="note" style="margin-bottom:12px">🔒 ' + capaLimitNote() + '</div>';
    out += stat4([
      { v: NM(s.open), l: T('مفتوح', 'open'), c: s.open ? 'var(--am)' : '' },
      { v: NM(s.late), l: T('متأخر', 'overdue'), c: s.late ? 'var(--rd)' : '' },
      { v: NM(s.closed), l: T('مقفول', 'closed'), c: 'var(--em)' },
      { v: s.avg === null ? '—' : NM(s.avg), l: T('متوسط الإغلاق', 'avg close') }
    ]);
    out += '<div class="kt" style="margin:12px 0">'
      + [['all', T('الكل', 'All')], ['open', T('مفتوح', 'Open')], ['late', T('متأخر', 'Overdue')], ['closed', T('مقفول', 'Closed')]]
        .map(function (f) {
          return '<button class="kchip' + (CF === f[0] ? ' on' : '') + '" data-kcf="' + f[0] + '">' + f[1] + '</button>';
        }).join('') + '</div>';

    var rows = all.filter(function (c) {
      var st = capaStat(c);
      if (CF === 'open') return st.k !== 'closed';
      if (CF === 'late') return st.k === 'late';
      if (CF === 'closed') return st.k === 'closed';
      return true;
    });
    rows.sort(function (p, q) {
      var sp = capaStat(p), sq = capaStat(q);
      var w = function (st) { return st.k === 'late' ? 0 : st.k === 'closed' ? 2 : 1; };
      if (w(sp) !== w(sq)) return w(sp) - w(sq);
      var dp = daysTo(p.due), dq = daysTo(q.due);
      if (dp === null) dp = 9999; if (dq === null) dq = 9999;
      return dp - dq;
    });

    if (!all.length) {
      out += '<div class="card"><b>' + T('لسه مفيش حاجة مسجلة', 'Nothing logged yet') + '</b>'
        + '<div class="sub" style="margin-top:8px;line-height:1.9">' + T(
          'سجّل أي عدم مطابقة: وصفها، سببها الجذري، الإجراء التصحيحي، مين المسؤول وإمتى. التطبيق يفضل يعدّها عليك لحد ما تتقفل.',
          'Log any nonconformity: what it is, its root cause, the corrective action, who owns it and by when. The app keeps counting it until it closes.') + '</div></div>';
    } else if (!rows.length) {
      out += '<div class="card">' + T('مفيش حاجة في الفلتر ده.', 'Nothing in this filter.') + '</div>';
    }
    rows.forEach(function (c) {
      out += '<button class="card" data-go="/capa/n/' + c.id + '" style="width:100%;text-align:start;margin-bottom:10px' +
        (capaStat(c).k === 'late' ? ';border-color:rgba(214,69,69,.45)' : '') + '">'
        + '<div class="row" style="justify-content:space-between;align-items:flex-start">'
        + '<b style="direction:ltr;font-size:13px;color:var(--acc)">' + c.id + '</b>'
        + (c.clause ? '<span class="pill" style="direction:ltr">' + ES(c.clause) + '</span>' : '') + capaChip(c) + '</div>'
        + '<div style="margin-top:6px;font-weight:700;font-size:14.5px;line-height:1.6">' + ES((c.desc || T('من غير وصف', 'no description')).slice(0, 110)) + '</div>'
        + '<div class="row" style="justify-content:space-between;margin-top:6px"><span class="sub">' + ES(c.owner || T('من غير مسؤول', 'no owner')) + '</span>' + capaDue(c) + '</div>'
        + '</button>';
    });
    if (all.length) {
      out += '<button class="btn full" data-cpdf="1" style="margin-top:6px">📄 ' + T('سجل CAPA PDF', 'CAPA register PDF') + '</button>';
    }
    return out;
  }

  function note(m) {
    try { if (typeof window.qhNote === 'function') { window.qhNote(m); return; } } catch (e) { }
    try { alert(m); } catch (e) { }
  }
  function ask(m, cb) {
    try { if (typeof window.qhAsk === 'function') { window.qhAsk(m, cb); return; } } catch (e) { }
    try { if (confirm(m)) cb(); } catch (e) { }
  }
  var CDRAFT = null;
  function CapaNew() {
    if (!capaCanStart()) {
      return hdr('/capa', T('متابعة CAPA', 'CAPA tracker')) + '<div class="card" style="border-color:rgba(232,135,58,.45)">'
        + '<div style="font-weight:900;font-size:16px">🔒 ' + T('النسخة الكاملة', 'Full version') + '</div>'
        + '<div class="sub" style="margin-top:8px">' + capaLimitNote() + '</div></div>'
        + '<button class="btn gold-b full" data-go="/full" style="margin-top:12px">' + T('افتح النسخة الكاملة', 'Open the full version') + ' →</button>'
        + '<button class="btn full" data-go="/capa" style="margin-top:8px">' + T('رجوع للمتابعة', 'Back to the tracker') + '</button>';
    }
    if (!CDRAFT) CDRAFT = { clause: '', sev: 'minor', desc: '', ev: '', corr: '', root: '', act: '', owner: '', due: addDays(14), notes: '' };
    var d = CDRAFT;
    var out = hdr('/capa', T('عدم مطابقة جديدة', 'New nonconformity'));
    out += '<div class="card">'
      + fld(T('البند', 'Clause'), '<select class="fin" data-kcd="clause">' + clauseOptions(d.clause) + '</select>')
      + fld(T('الدرجة', 'Severity'), '<div class="kt">'
        + [['major', T('رئيسية', 'Major')], ['minor', T('فرعية', 'Minor')], ['obs', T('ملاحظة', 'Observation')]].map(function (o) {
          return '<button class="kchip' + (d.sev === o[0] ? ' on' : '') + '" data-kcsev="' + o[0] + '">' + o[1] + '</button>';
        }).join('') + '</div>')
      + fld(T('وصف عدم المطابقة *', 'What is the nonconformity *'), area('cdraft:desc', d.desc, T('إيه اللي حصل، وفين، وإمتى', 'What happened, where, and when'), 3))
      + fld(T('الدليل الموضوعي', 'Objective evidence'), area('cdraft:ev', d.ev, T('سجل، صورة، رقم باتش، اللي قاله المسؤول', 'A record, a photo, a batch number, what the person said'), 2))
      + fld(T('التصرف الفوري', 'Immediate correction'), area('cdraft:corr', d.corr, T('اللي اتعمل على طول علشان تتحكم في المشكلة', 'What was done right away to contain it'), 2))
      + '<div class="grid2">' + fld(T('المسؤول', 'Owner'), inp('cdraft:owner', d.owner, T('الاسم', 'Name')))
      + fld(T('ميعاد الإغلاق', 'Due date'), inp('cdraft:due', d.due, '', 'date')) + '</div></div>';
    out += '<button class="btn gold-b full" data-kcnew="1">' + T('احفظ وابدأ المتابعة', 'Save and start tracking') + '</button>'
      + '<div class="note" style="margin-top:10px">' + T('السبب الجذري والإجراء التصحيحي تكمّلهم بعد التحليل، من صفحة المتابعة.',
        'You can add the root cause and corrective action later, from the tracking page.') + '</div>';
    return out;
  }
  function clauseOptions(cur) {
    var out = '<option value=""' + (!cur ? ' selected' : '') + '>' + T('من غير بند', 'No clause') + '</option>';
    D.forEach(function (x) {
      out += '<option value="' + x.id + '"' + (cur === x.id ? ' selected' : '') + '>' + x.id + ' — ' + ES(x.t) + '</option>';
    });
    return out;
  }
  function CapaForm(id) {
    var c = capaById(id);
    if (!c) return hdr('/capa', T('متابعة CAPA', 'CAPA')) + '<div class="card">' + T('مش موجود.', 'Not found.') + '</div>';
    var out = hdr('/capa', c.id);
    out += '<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between">'
      + '<span class="sub">' + T('اتفتح ', 'opened ') + fmtDate(c.created) + '</span>' + capaChip(c) + '</div>'
      + '<div style="margin-top:8px;font-weight:900;font-size:15px">' + ES(c.desc || T('من غير وصف', 'no description')) + '</div>'
      + '<div class="row" style="justify-content:space-between;margin-top:8px"><span class="sub">' + ES(c.owner || T('من غير مسؤول', 'no owner')) + '</span>' + capaDue(c) + '</div></div>';
    out += '<div class="sec">' + T('الحالة', 'Status') + '</div><div class="kt">'
      + [['open', T('مفتوح', 'Open')], ['prog', T('جاري التنفيذ', 'In progress')], ['closed', T('مقفول', 'Closed')]]
        .map(function (o) {
          return '<button class="kchip' + (c.status === o[0] ? ' on' : '') + '" data-kcst="' + c.id + '|' + o[0] + '">' + o[1] + '</button>';
        }).join('') + '</div>';
    out += '<div class="card" style="margin-top:12px">'
      + fld(T('البند', 'Clause'), '<select class="fin" data-kb="capa:' + c.id + ':clause">' + clauseOptions(c.clause) + '</select>')
      + fld(T('الوصف', 'Description'), area('capa:' + c.id + ':desc', c.desc, '', 3))
      + fld(T('الدليل الموضوعي', 'Objective evidence'), area('capa:' + c.id + ':ev', c.ev, '', 2))
      + fld(T('التصرف الفوري', 'Immediate correction'), area('capa:' + c.id + ':corr', c.corr, '', 2))
      + fld(T('السبب الجذري', 'Root cause'), area('capa:' + c.id + ':root', c.root, T('ليه حصل فعلًا، مش الأعراض', 'Why it really happened, not the symptom'), 3))
      + fld(T('الإجراء التصحيحي', 'Corrective action'), area('capa:' + c.id + ':act', c.act, T('اللي هيمنع تكرارها', 'What stops it happening again'), 3))
      + '<div class="grid2">' + fld(T('المسؤول', 'Owner'), inp('capa:' + c.id + ':owner', c.owner, ''))
      + fld(T('ميعاد الإغلاق', 'Due date'), inp('capa:' + c.id + ':due', c.due, '', 'date')) + '</div>'
      + fld(T('التحقق من الفاعلية', 'Effectiveness check'), area('capa:' + c.id + ':verify', c.verify, T('إزاي اتأكدت إن الإجراء نفع', 'How you confirmed the action worked'), 2))
      + fld(T('ملاحظات', 'Notes'), area('capa:' + c.id + ':notes', c.notes, '', 2))
      + '</div>';
    out += '<div class="kbar"><button class="btn gold-b" data-kcclose="' + c.id + '">✓ ' + T('اتقفلت', 'Close it') + '</button>'
      + '<button class="btn" data-kcdel="' + c.id + '" style="color:var(--rd)">' + T('حذف', 'Delete') + '</button></div>';
    out += '<div class="ksave">' + T('كل اللي بتكتبه بيتحفظ لوحده.', 'Everything you type saves by itself.') + '</div>';
    return out;
  }

  /* ------------------------------------------------------------- plumbing */
  function wr() {
    var h = (typeof SES !== 'undefined' && SES && SES.h) ? SES.h : ['work'];
    var fn = { work: Work, kit: Kit, capa: Capa }[h[0]];
    if (!fn) return;
    var y = window.scrollY || 0;
    var app = document.querySelector('#app');
    if (!app) return;
    app.innerHTML = '<div class="view" style="animation:none">' + fn(h) + '</div>';
    if (fn.after) fn.after(h);
    window.scrollTo(0, y);
  }
  function setPath(spec, val) {
    var p = String(spec).split(':');
    if (p[0] === 'draft') { if (DRAFT) DRAFT[p[1]] = val; return; }
    if (p[0] === 'cdraft') { if (CDRAFT) CDRAFT[p[1]] = val; return; }
    var rec = p[0] === 'kit' ? kitById(p[1]) : p[0] === 'capa' ? capaById(p[1]) : null;
    if (!rec) return;
    var o = rec;
    for (var i = 2; i < p.length - 1; i++) {
      if (!o[p[i]] || typeof o[p[i]] !== 'object') o[p[i]] = {};
      o = o[p[i]];
    }
    o[p[p.length - 1]] = val;
  }
  function ncsToCapa(a) {
    var made = 0, skipped = 0;
    ncList(a).forEach(function (n) {
      var dup = S().capa.some(function (c) { return c.kitId === a.id && c.clause === n.x.id; });
      if (dup) { skipped++; return; }
      S().capa.unshift({
        id: capaNewId(), created: Date.now(), clause: n.x.id, sev: n.r.sev || 'minor',
        desc: n.r.desc || '', ev: n.r.ev || '', corr: '', root: '', act: '', owner: '',
        due: addDays(n.r.sev === 'major' ? 7 : 14), status: 'open', verify: '', notes: '',
        kitId: a.id, src: 'kit'
      });
      made++;
    });
    persist();
    return { made: made, skipped: skipped };
  }
  /* 1.14.3 - free CAPA cap: 3 nonconformity records, then the full-version screen */
  var CAPA_FREE_MAX = 3;
  function capaCanStart() {
    try { if (typeof proOn === 'function' && proOn()) return true; } catch (e) { }
    return S().capa.length < CAPA_FREE_MAX;
  }
  function capaLimitNote() {
    return T('النسخة المجانية بتسمح بـ' + NM(CAPA_FREE_MAX) + ' حالات عدم مطابقة. النسخة الكاملة بلا حدود.',
      'The free version allows ' + CAPA_FREE_MAX + ' nonconformities. The full version has no limit.');
  }

  function kitFreeState() {
    if (!ST.kitFree || typeof ST.kitFree !== 'object') ST.kitFree = { used: 0, exported: 0 };
    if (typeof ST.kitFree.used !== 'number') ST.kitFree.used = 0;
    if (typeof ST.kitFree.exported !== 'number') ST.kitFree.exported = 0;
    return ST.kitFree;
  }
  function kitPro() { try { return !!(typeof proOn === 'function' && proOn()); } catch (e) { return false; } }
  function kitCanStart() { return kitPro() || kitFreeState().used < 1; }
  function kitCanExport() {
    if (kitPro()) return true;
    var f = kitFreeState();
    return f.used === 1 && f.exported < 1;
  }
  function kitMarkUsed() { if (kitPro()) return; kitFreeState().used = 1; persist(); }
  function kitMarkExport() { if (kitPro()) return; kitFreeState().exported = 1; persist(); }
  function canExport() {
    if (!KIT_EXPORT_PAID) return true;
    try { return !!(typeof proOn === 'function' && proOn()); } catch (e) { return false; }
  }
  function showFull(label) {
    var ap = document.querySelector('#app');
    if (!ap) return;
    ap.innerHTML = '<div class="view">' + Full(label) + '</div>';
    if (Full.after) Full.after();
    window.scrollTo(0, 0);
  }

  /* --------------------------------------------------------------- events */
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest(
      '[data-kexp],[data-kres],[data-kev],[data-ksev],[data-ktype],[data-ksec],[data-kcl],[data-kmk],' +
      '[data-kdel],[data-kpdf],[data-kcapa],[data-kcf],[data-kcnew],[data-kcsev],[data-kcst],' +
      '[data-kcclose],[data-kcdel],[data-cpdf]') : null;
    if (!el) return;
    var d = el.dataset;
    var h = (typeof SES !== 'undefined' && SES && SES.h) ? SES.h : [];
    var a = h[0] === 'kit' && h[2] ? kitById(h[2]) : null;

    if (d.kexp) { if (EXP[d.kexp]) delete EXP[d.kexp]; else EXP[d.kexp] = 1; wr(); return; }

    if (d.kres) {
      if (!a) return;
      var p = d.kres.split('|'), id = p[0], s = p[1];
      a.res = a.res || {};
      var r = a.res[id] || (a.res[id] = {});
      if (r.s === s) { delete r.s; } else {
        r.s = s;
        if (s === 'nc' && !r.sev) r.sev = 'minor';
      }
      persist(); wr(); return;
    }
    if (d.kev) {
      if (!a) return;
      var k = d.kev, kp = k.split('.'), cl = kp.slice(0, kp.length - 2).join('.');
      a.res = a.res || {};
      var r2 = a.res[cl] || (a.res[cl] = {});
      r2.evd = r2.evd || {};
      if (r2.evd[k]) delete r2.evd[k]; else r2.evd[k] = 1;
      persist(); wr(); return;
    }
    if (d.ksev) {
      if (!a) return;
      var q = d.ksev.split('|');
      a.res = a.res || {};
      var r3 = a.res[q[0]] || (a.res[q[0]] = {});
      r3.sev = q[1]; persist(); wr(); return;
    }
    if (d.ktype) { if (DRAFT) { DRAFT.type = d.ktype; wr(); } return; }
    if (d.ksec) {
      if (!DRAFT) return;
      var sec = +d.ksec, items = D.filter(function (x) { return x.cl === sec; });
      var allOn = items.every(function (x) { return DRAFT.sel[x.id]; });
      items.forEach(function (x) { if (allOn) delete DRAFT.sel[x.id]; else DRAFT.sel[x.id] = 1; });
      wr(); return;
    }
    if (d.kcl) {
      if (!DRAFT) return;
      if (DRAFT.sel[d.kcl]) delete DRAFT.sel[d.kcl]; else DRAFT.sel[d.kcl] = 1;
      wr(); return;
    }
    if (d.kmk) {
      if (!DRAFT) return;
      var org = String(DRAFT.org || '').trim();
      var cls = D.filter(function (x) { return DRAFT.sel[x.id]; }).map(function (x) { return x.id; });
      if (!org) { note(T('اكتب اسم الشركة الأول.', 'Enter the company name first.')); return; }
      if (!cls.length) { note(T('اختار بند واحد على الأقل.', 'Pick at least one clause.')); return; }
      if (!kitCanStart()) { showFull(T('تدقيق جديد', 'A new audit')); return; }
      var rec = {
        id: kitNewId(), created: Date.now(), auditor: String(DRAFT.auditor || '').trim(),
        org: org, site: String(DRAFT.site || '').trim(), type: DRAFT.type,
        scope: String(DRAFT.scope || '').trim(), date: DRAFT.date || todayISO(),
        days: Math.max(1, +DRAFT.days || 1), clauses: cls, res: {}, concl: ''
      };
      S().kits.unshift(rec); persist(); kitMarkUsed(); DRAFT = null;
      go('/kit/a/' + rec.id + '/plan'); return;
    }
    if (d.kdel) {
      ask(T('تحذف التدقيق ده وكل اللي فيه؟', 'Delete this audit and everything in it?'), function () {
        var ks = S().kits;
        for (var i = 0; i < ks.length; i++) if (ks[i].id === d.kdel) { ks.splice(i, 1); break; }
        persist(); go('/kit');
      });
      return;
    }
    if (d.kpdf) {
      if (!a) return;
      if (!kitCanExport()) { showFull(T('تصدير شنطة المدقق', 'Auditor kit export')); return; }
      kitMarkExport();
      exportKit(a, d.kpdf); return;
    }
    if (d.kcapa) {
      var tgt = kitById(d.kcapa);
      if (!tgt) return;
      if (!capaCanStart()) { showFull(T('متابعة CAPA', 'CAPA tracker')); return; }
      var res = ncsToCapa(tgt);
      note(res.made
        ? T('اتحوّلت ' + NM(res.made) + ' عدم مطابقة لمتابعة CAPA.' + (res.skipped ? ' و' + NM(res.skipped) + ' كانت متسجلة قبل كده.' : ''),
            res.made + ' sent to the CAPA tracker.' + (res.skipped ? ' ' + res.skipped + ' were already there.' : ''))
        : T('كل عدم المطابقات متسجلة في CAPA بالفعل.', 'All of them are already in the CAPA tracker.'));
      if (res.made) go('/capa');
      return;
    }
    if (d.kcf) { CF = d.kcf; wr(); return; }
    if (d.kcnew) {
      if (!CDRAFT) return;
      if (!String(CDRAFT.desc || '').trim()) { note(T('اكتب وصف عدم المطابقة الأول.', 'Describe the nonconformity first.')); return; }
      if (!capaCanStart()) { CDRAFT = null; showFull(T('متابعة CAPA', 'CAPA tracker')); return; }
      var nr = {
        id: capaNewId(), created: Date.now(), clause: CDRAFT.clause || '', sev: CDRAFT.sev || 'minor',
        desc: CDRAFT.desc, ev: CDRAFT.ev || '', corr: CDRAFT.corr || '', root: '', act: '',
        owner: CDRAFT.owner || '', due: CDRAFT.due || addDays(14), status: 'open', verify: '', notes: ''
      };
      S().capa.unshift(nr); persist(); CDRAFT = null; go('/capa/n/' + nr.id); return;
    }
    if (d.kcsev) { if (CDRAFT) { CDRAFT.sev = d.kcsev; wr(); } return; }
    if (d.kcst) {
      var s2 = d.kcst.split('|'), cr = capaById(s2[0]);
      if (!cr) return;
      cr.status = s2[1];
      if (s2[1] === 'closed') { cr.closedAt = todayISO(); }
      else { delete cr.closedAt; }
      persist(); wr(); return;
    }
    if (d.kcclose) {
      var cc = capaById(d.kcclose);
      if (!cc) return;
      cc.status = 'closed'; cc.closedAt = todayISO(); persist(); wr(); return;
    }
    if (d.kcdel) {
      ask(T('تحذف عدم المطابقة دي؟', 'Delete this record?'), function () {
        var cs2 = S().capa;
        for (var j = 0; j < cs2.length; j++) if (cs2[j].id === d.kcdel) { cs2.splice(j, 1); break; }
        persist(); go('/capa');
      });
      return;
    }
    if (d.cpdf) { exportCapa(); return; }
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var kb = el.getAttribute('data-kb');
    if (kb) { setPath(kb, el.value); persist(); }
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    if (el.getAttribute('data-kcd')) { if (CDRAFT) CDRAFT.clause = el.value; return; }
    var kb = el.getAttribute('data-kb');
    if (kb) { setPath(kb, el.value); persist(); }
  });

  /* ------------------------------------------------------------- PDF engine */
  var NAVY = '#0f1e3d', GOLD = '#b8892a', INK = '#1f2a3a', MUT = '#5a6b85', LINE = '#c9d2de';

  function A4Doc() {
    var W = 1190, H = 1684, M = 64;
    var rtl = LANG !== 'en';
    var FONT = '"Noto Naskh Arabic","Segoe UI",Tahoma,Arial,sans-serif';
    var pages = [], c = null, cy = M;
    var HEAD = { t: '', s: '' };

    function newPage() {
      var cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      c = cv.getContext('2d');
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H);
      c.direction = rtl ? 'rtl' : 'ltr';
      c.textBaseline = 'alphabetic';
      pages.push(cv);
      cy = M + 56;
    }
    function px(x) { return rtl ? W - x : x; }
    function alignOf(a) {
      if (a === 'c') return 'center';
      if (a === 'e') return rtl ? 'left' : 'right';
      return rtl ? 'right' : 'left';
    }
    function tx(s, x, yy, o) {
      o = o || {};
      var size = o.size || 24;
      c.font = (o.bold ? 'bold ' : '') + size + 'px ' + FONT;
      c.fillStyle = o.color || INK;
      c.textAlign = alignOf(o.a || 's');
      c.direction = rtl ? 'rtl' : 'ltr';
      c.fillText(String(s == null ? '' : s), px(x == null ? M : x), yy);
    }
    function wrap(s, maxW, size, bold) {
      c.font = (bold ? 'bold ' : '') + size + 'px ' + FONT;
      var words = String(s == null ? '' : s).split(/\s+/).filter(function (w) { return w.length; });
      var out = [], line = '';
      words.forEach(function (w) {
        var test = line ? line + ' ' + w : w;
        if (!line || c.measureText(test).width <= maxW) line = test;
        else { out.push(line); line = w; }
      });
      if (line) out.push(line);
      return out.length ? out : [''];
    }
    function band(t, s) {
      c.fillStyle = NAVY; c.fillRect(0, 0, W, 120);
      c.fillStyle = '#d4a73a'; c.fillRect(0, 116, W, 5);
      tx(t, M, 74, { size: 36, bold: true, color: '#f3d98b' });
      tx(s || '', M, 104, { size: 21, color: '#cfd8e6' });
      tx('Quality Hub', W - M, 74, { size: 19, color: '#9fb0d0', a: 'e' });
      cy = 168;
    }
    function head(t, s) { newPage(); HEAD = { t: t, s: s || '' }; band(t, s); }
    function brk() { newPage(); if (HEAD.t) band(HEAD.t + ' — ' + T('تكملة', 'cont.'), HEAD.s); }
    function need(h) { if (cy + h > H - M - 40) brk(); }
    function para(s, o) {
      o = o || {};
      var size = o.size || 21, lh = o.lh || Math.round(size * 1.85);
      var ind = o.indent || 0;
      var lines = wrap(s, W - 2 * M - ind, size, o.bold);
      lines.forEach(function (ln) {
        need(lh + 6);
        tx(ln, M + ind, cy, { size: size, bold: o.bold, color: o.color });
        cy += lh;
      });
      cy += (o.after == null ? 4 : o.after);
    }
    function bullet(s, o) {
      o = o || {};
      var size = o.size || 21, lh = Math.round(size * 1.85);
      var lines = wrap(s, W - 2 * M - 34, size);
      need(lh * lines.length + 8);
      c.fillStyle = GOLD;
      var bx = rtl ? W - (M + 8) : M + 8;
      c.beginPath(); c.arc(bx, cy - 7, 4, 0, 6.3); c.fill();
      lines.forEach(function (ln, i) {
        tx(ln, M + 30, cy, { size: size });
        cy += lh;
      });
      cy += 2;
    }
    function h2(s) {
      need(60);
      cy += 10;
      tx(s, M, cy, { size: 24, bold: true, color: NAVY });
      cy += 12;
      c.strokeStyle = '#e2c98f'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(px(M), cy); c.lineTo(px(W - M), cy); c.stroke();
      cy += 26;
    }
    function table(cols, rows) {
      var total = 0;
      cols.forEach(function (x) { total += x.w; });
      var rest = W - 2 * M - total;
      function drawRow(cells, headRow) {
        var size = headRow ? 18 : 19;
        var all = cells.map(function (v, i) { return wrap(v, cols[i].w - 16, size, headRow); });
        var n = 1; all.forEach(function (l) { if (l.length > n) n = l.length; });
        var rh = n * (size + 8) + 14;
        if (cy + rh > H - M - 40) { brk(); }
        var y0 = cy;
        if (headRow) { c.fillStyle = '#eef2f8'; c.fillRect(M, y0 - 6, W - 2 * M, rh); }
        var x = M;
        all.forEach(function (lines, i) {
          var yy = y0 + size + 4;
          lines.forEach(function (ln) {
            tx(ln, x + 8, yy, { size: size, bold: headRow, color: headRow ? NAVY : '#243244' });
            yy += size + 8;
          });
          x += cols[i].w;
        });
        cy = y0 + rh;
        c.strokeStyle = LINE; c.lineWidth = 1;
        c.beginPath(); c.moveTo(px(M), cy); c.lineTo(px(W - M), cy); c.stroke();
      }
      drawRow(cols.map(function (x) { return x.t; }), true);
      rows.forEach(function (r) { drawRow(r, false); });
      cy += 8;
    }
    function sq(on, x, yy, size) {
      size = size || 20;
      c.strokeStyle = NAVY; c.lineWidth = 2;
      c.strokeRect(px(x + size), yy - size + 3, size, size);
      if (on) {
        c.font = 'bold 18px ' + FONT; c.fillStyle = '#1f9d6b';
        c.textAlign = 'center'; c.direction = 'ltr';
        c.fillText('✓', px(x + size / 2), yy);
      }
    }
    function chkRow(label, on, indent) {
      var size = 20, ind = indent || 0;
      var lines = wrap(label, W - 2 * M - 40 - ind, size);
      need(lines.length * (size + 10) + 10);
      var top = cy;
      lines.forEach(function (ln, i) {
        if (i === 0) sq(on, M + ind, cy);
        tx(ln, M + 30 + ind, cy, { size: size });
        cy += size + 10;
      });
      return top;
    }
    function box(label, value, minLines) {
      var size = 19, w = W - 2 * M;
      var inner = value ? wrap(value, w - 28, size) : [];
      var need2 = Math.max(minLines || 2, inner.length);
      var h = need2 * (size + 11) + 20;
      if (cy + h > H - M - 40) { brk(); }
      if (label) tx(label, M, cy, { size: 18, bold: true, color: MUT });
      cy += 8;
      var top = cy;
      c.strokeStyle = '#b9c3d2'; c.lineWidth = 1.5;
      c.strokeRect(px(M + w), top, w, h);
      var yy = top + size + 8;
      if (value) {
        inner.forEach(function (ln) { tx(ln, M + 14, yy, { size: size }); yy += size + 11; });
      } else {
        for (var i = 0; i < need2; i++) {
          c.strokeStyle = '#e3e8ef'; c.lineWidth = 1;
          c.beginPath();
          c.moveTo(px(M + 14), yy + 7); c.lineTo(px(M + w - 14), yy + 7); c.stroke();
          yy += size + 11;
        }
      }
      cy = top + h + 18;
    }
    function sigs(left, right) {
      need(120);
      cy += 30;
      var half = (W - 2 * M) / 2 - 20;
      c.strokeStyle = '#8d9bb0'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(px(M), cy); c.lineTo(px(M + half), cy); c.stroke();
      c.beginPath(); c.moveTo(px(M + half + 40), cy); c.lineTo(px(W - M), cy); c.stroke();
      tx(left, M, cy + 26, { size: 18, color: MUT });
      tx(right, M + half + 40, cy + 26, { size: 18, color: MUT });
      cy += 60;
    }
    function finish() {
      var n = pages.length;
      pages.forEach(function (cv2, i) {
        var cc = cv2.getContext('2d');
        cc.direction = rtl ? 'rtl' : 'ltr';
        cc.font = '17px ' + FONT; cc.fillStyle = '#8b97a8';
        cc.textAlign = 'center';
        cc.fillText(T('صفحة ', 'Page ') + AR(i + 1) + ' / ' + AR(n), W / 2, H - 34);
        cc.textAlign = rtl ? 'right' : 'left';
        cc.fillText('Quality Hub', rtl ? W - M : M, H - 34);
      });
      return pages;
    }
    return {
      W: W, H: H, M: M, pages: pages,
      head: head, brk: brk, para: para, bullet: bullet, h2: h2, table: table,
      chkRow: chkRow, box: box, sigs: sigs, finish: finish, tx: tx, need: need, sq: sq,
      get y() { return cy; }, set y(v) { cy = v; }
    };
  }

  function pagesToPdf(pages) {
    var W = pages[0].width, H = pages[0].height;
    var enc = function (s) { return Uint8Array.from(s, function (ch) { return ch.charCodeAt(0); }); };
    var parts = [], offs = [], len = 0;
    function add(x) { var b = typeof x === 'string' ? enc(x) : x; parts.push(b); len += b.length; }
    var n = pages.length;
    add('%PDF-1.4\n');
    function obj(i, body) { offs[i] = len; add(i + ' 0 obj\n'); add(body); add('\nendobj\n'); }
    obj(1, '<</Type/Catalog/Pages 2 0 R>>');
    obj(2, '<</Type/Pages/Count ' + n + '/Kids[' + pages.map(function (p, i) { return (3 + i * 3) + ' 0 R'; }).join(' ') + ']>>');
    pages.forEach(function (p, i) {
      var b = 3 + i * 3, u = atob(p.toDataURL('image/jpeg', 0.9).split(',')[1]);
      var img = Uint8Array.from(u, function (ch) { return ch.charCodeAt(0); });
      obj(b, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ' + (b + 2) + ' 0 R>>>>/Contents ' + (b + 1) + ' 0 R>>');
      var cs = 'q 595 0 0 842 0 0 cm /I Do Q';
      obj(b + 1, '<</Length ' + cs.length + '>>\nstream\n' + cs + '\nendstream');
      offs[b + 2] = len;
      add((b + 2) + ' 0 obj\n<</Type/XObject/Subtype/Image/Width ' + W + '/Height ' + H + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + img.length + '>>\nstream\n');
      add(img); add('\nendstream\nendobj\n');
    });
    var total = 3 + n * 3, xr = len;
    add('xref\n0 ' + total + '\n0000000000 65535 f \n');
    for (var i = 1; i < total; i++) add(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
    add('trailer\n<</Size ' + total + '/Root 1 0 R>>\nstartxref\n' + xr + '\n%%EOF');
    var out = new Uint8Array(len), o = 0;
    parts.forEach(function (b) { out.set(b, o); o += b.length; });
    return out;
  }

  function showPdf(pages, name, title) {
    try {
      var by = pagesToPdf(pages);
      var blob = new Blob([by], { type: 'application/pdf' });
      var url = ''; try { url = URL.createObjectURL(blob); } catch (e) {}
      var nat = '';
      if (window.AndroidBridge && AndroidBridge.savePdf) {
        try {
          var b64 = '';
          for (var i = 0; i < by.length; i += 24576) b64 += btoa(String.fromCharCode.apply(null, by.subarray(i, i + 24576)));
          nat = String(AndroidBridge.savePdf(b64, name));
        } catch (e) { nat = 'error:' + e; }
      }
      var old = document.getElementById('qwtov'); if (old) old.remove();
      var o = document.createElement('div');
      o.id = 'qwtov';
      o.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#0b1220;overflow:auto;padding:12px 12px 40px;-webkit-overflow-scrolling:touch';
      var bs = 'display:block;text-align:center;margin:8px 0;padding:14px;border-radius:14px;font-weight:800;font-size:16px;text-decoration:none;border:0;width:100%;';
      o.innerHTML = '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">'
        + '<b style="flex:1;color:#f3d98b;font-size:17px">' + ES(title) + '</b>'
        + '<button id="qwtovx" style="' + bs + 'width:auto;padding:10px 16px;background:#222c48;color:#fff">✕</button></div>'
        + (nat ? '<div style="' + bs + 'background:' + (nat.indexOf('ok') == 0 ? '#16452a' : '#5a1f1f') + ';color:#fff;font-size:14px">'
          + (nat.indexOf('ok') == 0 ? '✅ ' + T('اتحفظ في التنزيلات (Downloads)', 'Saved to your Downloads folder') : '⚠️ ' + ES(nat)) + '</div>' : '')
        + (url ? '<a style="' + bs + 'background:#d4a73a;color:#2a1c00" href="' + url + '" download="' + name + '" target="_blank">⬇️ '
          + T('تنزيل ملف PDF', 'Download the PDF') + '</a>' : '')
        + '<div style="color:#9fb0d0;font-size:13px;line-height:1.7;margin:6px 0 12px">'
        + T('الملف جاهز للطباعة. لو ما نزلش على تليفونك، خد لقطة شاشة للصفحات اللي تحت.',
          'The file is print-ready. If it does not download on your phone, take a screenshot of the pages below.') + '</div>'
        + pages.map(function (p) {
          return '<img style="width:100%;display:block;margin-bottom:10px;border-radius:8px;background:#fff" src="' + p.toDataURL('image/jpeg', 0.88) + '">';
        }).join('');
      document.body.appendChild(o);
      o.scrollTop = 0;
      document.getElementById('qwtovx').onclick = function () { o.remove(); };
    } catch (e) {
      var m = document.createElement('div');
      m.style.cssText = 'position:fixed;left:10px;right:10px;bottom:90px;z-index:9999;background:#7a1f1f;color:#fff;padding:12px;border-radius:12px';
      m.textContent = 'PDF error: ' + e;
      document.body.appendChild(m);
      setTimeout(function () { m.remove(); }, 8000);
    }
  }

  /* --------------------------------------------------------- document pages */
  function typeName(a) {
    return T({ internal: 'داخلي', external: 'خارجي (طرف تاني)', supplier: 'تقييم مورد' }[a.type] || 'داخلي',
      { internal: 'Internal', external: 'External (second party)', supplier: 'Supplier' }[a.type] || 'Internal');
  }
  function resultRow(d, r) {
    d.need(60);
    var y = d.y;
    d.tx(T('النتيجة', 'Result'), d.M, y, { size: 20, bold: true, color: MUT });
    var labels = [
      ['ok', T('مطابق', 'Conforms')],
      ['nc', T('عدم مطابقة', 'Nonconformity')],
      ['obs', T('ملاحظة', 'Observation')],
      ['na', T('غير منطبق', 'N/A')]
    ];
    var xs = [d.M + 150, d.M + 400, d.M + 720, d.M + 900];
    labels.forEach(function (l, i) {
      d.sq(r.s === l[0], xs[i], y);
      d.tx(l[1], xs[i] + 30, y, { size: 20 });
    });
    d.y = y + 44;
  }

  function planDoc(d, a) {
    d.head(T('خطة تدقيق', 'Audit plan'), 'ISO 9001:2026 · Quality Hub');
    d.h2(T('بيانات التدقيق', 'Audit details'));
    d.table([{ t: T('البند', 'Item'), w: 220 }, { t: T('التفاصيل', 'Details'), w: 842 }], [
      [T('الشركة', 'Company'), (a.org || '') + (a.site ? ' — ' + a.site : '')],
      [T('المدقق', 'Auditor'), a.auditor || '—'],
      [T('نوع التدقيق', 'Audit type'), typeName(a)],
      [T('التاريخ', 'Date'), fmtDate(a.date) + '  ·  ' + T(AR(a.days || 1) + ' يوم', AR(a.days || 1) + ' day(s)')],
      [T('نطاق التدقيق', 'Scope'), a.scope || '—'],
      [T('المعيار', 'Criteria'), kitCriteria().join(' · ')],
      [T('عدد البنود', 'Clauses'), AR((a.clauses || []).length) + ' — ' + '\u202A' + (a.clauses || []).join(' · ') + '\u202C']
    ]);
    d.h2(T('أهداف التدقيق', 'Audit objectives'));
    kitObjectives().forEach(function (o) { d.bullet(o); });
    d.h2(T('جدول التدقيق', 'Audit timetable'));
    d.table([{ t: T('اليوم', 'Day'), w: 80 }, { t: T('من', 'From'), w: 100 }, { t: T('دقيقة', 'Min'), w: 90 },
      { t: T('البند', 'Item'), w: 792 }],
      kitSchedule(a).map(function (r) {
        return [AR(r.day), r.t, AR(r.d), r.name + (r.cl ? '\n' + r.cl : '')];
      }));
    d.para(T('التدقيق مبني على العينات. عدم وجود عدم مطابقة مش دليل على الكمال، ووجودها مش بالضرورة فشل النظام.',
      'The audit is sample-based. Finding no nonconformity is not proof of perfection, and finding one is not necessarily a system failure.'),
      { size: 19, color: MUT });
    d.sigs(T('توقيع المدقق', 'Auditor'), T('ممثل الإدارة', 'Management representative'));
  }

  function chkDoc(d, a) {
    d.head(T('قوائم التحقق', 'Audit checklists'), (a.org || '') + ' · ' + fmtDate(a.date));
    d.para(T('لكل بند: سؤال المدقق، الأدلة اللي تدوّر عليها، والنتيجة. علّم على الدليل بس لو شفته بنفسك.',
      'For each clause: the auditor question, the evidence to look for, and the result. Tick evidence only if you saw it yourself.'),
      { size: 19, color: MUT });
    kitClauses(a).forEach(function (x) {
      var r = (a.res || {})[x.id] || {};
      var evd = r.evd || {};
      d.h2(x.id + ' — ' + x.t);
      (x.au || []).forEach(function (au, qi) {
        d.para(T('سؤال المدقق: ', 'Auditor question: ') + au.q, { bold: true, size: 21 });
        au.ev.forEach(function (e, ei) {
          d.chkRow(e, !!evd[x.id + '.' + qi + '.' + ei]);
        });
        d.y = d.y + 4;
      });
      resultRow(d, r);
      d.box(T('ملاحظة المدقق', 'Auditor note'), r.note || '', 2);
    });
  }

  function repDoc(d, a) {
    var c = kitCounts(a), ncs = ncList(a);
    d.head(T('تقرير تدقيق', 'Audit report'), (a.org || '') + ' · ' + fmtDate(a.date));
    d.h2(T('بيانات التدقيق', 'Audit details'));
    d.table([{ t: T('البند', 'Item'), w: 220 }, { t: T('التفاصيل', 'Details'), w: 842 }], [
      [T('الشركة', 'Company'), (a.org || '') + (a.site ? ' — ' + a.site : '')],
      [T('المدقق', 'Auditor'), a.auditor || '—'],
      [T('النوع', 'Type'), typeName(a)],
      [T('التاريخ', 'Date'), fmtDate(a.date) + '  ·  ' + T(AR(a.days || 1) + ' يوم', AR(a.days || 1) + ' day(s)')],
      [T('النطاق', 'Scope'), a.scope || '—'],
      [T('المعيار', 'Criteria'), kitCriteria().join(' · ')]
    ]);
    d.h2(T('ملخص النتائج', 'Results summary'));
    d.table([{ t: T('النتيجة', 'Result'), w: 620 }, { t: T('العدد', 'Count'), w: 220 }, { t: T('النسبة', 'Share'), w: 222 }], [
      [T('بنود مطابقة', 'Conforming clauses'), AR(c.ok), AR(pct(c.ok, c)) + '٪'],
      [T('عدم مطابقة — رئيسية', 'Nonconformities — major'), AR(c.major), AR(pct(c.major, c)) + '٪'],
      [T('عدم مطابقة — فرعية', 'Nonconformities — minor'), AR(c.minor), AR(pct(c.minor, c)) + '٪'],
      [T('ملاحظات', 'Observations'), AR(c.obs), AR(pct(c.obs, c)) + '٪'],
      [T('غير منطبق', 'Not applicable'), AR(c.na), AR(pct(c.na, c)) + '٪'],
      [T('لسه ما اتقيّمش', 'Not assessed yet'), AR(c.none), AR(pct(c.none, c)) + '٪']
    ]);
    d.para(T('نسبة المطابقة: ', 'Conformity: ') + AR(c.pct) + '٪  ·  ' + T('اتقيّم ', 'assessed ') + AR(c.done) + T(' من ', ' of ') + AR(c.tot) + ' ' + T('بند', 'clauses'),
      { bold: true, size: 22 });
    d.para(T('نسبة المطابقة = البنود المطابقة ÷ (مطابق + عدم مطابقة + ملاحظات).',
      'Conformity = conforming clauses ÷ (conforming + nonconformities + observations).'), { size: 18, color: MUT });
    d.h2(T('نتيجة كل بند', 'Result per clause'));
    d.table([{ t: T('البند', 'Clause'), w: 100 }, { t: T('العنوان', 'Title'), w: 430 },
      { t: T('النتيجة', 'Result'), w: 150 }, { t: T('ملاحظة', 'Note'), w: 382 }],
      kitClauses(a).map(function (x) {
        var r = (a.res || {})[x.id] || {};
        return [x.id, x.t, r.s ? T(RES[r.s].ar, RES[r.s].en) : '—', (r.note || '')];
      }));
    if (ncs.length) {
      d.h2(T('عدم المطابقات', 'Nonconformities'));
      d.table([{ t: '#', w: 70 }, { t: T('البند', 'Clause'), w: 100 }, { t: T('الدرجة', 'Severity'), w: 120 },
        { t: T('الوصف', 'Description'), w: 772 }],
        ncs.map(function (n) {
          return [AR(n.no), n.x.id, n.r.sev === 'major' ? T('رئيسية', 'Major') : T('فرعية', 'Minor'), n.r.desc || '—'];
        }));
    }
    d.h2(T('استنتاج المدقق', 'Auditor conclusion'));
    if (a.concl) d.para(a.concl, { size: 21 });
    else { d.box('', '', 3); }
    d.para(T('التدقيق مبني على العينات، والنتائج بتخص النطاق والتاريخ المذكورين فوق.',
      'The audit is sample-based and the results apply to the scope and date above.'), { size: 18, color: MUT });
    d.sigs(T('توقيع المدقق', 'Auditor'), T('ممثل الإدارة', 'Management representative'));
  }
  function pct(n, c) { return c.tot ? Math.round(n / c.tot * 100) : 0; }

  function ncDoc(d, a) {
    var ncs = ncList(a);
    if (!ncs.length) return;
    ncs.forEach(function (n) {
      var r = n.r, x = n.x;
      d.head(T('شهادة عدم مطابقة', 'Nonconformity report'), 'NC ' + AR(n.no) + ' · ' + (a.org || ''));
      d.table([{ t: T('البند', 'Item'), w: 220 }, { t: T('التفاصيل', 'Details'), w: 842 }], [
        [T('الشركة', 'Company'), (a.org || '') + (a.site ? ' — ' + a.site : '')],
        [T('التاريخ', 'Date'), fmtDate(a.date)],
        [T('المدقق', 'Auditor'), a.auditor || '—'],
        [T('البند', 'Clause'), x.id + ' — ' + x.t],
        [T('الدرجة', 'Severity'), r.sev === 'major' ? T('رئيسية', 'Major') : T('فرعية', 'Minor')],
        [T('المرجع', 'Requirement'), (x.pts && x.pts[0]) || '']
      ]);
      d.box(T('وصف عدم المطابقة', 'Nonconformity description'), r.desc || '', 3);
      d.box(T('الدليل الموضوعي', 'Objective evidence'), r.ev || '', 3);
      d.box(T('التصرف الفوري / الاحتواء', 'Immediate correction / containment'), '', 2);
      d.box(T('السبب الجذري (يتحلل بواسطة المسؤول)', 'Root cause (completed by the responsible)'), '', 3);
      d.box(T('الإجراء التصحيحي', 'Corrective action'), '', 3);
      d.table([{ t: T('المسؤول', 'Responsible'), w: 531 }, { t: T('ميعاد الإغلاق', 'Due date'), w: 531 }],
        [[T('الاسم / الوظيفة: ______________________', 'Name / role: ______________________'),
          T('التاريخ: ____ / ____ / ______', 'Date: ____ / ____ / ______')]]);
      d.box(T('التحقق من الفاعلية وتاريخ الإغلاق', 'Effectiveness check and closure date'), '', 2);
      d.sigs(T('توقيع المدقق', 'Auditor'), T('توقيع المسؤول', 'Responsible signature'));
    });
  }

  function exportKit(a, what) {
    var d = A4Doc();
    var ncs = ncList(a);
    if (what === 'plan' || what === 'all') planDoc(d, a);
    if (what === 'chk' || what === 'all') chkDoc(d, a);
    if (what === 'rep' || what === 'all') repDoc(d, a);
    if ((what === 'nc' || what === 'all') && ncs.length) ncDoc(d, a);
    if (what === 'nc' && !ncs.length) {
      note(T('مفيش عدم مطابقات مسجلة في التدقيق ده.', 'No nonconformities recorded in this audit.'));
      return;
    }
    var pages = d.finish();
    var names = { plan: 'audit-plan', chk: 'checklists', rep: 'audit-report', nc: 'nonconformities', all: 'audit-pack' };
    var titles = {
      plan: T('خطة التدقيق', 'Audit plan'), chk: T('قوائم التحقق', 'Checklists'),
      rep: T('تقرير التدقيق', 'Audit report'), nc: T('شهادات عدم المطابقة', 'Nonconformity forms'),
      all: T('شنطة التدقيق كاملة', 'The full audit pack')
    };
    var slug = (a.org || 'audit').replace(/[^\w\u0600-\u06FF]+/g, '-').slice(0, 24);
    showPdf(pages, 'quality-hub-' + (names[what] || 'audit') + '-' + slug + '.pdf', titles[what] || '');
  }

  function exportCapa() {
    var list = S().capa.slice(), s = capaSummary();
    if (!list.length) { note(T('لسه مفيش حاجة مسجلة.', 'Nothing logged yet.')); return; }
    var d = A4Doc();
    d.head(T('سجل عدم المطابقات و CAPA', 'Nonconformity and CAPA register'), fmtDate(todayISO()));
    d.table([{ t: T('المؤشر', 'Metric'), w: 620 }, { t: T('القيمة', 'Value'), w: 442 }], [
      [T('إجمالي المسجل', 'Total logged'), AR(s.tot)],
      [T('مفتوح', 'Open'), AR(s.open)],
      [T('متأخر', 'Overdue'), AR(s.late)],
      [T('مقفول', 'Closed'), AR(s.closed)],
      [T('متوسط زمن الإغلاق (يوم)', 'Average days to close'), s.avg === null ? '—' : AR(s.avg)]
    ]);
    d.h2(T('السجل', 'The register'));
    d.table([{ t: '#', w: 70 }, { t: T('البند', 'Clause'), w: 70 }, { t: T('الوصف', 'Description'), w: 400 },
      { t: T('السبب الجذري', 'Root cause'), w: 220 }, { t: T('المسؤول', 'Owner'), w: 90 },
      { t: T('الميعاد', 'Due'), w: 110 }, { t: T('الحالة', 'Status'), w: 102 }],
      list.map(function (c) {
        return [c.id, c.clause || '—', c.desc || '—', c.root || '—', c.owner || '—',
          c.status === 'closed' ? fmtDate(c.closedAt) : fmtDate(c.due), T(capaStat(c).ar, capaStat(c).en)];
      }));
    var late = list.filter(function (c) { return capaStat(c).k === 'late'; });
    if (late.length) {
      d.h2(T('متأخرات محتاجة تصرف', 'Overdue items'));
      late.forEach(function (c) {
        var dd = daysTo(c.due);
        d.bullet(c.id + ' · ' + (c.clause || '—') + ' · ' + (c.desc || '').slice(0, 90) +
          ' — ' + T('متأخر ' + AR(-dd) + ' يوم', AR(-dd) + ' days late'), { size: 20 });
      });
    }
    showPdf(d.finish(), 'quality-hub-capa-register.pdf', T('سجل CAPA', 'CAPA register'));
  }

  /* -------------------------------------------------------------- namespace */
  window.QWT = {
    Work: Work, Kit: Kit, Capa: Capa,
    home: function () {
      var cs = capaSummary();
      if (!cs.tot && !S().kits.length) return '';
      return '<div class="sec">' + T('أدوات الشغل', 'Work tools') + '</div>'
        + '<div class="grid2"><button class="tile" data-go="/kit"><span class="ico">🧰</span><b>'
        + T('شنطة المدقق', 'Auditor kit') + '</b><span>' + T('خطة وقوائم وتقرير', 'Plan, checklists, report') + '</span></button>'
        + '<button class="tile" data-go="/capa"><span class="ico">🔁</span><b>'
        + T('متابعة CAPA', 'CAPA tracker') + '</b><span>'
        + (cs.late ? '<span style="color:var(--rd);font-weight:800">' + T(AR(cs.late) + ' متأخر', AR(cs.late) + ' overdue') + '</span>'
          : T(AR(cs.open) + ' مفتوح', AR(cs.open) + ' open')) + '</span></button></div>';
    }
  };
  injectCss();
  /* 1.9.98 - route() at boot already draws this screen; redraw only if it is blank */
  if (typeof route === 'function' && /^#\/(work|kit|capa)/.test(location.hash || '') && !document.querySelector('#app .view')) {
    setTimeout(function () { try { route(); } catch (e) {} }, 0);
  }
})();
