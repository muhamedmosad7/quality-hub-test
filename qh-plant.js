/* Quality Hub 1.13.9 — مدير المصنع: مصنع وهمي بتديره بقرارات، ونتيجة على ٤ محاور */
(function () {
  var W = window, D = document;
  function T(a, e) { try { if (localStorage.getItem('qh_lang') === 'en') return e; } catch (x) { } return a; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  /* الأرقام بتتبع لغة الواجهة نفسها (qh_lang) */
  function AR(n) {
    try { if (localStorage.getItem('qh_lang') === 'en') return String(n); } catch (e) { }
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  function isEn() { try { return localStorage.getItem('qh_lang') === 'en'; } catch (e) { return false; } }
  function proOn() { try { return !!(typeof W.proOn === 'function' && W.proOn()); } catch (e) { return false; } }
  function hdr(p, t) { try { if (typeof W.hdr === 'function') return W.hdr(p, t); } catch (e) { } return ''; }

  var ROUND = 10, FREE = 3;
  var MIX = { lead: 3, qual: 3, ops: 2, imp: 2 };
  var AXIDX = { lead: 0, qual: 1, ops: 2, imp: 3 };
  var AXN = { lead: 'القيادة', qual: 'الجودة', ops: 'التشغيل', imp: 'التحسين' };
  var AXNEN = { lead: 'Leadership', qual: 'Quality', ops: 'Operations', imp: 'Improvement' };

  function svgAx(k, c) {
    var head = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
    if (k === 'lead') return head + '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>';
    if (k === 'qual') return head + '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>';
    if (k === 'ops') return head + '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"/></svg>';
    return head + '<path d="M4 19V5M4 19h16"/><path d="M7.5 15l4-4.5 3 2.5L20 7"/></svg>';
  }
  var AX = [
    { k: 'lead', n: 'القيادة', en: 'Leadership', c: '#4c98ee' },
    { k: 'qual', n: 'الجودة', en: 'Quality', c: '#38d6a4' },
    { k: 'ops', n: 'التشغيل', en: 'Operations', c: '#e8a53a' },
    { k: 'imp', n: 'التحسين', en: 'Improvement', c: '#a98bff' }
  ];

  function store() { try { return JSON.parse(localStorage.getItem('qh_plant') || '{}') || {}; } catch (e) { return {}; } }
  function put(o) { try { localStorage.setItem('qh_plant', JSON.stringify(o)); } catch (e) { } }
  function used() { var s = store(); return Math.max(0, s.used || 0); }
  function freeLeft() { return proOn() ? -1 : Math.max(0, FREE - used()); }
  function bestOf() { var s = store(); return s.best || null; }
  function bank() { return W.QHPLANT_BANK || []; }
  function byId(n) { var b = bank(); for (var i = 0; i < b.length; i++) if (b[i].i === n) return b[i]; return null; }
  function PS() { if (!W.__plant) W.__plant = { run: null, res: null }; return W.__plant; }

  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ترتيب يضمن إن مفيش حرفين صح ورا بعض: بنختار دايمًا من أكبر مجموعة مختلفة عن الأخير */
  function orderNoRepeat(a) {
    var buckets = [[], [], []];
    a.forEach(function (x) { buckets[x.a].push(x); });
    buckets = buckets.map(function (b) { return shuf(b); });
    var out = [], last = -1;
    for (var n = 0; n < a.length; n++) {
      var cand = -1, bestLen = -1;
      for (var k = 0; k < 3; k++) {
        if (k === last || !buckets[k].length) continue;
        if (buckets[k].length > bestLen) { bestLen = buckets[k].length; cand = k; }
      }
      if (cand < 0) for (var k2 = 0; k2 < 3; k2++) if (buckets[k2].length) { cand = k2; break; }
      out.push(buckets[cand].shift()); last = cand;
    }
    return out;
  }

  function buildRun() {
    var st = store(), seen = Array.isArray(st.seen) ? st.seen : [], b = bank();
    function pool(skip) {
      var g = { lead: [], qual: [], ops: [], imp: [] };
      b.forEach(function (x) { if (g[x.c] && skip.indexOf(x.i) < 0) g[x.c].push(x); });
      return g;
    }
    var g = pool(seen);
    var enough = Object.keys(MIX).every(function (k) { return g[k].length >= MIX[k]; });
    if (!enough) { seen = []; g = pool([]); }
    var pick = [];
    for (var attempt = 0; attempt < 40; attempt++) {
      pick = [];
      Object.keys(MIX).forEach(function (k) { pick = pick.concat(shuf(g[k]).slice(0, MIX[k])); });
      pick = orderNoRepeat(shuf(pick));
      var rep = false;
      for (var i = 1; i < pick.length; i++) if (pick[i].a === pick[i - 1].a) { rep = true; break; }
      if (!rep) break;
    }
    st.seen = seen.concat(pick.map(function (x) { return x.i; })).slice(-150);
    put(st);
    return { ids: pick.map(function (x) { return x.i; }), i: 0, pick: -1, axes: [50, 50, 50, 50], log: [], right: 0 };
  }

  function rankOf(p) {
    if (p >= 80) return T('مدير مصنع', 'Plant director');
    if (p >= 65) return T('مدير محترف', 'Seasoned manager');
    if (p >= 50) return T('مشرف واعد', 'Rising supervisor');
    return T('متدرب', 'Trainee');
  }
  function trunc(s) { s = String(s == null ? '' : s); return s.length > 62 ? s.slice(0, 62) + '…' : s; }
  function axisAvg(a) { return Math.round((a[0] + a[1] + a[2] + a[3]) / 4); }
  function bar(pct, col) {
    return '<div class="bar" style="flex:1;margin:0"><i style="display:block;height:100%;width:' + pct + '%;background:' + col + ';border-radius:9px"></i></div>';
  }

  /* ---------- الشاشة الأولى ---------- */
  function lobby() {
    var left = freeLeft(), b = bestOf();
    var s = hdr('/home', T('مدير المصنع', 'Plant manager'));
    s += '<div class="hero"><div class="sub" style="color:var(--g1);font-weight:900;font-size:12px">' + T('اللعبة الإدارية', 'The management game') + '</div>' +
      '<h1 class="gold" style="font-size:21px;margin:6px 0 7px;line-height:1.45">' + T('اقعد على كرسي مدير المصنع', 'Sit in the plant manager chair') + '</h1>' +
      '<div class="sub" style="font-size:12.5px">' + T('كل قرار بتاخده بيحرّك ٤ محاور، وفي آخر الجولة تشوف نسبتك في كل واحد.', 'Every decision moves 4 axes; at the end of the round you see your score in each one.') + '</div></div>';
    s += '<div class="sec">' + T('٤ محاور', '4 axes') + '</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">';
    var notes = ['قراراتك مع الفريق والموردين', 'الالتزام والانحرافات', 'الخط والتسليم', 'التعلم من الأخطاء'];
    var notesEn = ['Decisions with your team and suppliers', 'Compliance and deviations', 'The line and delivery', 'Learning from mistakes'];
    AX.forEach(function (a, i) {
      s += '<div class="card" style="padding:11px 12px"><div style="font-weight:900;font-size:13px;color:' + a.c + '">' + T(a.n, a.en) + '</div>' +
        '<div class="sub" style="font-size:11px;margin-top:3px;line-height:1.45">' + T(notes[i], notesEn[i]) + '</div></div>';
    });
    s += '</div>';
    if (left === 0) {
      s += '<div class="card" style="margin-top:12px;text-align:center"><b style="font-size:14px">' + T('خلصت الـ٣ جولات المجانية', 'Your 3 free rounds are used') + '</b>' +
        '<div class="sub" style="margin-top:5px">' + T('النسخة الكاملة بتفتح المصنع من غير حدود.', 'The full version opens the plant without limits.') + '</div>' +
        '<button class="btn gold-b full" style="margin-top:10px" data-go="/full">' + T('افتح النسخة الكاملة', 'Open the full version') + '</button></div>';
    } else {
      s += '<div class="card" style="margin-top:12px"><b style="font-size:13.5px">' +
        (left < 0 ? T('جولات بلا حد — النسخة الكاملة', 'Unlimited rounds - full version') : T('فاضل لك ' + AR(left) + ' من ٣ جولات مجانية', '' + left + ' of 3 free rounds left')) + '</b>' +
        '<div class="dots" style="display:flex;gap:6px;margin-top:8px">' + [0, 1, 2].map(function (i) {
          var on = left < 0 || i < left;
          return '<i style="width:9px;height:9px;border-radius:50%;display:block;background:' + (on ? '#4c98ee' : 'rgba(255,255,255,.16)') + '"></i>';
        }).join('') + '</div></div>';
    }
    if (b) {
      s += '<div class="card" style="margin-top:10px"><div class="row" style="justify-content:space-between;margin:0"><b style="font-size:13.5px">' + T('أفضل نتيجة عندك', 'Your best result') + '</b><span class="pill">٪' + AR(b.p) + '</span></div>' +
        '<div class="sub" style="margin-top:6px">' + esc(b.rank) + ' · ' + T('القيادة', 'Leadership') + ' ٪' + AR(b.axes[0]) + '</div></div>';
    }
    s += '<button class="btn gold-b full" id="pl-start"' + (left === 0 ? ' disabled' : '') + ' style="margin-top:12px' + (left === 0 ? ';opacity:.5' : '') + '">' + T('ابدأ الجولة', 'Start the round') + '</button>';
    s += '<div class="note" style="text-align:center;margin-top:10px;font-size:11.5px">' + T(AR(ROUND) + ' قرارات · مفيش وقت · تقدر تعيد الجولة زي ما تحب', ROUND + ' decisions · no timer · replay as you like') + '</div>';
    return s;
  }

  /* ---------- شاشة القرار ---------- */
  function decision(run) {
    var sc = byId(run.ids[run.i]); if (!sc) return lobby();
    var s = hdr('/plant', T('مدير المصنع', 'Plant manager'));
    var catName = T(AXN[sc.c], AXNEN[sc.c]);
    s += '<div class="card"><div class="row" style="justify-content:space-between;margin:0"><b style="font-size:12.5px">' + T('قرار ', 'Decision ') + AR(run.i + 1) + T(' من ', ' of ') + AR(ROUND) + '</b>' +
      '<span class="pill">' + esc(catName) + '</span></div>' + bar(Math.round(run.i / ROUND * 100), '#4c98ee') + '</div>';
    s += '<div class="card" style="border-color:rgba(232,135,58,.4)"><div class="sub" style="color:var(--acc2);font-weight:900;font-size:11.5px">' + T('الموقف', 'The situation') + '</div>' +
      '<div style="font-weight:800;font-size:14.5px;line-height:1.7;margin-top:6px">' + esc(isEn() ? sc.qe : sc.q) + '</div></div>';
    s += '<div class="sec">' + T('قرارك', 'Your call') + '</div>';
    var keys = ['أ', 'ب', 'ج'];
    (isEn() ? sc.oe : sc.o).forEach(function (o, i) {
      var on = run.pick === i;
      s += '<div class="card" data-pl-pick="' + i + '" style="cursor:pointer;display:flex;gap:9px;align-items:flex-start;margin-bottom:9px;' +
        (on ? 'border-color:rgba(76,152,238,.55);background:rgba(76,152,238,.12)' : '') + '">' +
        '<span style="flex:none;width:24px;height:24px;border-radius:8px;display:grid;place-items:center;font-weight:900;font-size:12px;background:' + (on ? '#4c98ee' : 'rgba(255,255,255,.07)') + ';color:' + (on ? '#fff' : '#a3a8b3') + '">' + keys[i] + '</span>' +
        '<div style="flex:1;min-width:0;font-weight:800;font-size:13.5px;line-height:1.6">' + esc(o) + '</div></div>';
    });
    s += '<button class="btn gold-b full" id="pl-go"' + (run.pick < 0 ? ' disabled' : '') + ' style="margin-top:6px' + (run.pick < 0 ? ';opacity:.5' : '') + '">' + T('نفّذ القرار', 'Make the call') + '</button>';
    s += '<div class="note" style="text-align:center;margin-top:10px;font-size:11.5px">' + T('كل قرار بيأثر على المحاور الأربعة — وفي آخر الجولة تشوف أثر كل واحد.', 'Every decision moves all four axes - you see the effect at the end of the round.') + '</div>';
    return s;
  }

  /* ---------- شاشة النتيجة ---------- */
  function result(res) {
    var s = hdr('/plant', T('نتيجة الجولة', 'Round result'));
    var p = axisAvg(res.axes);
    s += '<div class="hero" style="text-align:center"><div class="sub" style="color:var(--g1);font-weight:900;font-size:12px">' + T('النتيجة الكلية', 'Overall') + '</div>' +
      '<div style="font-weight:900;font-size:44px;margin:2px 0 0;direction:ltr">٪' + AR(p) + '</div>' +
      '<div style="font-weight:900;font-size:16px;margin-top:2px">' + rankOf(p) + '</div>' +
      '<div class="sub" style="margin-top:5px">' + AR(res.right) + T(' من ', ' of ') + AR(ROUND) + T(' قرار صح', ' decisions right') + (res.prev != null ? ' · ' + (p >= res.prev ? T('أحسن من جولتك اللي فاتت بـ', 'Up on your last round by ') : T('أقل من جولتك اللي فاتت بـ', 'Down on your last round by ')) + AR(Math.abs(p - res.prev)) : '') + '</div></div>';
    s += '<div class="sec">' + T('٤ محاور', '4 axes') + '</div>';
    var weak = 0;
    s += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">';
    AX.forEach(function (a, i) {
      if (res.axes[i] < res.axes[weak]) weak = i;
      s += '<div class="card" style="padding:14px 10px;text-align:center;margin:0;border-color:' + a.c + '55">' +
        '<div style="height:20px;display:grid;place-items:center">' + svgAx(a.k, a.c) + '</div>' +
        '<div style="font-weight:900;font-size:29px;direction:ltr;color:' + a.c + ';margin-top:4px;line-height:1.2">٪' + AR(res.axes[i]) + '</div>' +
        '<div class="sub" style="font-size:12px;margin-top:2px">' + T(a.n, a.en) + '</div></div>';
    });
    s += '</div>';
    s += '<div class="card" style="margin-top:10px"><div class="sub">' + T('أضعف محور عندك: ', 'Your weakest axis: ') + '<b style="color:' + AX[weak].c + '">' + T(AX[weak].n, AX[weak].en) + '</b> — ' +
      T('القرارات اللي بتسجّل وتتعلم من الأخطاء هي اللي بترفعه.', 'Decisions that record and learn from mistakes are what lift it.') + '</div></div>';

    if (res.best || res.worst) {
      s += '<div class="card">';
      if (res.best) s += '<div style="display:flex;gap:9px;align-items:flex-start"><span style="font-size:15px">🏆</span><div>' +
        '<div style="font-weight:800;font-size:13px">' + T('أقوى قرار', 'Strongest call') + '</div>' +
        '<div class="sub" style="font-size:12px;margin-top:2px">' + esc(res.best) + '</div></div></div>';
      if (res.worst) s += '<div style="display:flex;gap:9px;align-items:flex-start;' + (res.best ? 'margin-top:10px;padding-top:10px;border-top:1px solid var(--bd)' : '') + '"><span style="font-size:15px">⚠️</span><div>' +
        '<div style="font-weight:800;font-size:13px">' + T('أضعف قرار', 'Weakest call') + '</div>' +
        '<div class="sub" style="font-size:12px;margin-top:2px">' + esc(res.worst) + '</div></div></div>';
      s += '</div>';
    }

    /* مراجعة القرارات: الصح والغلط وسبب الصح */
    if (res.log && res.log.length) {
      s += '<div class="sec">' + T('راجع قراراتك', 'Review your calls') + '</div><div class="card" style="padding:6px 12px">';
      res.log.forEach(function (r) {
        s += '<div style="display:flex;gap:8px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--bd)">' +
          '<span style="flex:none;font-size:13px">' + (r.ok ? '✅' : '❌') + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:12.5px;line-height:1.5">' + esc(trunc(isEn() ? r.qe : r.q)) + '</div>' +
          (r.ok ? '' : '<div class="sub" style="font-size:11.5px;margin-top:3px;line-height:1.6">' + esc(isEn() ? r.ee : r.e) + '</div>') + '</div></div>';
      });
      s += '</div>';
    }

    var left = freeLeft();
    s += '<div class="card" style="display:flex;align-items:center;gap:8px"><b style="font-size:13px">' +
      (left < 0 ? T('جولات بلا حد', 'Unlimited rounds') : T('فاضل لك ' + AR(left) + ' من ٣ جولات مجانية', '' + left + ' of 3 free rounds left')) + '</b></div>';
    if (left === 0) {
      s += '<button class="btn gold-b full" data-go="/full">' + T('افتح النسخة الكاملة', 'Open the full version') + '</button>';
    } else {
      s += '<button class="btn gold-b full" id="pl-again">' + T('جولة تانية', 'Another round') + '</button>';
      s += '<button class="btn full" id="pl-share" style="margin-top:8px">' + T('شارك نتيجتك', 'Share your result') + '</button>';
    }
    return s;
  }

  function Plant(h) {
    var ps = PS(), sub = h && h[1];
    if (sub === 'q' && ps.run) return decision(ps.run);
    if (sub === 'r' && ps.res) return result(ps.res);
    return lobby();
  }

  /* لو الـhash هو هو، المتصفح مش هيعمل hashchange — فبنرسم بالنداء المباشر */
  function go(hash) {
    try {
      if (String(location.hash) === hash) { if (typeof W.route === 'function') W.route(); return; }
      location.hash = hash;
    } catch (e) { }
  }

  function finish() {
    var ps = PS(), run = ps.run; if (!run) return;
    var axes = run.axes.map(function (v) { return Math.max(0, Math.min(100, Math.round(v))); });
    var p = axisAvg(axes);
    var rights = run.log.filter(function (r) { return r.ok; });
    var wrongs = run.log.filter(function (r) { return !r.ok; });
    var s = store(), prev = (s.last != null ? s.last : null);
    var res = { axes: axes, p: p, rank: rankOf(p), right: run.right, prev: prev,
      best: rights.length ? rights[0].t : null, worst: wrongs.length ? wrongs[0].t : null, log: run.log };
    s.used = (s.used || 0) + 1;
    s.last = p;
    if (!s.best || p > s.best.p) s.best = { p: p, rank: res.rank, axes: axes, at: Date.now() };
    put(s);
    ps.res = res; ps.run = null;
    go('#/plant/r');
  }

  Plant.after = function () {
    var ps = PS();
    var st = D.getElementById('pl-start');
    if (st) st.onclick = function () { ps.run = buildRun(); ps.res = null; go('#/plant/q'); };
    var ag = D.getElementById('pl-again');
    if (ag) ag.onclick = function () { ps.run = buildRun(); ps.res = null; go('#/plant/q'); };
    var sh = D.getElementById('pl-share');
    if (sh) sh.onclick = function () {
      var r = ps.res; if (!r) return;
      var txt = T('نتيجتي في «مدير المصنع»: ٪' + AR(r.p) + ' — ' + r.rank + '\nقيادة ' + AR(r.axes[0]) + '٪ · جودة ' + AR(r.axes[1]) + '٪ · تشغيل ' + AR(r.axes[2]) + '٪ · تحسين ' + AR(r.axes[3]) + '٪\nاللعبة جوه تطبيق Quality Hub',
        'My Plant Manager score: ' + r.p + '% - ' + r.rank + '\nLeadership ' + r.axes[0] + '% · Quality ' + r.axes[1] + '% · Operations ' + r.axes[2] + '% · Improvement ' + r.axes[3] + '%\nThe game inside Quality Hub');
      try { if (navigator.share) { navigator.share({ text: txt }).catch(function () { }); return; } } catch (e) { }
      try { navigator.clipboard.writeText(txt); sh.textContent = T('اتنسخت', 'Copied'); } catch (e) { }
    };
    D.querySelectorAll('[data-pl-pick]').forEach(function (el) {
      el.onclick = function () {
        if (!ps.run) return;
        ps.run.pick = +el.getAttribute('data-pl-pick');
        go('#/plant/q');
      };
    });
    var goBtn = D.getElementById('pl-go');
    if (goBtn) goBtn.onclick = function () {
      var run = ps.run; if (!run || run.pick < 0) return;
      var sc = byId(run.ids[run.i]); if (!sc) return;
      var ok = (run.pick === sc.a), k = AXIDX[sc.c];
      if (ok) {
        run.axes[k] += 12;
        for (var i = 0; i < 4; i++) if (i !== k) run.axes[i] += 1;
        run.right++;
      } else {
        run.axes[k] -= 10;
      }
      run.log.push({ q: sc.q, qe: sc.qe, t: (isEn() ? sc.oe : sc.o)[run.pick], ok: ok, e: sc.e, ee: sc.ee });
      run.pick = -1; run.i++;
      if (run.i >= ROUND) { finish(); return; }
      go('#/plant/q');
    };
  };

  /* كارت في صندوق الأدوات (/box) — المكان اللي فيه كل الأدوات */
  var _box = (W.QHBOX && W.QHBOX.Box) ? W.QHBOX.Box : null;
  if (typeof _box === 'function') {
    W.QHBOX.Box = function () {
      var html = _box.apply(this, arguments) || '';
      var ico = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M3 21V9.5l5 2.6V9.5l5 2.6V6.5l5 2.6V21z"/><path d="M2.5 21h19"/><path d="M7 17h2M12 17h2M17 17h1"/></svg>';
      var tile = '<button class="tbx-t" data-go="/plant"><span class="tbx-ic">' + ico + '</span><span class="tbx-n">' + T('مدير المصنع', 'Plant manager') + '</span></button>';
      var marker = '</div><div style="height:120px"></div>';
      if (html.indexOf(marker) >= 0) return html.replace(marker, tile + marker);
      return html + tile;
    };
  }

  W.QHP = W.QHP || {};
  W.QHP.Plant = Plant;
})();
