/* Quality Hub 1.9.79 — daily reminder: settings screen + native bridge queue */
(function () {
  var KEY = 'qh_remind_v1';
  function st() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayNo() { return Math.floor(Date.now() / 86400000); }
  function ar() { return document.documentElement.lang !== 'en'; }
  function T(a, b) { return ar() ? a : b; }
  function bridge() { try { return (window.AndroidBridge && AndroidBridge.reminderSet) ? AndroidBridge : null; } catch (e) { return null; } }
  function clauses() { try { return (typeof D !== 'undefined' && D && D.length) ? D : []; } catch (e) { return []; } }

  function buildQueue() {
    var c = clauses(), q = [], n = c.length;
    if (!n) return q;
    var base = dayNo();
    for (var i = 0; i < 14; i++) {
      var cl = c[(base + i) % n];
      var d = new Date(); d.setDate(d.getDate() + i);
      q.push({
        d: d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()),
        t: T('بند ' + cl.id + ' — ' + cl.t, 'Clause ' + cl.id + ' — ' + (cl.en || cl.t)),
        b: T('مراجعة سريعة النهارده: ' + cl.t + ' (ISO 9001) — افتح البند واقرأ المطلوب.', 'Quick review today: ' + (cl.en || cl.t) + ' (ISO 9001).'),
        r: '#/c/' + cl.id
      });
    }
    return q;
  }

  function pushToNative() {
    var s = st(), q = buildQueue();
    var payload = { on: !!s.on, h: (s.h == null ? 8 : s.h), m: (s.m == null ? 0 : s.m), q: q };
    var b = bridge();
    if (!b) return null;
    try { var r = b.reminderSet(JSON.stringify(payload)); return r ? JSON.parse(r) : null; } catch (e) { return null; }
  }
  window.QHREMIND_PUSH = pushToNative;

  function todayItem() {
    var q = buildQueue(), t = null;
    var d = new Date();
    var ds = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    for (var i = 0; i < q.length; i++) if (q[i].d === ds) { t = q[i]; break; }
    return t || q[0] || null;
  }

  function nextLabel(s) {
    var h = (s.h == null ? 8 : s.h), m = (s.m == null ? 0 : s.m);
    var d = new Date(); var now = new Date();
    d.setHours(h, m, 0, 0);
    if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1);
    var days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    return days[d.getDay()] + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function injectCss() {
    if (document.getElementById('rmCss')) return;
    var c = document.createElement('style'); c.id = 'rmCss';
    c.textContent = ''
      + '.rm-card{margin-bottom:10px}'
      + '.rm-sw{position:relative;display:inline-block;width:52px;height:30px;flex:0 0 52px}'
      + '.rm-sw input{opacity:0;width:0;height:0;position:absolute}'
      + '.rm-sw span{position:absolute;inset:0;border-radius:999px;background:rgba(140,150,170,.35);border:1px solid var(--bd);transition:.18s}'
      + '.rm-sw span:before{content:"";position:absolute;width:22px;height:22px;border-radius:50%;background:#fff;top:3px;right:3px;transition:.18s;box-shadow:0 1px 3px rgba(0,0,0,.3)}'
      + '.rm-sw input:checked + span{background:var(--g2);border-color:var(--g2)}'
      + '.rm-sw input:checked + span:before{right:25px}'
      + '.rm-time{background:var(--bg2);color:var(--tx);border:1px solid var(--bd);border-radius:12px;padding:9px 12px;font:inherit;font-size:16px;font-weight:800}'
      + '.rm-card .btn{background:var(--g2);color:#10131a;font-weight:900;border:0;border-radius:12px;padding:9px 16px;font-size:13.5px}'
      + '.rm-tbtn{background:transparent !important;color:var(--g1) !important;border:1px solid var(--g2) !important;width:100%;margin-top:10px;font-weight:900 !important}';
    document.head.appendChild(c);
  }
  function Remind() {
    injectCss();
    var s = st(), b = bridge(), it = todayItem();
    var on = !!s.on, hh = (s.h == null ? 8 : s.h), mm = (s.m == null ? 0 : s.m);
    var head = (typeof hdr === 'function') ? hdr(0, T('الإشعار اليومي', 'Daily reminder')) : '<div class="hh">الإشعار اليومي</div>';
    var out = head;
    out += '<div class="card rm-card"><div class="row" style="justify-content:space-between;align-items:center;gap:10px">'
      + '<div style="flex:1"><b style="font-size:15px">' + T('إشعار واحد في اليوم', 'One reminder a day') + '</b>'
      + '<div class="sub" style="margin-top:4px">' + T('بند مختلف كل يوم من الـ٣٦ بند — مش مزعج', 'A different clause each day from all 36') + '</div></div>'
      + '<label class="rm-sw"><input type="checkbox" id="rmOn"' + (on ? ' checked' : '') + '><span></span></label>'
      + '</div></div>';
    out += '<div class="card rm-card"><b style="font-size:15px">' + T('ميعاد الإشعار', 'Reminder time') + '</b>'
      + '<div class="row" style="margin-top:10px;align-items:center;gap:10px">'
      + '<input type="time" id="rmTime" value="' + pad(hh) + ':' + pad(mm) + '" class="rm-time">'
      + '<span class="sub">' + T('التأخير ممكن يكون دقايق — مقصود عشان مفيش صلاحيات زيادة', 'A few minutes of drift is expected — no extra permissions') + '</span>'
      + '</div></div>';
    out += '<div class="card rm-card"><div class="row" style="justify-content:space-between;align-items:center">'
      + '<div><b style="font-size:14px">' + T('الجاي', 'Next') + '</b><div class="sub" id="rmNext" style="margin-top:3px">' + (on ? nextLabel(s) : T('الإشعار مقفول', 'Off')) + '</div></div>'
      + '<span class="pill" id="rmState">' + (on ? T('شغّال', 'On') : T('مقفول', 'Off')) + '</span></div></div>';
    if (it) {
      out += '<div class="card rm-card"><b style="font-size:14px">' + T('بند النهارده', "Today's clause") + '</b>'
        + '<div style="margin-top:6px;font-size:13.5px;line-height:1.8">' + it.t + '</div>'
        + '<button class="btn" data-go="' + it.r + '" style="margin-top:10px">' + T('افتح البند', 'Open clause') + '</button></div>';
    }
    if (!b) {
      out += '<div class="note">' + T('ده معاينة في المتصفح — الإشعارات المجدولة بتشتغل جوه التطبيق على الأندرويد بس.', 'Browser preview — scheduled notifications only work inside the Android app.') + '</div>';
    } else {
      out += '<div class="card rm-card"><div class="row" style="justify-content:space-between;align-items:center">'
        + '<div><b style="font-size:14px">' + T('تصريح الإشعارات', 'Notification permission') + '</b><div class="sub" id="rmPerm" style="margin-top:3px">—</div></div>'
        + '<button class="btn" id="rmPermBtn">' + T('اسمح', 'Allow') + '</button></div>'
        + '<button class="btn rm-tbtn" id="rmTestBtn">' + T('جرّب إشعار دلوقتي (بعد ١٠ ثواني)', 'Test notification in 10s') + '</button>'
        + '<div class="sub" id="rmTestNote" style="margin-top:6px;text-align:center"></div></div>';
    }
    out += '<div class="note">' + T('بيشتغل والتطبيق مقفول، وبيرجع لوحده بعد إعادة تشغيل الموبايل.', 'Works with the app closed, and comes back after a phone restart.') + '</div>';
    return out;
  }

  function statusText() {
    var b = bridge(); if (!b) return;
    try {
      var r = b.reminderStatus ? JSON.parse(b.reminderStatus()) : null;
      var el = document.getElementById('rmPerm');
      if (el && r) el.textContent = r.perm ? T('مسموح', 'Allowed') : T('مش مسموح — الإشعارات مش هتظهر', 'Not allowed — notifications will not show');
      var st2 = document.getElementById('rmState');
      if (st2 && r) st2.textContent = r.on ? T('شغّال', 'On') : T('مقفول', 'Off');
    } catch (e) { }
  }

  Remind.after = function () {
    var s = st();
    var onEl = document.getElementById('rmOn');
    var tEl = document.getElementById('rmTime');
    function apply() {
      var s2 = st();
      s2.on = onEl ? !!onEl.checked : !!s2.on;
      if (tEl && tEl.value) { var p = tEl.value.split(':'); s2.h = parseInt(p[0], 10); s2.m = parseInt(p[1], 10); }
      save(s2);
      pushToNative();
      var stt = document.getElementById('rmState'); if (stt) stt.textContent = s2.on ? T('شغّال', 'On') : T('مقفول', 'Off');
      var nx = document.getElementById('rmNext'); if (nx) nx.textContent = s2.on ? nextLabel(s2) : T('الإشعار مقفول', 'Off');
      statusText();
    }
    if (onEl) onEl.addEventListener('change', apply);
    if (tEl) tEl.addEventListener('change', apply);
    var tb = document.getElementById('rmTestBtn');
    if (tb) {
      var dark = document.documentElement.classList.contains('dk');
      tb.style.setProperty('color', dark ? '#f4d98a' : '#9a6b1c', 'important');
      tb.style.setProperty('background', 'transparent', 'important');
      tb.style.setProperty('border', '1px solid ' + (dark ? '#c9953a' : '#c9a05a'), 'important');
    }
    if (tb) tb.addEventListener('click', function () {
      var note = document.getElementById('rmTestNote');
      try { bridge().askNotify(); } catch (e) { }
      setTimeout(function () {
        try { bridge().reminderTestSoon(); if (note) note.textContent = T('اتظبط — الإشعار هيظهر بعد ١٠ ثواني (تجربة).', 'Scheduled — the test notification arrives in 10s.'); }
        catch (e) { if (note) note.textContent = T('مش متاح هنا.', 'Not available here.'); }
      }, 700);
    });
    var pb = document.getElementById('rmPermBtn');
    if (pb) pb.addEventListener('click', function () { try { bridge().askNotify(); } catch (e) { } setTimeout(statusText, 800); });
    statusText();
    pushToNative();
  };
  window.qhRemindPerm = function () { statusText(); };

  /* small entry point on the home screen */
  function ensureHomeCard() {
    try {
      var h = (location.hash || '#/home');
      if (h !== '#/home' && h !== '' && h !== '#/') return;
      var v = document.querySelector('#app .view'); if (!v) return;
      if (v.querySelector('#rmEntry')) return;
      var a = document.createElement('div');
      a.id = 'rmEntry';
      a.className = 'card';
      a.style.cssText = 'margin-top:12px;cursor:pointer';
      a.innerHTML = '<div class="row" style="justify-content:space-between;align-items:center;gap:10px">'
        + '<div><b style="font-size:14px">' + T('إشعار يومي ببند', 'Daily clause reminder') + '</b>'
        + '<div class="sub" style="margin-top:3px">' + T('بند مختلف كل يوم — تقدر تقفله', 'A different clause a day — switch it off anytime') + '</div></div>'
        + '<span style="font-size:18px">🔔</span></div>';
      a.addEventListener('click', function () { var hh = '#/remind'; if ((location.hash || '') === hh) { try { route(); } catch (e) { } } else location.hash = hh; });
      v.appendChild(a);
    } catch (e) { }
  }
  document.addEventListener('DOMContentLoaded', function () {
    try {
      var app = document.getElementById('app');
      if (app) new MutationObserver(function () { setTimeout(ensureHomeCard, 30); }).observe(app, { childList: true });
      setTimeout(ensureHomeCard, 400);
      setTimeout(pushToNative, 1200);
    } catch (e) { }
  });

  window.QHR = { Remind: Remind };
})();
