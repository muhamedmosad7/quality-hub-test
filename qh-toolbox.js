/* Quality Hub — «صندوق الأدوات» (toolbox)
   تبويب واحد بيجمع أدوات الشغل كلها. مفيش أي وظيفة جديدة هنا:
   كل مربع بيفتح الشاشة اللي موجودة أصلًا، وبنفس القفل بتاعها. */
(function () {
  'use strict';
  if (window.QHBOX && window.QHBOX.v) return;

  function lang() { try { return LANG; } catch (e) { return 'ar'; } }
  function T(a, e) { return lang() === 'en' ? e : a; }
  function pro() { try { return proOn(); } catch (e) { return false; } }
  function firstClause() {
    try {
      if (typeof D !== 'undefined' && D && D.length) {
        for (var i = 0; i < D.length; i++) {
          try { if (!(ST.read && ST.read[D[i].id])) return D[i].id; } catch (e) { }
        }
        return D[0].id;
      }
    } catch (e) { }
    return '4.1';
  }

  var CSS = ''
    + '.tbx-hero{position:relative;overflow:hidden;border-radius:26px;padding:24px 20px 22px;text-align:center;'
    + 'background:linear-gradient(160deg,#24517d,#3a4f8f);border:1px solid rgba(36,81,125,.20);'
    + 'box-shadow:0 18px 40px rgba(24,56,96,.28)}'
    + 'html.dk .tbx-hero{background:linear-gradient(150deg,#4c98ee,#b080f0);border-color:rgba(212,167,58,.34);box-shadow:0 20px 50px rgba(0,0,0,.35)}'
    + '.tbx-hero:after{content:"";position:absolute;inset:auto -60px -90px auto;width:240px;height:240px;border-radius:50%;'
    + 'background:radial-gradient(circle,rgba(212,167,58,.22),transparent 62%)}'
    + '.tbx-hero h1{margin:0 0 8px;font-size:25px;line-height:1.3;color:#fff}'
    + 'html.dk .tbx-hero h1{color:#f3d98b}'
    + '.tbx-hero p{margin:0;font-size:13px;color:rgba(255,255,255,.82);line-height:1.7}'
    + '.tbx-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px 10px;margin-top:18px}'
    + '.tbx-t{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:9px;'
    + 'padding:2px 4px 6px;border:0;background:none;'
    + 'font:inherit;color:var(--tx);cursor:pointer;transition:transform .12s}'
    + '.tbx-t:active{transform:scale(.97)}'
    + '.tbx-ic{width:82px;height:82px;border-radius:50%;display:grid;place-items:center;'
    + 'background:linear-gradient(160deg,#2a5a8c,#1b3f63);'
    + 'box-shadow:0 10px 22px rgba(20,50,90,.26),inset 0 2px 5px rgba(255,255,255,.20)}'
    + '.tbx-ic svg{width:32px;height:32px;display:block;stroke:#fff}'
    + '.tbx-n{background:#1b3f63;color:#fff;border-radius:999px;padding:5px 11px;font-size:12px;font-weight:800;'
    + 'line-height:1.5;text-align:center;max-width:100%;box-shadow:0 6px 14px rgba(20,50,90,.18)}'
    + '.tbx-lk{position:absolute;top:4px;inset-inline-end:9%;background:#fff;border-radius:50%;padding:2px;font-size:11px}'
    + 'html.dk .tbx-ic{position:relative;border:1.6px solid rgba(244,217,138,.85);'
    + 'background:radial-gradient(circle at 50% 32%,#14181f,#080a0e 74%);'
    + 'box-shadow:0 0 20px rgba(255,182,86,.34),0 0 46px rgba(255,140,50,.14),0 12px 28px rgba(0,0,0,.55),inset 0 0 22px rgba(0,0,0,.85)}'
    + 'html.dk .tbx-ic:before{content:"";position:absolute;inset:0;border-radius:50%;padding:1.6px;pointer-events:none;'
    + 'background:linear-gradient(145deg,#fdf5cf,#d9a24a 32%,#fff8de 52%,#c8913c 74%,#f7e2a3);'
    + '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}'
    + 'html.dk .tbx-ic svg{stroke:#f4d98a}'
    + 'html.dk .tbx-n{background:rgba(244,217,138,.07);border:1px solid rgba(212,167,58,.42);color:#f4d98a;text-shadow:0 0 10px rgba(255,182,86,.35)}'
    + 'html.dk .tbx-lk{background:transparent}';

  function css() {
    if (document.getElementById('tbx-css')) return;
    var s = document.createElement('style');
    s.id = 'tbx-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var COL = { ai: '#4f6ef2', invite: '#e0713a', kit: '#2f6fed', capa: '#e8873a', cam: '#12a594', doc: '#7a5ab8', comp: '#d64545', cul: '#c9953a', expl: '#e0447a', game: '#2e9bd6', bundle: '#f0a11a' };
  function svg(inner, col) { return '<svg viewBox="0 0 24 24" fill="none" stroke="' + (col || '#c9953a') + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>'; }

  var I = {
    kit: svg('<rect x="3" y="7.5" width="18" height="12" rx="2.2"/><path d="M9 7.5V5.6A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.6v1.9"/><path d="M3 12.5h18"/>', COL.kit),
    capa: svg('<circle cx="12" cy="12" r="8.2"/><path d="M8.4 12.2l2.5 2.5 4.6-4.9"/>', COL.capa),
    cam: svg('<path d="M3.5 8.8A1.8 1.8 0 0 1 5.3 7h2.2l1.2-2h6.6l1.2 2h2.2a1.8 1.8 0 0 1 1.8 1.8v8.4A1.8 1.8 0 0 1 18.7 19H5.3a1.8 1.8 0 0 1-1.8-1.8z"/><circle cx="12" cy="12.8" r="3.2"/>', COL.cam),
    doc: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 16.5h4.5"/>', COL.doc),
    comp: svg('<path d="M20.5 12.4c0 3.9-3.8 7-8.5 7a10 10 0 0 1-2.6-.34L4.6 20.5l1.1-3.4A6.6 6.6 0 0 1 3.5 12.4c0-3.9 3.8-7 8.5-7s8.5 3.1 8.5 7z"/><path d="M12 9.3v3.2"/><path d="M12 15.4h.01"/>', COL.comp),
    cul: svg('<path d="M4 20V11M9.3 20V5M14.7 20v-6.6M20 20V8.4"/>', COL.cul),
    expl: svg('<rect x="9.2" y="3" width="5.6" height="10.4" rx="2.8"/><path d="M6 11.6a6 6 0 0 0 12 0"/><path d="M12 17.6V21"/><path d="M9 21h6"/>', COL.expl),
    game: svg('<path d="M3.5 19V10.2L10 4.6v5.6l4-3.4v3.4l4-3.2V19z"/><path d="M3.5 19h17"/>', COL.game),
    invite: svg('<circle cx="12" cy="12" r="8.2"/><path d="M12 8.4v7.2M8.4 12h7.2"/>', COL.invite),
    ai: svg('<path d="M4.2 5.4h15.6v9.6h-7.6L7.6 18.6v-3.6H4.2z"/><path d="M8.6 9.2h6.8"/><path d="M8.6 12h4.2"/>', COL.ai),
    bundle: svg('<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M3 12.6h18"/><path d="M9 8V5.6A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.6V8"/><path d="M10.4 16.2h3.2"/>', COL.bundle)
  };

  var ITEMS = [
    { key: 'ai', ic: I.ai, ar: 'مساعد الجودة', en: 'Quality assistant', go: '/ai', lock: false },
    { key: 'kit', ic: I.kit, ar: 'شنطة المدقق', en: 'Auditor kit', go: '/kit', lock: false },
    { key: 'capa', ic: I.capa, ar: 'متابعة CAPA', en: 'CAPA tracker', go: '/capa', lock: false },
    { key: 'cam', ic: I.cam, ar: 'مدقق الكاميرا', en: 'Camera auditor', go: 'cam', lock: true },
    { key: 'doc', ic: I.doc, ar: 'مولّد الإجراءات', en: 'Document generator', go: 'docgen', lock: true },
    { key: 'comp', ic: I.comp, ar: 'تحليل الشكاوى', en: 'Complaints', go: '/comp', lock: false },
    { key: 'cul', ic: I.cul, ar: 'ثقافة الجودة', en: 'Culture', go: '/cul', lock: false },
    { key: 'expl', ic: I.expl, ar: 'اشرح وأنا أقيّمك', en: 'Explain and be graded', go: 'explain', lock: false },
    { key: 'game', ic: I.game, ar: 'لعبة المصنع', en: 'Your plant', go: '/game', lock: false },
    { key: 'invite', ic: I.invite, ar: 'اجلب صاحبك', en: 'Invite a friend', go: '/invite', lock: false },
    { key: 'bundle', ic: I.bundle, ar: 'باقة الشركات', en: 'Company bundle', go: '/bundle', lock: false }
  ];

  function Box() {
    css();
    var p = pro();
    var html = ITEMS.map(function (it) {
      var dest = it.go;
      var locked = false;
      var dgLeft = true; try { dgLeft = (typeof dgFreeLeft === 'function') ? (dgFreeLeft() > 0) : false; } catch (e) { }
      if (dest === 'docgen') { locked = !p && !dgLeft; dest = (p || dgLeft) ? '/docgen' : '/full'; }
      var camUsed = false; try { camUsed = (typeof camFreeUsed === 'function') && camFreeUsed(); } catch (e) { }
      if (dest === 'cam') { locked = !p && camUsed; dest = (p || !camUsed) ? '/cam' : '/full'; }
      var col = COL[it.key] || '#c9953a';
      if (dest === 'explain') { dest = '/c/' + firstClause() + '/y'; }
      return '<button class="tbx-t" data-go="' + dest + '">'
        + (locked ? '<span class="tbx-lk"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#c9953a" stroke-width="2" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="9" rx="2"/><path d="M8.4 10.5V8a3.6 3.6 0 0 1 7.2 0v2.5"/></svg></span>' : '')
        + '<span class="tbx-ic">' + it.ic + '</span>'
        + '<span class="tbx-n">' + T(it.ar, it.en) + '</span></button>';
    }).join('');
    return (typeof hdr === 'function' ? hdr('/home', T('صندوق الأدوات', 'Toolbox')) : '')
      + '<div class="tbx-hero"><h1>' + T('صندوق الأدوات', 'Toolbox') + '</h1>'
      + '<p>' + T('كل أدوات الشغل في مكان واحد', 'Every work tool in one place') + '</p></div>'
      + '<div class="tbx-grid">' + html + '</div>'
      + '<div style="height:120px"></div>';
  }

  window.QHBOX = { v: 1, Box: Box };
})();
