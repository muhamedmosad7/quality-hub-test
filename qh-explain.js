/*! Quality Hub — feature #77 «اشرح وأنا أقيّمك» / "Explain and I will grade you"
 *  Self-contained add-on for Quality Hub 1.9.58+ (base built from Quality-Hub-1.9.58-owner.apk).
 *
 *  Install: add this one line at the end of <body>, after the main inline script:
 *      <script src="qh-explain.js"></script>
 *
 *  No other change is required: the file injects its own CSS, adds its own tab to the
 *  clause tab strip, and renders its own screen. It also accepts the cleaner one-line hook
 *  inside Entry (  if(tab=='y')b=EXPL(x);  before  if(tab=='f')b=FCView(  ), and stays out of
 *  the way when that hook is present.
 *
 *  Uses only what the app already has: the Apps Script AI proxy (action=ask), the same
 *  device id / free-try counter, the app's own CSS variables (light + dark), t(), E(), AR(),
 *  ring(), rerender(), ST/save(). No new server, no new key, no new subscription.
 */
(function () {
  'use strict';
  if (window.__qhExplain) return;
  window.__qhExplain = 1;

  /* ---------- 1. styles (own block, no index.html edit) ---------- */
  var CSS = ''
    + '.exmic{display:inline-flex;flex-direction:column;align-items:center;gap:8px;border:0;background:transparent;cursor:pointer;padding:0;font:inherit}'
    + '.exmico{width:88px;height:88px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#ffb066,#e8873a);box-shadow:0 10px 30px rgba(232,135,58,.42);transition:transform .15s,box-shadow .2s;color:#2a1a06}'
    + '.exmic:active .exmico{transform:scale(.95)}'
    + '.exmic.on .exmico{background:linear-gradient(145deg,#ff8f8f,#d64545);color:#fff;animation:expulse 1.25s infinite}'
    + '@keyframes expulse{0%{box-shadow:0 0 0 0 rgba(214,69,69,.5)}70%{box-shadow:0 0 0 20px rgba(214,69,69,0)}100%{box-shadow:0 0 0 0 rgba(214,69,69,0)}}'
    + '.exmict{font-size:13.5px;font-weight:800;color:var(--mu)}'
    + '.exline{display:flex;gap:9px;align-items:flex-start;margin:8px 0;line-height:1.8}'
    + '.exdot{font-weight:900;flex:none;margin-top:2px}'
    + '.exico{width:17px;height:17px;flex:none;display:inline-block;vertical-align:-2px}'
    + '.exan{width:100%;padding:12px;border-radius:14px;border:1px solid var(--bd);background:var(--soft2);color:var(--tx);font:inherit;line-height:1.85;resize:vertical}';

  function injectCSS() {
    if (document.getElementById('excss')) return;
    var st = document.createElement('style');
    st.id = 'excss';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- 2. icons (inline SVG: no emoji font needed) ---------- */
  var EXI = {
    check: '<svg class="exico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    plus: '<svg class="exico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    x: '<svg class="exico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    bulb: '<svg class="exico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.1 5.4L20 10.5l-5.9 2.1L12 18l-2.1-5.4L4 10.5l5.9-2.1z"/></svg>',
    mic: '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor" stroke="none"/><path d="M5.2 11.2a6.8 6.8 0 0 0 13.6 0M12 18.2V21M8.6 21h6.8"/></svg>'
  };

  /* ---------- 3. state (lives in the app's own store) ---------- */
  var EXDRAFT = {};
  function exAll() { try { ST.ex = ST.ex || {}; } catch (e) {} return ST.ex || {}; }
  function exGet(id) { try { return exAll()[id] || null; } catch (e) { return null; } }
  function exSet(id, o) { try { var m = exAll(); if (o) m[id] = o; else delete m[id]; save(); } catch (e) {} }
  var EX_FREE_MAX = 3;
  function exFreeUsed() { try { return (ST && typeof ST.exFree === 'number' && ST.exFree > 0) ? ST.exFree : 0; } catch (e) { return 0; } }
  function exFreeLeft() { try { if (typeof proOn === 'function' && proOn()) return -1; } catch (e) {} return Math.max(0, EX_FREE_MAX - exFreeUsed()); }
  function exFreeBump() { try { ST.exFree = exFreeUsed() + 1; save(); } catch (e) {} }
  function exLeftNote() {
    var n = exFreeLeft();
    if (n < 0) return '';
    if (n === 0) return '<div class="sub" style="margin-top:6px;text-align:center;font-size:12px"><span data-go="/full" style="text-decoration:underline;font-weight:800">' + t('خلصت الـ٣ محاولات المجانية — النسخة الكاملة بتفتحها من غير حدود', 'All 3 free tries used - the full version opens it without limits') + '</span></div>';
    return '<div class="sub" style="margin-top:6px;text-align:center;font-size:12px">' + t('فاضل ' + AR(n) + ' من ٣ محاولات مجانية', n + ' of 3 free tries left') + '</div>';
  }
  function exColor(p) { return p >= 70 ? 'var(--em)' : (p >= 50 ? 'var(--am)' : 'var(--rd)'); }
  function exVerdict(p) {
    if (p >= 85) return t('فهمك ممتاز، البند ده في جيبك', 'Excellent — you own this clause');
    if (p >= 70) return t('فهمك كويس، ناقصك شوية تفاصيل', 'Good — a few details are missing');
    if (p >= 50) return t('فهمك نص نص، راجع البند تاني', 'Halfway — read the clause once more');
    return t('لسه محتاج ترجع تقرا البند', 'You need to read the clause again');
  }

  /* ---------- 4. prompt + parser ---------- */
  function exPrompt(x, ans) {
    var en = LANG === 'en';
    var tail = en
      ? '\nGrade it. Reply in exactly this format, nothing before or after, one point per line:\nRIGHT: short point\nMISSED: short point\nWRONG: short point\nSHOULD: short point\nSCORE: 0-100\nPlain English, max 3 points per section, each under 12 words. If the explanation is off-topic or too short, say so in WRONG and keep the score low.'
      : '\nقيّم فهمه. رد بالصيغة دي حرفيًا من غير أي كلام قبلها أو بعدها، وكل نقطة في سطر لوحدها:\nRIGHT: نقطة قصيرة\nMISSED: نقطة قصيرة\nWRONG: نقطة قصيرة\nSHOULD: نقطة قصيرة\nSCORE: رقم من 0 لـ 100\nبالعربي المصري البسيط، ٣ نقاط كتير في كل قسم، وكل نقطة أقل من ١٢ كلمة. لو الشرح مش عن البند أو قصير جدًا، حطها في WRONG وخلي النسبة واطية.';
    var head = en
      ? 'Grade the learner\'s spoken explanation of ISO 9001 clause ' + x.id + ' ("' + (x.en || x.t) + '").\nLearner explanation: «'
      : 'قيّم شرح المستخدم لبند ISO 9001 رقم ' + x.id + ' («' + x.t + '»).\nشرح المستخدم: «';
    var close = '»';
    var budget = 1120 - head.length - tail.length - close.length;
    var a = String(ans || '').replace(/\s+/g, ' ').trim();
    if (a.length > budget) a = a.slice(0, Math.max(80, budget - 1)).trim() + '…';
    return head + a + close + tail;
  }

  var EXKEY = {
    RIGHT: 'right', MISSED: 'missed', WRONG: 'wrong', SHOULD: 'should', SCORE: 'score',
    'صح': 'right', 'الصح': 'right', 'صحيح': 'right',
    'ناقص': 'missed', 'الناقص': 'missed',
    'غلط': 'wrong', 'الغلط': 'wrong', 'خطأ': 'wrong',
    'لازم': 'should',
    'النسبة': 'score', 'الدرجة': 'score', 'التقييم': 'score'
  };

  function exParse(txt) {
    var o = { right: [], missed: [], wrong: [], should: [], score: null, raw: String(txt || '') };
    String(txt || '').split(/\r?\n/).forEach(function (line) {
      var m = line.match(/^\s*[-•*]?\s*([A-Za-z\u0600-\u06FF]{2,12})\s*[:：]\s*(.+?)\s*$/);
      if (!m) return;
      var k = EXKEY[m[1].toUpperCase()] || EXKEY[m[1]] || null;
      if (!k) return;
      var val = m[2].trim();
      if (k === 'score') {
        var n = val.match(/\d{1,3}/);
        if (n && o.score === null) o.score = Math.max(0, Math.min(100, parseInt(n[0], 10)));
        return;
      }
      val.split(/\s*\|\s*/).forEach(function (v) {
        v = v.replace(/^[-•*]\s*/, '').trim();
        if (v.length > 1) o[k].push(v);
      });
    });
    if (o.score === null) {
      var pc = String(txt || '').match(/(\d{1,3})\s*%/);
      if (pc) o.score = Math.max(0, Math.min(100, parseInt(pc[1], 10)));
    }
    return o;
  }
  function exEmpty(o) { return !o || (!o.right.length && !o.missed.length && !o.wrong.length && !o.should.length); }

  /* ---------- 5. screens ---------- */
  function exBlock(title, color, items, icon) {
    if (!items || !items.length) return '';
    return '<div class="sec" style="color:' + color + '">' + icon + ' ' + title + '</div><div class="card" style="padding:12px 15px">'
      + items.map(function (v) {
        return '<div class="exline"><span class="exdot" style="color:' + color + '">•</span><span>' + E(v) + '</span></div>';
      }).join('')
      + '</div>';
  }

  function EXPL(x) {
    var r = exGet(x.id);
    if (r && (r.score !== null || !exEmpty(r))) return EXPL_RESULT(x, r);
    return EXPL_ASK(x);
  }

  function EXPL_ASK(x) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var NATIVE = false;
    try { NATIVE = !!(window.AndroidBridge && (typeof window.AndroidBridge.listen === 'function' || typeof window.AndroidBridge.startRec === 'function')); } catch (e) { }
    /* 1.10.2 - الزرار بيظهر لو الجسر الأصلي متاح (WebView) أو لو المتصفح بيدعم التعرف */
    var mic = (NATIVE || SR)
      ? '<button id="exmic" class="exmic" type="button">' + '<span class="exmico">' + EXI.mic + '</span><span class="exmict" id="exmict">' + t('اضغط واتكلم', 'Tap and speak') + '</span></button>'
      : '<div class="note" style="text-align:center;margin:2px 0 4px">' + t('دوس على زرار المايك اللي على الكيبورد واتكلم عادي، والكلام هينزل في الخانة اللي تحت.', 'Use the mic button on your keyboard and speak — the words land in the box below.') + '</div>';
    return '<div class="card" style="text-align:center;padding:18px 16px">'
      + '<div style="font-size:15.5px;font-weight:900">' + t('اشرح البند ده بكلامك', 'Explain this clause in your own words') + '</div>'
      + '<div class="sub" style="margin-top:6px;line-height:1.85">' + t('مش مطلوب تحفظ. قول اللي فهمته، وأنا أقولك إيه اللي صح، وإيه اللي ناقص، ونسبة فهمك.', 'No memorising. Say what you understood — I will tell you what is right, what is missing, and your comprehension score.') + '</div>'
      + '<div style="margin-top:14px">' + mic + '</div>'
      + '<div id="exdbg" style="font-size:10.5px;opacity:.42;margin-top:8px;direction:ltr;font-family:monospace"></div>'
      + '</div>'
      + '<div class="card" style="margin-top:12px">'
      + '<textarea id="exta" rows="5" maxlength="900" class="exan" placeholder="' + t('اكتب أو اتكلم هنا…', 'Type or speak here…') + '"></textarea>'
      + '<div class="row" style="justify-content:space-between;margin-top:6px">'
      + '<span class="sub" id="excnt" style="font-size:12px"></span>'
      + '<button class="btn sm" id="exclr" type="button">' + t('امسح', 'Clear') + '</button>'
      + '</div>'
      + '<button class="btn gold-b full" id="exrun" type="button" style="margin-top:10px">' + t('قيّم فهمي', 'Grade my understanding') + '</button>'
      + exLeftNote()
      + '<div id="exmsg" class="sub" style="margin-top:8px;text-align:center;min-height:16px"></div>'
      + '</div>'
      + '<div class="note" style="margin-top:10px">' + t('التقييم ده مساعدة للمذاكرة، والمرجع الرسمي هو المواصفة نفسها.', 'This grading helps you study; the standard itself is the official reference.') + '</div>';
  }

  function EXPL_RESULT(x, r) {
    var sc = (r.score === null || r.score === undefined) ? null : Math.max(0, Math.min(100, r.score));
    var col = sc === null ? 'var(--mu)' : exColor(sc);
    var dial = sc === null
      ? '<div style="font-size:42px;line-height:1.2">🧠</div>'
      : ring(sc / 100, '<div style="text-align:center;line-height:1.05">' + AR(sc) + '<small>%</small></div>', 132);
    return '<div class="card" style="text-align:center;padding:18px 16px">'
      + '<div style="display:flex;justify-content:center">' + dial + '</div>'
      + '<div style="font-weight:900;font-size:17.5px;margin-top:10px;color:' + col + '">' + (sc === null ? t('التقييم جاهز', 'Your result') : exVerdict(sc)) + '</div>'
      + '<div class="sub" style="margin-top:4px">' + t('نسبة فهمك لبند', 'Your understanding of clause') + ' <span style="direction:ltr;display:inline-block">' + x.id + '</span></div>'
      + '</div>'
      + exBlock(t('اللي قلته صح', 'What you got right'), 'var(--em)', r.right, EXI.check)
      + exBlock(t('ناقص', 'Missing'), 'var(--am)', r.missed, EXI.plus)
      + exBlock(t('غلط', 'Wrong'), 'var(--rd)', r.wrong, EXI.x)
      + exBlock(t('كان لازم تقول', 'You should have said'), 'var(--g1)', r.should, EXI.bulb)
      + ((exEmpty(r) && r.raw) ? '<div class="card" style="margin-top:12px"><div class="sub" style="white-space:pre-wrap;line-height:1.85">' + E(r.raw) + '</div></div>' : '')
      + '<div class="sec">' + t('شرحك', 'Your answer') + '</div>'
      + '<div class="card" style="padding:12px 15px"><div class="sub" style="white-space:pre-wrap;line-height:1.85">' + E(r.text || '') + '</div></div>'
      + '<button class="btn gold-b full" id="exagain" type="button" style="margin-top:14px">' + t('جرّب تاني', 'Try again') + '</button>'
      + '<button class="btn full" data-go="/c/' + x.id + '/e" style="margin-top:10px">' + t('ارجع للبند', 'Back to the clause') + '</button>';
  }

  /* ---------- 6. wiring: mic, counter, submit ---------- */
  EXPL.after = function (x) {
    var ta = document.getElementById('exta');
    var mic = document.getElementById('exmic');
    var mt = document.getElementById('exmict');
    var run = document.getElementById('exrun');
    var clr = document.getElementById('exclr');
    var msg = document.getElementById('exmsg');
    var cnt = document.getElementById('excnt');
    var again = document.getElementById('exagain');

    if (again) again.onclick = function () {
      EXDRAFT[x.id] = (exGet(x.id) || {}).text || '';
      exSet(x.id, null);
      rerender();
    };
    var upd = function () {
      if (cnt && ta) cnt.textContent = t('فاضل ' + (900 - ta.value.length) + ' حرف', '' + (900 - ta.value.length) + ' characters left');
    };
    if (ta && EXDRAFT[x.id] && !ta.value) ta.value = EXDRAFT[x.id];
    if (ta && cnt) { ta.addEventListener('input', upd); upd(); }
    if (clr && ta) clr.onclick = function () { ta.value = ''; upd(); ta.focus(); };

    var rec = null;
    var BR = null;
    try { if (window.AndroidBridge && (typeof window.AndroidBridge.listen === 'function' || typeof window.AndroidBridge.startRec === 'function')) BR = window.AndroidBridge; } catch (e) {}
    if (mic && ta && BR) {
      mic.style.display = '';
      /* 1.10.1 - المايك بيفضل شغال: كل جزء جديد بيتضاف على اللي قبله من غير ما نقفل */
      window.qhVoice = function (txt) {
        if (!txt) return;
        var v = String(txt).replace(/\s+/g, ' ').trim();
        if (!v) return;
        ta.value = (ta.value ? (ta.value.replace(/\s+$/, '') + ' ') : '') + v;
        upd();
        if (mt) mt.textContent = t('بيسمع… اضغط الزرار تاني لما تخلص', 'Listening… tap again when you are done');
      };
      /* 1.10.7 - سطر تشخيص صغير: بيقول المسار وصل لفين */
      var dbg = document.getElementById('exdbg');
      var dbgLog = [];
      var DB = function (v) {
        try {
          if (!v) { dbgLog = []; if (dbg) dbg.textContent = ''; return; }
          dbgLog.push(String(v));
          while (dbgLog.length > 4) dbgLog.shift();
          if (dbg) dbg.textContent = dbgLog.join(' · ');
        } catch (e) { }
      };
      DB('');
      var recTimer = null;
      var stopRecTimer = function () { if (recTimer) { try { clearTimeout(recTimer); } catch (e) { } recTimer = null; } };

      /* الجسر بيقول إن التسجيل وقف — الصفحة تسحب الملف بنفسها */
      window.qhAudioStopped = function (size, ms, peak) {
        stopRecTimer();
        DB('stop ' + size + 'B ' + (ms || 0) + 'ms p' + (peak || 0));
        /* 1.12.0 - بوابة الصوت: مش بنبعت حاجة واطية ولا قصيرة، عشان الموديل ميألّفش */
        if (peak && peak < 600) { try { BR.takeAudio(); } catch (e) { } window.qhAudioErr('quiet'); return; }
        if (ms && ms < 800) { try { BR.takeAudio(); } catch (e) { } window.qhAudioErr('short'); return; }
        var raw = '', o = null;
        try { raw = BR.takeAudio(); } catch (e) { raw = ''; }
        try { o = JSON.parse(raw); } catch (e) { o = null; }
        if (!o || !o.b64) { DB('take:' + ((o && o.err) || 'fail')); window.qhAudioErr('read'); return; }
        DB('take ' + (o.size || size) + 'B');
        window.qhAudio(o.b64, o.size || size);
      };

      /* 1.10.6 - تسجيل خام + تفريغ على السيرفر: مش معتمد على خدمة تعرف على الجهاز */
      window.qhAudio = function (b64, size) {
        try { if (mic) mic.classList.remove('on'); } catch (e) { }
        if (!b64 || (size && size < 200)) { DB('tiny ' + size); window.qhAudioErr('empty'); return; }
        if (mt) mt.textContent = t('بيحوّل الكلام لنص…', 'Transcribing…');
        if (msg) msg.textContent = '';
        var dv = (typeof aiDev === 'function' ? aiDev() : '');
        var body = JSON.stringify({ action: 'stt', dev: dv, fp: (typeof aiFP === 'function' ? aiFP() : ''), lang: LANG, mime: 'audio/mp4', audio: b64, b: b64, m: 'audio/mp4' });
        var done = false, watch = null;
        var finish = function (raw, bad) {
          if (done) return;
          done = true;
          if (watch) { try { clearTimeout(watch); } catch (e) { } watch = null; }
          if (bad || raw === null || raw === undefined) { window.qhAudioErr('net'); return; }
          var j = null, rs = String(raw);
          try { j = JSON.parse(rs.replace(/^\s+/, '')); } catch (e) { j = null; }
          if (!j) {
            var p1 = rs.indexOf('{'), p2 = rs.lastIndexOf('}');
            if (p1 >= 0 && p2 > p1) { try { j = JSON.parse(rs.slice(p1, p2 + 1)); } catch (e2) { j = null; } }
          }
          DB('resp ' + String(raw).slice(0, 40));
          if (j && j.ok && j.text) {
            var v = String(j.text).replace(/\s+/g, ' ').trim();
            ta.value = (ta.value ? (ta.value.replace(/\s+$/, '') + ' ') : '') + v;
            upd();
            if (mt) mt.textContent = t('اضغط واتكلم', 'Tap and speak');
            return;
          }
          var rz = (j && j.reason) || 'net';
          window.qhAudioErr(rz === 'bad_action' || rz === 'nokey' || rz === 'app_off' ? 'server' : (rz === 'no_speech' ? 'nospeech' : (rz === 'global_limit' ? 'limit' : 'net')));
        };
        var triedWeb = false;
        var doFetch = function () {
          DB('post(web) ' + Math.round((size || 0) / 1024) + 'KB ' + dv);
          fetch(AIURL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
            .then(function (r) { DB('http ' + r.status); return r.text(); })
            .then(function (raw) { finish(raw, false); })
            .catch(function () { finish(null, true); });
        };
        window.qhSttResp = function (raw) { finish(raw, false); };
        window.qhSttErr = function (e) {
          DB('neterr ' + e);
          if (!done && !triedWeb) { triedWeb = true; doFetch(); return; }
          finish(null, true);
        };
        /* 1.10.9 - البوست من ناحية جافا، ولو فشل نجرّب من المتصفح مرة واحدة */
        if (BR && BR.sttPost) {
          DB('post ' + Math.round((size || 0) / 1024) + 'KB ' + dv);
          watch = setTimeout(function () { DB('timeout'); finish(null, true); }, 90000);
          try { BR.sttPost(body); } catch (e) { DB('throw'); window.qhSttErr('js'); }
          return;
        }
        DB('nobridge');
        watch = setTimeout(function () { DB('timeout'); finish(null, true); }, 90000);
        doFetch();
      };
      window.qhAudioErr = function (kind) {
        stopRecTimer();
        DB('err ' + (kind || 'none'));
        try { if (mic) mic.classList.remove('on'); } catch (e) { }
        if (mt) mt.textContent = t('اضغط واتكلم', 'Tap and speak');
        if (!msg) return;
        if (kind === 'quiet') msg.textContent = t('الصوت واطي — قرّب المايك من بقك وجرّب تاني.', 'The recording is too quiet - bring the phone closer and try again.');
        else if (kind === 'short') msg.textContent = t('التسجيل قصير — دوس المايك واتكلم جملة كاملة.', 'Too short - tap the mic and speak a full sentence.');
        else if (kind === 'nospeech') msg.textContent = t('مسجلتش كلام واضح — جرّب تاني أو اكتب بالكيبورد.', 'No clear speech in the recording - try again or type your answer.');
        else if (kind === 'limit') msg.textContent = t('حد الصوت اليومي خلص — اكتب إجابتك بالكيبورد.', 'Today\'s voice limit is used up - type your answer.');
        else if (kind === 'empty') msg.textContent = t('مسجلتش صوت — اتكلم أقرب للمايك وجرّب تاني.', 'Nothing was recorded - speak closer to the mic and try again.');
        else if (kind === 'server') msg.textContent = t('تحويل الصوت مش متاح دلوقتي — اكتب إجابتك بالكيبورد.', 'Voice transcription is not available right now - type your answer.');
        else if (kind) msg.textContent = t('مش قادر أحوّل الصوت — اكتب إجابتك بالكيبورد.', 'Could not transcribe - type your answer.');
      };

      window.qhVoiceState = function (on) {
        try { if (on) mic.classList.add('on'); else mic.classList.remove('on'); } catch (e) { }
        if (mt) mt.textContent = on ? t('بيسمع… اضغط الزرار تاني لما تخلص', 'Listening… tap again when you are done') : t('اضغط واتكلم', 'Tap and speak');
      };
      window.qhVoiceErr = function (m) {
        try { mic.classList.remove('on'); } catch (e) {}
        if (mt) mt.textContent = t('اضغط واتكلم', 'Tap and speak');
        if (msg) {
          msg.textContent = m || t('المايك مش متاح دلوقتي. اكتب إجابتك.', 'Mic is not available. Type your answer.');
          /* 1.10.2 - لو المشكلة إذن، لازم طريق واضح للإعدادات */
          try {
            if (m && /إذن|المايك|الميكروفون|permission|mic/i.test(m) && BR && BR.openAppSettings) {
              var b = document.createElement('button');
              b.className = 'btn sm';
              b.style.marginTop = '8px';
              b.textContent = t('افتح إعدادات التطبيق', 'Open app settings');
              b.onclick = function () { try { BR.openAppSettings(); } catch (e) { } };
              msg.appendChild(document.createElement('br'));
              msg.appendChild(b);
            }
          } catch (e) { }
        }
      };
      mic.onclick = function () {
        var on = false;
        try { on = mic.classList.contains('on'); } catch (e) { }
        if (on) {
          if (BR && BR.stopRec && BR.isRecording) {
            var wasRec = false;
            try { wasRec = !!BR.isRecording(); } catch (e) { }
            if (wasRec) {
              try { mic.classList.remove('on'); } catch (e) { }
              try { BR.stopRec(false); } catch (e) { }
              if (mt) mt.textContent = t('بيحوّل الكلام لنص…', 'Transcribing…');
              DB('stopping');
              return;
            }
          }
          try { if (BR.stopListen) BR.stopListen(); } catch (e) { }
          try { mic.classList.remove('on'); } catch (e) { }
          if (mt) mt.textContent = t('اضغط واتكلم', 'Tap and speak');
          return;
        }
        /* 1.10.6 - لو الجسر بيدعم التسجيل الخام، نستخدمه (مش محتاج خدمة تعرف على الجهاز) */
        if (BR && BR.startRec) {
          var st = 2;
          try { st = BR.startRec(); } catch (e) { st = 2; }
          DB('start ' + st);
          if (st === 0) {
            try { mic.classList.add('on'); } catch (e) { }
            if (mt) mt.textContent = t('بيسجل… اضغط تاني لما تخلص', 'Recording… tap again when you are done');
            if (msg) msg.textContent = '';
            stopRecTimer();
            recTimer = setTimeout(function () {
              try { if (BR.isRecording && BR.isRecording()) { mic.classList.remove('on'); BR.stopRec(false); if (mt) mt.textContent = t('بيحوّل الكلام لنص…', 'Transcribing…'); } } catch (e) { }
            }, 90000);
            return;
          }
          if (st === 1) { window.qhVoiceErr(t('محتاج إذن الميكروفون — ادوس «افتح إعدادات التطبيق» واسمح بالمايك.', 'Microphone permission needed - open app settings and allow the mic.')); return; }
        }
        try { mic.classList.add('on'); } catch (e) {}
        if (mt) mt.textContent = t('بيسمع… اتكلم', 'Listening… speak');
        try { BR.listen(); } catch (e) { window.qhVoiceErr(t('المايك مش متاح دلوقتي. اكتب إجابتك.', 'Mic is not available. Type your answer.')); }
      };
    } else if (mic && ta) {
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        mic.style.display = 'none';
      } else {
        var on = false, base = '';
        mic.onclick = function () {
          if (on) { try { rec && rec.stop(); } catch (e) {} return; }
          try {
            rec = new SR();
            rec.lang = LANG === 'en' ? 'en-US' : 'ar-EG';
            rec.continuous = true;
            rec.interimResults = true;
            rec.maxAlternatives = 1;
            base = ta.value ? (ta.value.replace(/\s+$/, '') + ' ') : '';
            rec.onstart = function () { on = true; mic.classList.add('on'); if (mt) mt.textContent = t('بيسمع… اضغط تاني لما تخلص', 'Listening… tap again when done'); };
            rec.onresult = function (ev) {
              var fin = '', itr = '';
              for (var i = ev.resultIndex; i < ev.results.length; i++) {
                var rr = ev.results[i];
                if (rr.isFinal) fin += rr[0].transcript + ' ';
                else itr += rr[0].transcript;
              }
              if (fin) { base += fin; ta.value = base; upd(); }
              if (mt) mt.textContent = itr ? (t('بيسمع… ', 'Listening… ') + itr) : t('بيسمع…', 'Listening…');
            };
            rec.onerror = function (e) {
              on = false; mic.classList.remove('on');
              if (mt) mt.textContent = t('اضغط واتكلم', 'Tap and speak');
              if (msg) msg.textContent = (e && e.error === 'not-allowed')
                ? t('لازم تسمح للميكروفون. أو اكتب إجابتك عادي.', 'Allow the microphone, or just type your answer.')
                : t('المايك مش متاح دلوقتي. اكتب إجابتك أو استخدم مايك الكيبورد.', 'Mic is not available now. Type, or use the keyboard mic.');
            };
            rec.onend = function () { on = false; mic.classList.remove('on'); if (mt) mt.textContent = t('اضغط واتكلم', 'Tap and speak'); };
            rec.start();
          } catch (e) {
            if (msg) msg.textContent = t('المايك مش متاح دلوقتي. اكتب إجابتك.', 'Mic is not available. Type your answer.');
          }
        };
      }
    }

    var submit = function () {
      if (!ta || !run) return;
      try { if (BR && BR.stopRec) BR.stopRec(true); } catch (e) { }
      try { if (BR && BR.stopListen) BR.stopListen(); } catch (e) { }
      try { if (mic) mic.classList.remove('on'); } catch (e) { }
      var ans = (ta.value || '').trim();
      if (ans.length < 20) { if (msg) msg.textContent = t('اكتب أو قول ٢٠ حرف على الأقل عن البند.', 'Write or say at least 20 characters about the clause.'); return; }
      if (!aiReady()) { if (msg) msg.textContent = aiMsg('nokey'); return; }
      if (!navigator.onLine) { if (msg) msg.textContent = aiNet(); return; }
      if (exFreeLeft() === 0) {
        if (msg) msg.innerHTML = '<span data-go="/full" style="text-decoration:underline;font-weight:800">' + t('خلصت الـ٣ محاولات المجانية. النسخة الكاملة بتفتحها من غير حدود', 'Your 3 free tries are used up. The full version opens it without limits') + '</span>';
        return;
      }
      run.disabled = true;
      var old = run.textContent;
      run.textContent = t('بيقيّم…', 'Grading…');
      if (msg) msg.textContent = '';
      aiJSONP({ action: 'ask', dev: aiDev(), fp: aiFP(), lang: LANG, q: exPrompt(x, ans) }).then(function (d) {
        if (d && d.ok) {
          var p = exParse(d.text);
          p.text = ans; p.at = Date.now();
          EXDRAFT[x.id] = ans;
          exFreeBump();
          exSet(x.id, p);
          rerender();
          return;
        }
        var k = d && d.reason;
        if (msg) {
          if (k === 'free_limit') msg.innerHTML = '<span data-go="/full" style="text-decoration:underline;font-weight:800">' + t('خلصت محاولاتك المجانية. افتح النسخة الكاملة', 'Free tries are used up. Open the full version') + '</span>';
          else msg.textContent = aiMsg(k);
        }
        run.disabled = false; run.textContent = old;
      }).catch(function () {
        if (msg) msg.textContent = aiNet();
        run.disabled = false; run.textContent = old;
      });
    };
    if (run) run.onclick = submit;
    if (ta) ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submit(); } });
  };

  /* ---------- 7. hooks into the app shell ---------- */
  function exAddTab(x) {
    var tabs = document.querySelector('.view .tabs');
    if (!tabs) return;
    if (tabs.querySelector('[data-extab]') || tabs.querySelector('[data-go$="/y"]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-extab', '1');
    b.setAttribute('data-go', '/c/' + x.id + '/y');
    b.textContent = t('اشرح', 'Explain');
    if (SES && SES.h && SES.h[2] === 'y') b.className = 'on';
    if (tabs.children.length > 1) tabs.insertBefore(b, tabs.children[1]);
    else tabs.appendChild(b);
    try {
      var act = tabs.querySelector('.on');
      if (act) act.scrollIntoView({ inline: 'center', block: 'nearest' });
    } catch (e) {}
  }

  function exAddIdeaBtn(x) {
    var view = document.querySelector('.view');
    if (!view || view.querySelector('[data-exgo]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn full';
    b.style.marginTop = '10px';
    b.setAttribute('data-exgo', '1');
    b.setAttribute('data-go', '/c/' + x.id + '/y');
    b.textContent = t('اشرح وأنا أقيّمك', 'Explain and I will grade you');
    var anchor = view.querySelector('[data-read]');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor.nextSibling);
    else view.appendChild(b);
  }

  function exRenderFallback(x) {
    var view = document.querySelector('.view');
    if (!view) return;
    if (document.getElementById('exta') || document.getElementById('exagain')) return;
    var tabs = view.querySelector('.tabs');
    if (!tabs) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = EXPL(x);
    tabs.parentNode.insertBefore(wrap, tabs.nextSibling);
  }

  injectCSS();
  window.EXPL = EXPL;

  try {
    var prev = Entry.after;
    Entry.after = function (h) {
      try { prev && prev(h); } catch (e) {}
      try {
        if (!h) return;
        var x = byId(h[1]);
        if (!x) return;
        var tab = h[2] || 'e';
        exAddTab(x);
        if (tab === 'y') { exRenderFallback(x); EXPL.after(x); }
        else if (tab === 'e') { exAddIdeaBtn(x); }
      } catch (e) {}
    };
  } catch (e) {
    if (window.console && console.warn) console.warn('qh-explain: hook failed', e);
  }

  /* the app renders once before this file loads: redraw if we were opened straight on a clause */
  try {
    var hh = (window.SES && SES.h) || [];
    if (hh[0] === 'c' && byId(hh[1]) && (hh[2] === 'y' || hh[2] === 'e')) rerender();
  } catch (e) {}
})();
