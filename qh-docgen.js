/* Quality Hub 1.9.51 — camera audit v2 + document generator (views + routing) */
(function () {
  var W = window, D = document;
  function $(s) { return D.querySelector(s); }
  function EN() { try { return localStorage.getItem('qh_lang') === 'en'; } catch (x) { return false; } }
  function T(a, e) { try { if (localStorage.getItem('qh_lang') === 'en') return e; } catch (x) { } return a; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function AR(n) { if (typeof W.AR === 'function') return W.AR(n); return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  /* ================= state ================= */
  var DG = { cl: '8.7', type: 'proc', co: '', open: false, saved: '' };
  try { var sv = JSON.parse(localStorage.getItem('qh_dg') || 'null'); if (sv) { DG.cl = sv.cl || DG.cl; DG.type = sv.type || DG.type; DG.co = sv.co || ''; } } catch (e) { }
  function dgSave() { try { localStorage.setItem('qh_dg', JSON.stringify({ cl: DG.cl, type: DG.type, co: DG.co })); } catch (e) { } }
  var TYPES = [['proc', T('إجراء','Procedure'), T('خطوات مكتوبة','Written steps')], ['rec', T('سجل','Record'), T('جدول للتعبئة','Fill-in table')], ['form', T('نموذج','Form'), T('خانة للتوقيع','Signature field')]];

  function camState() { if (!W.__cam) W.__cam = { img: '', doc: 'مستند', res: null, busy: false, err: '' }; return W.__cam; }

  /* ================= document preview blocks ================= */
  function blocksHtml(blocks) {
    return (blocks || []).map(function (b) {
      var s = '';
      if (b.h) s += '<div class="lab">' + esc(b.h) + '</div>';
      if (b.p) s += '<p>' + esc(b.p) + '</p>';
      if (b.ol) s += '<ol>' + b.ol.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
      if (b.ul) s += '<ul>' + b.ul.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
      if (b.fields) s += b.fields.map(function (f) { return '<div class="fld"><b>' + esc(f[0]) + ':</b><i>' + esc(f[1] || '') + '</i></div>'; }).join('');
      if (b.table) {
        s += '<table><thead><tr>' + b.table.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          (b.table.rows || []).map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') +
          '</tbody></table>';
      }
      return s;
    }).join('');
  }

  /* ================= camera audit ================= */
  var CAMIC = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#24517d" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.7l1.1-1.7h5.4L14.8 6h1.7A2.5 2.5 0 0 1 19 8.5v8A2.5 2.5 0 0 1 16.5 19h-11A2.5 2.5 0 0 1 3 16.5z"/><circle cx="11" cy="12.5" r="3.3"/></svg>';
  var CAMW = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.7l1.1-1.7h5.4L14.8 6h1.7A2.5 2.5 0 0 1 19 8.5v8A2.5 2.5 0 0 1 16.5 19h-11A2.5 2.5 0 0 1 3 16.5z"/><circle cx="11" cy="12.5" r="3.3"/></svg>';
  var DOCTYPES = ['مستند', 'سجل تشغيلة', 'معدات', 'مشهد على الخط'];
  var DOCEN = { 'مستند': 'Document', 'سجل تشغيلة': 'Batch record', 'معدات': 'Equipment', 'مشهد على الخط': 'Plant-floor scene' };

  var QHCSS = '<style>.qhchips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.qhchips .qhp{max-width:100%;white-space:normal;overflow-wrap:anywhere;line-height:1.5;text-align:start}</style>';

  function sevOf(clause, item) {
    var cl = String(clause || ''), it = String(item || '');
    if (/8\.6|8\.5\.1|8\.7|7\.1\.5|GMP 2\.1|GMP 4\.3|GHP 6|ISO 22000 8\.5\.4/.test(cl)) return 'hi';
    if (/جوانتي|غطاء رأس|غطاء لحية|لحية|كمامة|مكشوفة|كرتون|أجسام غريبة|كابل|أرضية مبللة|عائق|تسريب|صدأ|توقيع|اعتماد|إفراج|صلاحية|معايرة|تتبع|موافقة|غير مسجّل|غير موقع/.test(it)) return 'hi';
    return 'md';
  }
  function normAudit(r) {
    var out = { summary: '', items: [], left: null, err: '' };
    if (!r) { out.err = 'no'; return out; }
    if (r.ok === false) {
      out.err = String(r.reason || r.error || r.text || 'error');
      out.reason = out.err;
      out.errMsg = String(r.text || r.answer || '');
      return out;
    }
    var o = r;
    if (typeof o.text === 'string') {
      var raw = String(o.text).replace(/```json/gi, '').replace(/```/g, '').trim();
      var a0 = raw.indexOf('{'), b0 = raw.lastIndexOf('}');
      if (a0 >= 0 && b0 > a0) raw = raw.slice(a0, b0 + 1);
      /* الموديل ساعات بيرجع ok بصيغة عربية؛ بنصلحها هنا كمان قبل ما نستسلم */
      raw = raw
        .replace(/("ok"\s*:\s*)("?(?:صحيح|صح|نعم|أيوة|true|TRUE)"?)/g, '$1true')
        .replace(/("ok"\s*:\s*)("?(?:فالس|فولس|خطأ|خطا|غلط|لا|false|FALSE)"?)/g, '$1false')
        .replace(/("ok"\s*:\s*)("?(?:na|NA|غير منطبق|لا ينطبق)"?)/g, '$1"na"');
      try { o = JSON.parse(raw); } catch (e) { out.err = 'parse'; out.reason = 'parse'; return out; }
    }
    out.summary = (o && o.summary) || '';
    if (typeof r.left === 'number') out.left = r.left;
    (o.items || []).forEach(function (it) {
      var raw = it.ok;
      var st = (raw === true || raw === 'true') ? 'ok' : ((raw === false || raw === 'false') ? 'bad' : 'na');
      out.items.push({
        clause: it.clause || '',
        problem: it.item || '',
        why: it.note || '',
        sev: it.severity || sevOf(it.clause, it.item),
        st: st
      });
    });
    out.items.sort(function (a, b) {
      var r = { bad: 0, na: 1, ok: 2 };
      if (r[a.st] !== r[b.st]) return r[a.st] - r[b.st];
      return (a.sev === 'hi' ? 0 : 1) - (b.sev === 'hi' ? 0 : 1);
    });
    out.counts = {
      total: out.items.length,
      bad: out.items.filter(function (x) { return x.st === 'bad'; }).length,
      na: out.items.filter(function (x) { return x.st === 'na'; }).length,
      ok: out.items.filter(function (x) { return x.st === 'ok'; }).length
    };
    return out;
  }


  function qhReason(f) {
    var r = String((f && f.reason) || '');
    if (f && f.errMsg && f.errMsg.length < 180) return f.errMsg;
    if (r === 'free_limit') return 'الحصة المجانية للكاميرا خلصت على الجهاز ده. النسخة الكاملة بتفتحها من غير حد.';
    if (r === 'bad_image' || r === 'no_image') return 'الصورة مش واضحة للسيرفر. جرّب تصوّر الورقة كاملة وإضاءة أحسن.';
    if (r === 'no_key') return 'إعداد الخدمة ناقص عند المسؤول.';
    if (r === 'bad_action') return 'الخدمة مش مستجيبة صح. حدّث التطبيق لو فيه نسخة أحدث.';
    if (r === 'timeout') return 'السيرفر اتأخر أكتر من دقيقتين. جرّب تاني، ولو حصل تاني جرّب صورة أصغر أو نت أقوى.';
    if (r === 'net') return 'مش قادر أوصل للسيرفر. اتأكد من النت وجرّب تاني.';
    if (r === 'parse') return 'السيرفر رد برد مش مفهوم. جرّب تحلل تاني.';
    if (r === 'badresp') return 'السيرفر رد برد مش مفهوم (غالبًا الصورة كبيرة). جرّب صورة أصغر.';
    if (r === 'big' || r === 'image_too_big') return 'الصورة كبيرة أوي. جرّب صورة أصغر أو صوّرها بالكاميرا.';
    return 'السيرفر رد بخطأ (' + (r || 'غير معروف') + '). جرّب تاني بعد شوية.';
  }

  function camMarkUsed() {
    try { if (typeof W.camMarkUsed === 'function') W.camMarkUsed(); } catch (e) { }
  }
  function camFreeNote() {
    var pro = false; try { pro = !!(typeof W.proOn === 'function' && W.proOn()); } catch (e) { }
    if (pro) return '';
    var used = false; try { used = !!(typeof W.camFreeUsed === 'function' && W.camFreeUsed()); } catch (e) { }
    var left = 0; try { left = (typeof W.camFreeLeft === 'function') ? W.camFreeLeft() : (used ? 0 : 1); } catch (e) { left = used ? 0 : 1; }
    return used
      ? '<div class="card" style="text-align:center;margin-top:11px"><b style="font-size:14px">' + T('خلصت صورك المجانية', 'Your free photos are used') + '</b><div class="sub" style="margin-top:5px">' + T('النسخة الكاملة بتفتح تدقيق الصور من غير حدود.', 'The full version opens photo audits without limits.') + '</div><button class="btn gold-b full" style="margin-top:10px" data-go="/full">' + T('افتح النسخة الكاملة', 'Open the full version') + '</button></div>'
      : '<div class="card" style="text-align:center;margin-top:11px"><b style="font-size:14px">' + T('فاضل لك ' + AR(left) + ' من ٣ صور مجانية', '' + left + ' of 3 free photo audits left') + '</b><div class="sub" style="margin-top:5px">' + T('جرّبها على أي سجل أو مشهد، وبعد كده النسخة الكاملة.', 'Try them on any record or scene; the full version after that.') + '</div></div>';
  }

  function camCaptureHtml() {
    var c = camState(), img = c.img;
    var frame = img
      ? '<div class="vf" id="vf"><img src="' + img + '"><div class="sub" style="font-size:11px;margin-top:6px">' + T('اضغط لتغيير الصورة','Tap to change the photo') + '</div></div>'
      : '<div class="vf" id="vf"><span class="cn c1"></span><span class="cn c2"></span><span class="cn c3"></span><span class="cn c4"></span>' +
      '<div class="vfic">' + CAMIC + '</div>' +
      '<div style="font-weight:800;font-size:13.5px">' + T('وجّه الكاميرا على الورقة أو على المشهد','Point the camera at the sheet or at the scene') + '</div>' +
      '<div class="sub" style="font-size:11.5px;margin-top:2px">' + T('خلي كل الورقة في الكادر، والكتابة تبان واضحة','Keep the whole sheet in frame, text readable') + '</div></div>';
    return (typeof window.hdr === 'function' ? hdr('/home', T('المدقق بالكاميرا','Camera auditor')) : '') +
      '<div class="hero" style="padding:17px 17px 18px"><div class="sub" style="color:#a86408;font-weight:900">' + T('المدقق بالكاميرا','Camera auditor') + '</div>' +
      '<h1 class="gold" style="font-size:21px;margin:5px 0 7px;line-height:1.4">' + T('صوّر أي حاجة في المصنع،','Photograph anything on the line,') + '<br>' + T('وأنا أقولك تخالف أنهي بند','and I tell you which clause it breaks') + '</h1>' +
      '<div class="sub" style="font-size:12.5px">' + T('مستند، سجل، أو مشهد على الخط. الملاحظات بتطلع بالبند وسبب المخالفة.','A document, a record or a plant-floor scene. Findings come with the clause and the reason.') + '</div></div>' +
      camFreeNote() +
      '<div style="margin-top:12px">' + frame + '</div>' +
      '<div class="chips" style="margin-top:11px;justify-content:center">' +
      DOCTYPES.map(function (d) { return '<button class="chip' + (c.doc === d ? ' on' : '') + '" data-qhdoc="' + esc(d) + '">' + esc((typeof LANG!=='undefined'&&LANG==='en')?(DOCEN[d]||d):d) + '</button>'; }).join('') +
      '</div>' +
      (c.img
        ? '<button class="btn gold-b full" id="camgo" style="margin-top:14px">' + T('حلّل الصورة','Analyse the photo') + '</button>' +
        '<button class="btn full" id="camclr" style="margin-top:8px">' + T('امسح واصور تاني','Clear and shoot again') + '</button>' +
        '<button class="btn full" id="camgal2" style="margin-top:8px">' + T('🖼️ غيّرها بصورة من المعرض','🖼️ Change it from the gallery') + '</button>'
        : '<div style="text-align:center;margin-top:16px"><button class="shut" id="shut">' + CAMW + '</button>' +
        '<div style="font-weight:900;font-size:15px;margin-top:9px">' + T('صوّر','Shoot') + '</div>' +
        '<button class="btn full" id="camgal" style="margin-top:10px">' + T('🖼️ اختار صورة من المعرض','🖼️ Pick a photo from the gallery') + '</button></div>') +
      (c.busy ? '<div class="busy"><span class="spin"></span> ' + T('بحلّل الصورة… التحليل ممكن ياخد لحد دقيقتين','Analysing… this can take up to two minutes') + '</div>' : '') +
      (c.err ? '<div class="card" style="margin-top:12px;border-color:rgba(214,69,69,.4)"><div class="sub" style="color:#c33a3a;font-weight:700">' + esc(c.err) + '</div></div>' : '') +
      '<input id="camfile" type="file" accept="image/*" capture="environment" style="display:none">' +
      '<input id="camgalin" type="file" accept="image/*" style="display:none">' +
      '<div class="note" style="text-align:center;margin-top:12px;font-size:11.5px">' + T('محتاج نت لحظة التحليل بس. والفحص مساعدة سريعة، مش بديل عن مراجعة المدقق.','Needs internet only while analysing. A quick check, not a replacement for the auditor.') + '</div>';
  }

  /* 1.13.8 - نتيجة الفحص مجمّعة بالأقسام (تصميم A) */
  var CAMCATS = [
    { k: 'gear', ar: 'معدات', en: 'Equipment', ico: '⚙️', bg: 'rgba(76,152,238,.16)', fg: '#2f7fd4',
      kw: ['معد', 'ماكين', 'أداة', 'أدوات', 'مضخ', 'موتور', 'حزام', 'صمام', 'ميزان', 'مقياس', 'كابل', 'خرطوم', 'صيان', 'صدأ', 'خدوش', 'مروحة', 'فلتر', 'مواسير', 'أنبوب', 'سير ناقل'] },
    { k: 'doc', ar: 'ورق ومستندات', en: 'Documents', ico: '📄', bg: 'rgba(255,196,77,.16)', fg: '#b47f10',
      kw: ['ورق', 'مستند', 'سجل', 'تعليمات', 'إصدار', 'اصدار', 'توقيع', 'نموذج', 'تقرير', 'شهاد', 'سياس', 'إجراء', 'اجراء', 'مواصف', 'خطة', 'دفعة', 'شحنة', 'تاريخ'] },
    { k: 'label', ar: 'لافتات وملصقات', en: 'Signs & labels', ico: '🏷️', bg: 'rgba(79,209,160,.16)', fg: '#1c8f6a',
      kw: ['لافت', 'ملصق', 'ستيكر', 'تاج', 'بطاق', 'علام', 'إشار', 'اشار', 'لوح', 'تعريف'] },
    { k: 'store', ar: 'تخزين ومناطق', en: 'Storage & areas', ico: '📦', bg: 'rgba(232,135,58,.16)', fg: '#bd6412',
      kw: ['تخزين', 'مخزن', 'أرفف', 'رفوف', 'أرض', 'ارض', 'منطق', 'ممر', 'ترتيب', 'نظاف', 'مساح', 'كرتون', 'صندوق', 'صناديق', 'عبو', 'مواد خام', 'تباعد', 'فواصل', '5s'] }
  ];
  var CAMGEN = { k: 'gen', ar: 'ملاحظات عامة', en: 'General', ico: '📌', bg: 'rgba(140,150,170,.16)', fg: '#6d7686', kw: [] };

  /* البند بيتحسب في القسم اللي كلماته أكتر في نص الملاحظة؛ لو مفيش ولا كلمة،
     بنرجع لنوع الصورة اللي المستخدم اختاره، وبعد كده لقسم عام. */
  function camCatOf(it) {
    var txt = String((it.problem || '') + ' ' + (it.why || '')).toLowerCase();
    var best = null, bestN = 0, bestPos = 1e9;
    CAMCATS.forEach(function (cat) {
      var n = 0, pos = 1e9;
      cat.kw.forEach(function (k) { var i = txt.indexOf(k); if (i >= 0) { n++; if (i < pos) pos = i; } });
      if (n > bestN || (n === bestN && n > 0 && pos < bestPos)) { best = cat; bestN = n; bestPos = pos; }
    });
    if (best) return best;
    var d = String(camState().doc || '');
    if (d.indexOf('معد') >= 0) return CAMCATS[0];
    if (d.indexOf('سجل') >= 0 || d.indexOf('مستند') >= 0) return CAMCATS[1];
    return CAMGEN;
  }

  function camItemCard(it, sevAr, ico) {
    var cls = String(it.clause || '').split(/\s*·\s*|\s*\|\s*/).filter(function (x) { return x.trim(); });
    if (!cls.length) cls = ['—'];
    var pills = cls.map(function (c) {
      return '<span class="pill qhp" style="direction:ltr">' + esc(c.trim()) + '</span>';
    }).join('');
    return '<div class="card" style="padding:12px 13px;margin-bottom:9px' + (it.st === 'bad' ? '' : ';opacity:.72') + '">' +
      '<div class="row" style="gap:8px;align-items:flex-start;flex-wrap:nowrap">' +
        '<span style="font-size:15px;flex:none;line-height:1.5">' + ico[it.st] + '</span>' +
        '<div style="flex:1 1 auto;min-width:0;font-weight:800;font-size:14px;line-height:1.5;overflow-wrap:anywhere">' + esc(it.problem) + '</div>' +
        (it.st === 'bad' ? '<span class="sev ' + it.sev + '" style="flex:none">' + sevAr[it.sev] + '</span>' : '') +
      '</div>' +
      '<div class="qhchips">' + pills + '</div>' +
      (it.why ? '<div class="sub" style="font-size:12px;margin-top:6px;line-height:1.65">' + esc(it.why) + '</div>' : '') + '</div>';
  }

  function camResultHtml() {
    var c = camState(), f = c.res || { summary: '', items: [] };
    var cnt = f.counts || { total: f.items.length, bad: f.items.length, na: 0, ok: 0 };
    var badItems = f.items.filter(function (x) { return x.st === 'bad'; });
    var hi = badItems.filter(function (x) { return x.sev === 'hi'; }).length, md = badItems.length - hi;
    var vis = f.items.filter(function (x) { return x.st !== 'na'; });
    var naItems = f.items.filter(function (x) { return x.st === 'na'; });
    var head = cnt.total
      ? T('اتفحص ', 'Checked ') + AR(cnt.total) + T(' بند · ', ' items · ') + (cnt.bad ? AR(cnt.bad) + T(' مخالفة', ' violations') : T('مفيش مخالفات', 'no violations')) + (cnt.na ? ' · ' + AR(cnt.na) + T(' مش باين', ' not visible') : '')
      : T('مفيش بنود في الرد', 'no items in the reply');
    var sevAr = { hi: T('عالية', 'high'), md: T('متوسطة', 'medium'), lo: T('منخفضة', 'low') };
    var ico = { bad: '❌', na: '➖', ok: '✅' };

    /* تجميع البنود الظاهرة على ٤ أقسام (+ قسم عام لو فيه بند مش عارفين قسمه) */
    var groups = [];
    CAMCATS.concat([CAMGEN]).forEach(function (cat) {
      var its = vis.filter(function (x) { return camCatOf(x).k === cat.k; });
      if (!its.length) return;
      groups.push({ cat: cat, items: its, bad: its.filter(function (x) { return x.st === 'bad'; }).length });
    });

    var tiles = groups.map(function (g) {
      return '<div style="background:' + g.cat.bg + ';border-radius:14px;padding:9px 4px;text-align:center;min-width:0">' +
        '<div style="font-size:17px;line-height:1.1">' + g.cat.ico + '</div>' +
        '<div style="font-weight:900;font-size:10.5px;margin-top:4px;line-height:1.4;overflow-wrap:anywhere">' + esc(T(g.cat.ar, g.cat.en)) + '</div>' +
        '<div style="font-weight:900;font-size:11.5px;margin-top:2px;color:' + g.cat.fg + '">' + AR(g.items.length) + '</div></div>';
    }).join('');

    var body = groups.map(function (g) {
      return '<div class="sec" style="margin:16px 2px 8px;display:flex;align-items:center;gap:7px">' +
        '<span style="font-size:15px">' + g.cat.ico + '</span>' +
        '<span>' + esc(T(g.cat.ar, g.cat.en)) + '</span>' +
        '<span style="font-weight:800;font-size:12px;opacity:.6">' + AR(g.items.length) + '</span>' +
        (g.bad ? '<span class="sev ' + 'md' + '" style="margin-inline-start:auto;flex:none;font-size:11px">' + AR(g.bad) + ' ' + T('مخالفة', 'violations') + '</span>' : '') +
        '</div>' +
        g.items.map(function (it) { return camItemCard(it, sevAr, ico); }).join('');
    }).join('');

    var naRow = naItems.length
      ? '<div class="card" style="margin-top:14px;opacity:.9">' +
        '<div style="display:flex;align-items:center;gap:9px">' +
        '<span style="font-size:15px">🚫</span>' +
        '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:13px">' + T('بنود مش ظاهرة في الصورة', 'Items not visible in this photo') + '</div>' +
        '<div class="sub" style="font-size:11.5px;margin-top:2px">' + T('مش بتتحسب مخالفة — صوّرها لو عايز تفحصها', 'Not counted as violations - photograph them to check them') + '</div></div>' +
        '<span class="pill">' + AR(naItems.length) + '</span></div>' +
        naItems.slice(0, 6).map(function (it) {
          return '<div class="sub" style="font-size:11.5px;margin-top:6px;line-height:1.6">• ' + esc(it.problem) + '</div>';
        }).join('') +
        (naItems.length > 6 ? '<div class="sub" style="font-size:11.5px;margin-top:4px">+ ' + AR(naItems.length - 6) + '</div>' : '') +
        '</div>'
      : '';

    return '<div id="camres">' + QHCSS + (typeof window.hdr === 'function' ? hdr('/cam', T('نتيجة الفحص', 'Audit result')) : '') +
      '<div class="card" style="padding:14px 15px;border-color:rgba(232,135,58,.42);background:linear-gradient(160deg,rgba(232,135,58,.10),rgba(255,255,255,.7))">' +
      '<div style="font-weight:900;font-size:15.5px;line-height:1.5">' + head + '</div>' +
      '<div class="sub" style="font-size:12px;margin-top:3px">' + esc(f.summary || '') + '</div>' +
      '<div class="chips" style="margin-top:9px">' +
      (hi ? '<span class="sev hi">' + T('خطورة عالية: ', 'High severity: ') + AR(hi) + '</span>' : '') +
      (md ? '<span class="sev md">' + T('متوسطة: ', 'Medium: ') + AR(md) + '</span>' : '') + '</div>' +
      (tiles ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(68px,1fr));gap:7px;margin-top:11px">' + tiles + '</div>' : '') +
      '</div>' + body + naRow +
      '<div class="grid2" style="margin-top:14px"><button class="btn gold-b" id="campdf">' + T('تقرير فجوات PDF', 'Gap report PDF') + '</button><button class="btn" id="camnew">' + T('صوّر تاني', 'Shoot again') + '</button></div>' +
      '<div class="note" style="text-align:center;margin-top:8px;font-size:11px">' + T('الملاحظات دي على الورقة اللي في الصورة. راجعها قبل ما تعتمدها — الفحص مش بديل عن مراجعة المدقق.', 'These findings come from the photo. Review them before you approve them - this is not a replacement for the auditor.') + '</div>' +
      (c.saved ? '<div class="note" style="text-align:center;margin-top:6px;font-size:11px;color:#17835a">' + esc(c.saved) + '</div>' : '') + '</div>';
  }

  function CAM2() { var c = camState(); return (c.res && !c.busy) ? camResultHtml() : camCaptureHtml(); }

  /* كل مسارات الصورة (كاميرا أو معرض، بريدج أو منتقي ملفات) بتعدي من هنا،
     فالتصغير والحد الأقصى بيتطبقوا على الاتنين. الهدف: أقل من ٦٠٠ ألف حرف قبل الإرسال. */
  function shrink(url, cb) {
    var im = new Image();
    im.onload = function () {
      var w = im.width, h = im.height;
      if (!w || !h) { cb(''); return; }
      var tries = [[1100, 0.66], [950, 0.6], [800, 0.55], [700, 0.5], [560, 0.45]];
      var cv = D.createElement('canvas'), out = '', i = 0;
      while (i < tries.length) {
        var k = Math.min(1, tries[i][0] / Math.max(w, h));
        cv.width = Math.max(1, Math.round(w * k));
        cv.height = Math.max(1, Math.round(h * k));
        var g = cv.getContext('2d');
        if (!g) break;
        g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
        g.drawImage(im, 0, 0, cv.width, cv.height);
        out = cv.toDataURL('image/jpeg', tries[i][1]);
        if (out && out.length <= 600000) break;
        i++;
      }
      cb(out);
    };
    /* لو الصورة مش اتقريت على الجهاز، مش بنبعت الأصل خالص (ده اللي بيخلي السيرفر يرد صفحة خطأ). */
    im.onerror = function () { cb(''); };
    im.src = url;
  }

  W.__picked = function (u) {
    var url = String(u);
    var fail = function () {
      camState().err = 'الصورة مش اتقريت على الجهاز. جرّب صورة تانية أو صوّرها بالكاميرا.';
      renderCam();
    };
    shrink(url, function (x) {
      if (x) { camState().img = x; camState().err = ''; renderCam(); return; }
      /* second chance: pull the bytes ourselves and draw from a blob URL */
      if (url.indexOf('data:') === 0) { fail(); return; }
      try {
        fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
          var ob = URL.createObjectURL(b);
          shrink(ob, function (y) {
            try { URL.revokeObjectURL(ob); } catch (e) { }
            if (y) { camState().img = y; camState().err = ''; renderCam(); } else { fail(); }
          });
        }).catch(fail);
      } catch (e) { fail(); }
    });
  };
  /* the native side calls this when the picked file could not be decoded at all */
  W.__pickErr = function (code) {
    camState().err = (code === 'decode')
      ? 'الجهاز مش قادر يفتح نوع الصورة دي. جرّب صورة تانية أو صوّرها بالكاميرا.'
      : 'الصورة مش اتقريت على الجهاز. جرّب صورة تانية أو صوّرها بالكاميرا.';
    renderCam();
  };

  function pickPhoto() {
    try { if (W.AndroidBridge && AndroidBridge.takePhoto) { AndroidBridge.takePhoto(); return; } } catch (e) { }
    var f = $('#camfile'); if (f) f.click();
  }
  /* Gallery: the system photo picker through the app bridge, or the plain file input in a browser. */
  function pickGallery() {
    try { if (W.AndroidBridge && AndroidBridge.pickImage) { AndroidBridge.pickImage(); return; } } catch (e) { }
    var g = $('#camgalin'); if (g) g.click();
  }
  function analyse() {
    var c = camState();
    if (!c.img || c.busy) return;
    if (typeof window.aiAudit !== 'function') { c.err = 'المساعد مش متاح في النسخة دي.'; renderCam(); return; }
    c.busy = true; c.err = ''; renderCam();
    var done = false;
    var timer = setTimeout(function () { if (done) return; done = true; c.busy = false; c.err = qhReason({ reason: 'timeout' }); renderCam(); }, 150000);
    window.aiAudit(c.img, c.doc).then(function (r) {
      if (done) return; done = true; clearTimeout(timer);
      var f = normAudit(r);
      try { if (r && r.tier && typeof W.qhAdoptPremium === 'function') W.qhAdoptPremium(r.tier); } catch (e) { }
      c.busy = false;
      if (f.err) {
        c.err = qhReason(f);
        c.res = null;
        if (String(f.reason || '') === 'free_limit') camMarkUsed();
      } else { c.res = f; camMarkUsed(); }
      renderCam('result');
    }).catch(function () {
      if (done) return; done = true; clearTimeout(timer);
      c.busy = false; c.err = qhReason({ reason: 'net' }); renderCam();
    });
  }

  function bindCam() {
    var vf = $('#vf'); if (vf) vf.onclick = pickPhoto;
    var sh = $('#shut'); if (sh) sh.onclick = pickPhoto;
    var g1 = $('#camgal'); if (g1) g1.onclick = pickGallery;
    var g2 = $('#camgal2'); if (g2) g2.onclick = pickGallery;
    var f = $('#camfile');
    if (f) f.onchange = function () {
      var fl = this.files && this.files[0]; if (!fl) return;
      var rd = new FileReader();
      rd.onload = function () { W.__picked(String(rd.result)); };
      rd.readAsDataURL(fl);
    };
    var gi = $('#camgalin');
    if (gi) gi.onchange = function () {
      var fl = this.files && this.files[0]; if (!fl) return;
      var rd = new FileReader();
      rd.onload = function () { W.__picked(String(rd.result)); };
      rd.readAsDataURL(fl);
    };
    D.querySelectorAll('[data-qhdoc]').forEach(function (b) {
      b.onclick = function () { camState().doc = b.getAttribute('data-qhdoc'); renderCam(); };
    });
    var go = $('#camgo'); if (go) go.onclick = analyse;
    var cl = $('#camclr'); if (cl) cl.onclick = function () { var c = camState(); c.img = ''; c.res = null; c.err = ''; renderCam(); };
    var nw = $('#camnew'); if (nw) nw.onclick = function () { var c = camState(); c.img = ''; c.res = null; c.err = ''; c.saved = ''; renderCam(); };
    var pd = $('#campdf'); if (pd) pd.onclick = function () {
      var c = camState(); if (!c.res) return;
      try {
        var badOnly = { summary: c.res.summary, counts: c.res.counts, items: (c.res.items || []).filter(function (x) { return x.st === 'bad'; }) };
        var bytes = W.QHDocx.camPdf(badOnly, c.doc, DG.co);
        var res = W.QHDocx.save(bytes, 'quality-hub-camera-report.pdf');
        c.saved = res === 'download' ? 'التقرير اتنزّل في مجلد التنزيلات' : (res && !/^error/i.test(res) ? 'التقرير اتحفظ: ' + res : 'مش قادر أحفظ التقرير');
        renderCam();
      } catch (e) { c.saved = 'مش قادر أعمل التقرير'; renderCam(); }
    };
  }
  function renderCam(mode) {
    var app = $('#app'); if (!app) return;
    var y = window.scrollY || window.pageYOffset || 0;
    app.innerHTML = '<div class="view" style="animation:none">' + CAM2() + '</div>';
    D.querySelectorAll('.nav a').forEach(function (a) { a.classList.toggle('on', a.dataset.v === 'box'); });
    bindCam();
    /* 1.13.7 - مفيش قفزة لفوق: الشاشة تفضل مكانها، والنتيجة بس هي اللي بننزل عليها */
    requestAnimationFrame(function () {
      try {
        if (mode === 'result') {
          var el = document.getElementById('camres');
          window.scrollTo(0, el ? Math.max(0, el.getBoundingClientRect().top + (window.scrollY || 0) - 8) : 0);
        } else {
          window.scrollTo(0, y);
        }
      } catch (e) { }
    });
  }
  W.CAM = CAM2;
  W.CAM.after = function () { bindCam(); };

  /* ================= document generator ================= */
  function docOf(cl, type) { var c = W.QH_DOCS && W.QH_DOCS[cl]; return c ? c[type] : null; }

  function genHtml() {
    var list = W.QH_DOCS || {};
    var cur = list[DG.cl] || { ar: '', en: '' };
    var rows = Object.keys(list).map(function (k) {
      var c = list[k];
      var main = EN() ? (c.en || c.ar) : c.ar, sub = EN() ? c.ar : c.en;
      return '<button class="dgrow' + (k === DG.cl ? ' on' : '') + '" data-cl="' + esc(k) + '"><span class="cd">' + esc(k) + '</span>' +
        '<span class="nm">' + esc(main) + '<span class="en2" style="direction:' + (EN() ? 'rtl' : 'ltr') + '">' + esc(sub) + '</span></span></button>';
    }).join('');
    return (typeof window.hdr === 'function' ? hdr('/home', T('مولّد الإجراءات','Document generator')) : '') +
      '<div class="hero" style="padding:14px 16px"><h1 class="gold" style="font-size:18px;margin:0;line-height:1.45">' + T('اختار البند ونوع المستند،','Pick the clause and the document type,') + '<br>' + T('ويطلعلك مستند جاهز باسم شركتك','and you get a ready document in your company name') + '</h1></div>' +
      '<div class="sec" style="margin:13px 2px 7px">' + T('١ · البند','1 · Clause') + '</div>' +
      '<div class="cl-head" id="dgcl" style="margin-bottom:0;cursor:pointer"><div class="cl-num">' + esc(DG.cl) + '</div>' +
      '<div style="flex:1"><div style="font-weight:800;font-size:14px">' + esc(EN() ? (cur.en || cur.ar) : cur.ar) + '</div>' +
      '<div class="sub" style="font-size:11.5px;direction:' + (EN() ? 'rtl' : 'ltr') + ';text-align:start">' + esc(EN() ? cur.ar : cur.en) + '</div></div>' +
      '<span style="font-size:12px;font-weight:900;color:#a86408">' + (DG.open ? T('إغلاق','Close') : T('تغيير','Change')) + '</span></div>' +
      (DG.open ? '<div class="dglist" style="margin-top:8px">' + rows + '</div>' : '') +
      '<div class="sec" style="margin:14px 2px 7px">' + T('٢ · نوع المستند','2 · Document type') + '</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">' +
      TYPES.map(function (t) { return '<button class="dt' + (DG.type === t[0] ? ' on' : '') + '" data-type="' + t[0] + '"><b>' + t[1] + '</b><span>' + t[2] + '</span></button>'; }).join('') +
      '</div>' +
      '<div class="sec" style="margin:14px 2px 7px">' + T('٣ · اسم الشركة','3 · Company name') + '</div>' +
      '<div class="fakein"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e8873a" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>' +
      '<input id="dgco" placeholder="' + T('اسم شركتك زي ما هيظهر في المستند','Your company name as it should appear') + '" value="' + esc(DG.co) + '"></div>' +
      '<button class="btn gold-b full" id="dggen" style="margin-top:14px">' + T('اعمل المستند','Make the document') + '</button>' +
      (dgFreeLeft() > 0 ? '<div class="sub" style="text-align:center;margin-top:8px;font-size:12px;font-weight:900">' + T('فاضل لك ' + AR(dgFreeLeft()) + ' من ٣ مستندات مجانية','' + dgFreeLeft() + ' of 3 free documents left') + '</div>' : '') +
      '<div class="note" style="text-align:center;margin-top:8px;font-size:11.5px">' + T('المستند بيتكتب على بنود ISO 9001:2026، وبيتنزّل Word تقدر تعدّله.','The document follows ISO 9001:2026 clauses and downloads as Word you can edit.') + '</div>' +
      '<div class="card" style="margin-top:10px;padding:11px 13px"><div class="row" style="gap:9px;align-items:flex-start">' +
      '<span style="font-size:12px;font-weight:900;color:#a86408;flex:none">' + T('مثال','Example') + '</span>' +
      '<div class="sub" style="font-size:11.5px;line-height:1.6">' + esc(DG.cl) + T(' بيطلع ',' gives you a ready ') + (DG.type === 'proc' ? T('إجراء','procedure') : DG.type === 'rec' ? T('سجل','record') : T('نموذج','form')) + T(' جاهز بالكود والإصدار واسم شركتك.',' with the code, revision and your company name.') + '</div></div></div>';
  }

  function prevHtml() {
    var doc = docOf(DG.cl, DG.type);
    if (!doc) return genHtml();
    var meta = (DG.co ? T('الشركة: ','Company: ') + esc(DG.co) + ' · ' : '') + T('كود: ','Code: ') + esc(doc.code) + ' · ' + T('إصدار: 01','Rev: 01') + ' · ' + new Date().toLocaleDateString('ar-EG');
    return (typeof window.hdr === 'function' ? hdr('/docgen', T('معاينة المستند','Document preview')) : '') +
      '<div class="page"><div class="ph"><span>' + esc(doc.code) + ' · إصدار 01</span><span>' + T('صفحة ١','Page 1') + '</span></div>' +
      '<h4>' + esc(doc.title) + '</h4><div class="rule"></div>' +
      '<div class="meta">' + meta + '</div>' + blocksHtml(doc.blocks) +
      '<div class="pf"><span>' + T('إعداد: مدير الجودة','Prepared by: Quality Manager') + '</span><span>' + T('اعتماد: المدير العام','Approved by: General Manager') + '</span></div></div>' +
      '<div class="note" style="text-align:center;margin-top:9px;font-size:11.5px">' + (DG.saved ? esc(DG.saved) : T('الملف بيتنزّل على الجهاز، وتقدر تفتحه وتعدّل فيه براحتك.','The file downloads to your device; open and edit it freely.')) + '</div>' +
      '<div style="height:76px"></div>' +
      '<div class="actbar"><button class="btn gold-b" id="dl">' + T('نزّل Word','Download Word') + '</button><button class="btn" id="edit">' + T('عدّل','Edit') + '</button></div>';
  }

  function bindGen() {
    var c = $('#dgcl'); if (c) c.onclick = function () { DG.open = !DG.open; renderDocgen(); };
    D.querySelectorAll('[data-cl]').forEach(function (b) { b.onclick = function () { DG.cl = b.getAttribute('data-cl'); DG.open = false; dgSave(); renderDocgen(); }; });
    D.querySelectorAll('[data-type]').forEach(function (b) { b.onclick = function () { DG.type = b.getAttribute('data-type'); dgSave(); renderDocgen(); }; });
    var co = $('#dgco'); if (co) co.oninput = function () { DG.co = co.value; dgSave(); };
    var g = $('#dggen'); if (g) g.onclick = function () {
      if (dgFreeLeft() === 0) { if (typeof W.Full === 'function') { var ap2 = $('#app'); if (ap2) { ap2.innerHTML = '<div class="view">' + W.Full(T('مولّد الإجراءات والسجلات','The document generator')) + '</div>'; if (W.Full.after) W.Full.after(); } } return; }
      dgMarkUsed();
      DG.saved = ''; location.hash = '#/docgen/prev';
    };
  }
  function bindPrev() {
    var dl = $('#dl'); if (dl) dl.onclick = function () {
      var doc = docOf(DG.cl, DG.type); if (!doc) return;
      if (dgFreeLeft() === 0) { if (typeof W.Full === 'function') { var ap = $('#app'); if (ap) { ap.innerHTML = '<div class="view">' + W.Full(T('مولّد الإجراءات والسجلات','The document generator')) + '</div>'; if (W.Full.after) W.Full.after(); } } return; }
      try {
        var bytes = W.QHDocx.build(doc, DG.co);
        var name = 'QH-' + doc.code + '-' + DG.type + '.docx';
        var res = W.QHDocx.save(bytes, name);
        DG.saved = res === 'download' ? 'اتنزّل في مجلد التنزيلات: ' + name : (res && !/^error/i.test(res) ? 'اتحفظ: ' + res : 'مش قادر أحفظ الملف، جرّب تاني.');
      } catch (e) { DG.saved = 'مش قادر أجهّز الملف، جرّب تاني.'; }
      renderDocgen();
    };
    var ed = $('#edit'); if (ed) ed.onclick = function () { location.hash = '#/docgen'; };
  }

  function renderDocgen() {
    var app = $('#app'); if (!app) return;
    var isPrev = (location.hash || '').indexOf('/docgen/prev') > -1;
    app.innerHTML = '<div class="view" style="animation:none">' + (isPrev ? prevHtml() : genHtml()) + '</div>';
    D.querySelectorAll('.nav a').forEach(function (a) { a.classList.toggle('on', a.dataset.v === 'box'); });
    if (isPrev) bindPrev(); else bindGen();
    window.scrollTo(0, 0);
  }

  function dgFreeLeft() {
    try { return (typeof W.dgFreeLeft === 'function') ? W.dgFreeLeft() : 2; } catch (e) { return 2; }
  }
  function dgMarkUsed() {
    try { if (typeof W.dgMarkUsed === 'function') W.dgMarkUsed(); } catch (e) { }
  }
  function docgenLocked() {
    return dgFreeLeft() <= 0;
  }

  function showDocgenLock() {
    var LK = (typeof W.lockedBy === 'function') ? W.lockedBy('docgen', ['docgen']) : '';
    if (!LK) LK = LBL_GEN;
    var ap = document.getElementById('app');
    if (ap && typeof W.Full === 'function') { ap.innerHTML = '<div class="view">' + W.Full(LK) + '</div>'; if (W.Full.after) W.Full.after(); }
  }
  function hook() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    if (h.indexOf('docgen') === 0) {
      if (docgenLocked()) { setTimeout(showDocgenLock, 0); return true; }
      setTimeout(renderDocgen, 0); return true;
    }
    return false;
  }
  /* 1.9.98 - the app already listens to hashchange and calls route(); our route()
     override below draws this screen. A second listener here drew it twice (flicker). */
  if (!document.querySelector('#app .view')) setTimeout(hook, 0);
  /* the app calls route() from several places (sheet sync, pro re-check); keep our view */
  var _route = W.route;
  if (typeof _route === 'function') {
    W.route = function () {
      var h = (location.hash || '').replace(/^#\/?/, '');
      if (h.indexOf('docgen') === 0) {
        /* 1.9.100 - القفل بيتقرر بعدد المستندات المجانية المتبقية، مش بمجرد إن المستخدم مجاني */
        var locked = true;
        try { locked = docgenLocked(); } catch (e) { }
        if (locked) {
          var LK = (typeof W.lockedBy === 'function') ? W.lockedBy('docgen', h.split('/')) : '';
          if (!LK) LK = LBL_GEN;
          var ap = document.getElementById('app');
          if (ap && typeof W.Full === 'function') { ap.innerHTML = '<div class="view">' + W.Full(LK) + '</div>'; if (W.Full.after) W.Full.after(); }
          return;
        }
        renderDocgen(); return;
      }
      return _route.apply(this, arguments);
    };
  }

  /* 1.9.99 - الشاشة بتترسم من route() بتاع التطبيق نفسه (رسمة واحدة) */
  W.QHD = W.QHD || {};
  W.QHD.Gen = function () { return ''; };
  W.QHD.Gen.after = function () { try { renderDocgen(); } catch (e) { } };

  /* ================= paid gating (same pattern as the auditor / final exam) ================= */
  var LBL_CAM = 'المدقق بالكاميرا';
  var LBL_GEN = 'مولّد الإجراءات والسجلات';
  var _lockedBy = W.lockedBy;
  if (typeof _lockedBy === 'function') {
    W.lockedBy = function (v, h) {
      var locked = true;
      try { locked = !(typeof W.proOn === 'function' && W.proOn()); } catch (e) { }
      if (locked) {
        /* 1.9.100 - القفل بيتقرر بعدد المحاولات المجانية المتبقية */
        if (v === 'cam') return (typeof W.camFreeUsed === 'function' && W.camFreeUsed()) ? LBL_CAM : '';
        if (v === 'docgen') return docgenLocked() ? LBL_GEN : '';
      }
      return _lockedBy.apply(this, arguments);
    };
  }

  var LOCKSVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#c33a3a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.6a4 4 0 0 1 8 0v2.9"/></svg>';
  function tileOpen(go, ico, title, sub) {
    return '<button class="tile" data-go="' + go + '" style="width:100%;margin-bottom:8px"><span class="ico">' + ico + '</span><b>' + title + '</b><span>' + sub + '</span></button>';
  }
  function tileLocked(lbl, ico, title, sub) {
    return '<button class="tile lkbtn" data-lk="' + esc(lbl) + '" style="width:100%;margin-bottom:8px;position:relative">' +
      '<span style="position:absolute;top:13px;left:13px;opacity:.9">' + LOCKSVG + '</span>' +
      '<span class="ico">' + ico + '</span><b>' + title + '</b><span>' + sub + '</span>' +
      '<span class="lks">بتفتح بالنسخة الكاملة</span></button>';
  }

  /* home tiles: camera audit + document generator */
  W.aiCards = function () {
    var locked = true;
    try { locked = !(typeof W.proOn === 'function' && W.proOn()); } catch (e) { }
    var camUsed = false; try { camUsed = (typeof W.camFreeUsed === 'function') && W.camFreeUsed(); } catch (e) { }
    var camTile = (locked && camUsed)
      ? tileLocked(LBL_CAM, '📷', 'تدقيق بالكاميرا', 'صوّر سجل وشوف ناقص إيه')
      : tileOpen('/cam', '📷', 'تدقيق بالكاميرا', 'صوّر سجل وشوف ناقص إيه');
    var dgUsed = true; try { dgUsed = (typeof W.dgFreeLeft === 'function') ? (W.dgFreeLeft() <= 0) : true; } catch (e) { }
    var genTile = (locked && dgUsed)
      ? tileLocked(LBL_GEN, '📄', 'مولّد الإجراءات والسجلات', 'إجراء أو سجل أو نموذج جاهز لأي بند — Word باسم شركتك')
      : tileOpen('/docgen', '📄', 'مولّد الإجراءات والسجلات', 'إجراء أو سجل أو نموذج جاهز لأي بند — Word باسم شركتك');
    return '<div class="sec">جديد في النسخة دي</div>' +
      tileOpen('/ai', '🤖', 'مساعد الجودة', 'اسأل أي سؤال جودة') +
      camTile + genTile;
  };

  /* mention both features on the full-version page */
  var _Full = W.Full;
  if (typeof _Full === 'function') {
    W.Full = function (LOCK) {
      var s = _Full.apply(this, arguments);
      var rows = [['📷', LBL_CAM + ': تصوير أي مستند أو مشهد، وملاحظات بالبند ودرجة الخطورة وتقرير PDF'],
                  ['📄', LBL_GEN + ': إجراء أو سجل أو نموذج جاهز لأي بند، باسم شركتك وملف Word تعدّله']]
        .map(function (a) { return '<div class="row" style="align-items:flex-start;gap:10px;margin-bottom:10px"><span style="font-size:18px;line-height:1.5">' + a[0] + '</span><div style="flex:1;line-height:1.75">' + esc(a[1]) + '</div></div>'; }).join('');
      return s + '<div class="card" style="margin-top:12px"><div style="font-weight:900;font-size:14px;margin-bottom:8px">وبكده كمان</div>' + rows + '</div>';
    };
  }
})();
