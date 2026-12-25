/* Quality Hub — باقة الشركات ولوحة الفريق
   صفحة الباقة + داشبورد المدير. الأسعار والأعداد ورقم الواتساب بيتقروا من السيرفر (شيت الأكواد)،
   ومفيش أي سعر مكتوب جوه التطبيق: لو الشيت رجّع سعر بيتعرض، ولو فاضي السعر بيتخفي. */
(function () {
  function lang() { try { return LANG; } catch (e) { return 'ar'; } }
  function t(a, e) { return lang() === 'en' ? e : a; }
  function aNum(n) { try { return AR(n); } catch (e) { return String(n); } }
  function esc(s) { try { return E(s); } catch (e) { return String(s == null ? '' : s); } }
  function go(h) { try { route(); } catch (e) { } }
  function nav(h) { try { location.hash = h; } catch (e) { } }
  function head(back, title) { try { return hdr(back, title); } catch (e) { return ''; } }
  function svc(p) {
    try { return codeSvc(p); } catch (e) { return Promise.reject(e); }
  }
  function myDev() { try { return devId(); } catch (e) { return ''; } }
  function myCode() { try { return (ST && ST.pro && ST.pro.code) || ''; } catch (e) { return ''; } }

  var DEF = { codes: [5, 10, 15], price: 0, save: 0, wa: '201555385337', pay: '' };
  var B = { cfg: null, sel: 0, busy: false, err: '' };
  var M = { data: null, busy: false, err: '', tried: false };
  function teamGet(){ try { ST.team = ST.team || null; return ST.team; } catch (e) { return null; } }
  function teamSet(o){ try { ST.team = o; save(); } catch (e) { } M.tried = false; M.res = null; M.data = null; }
  function cleanId(x){ return String(x||'').toUpperCase().replace(/[^A-Z0-9-]/g,''); }

  function css() {
    if (document.getElementById('qhb-css')) return;
    var s = document.createElement('style');
    s.id = 'qhb-css';
    s.textContent = [
      '.qhb-hero{position:relative;overflow:hidden;border-radius:26px;padding:22px 20px;color:#fff;',
      'background:linear-gradient(150deg,var(--acc),var(--pur));box-shadow:var(--sh)}',
      '.qhb-hero:after{content:"";position:absolute;inset:auto -50px -80px auto;width:230px;height:230px;border-radius:50%;',
      'background:radial-gradient(circle,rgba(255,255,255,.22),transparent 62%)}',
      '.qhb-kick{font-size:12px;font-weight:800;opacity:.9}',
      '.qhb-hero h1{margin:7px 0 6px;font-size:25px;line-height:1.3}',
      '.qhb-hero p{margin:0;font-size:13px;line-height:1.7;opacity:.92}',
      '.qhb-chips{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px}',
      '.qhb-chip{padding:13px 0;border-radius:15px;background:var(--card);border:1px solid var(--bd);',
      'font:inherit;font-weight:900;font-size:17px;color:var(--tx);cursor:pointer;display:flex;align-items:center;justify-content:center;white-space:nowrap;line-height:1;min-height:50px}',
      '.qhb-chip.on{background:linear-gradient(160deg,rgba(232,135,58,.22),rgba(232,135,58,.08));',
      'border-color:rgba(232,135,58,.7);color:var(--acc2)}',
      '.qhb-row{display:flex;align-items:center;justify-content:space-between;font-size:13px;color:var(--mu);padding:7px 0}',
      '.qhb-row b{font-size:15.5px;color:var(--tx);font-weight:900}',
      '.qhb-save{font-size:11px;font-weight:900;color:#fff;background:var(--em);border-radius:999px;padding:3px 8px;margin-inline-start:6px}',
      '.qhb-note{display:flex;align-items:center;gap:9px;font-size:12.5px;line-height:1.6;color:var(--tx);margin-top:12px;',
      'background:var(--soft);border:1px solid var(--bd);border-radius:16px;padding:11px 13px}',
      '.qhb-inc{background:var(--card);border:1px solid var(--bd);border-radius:20px;padding:4px 14px;margin-top:12px}',
      '.qhb-inc .h{font-size:11.5px;font-weight:800;color:var(--mu);padding:11px 0 6px}',
      '.qhb-inc .it{display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid var(--bd);font-size:13px}',
      '.qhb-inc .it span{font-size:15px;width:20px;text-align:center;flex:none}',
      '.qhb-kpis{display:grid;grid-template-columns:1.1fr 1fr;gap:11px}',
      '.qhb-kpi{background:var(--soft);border:1px solid var(--bd);border-radius:22px;padding:14px 15px}',
      '.qhb-kpi b{display:block;font-size:27px;font-weight:900;line-height:1.15}',
      '.qhb-kpi span{display:block;font-size:11.5px;color:var(--mu);margin-top:4px;line-height:1.5}',
      '.qhb-mem{display:flex;align-items:center;gap:11px;padding:11px 0;border-bottom:1px solid var(--bd)}',
      '.qhb-mem:last-child{border-bottom:0}',
      '.qhb-av{width:36px;height:36px;border-radius:12px;flex:none;display:flex;align-items:center;justify-content:center;',
      'font-weight:900;font-size:13.5px;background:var(--soft);border:1px solid var(--bd);color:var(--tx)}',
      '.qhb-bar{height:6px;border-radius:999px;background:var(--track);margin-top:6px;overflow:hidden}',
      '.qhb-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--acc),var(--pur))}',
      '.qhb-tag{font-size:10.5px;font-weight:900;padding:5px 9px;border-radius:999px;flex:none}',
      '.qhb-tag.ok{background:rgba(31,157,107,.14);color:var(--em);border:1px solid rgba(31,157,107,.35)}',
      '.qhb-tag.no{background:rgba(199,122,10,.14);color:var(--am);border:1px solid rgba(199,122,10,.3)}',
      '.qhb-empty{text-align:center;padding:26px 16px;color:var(--mu);font-size:13px;line-height:1.8}',
      '.qhb-empty .ic{font-size:34px;display:block;margin-bottom:10px}'
    ].join('');
    document.head.appendChild(s);
  }

  function money(n) { return aNum(n) + ' ' + t('ج', 'EGP'); }

  /* ================= باقة الشركات ================= */
  function Bundle(h) {
    css();
    h = h || [];
    if (h[1] === 'ids') return IdsStep();
    if (h[1] === 'codes') return CodesStep();
    var c = B.cfg || DEF;
    var codes = (c.codes && c.codes.length) ? c.codes : DEF.codes;
    if (B.sel < 0 || B.sel >= codes.length) B.sel = Math.min(1, codes.length - 1);
    var n = codes[B.sel];
    var price = Number(c.price) || 0;
    var save = Number(c.save) || 0;
    var total = price && n ? price * n : 0;
    var rows = '';
    if (price > 0) {
      rows += '<div class="qhb-row"><span>' + t('سعر الكود', 'Price per code') + '</span><b>' + money(price) + '</b></div>';
      rows += '<div class="qhb-row"><span>' + t('الإجمالي', 'Total') + (save > 0 ? '<span class="qhb-save">' + t('توفير ', 'Save ') + aNum(save) + '٪</span>' : '') + '</span><b>' + money(total) + '</b></div>';
    }
    var chips = codes.map(function (v, i) {
      /* 1.9.100 - الأرقام هنا لاتينية: «٥» كانت بتطلع شكل غريب/متراكب في الخط العربي */
      return '<button class="qhb-chip' + (i === B.sel ? ' on' : '') + '" data-qhb="' + v + '">' + String(v) + '</button>';
    }).join('');
    var wa = String(c.wa || DEF.wa).replace(/[^\d]/g, '');
    var msg = t('عايز باقة ' + n + ' أكواد لفريقنا في Quality Hub', 'I want a ' + n + '-code bundle for our team on Quality Hub');
    var link = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(msg);
    return head('/full', t('باقة الشركات', 'Company bundle')) +
      '<div class="qhb-hero"><div class="qhb-kick">' + t('للمصانع ومراكز التدريب', 'For factories and training centres') + '</div>' +
      '<h1>' + t('درّب فريقك كله<br>من حساب واحد', 'Train your whole team<br>from one account') + '</h1>' +
      '<p>' + t('أكواد لفريقك، ولوحة متابعة تشوف مين خلّص ومين لسه.', 'Codes for your team, and a dashboard that shows who finished and who has not.') + '</p></div>' +
      '<div class="sec">' + t('عدد الأكواد', 'How many codes') + '</div>' +
      '<div class="card"><div class="qhb-chips">' + chips + '</div>' +
      (rows ? '<div style="margin-top:8px">' + rows + '</div>' : '') +
      (B.err ? '<div class="sub" style="margin-top:8px;color:var(--am)">' + esc(B.err) + '</div>' : '') + '</div>' +
      '<div class="qhb-note">🔒 ' + t('كل كود بيتقفل على جهاز واحد — مفيش مشاركة', 'Each code locks to one device - no sharing') + '</div>' +
      '<div class="qhb-inc"><div class="h">' + t('الباقة بتشمل', 'The bundle includes') + '</div>' +
      '<div class="it"><span>📚</span>' + t('الكورس كامل + الامتحان والشهادة', 'The full course + exam and certificate') + '</div>' +
      '<div class="it"><span>📷</span>' + t('المدقق بالكاميرا لكل عضو', 'Camera auditor for every member') + '</div>' +
      '<div class="it"><span>📊</span>' + t('لوحة متابعة للمدير', 'A dashboard for the manager') + '</div></div>' +
      (c.pay ? '<div class="note">' + esc(c.pay) + '</div>' : '') +
      '<button class="btn gold-b full" style="margin-top:14px" data-go="/bundle/ids">' +
      t('كمّل الطلب', 'Continue the order') + '</button>' +
      '<a class="btn full" style="display:block;text-align:center;text-decoration:none;margin-top:8px" href="' + link + '">' +
      t('أو اطلبها على واتساب', 'Or order on WhatsApp') + '</a>' +
      '<button class="btn full" style="margin-top:8px" data-go="/team">' + t('عندك كود مدير؟ افتح لوحة الفريق', 'Already have a manager code? Open the team dashboard') + '</button>' +
      '<div class="note" style="text-align:center;margin-top:10px">' + t('الأكواد بتتسلم على واتساب بعد التحويل.', 'Codes are delivered on WhatsApp after payment.') + '</div>' +
      '<div style="height:24px"></div>';
  }

  Bundle.after = function () {
    if (document.getElementById('tids')) { var g = document.getElementById('tidsgo'); if (g) g.onclick = saveIds; return; }
    if (document.querySelector('[data-tcode]')) { var c = document.getElementById('tcodessave'); if (c) c.onclick = saveCodes; return; }
    var el = document.querySelectorAll('[data-qhb]');
    for (var i = 0; i < el.length; i++) {
      el[i].addEventListener('click', function () {
        var v = Number(this.getAttribute('data-qhb'));
        var codes = (B.cfg && B.cfg.codes) || DEF.codes;
        for (var k = 0; k < codes.length; k++) { if (Number(codes[k]) === v) B.sel = k; }
        go();
      });
    }
    if (!B.cfg && !B.busy) loadCfg();
  };

  function loadCfg() {
    B.busy = true;
    svc({ action: 'bundle' }).then(function (d) {
      B.busy = false;
      if (d && d.ok) {
        var codes = (d.codes || []).map(Number).filter(function (x) { return x > 0; });
        B.cfg = {
          codes: codes.length ? codes : DEF.codes,
          price: Number(d.price) || 0,
          save: Number(d.save) || 0,
          wa: String(d.wa || DEF.wa),
          pay: String(d.pay || '')
        };
        if (B.sel >= B.cfg.codes.length) B.sel = 0;
        go();
      } else { B.cfg = DEF; }
    }).catch(function () { B.busy = false; B.cfg = DEF; });
  }


  /* ================= خطوة أرقام الأجهزة ================= */
  function IdsStep() {
    var c = B.cfg || DEF, codes = (c.codes && c.codes.length) ? c.codes : DEF.codes, n = codes[B.sel] || 5;
    var t0 = teamGet(), pre = (t0 && t0.ids) ? t0.ids.join('\n') : '';
    return head('/bundle', t('أرقام أجهزة الفريق', 'Team device numbers')) +
      '<div class="card"><div class="sub" style="margin-bottom:9px;line-height:1.8">' +
      t('حط رقم جهاز كل فرد، سطر لكل واحد (' + aNum(n) + ' أجهزة). كل عضو يلاقي رقمه في شاشة التفعيل تحت «رقم الجهاز بتاعك».',
        'Paste each member device number, one per line (' + n + ' devices). Each member finds theirs on the activation screen.') + '</div>' +
      '<textarea id="tids" rows="7" placeholder="QH-XXXX-XXXX" style="width:100%;padding:12px;border-radius:14px;border:1px solid var(--bd);background:var(--soft2);color:var(--tx);font:inherit;direction:ltr;text-align:left">' + esc(pre) + '</textarea>' +
      '<div id="tidsmsg" class="sub" style="margin-top:8px;text-align:center;min-height:16px"></div>' +
      '<button class="btn gold-b full" id="tidsgo" style="margin-top:8px">' + t('حفظ ومتابعة', 'Save and continue') + '</button></div>' +
      '<div style="height:24px"></div>';
  }
  function saveIds() {
    var ta = document.getElementById('tids'), msg = document.getElementById('tidsmsg');
    if (!ta) return;
    var raw = String(ta.value || '').split(/[\s,;]+/).map(cleanId).filter(function (x) { return x.length >= 6; });
    var uniq = []; raw.forEach(function (x) { if (uniq.indexOf(x) < 0) uniq.push(x); });
    var c = B.cfg || DEF, codes = (c.codes && c.codes.length) ? c.codes : DEF.codes, n = codes[B.sel] || 5;
    if (uniq.length !== n) {
      if (msg) msg.textContent = t('محتاج ' + aNum(n) + ' أرقام بالظبط — لقيت ' + aNum(uniq.length) + '.', 'Need exactly ' + n + ' numbers - found ' + uniq.length + '.');
      return;
    }
    teamSet({ n: n, ids: uniq, codes: {}, at: Date.now() });
    try { window.go('/bundle/codes'); } catch (e) { }
  }

  /* ================= خطوة الأكواد ================= */
  function CodesStep() {
    var tm = teamGet();
    var h = head('/bundle/ids', t('أكواد الفريق', 'Team codes'));
    if (!tm || !tm.ids || !tm.ids.length) {
      return h + '<div class="card"><div class="qhb-empty"><span class="ic">🔢</span>' +
        t('ابدأ بأرقام الأجهزة الأول.', 'Start with the device numbers first.') +
        '</div><button class="btn gold-b full" data-go="/bundle/ids">' + t('أرقام الأجهزة', 'Device numbers') + '</button></div><div style="height:24px"></div>';
    }
    var rows = tm.ids.map(function (id, i) {
      return '<div class="qhb-row" style="gap:10px;align-items:center;border-top:' + (i ? '1px solid var(--bd)' : '0') + ';padding:9px 0">' +
        '<span style="direction:ltr;font-size:12px;font-weight:800">' + esc(id) + '</span>' +
        '<input data-tcode="' + esc(id) + '" value="' + esc((tm.codes && tm.codes[id]) || '') + '" placeholder="QH-XXXX-XXXX" ' +
        'style="width:150px;padding:8px 10px;border-radius:12px;border:1px solid var(--bd);background:var(--soft2);color:var(--tx);font:inherit;direction:ltr;text-align:left">' +
        '</div>';
    }).join('');
    return h +
      '<div class="card" style="padding:4px 14px">' + rows + '</div>' +
      '<div class="note">' + t('الأكواد بتتولد من الشيت بعد الدفع، وبتتحط هنا لكل عضو. لما الكود يتكتب، العضو يفعّل بيه جهازه.', 'Codes are issued from the sheet after payment; put each member code here. Once a code is filled, that member can activate.') + '</div>' +
      '<button class="btn gold-b full" id="tcodessave" style="margin-top:12px">' + t('حفظ الأكواد', 'Save the codes') + '</button>' +
      '<button class="btn full" style="margin-top:8px" data-go="/team">' + t('افتح لوحة الفريق', 'Open the team dashboard') + '</button>' +
      '<div id="tcodemsg" class="sub" style="margin-top:8px;text-align:center;min-height:16px"></div>' +
      '<div style="height:24px"></div>';
  }
  function saveCodes() {
    var tm = teamGet(); if (!tm) return;
    var ins = document.querySelectorAll('[data-tcode]');
    var codes = {};
    for (var i = 0; i < ins.length; i++) {
      var id = ins[i].getAttribute('data-tcode');
      var v = String(ins[i].value || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
      if (v) codes[id] = v;
    }
    tm.codes = codes; tm.at = Date.now();
    teamSet(tm);
    var msg = document.getElementById('tcodemsg');
    if (msg) msg.textContent = t('اتحفظت ' + aNum(Object.keys(codes).length) + ' من ' + aNum(tm.ids.length) + '.', 'Saved ' + Object.keys(codes).length + ' of ' + tm.ids.length + '.');
  }

  /* ================= لوحة الفريق ================= */
  function Team() {
    css();
    var h = head('/bundle', t('لوحة الفريق', 'Team dashboard'));
    var tm = teamGet();
    if (M.busy) return h + '<div class="card"><div class="qhb-empty"><span class="ic">⏳</span>' + t('بجيب بيانات الفريق…', 'Loading the team…') + '</div></div>';

    /* فريق محلي: الأرقام والأكواد اللي اتحفظت على الجهاز */
    if (tm && tm.ids && tm.ids.length) {
      var st = M.res || {};
      var ready = 0;
      var rows = tm.ids.map(function (id, ix) {
        var code = (tm.codes && tm.codes[id]) || '';
        var s2 = st[id];
        if (s2 === true) ready++;
        var tag = !code
          ? '<span class="qhb-tag no">' + t('من غير كود', 'No code') + '</span>'
          : (s2 === true ? '<span class="qhb-tag ok">' + t('جاهز', 'Ready') + '</span>'
            : (s2 === false ? '<span class="qhb-tag no">' + t('مش مربوط', 'Not linked') + '</span>'
              : '<span class="qhb-tag no">' + t('بيتأكد…', 'Checking…') + '</span>'));
        return '<div class="qhb-mem"><div class="qhb-av">' + aNum(ix + 1) + '</div>' +
          '<div style="flex:1;min-width:0"><b style="font-size:12.5px;direction:ltr;display:block;text-align:left">' + esc(id) + '</b>' +
          '<div class="sub" style="font-size:10.5px;margin-top:4px;direction:ltr;text-align:left">' + (code ? esc(code) : t('من غير كود لسه', 'no code yet')) + '</div></div>' +
          tag + '</div>';
      }).join('');
      return h +
        '<div class="sub" style="margin:-4px 2px 8px">' + aNum(tm.n || tm.ids.length) + ' ' + t('أجهزة', 'devices') + '</div>' +
        '<div class="qhb-kpis"><div class="qhb-kpi"><b>' + aNum(ready) + ' / ' + aNum(tm.ids.length) + '</b><span>' + t('أكواد جاهزة ومربوطة', 'Codes ready and linked') + '</span></div>' +
        '<div class="qhb-kpi"><b>' + aNum(tm.ids.length - ready) + '</b><span>' + t('لسه محتاجة كود', 'Still need a code') + '</span></div></div>' +
        '<div class="sec">' + t('أعضاء الفريق', 'Team members') + '</div>' +
        '<div class="card" style="padding:4px 13px">' + rows + '</div>' +
        '<div class="note" style="text-align:center;margin-top:10px">' + t('«جاهز» يعني الكود موجود ومربوط برقم الجهاز ده على السيرفر.', '"Ready" means the code exists and is linked to that device number on the server.') + '</div>' +
        '<button class="btn full" style="margin-top:10px" data-go="/bundle/codes">' + t('تعديل الأكواد', 'Edit the codes') + '</button>' +
        '<button class="btn full" style="margin-top:8px" data-go="/bundle">' + t('باقة الشركات', 'Company bundle') + '</button>' +
        '<div style="height:24px"></div>';
    }

    if (!M.data) return h + '<div class="card"><div class="qhb-empty"><span class="ic">📊</span>' +
      t('لوحة الفريق بتفتح بكود مدير. لو انت مدير الفريق، كلّمنا ونفعّلك.', 'The team dashboard opens with a manager code. If you manage the team, message us and we will activate it.') +
      '</div><button class="btn gold-b full" style="margin-top:6px" data-go="/bundle/ids">' + t('اطلب باقة لفريقك', 'Order a bundle for your team') + '</button>' +
      '<a class="btn full" style="display:block;text-align:center;text-decoration:none;margin-top:8px" href="https://wa.me/201555385337?text=' +
      encodeURIComponent(t('عايز أفعّل كود مدير لفريقنا', 'I want to activate a manager code for our team')) + '">' +
      t('كلّمنا على واتساب', 'Message us on WhatsApp') + '</a><div style="height:24px"></div></div>';

    var d = M.data, mem = d.members || [];
    var done = 0, sum = 0, cnt = 0;
    mem.forEach(function (m) { if (m.exam) done++; if (typeof m.pct === 'number') { sum += m.pct; cnt++; } });
    var avg = (d.avg != null) ? Number(d.avg) : (cnt ? Math.round(sum / cnt) : 0);
    var rows2 = mem.map(function (m) {
      var pct = Math.max(0, Math.min(100, Number(m.pct) || 0));
      var initial = String(m.name || '?').trim().charAt(0);
      return '<div class="qhb-mem"><div class="qhb-av">' + esc(initial) + '</div>' +
        '<div style="flex:1;min-width:0"><b style="font-size:13px">' + esc(m.name || t('عضو', 'Member')) + '</b>' +
        '<div class="qhb-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="sub" style="font-size:10.5px;margin-top:4px">' + aNum(pct) + '٪' +
        (m.score != null && m.score !== '' ? ' · ' + aNum(m.score) : '') +
        (m.note ? ' · ' + esc(m.note) : '') + '</div></div>' +
        '<span class="qhb-tag ' + (m.exam ? 'ok' : 'no') + '">' + (m.exam ? t('خلّص', 'Done') : t('لسه', 'Not yet')) + '</span></div>';
    }).join('');
    return h +
      (d.name ? '<div class="sub" style="margin:-4px 2px 8px">' + esc(d.name) + (mem.length ? ' · ' + aNum(mem.length) + ' ' + t('أكواد', 'codes') : '') + '</div>' : '') +
      '<div class="qhb-kpis"><div class="qhb-kpi"><b>' + aNum(avg) + '٪</b><span>' + t('متوسط نتيجة الفريق', 'Team average score') + '</span></div>' +
      '<div class="qhb-kpi"><b>' + aNum(done) + ' / ' + aNum(mem.length) + '</b><span>' + t('خلّصوا الامتحان', 'Finished the exam') + '</span></div></div>' +
      '<div class="sec">' + t('أعضاء الفريق', 'Team members') + '</div>' +
      '<div class="card" style="padding:4px 13px">' + (rows2 || '<div class="qhb-empty">' + t('مفيش أعضاء لسه', 'No members yet') + '</div>') + '</div>' +
      (d.at ? '<div class="note" style="text-align:center;margin-top:10px">' + t('آخر تحديث: ', 'Last update: ') + esc(d.at) + '</div>' : '') +
      '<button class="btn full" style="margin-top:8px" data-go="/bundle">' + t('باقة الشركات', 'Company bundle') + '</button>' +
      '<div style="height:24px"></div>';
  }

  Team.after = function () {
    if (M.tried) return;           /* محاولة واحدة بس — مفيش أي لوب */
    M.tried = true;
    var tm = teamGet();
    if (tm && tm.ids && tm.ids.length) {
      var withCode = tm.ids.filter(function (id) { return tm.codes && tm.codes[id]; });
      if (!withCode.length) { M.res = {}; go(); return; }
      M.busy = true; go();
      var i = 0, res = {};
      (function next() {
        if (i >= withCode.length) { M.busy = false; M.res = res; go(); return; }
        var id = withCode[i++];
        svc({ action: 'redeem', dev: id, code: tm.codes[id] }).then(function (d) {
          res[id] = !!(d && d.ok); next();
        }).catch(function () { res[id] = false; next(); });
      })();
      return;
    }
    M.busy = true;
    svc({ action: 'team', dev: myDev(), code: myCode() }).then(function (d) {
      M.busy = false;
      if (d && d.ok && d.team) M.data = d.team;
      go();
    }).catch(function () { M.busy = false; go(); });
  };

  window.QHB = { Bundle: Bundle, Team: Team };
})();
