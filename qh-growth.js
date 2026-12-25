/*!
 * Quality Hub — ملف مستقل: qh-growth.js
 * الفيتشرين 47 (برنامج المدربين بنسبة) و 48 (برنامج الإحالة).
 * محتاج سطر واحد بس في route map (مكتوب في التقرير) + سطر الـ<script> بتاع الملف ده.
 * كل حاجة تانية جوه الملف: الشاشات، الستايل، وحقن خانة «كود صديق» في شاشة التفعيل.
 * لا بيلمس الشيت ولا بيدفع فلوس ولا بيعمل خصم تلقائي.
 */
(function () {
  'use strict';
  if (window.QHG && window.QHG.v) return;
  var QHG = window.QHG = { v: 1 };

  /* ---------- مساعدات ---------- */
  function T(ar, en) { try { return (typeof t === 'function') ? t(ar, en) : ar; } catch (e) { return ar; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function dev() { try { return String(devId() || ''); } catch (e) { return ''; } }
  function refCode() { return 'R-' + dev().replace(/^QH-/, ''); }
  function shareHref() {
    var txt = T('جرّب Quality Hub — تطبيق مذاكرة ISO 9001 بالعربي، وفيه امتحان نهائي وشهادة. كودي: ',
                'Try Quality Hub — the ISO 9001 study app with a final exam and a certificate. My code: ') + refCode();
    return 'https://wa.me/?text=' + encodeURIComponent(txt);
  }
  function isPro() { try { return typeof proOn === 'function' && proOn(); } catch (e) { return false; } }

  /* ---------- ستايل (أسماء مبدوءة بـqhg- عشان متتعارضش) ---------- */
  (function () {
    if (document.getElementById('qhg-style')) return;
    var css = ''
      + '.qhg-rfc{direction:ltr;text-align:center;font-weight:900;font-size:25px;letter-spacing:3px;margin:10px 0 8px;padding:13px 10px;border-radius:16px;border:1px dashed var(--bd);background:var(--soft2)}'
      + '.qhg-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:9px;margin-top:4px}'
      + '.qhg-box{padding:11px 6px;border-radius:16px;border:1px solid var(--bd);background:var(--soft2);text-align:center}'
      + '.qhg-box b{display:block;font-size:20px;font-weight:900;margin-bottom:2px}'
      + '.qhg-box small{display:block;font-size:11px;line-height:1.5;opacity:.75}'
      + '.qhg-step{display:flex;gap:10px;align-items:flex-start;margin-bottom:12px}'
      + '.qhg-step i{flex:0 0 26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;font-style:normal;background:var(--soft2);border:1px solid var(--bd)}'
      + '.qhg-step div{flex:1;line-height:1.75}';
    var s = document.createElement('style'); s.id = 'qhg-style'; s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  })();

  /* ---------- كارت الإحالة (بيظهر جوه شاشة النسخة الكاملة للمدفوع) ---------- */
  function InviteCard() {
    return '<div class="card" style="border-color:rgba(232,135,58,.45)">'
      + '<div class="pill">' + T('كود الإحالة', 'Referral') + '</div>'
      + '<div style="font-weight:900;font-size:16px;margin-top:12px">' + T('كودك اللي بتشير بيه', 'Your referral code') + '</div>'
      + '<div class="qhg-rfc">' + esc(refCode()) + '</div>'
      + '<div class="sub">' + T('صاحبك يكتبه في شاشة التفعيل تحت «كود صديق»، والتفعيل بتاعه بيتحسبلك.', 'Your friend types it on the activation screen under “Friend code”, and their activation is credited to you.') + '</div>'
      + '<a class="btn gold-b full" style="display:block;text-align:center;margin-top:12px;text-decoration:none" href="' + shareHref() + '">' + T('شارك على واتساب', 'Share on WhatsApp') + '</a>'
      + '<button class="btn full" data-go="/invite" style="margin-top:8px">' + T('التفاصيل والمكافآت', 'Details and rewards') + '</button>'
      + '</div>';
  }

  /* ---------- شاشة /invite ---------- */
  function Invite() {
    return hdr('/full', T('كود الإحالة', 'Invite'))
      + '<div class="hero"><h1 class="gold" style="font-size:26px;margin:0">' + T('اجلب صاحبك', 'Bring a friend') + '</h1>'
      + '<div class="sub" style="margin-top:8px">' + T('ابعت كودك، وهو يكتبه وهو بيفعّل. كل واحد بيدخل بكوده — ومحدش بيشوف بيانات حد.', 'Send your code and your friend types it when activating. Everyone enters with their own code, and nobody sees anyone else’s data.') + '</div></div>'
      + '<div class="card" style="text-align:center"><div class="pill ok">' + T('كودك', 'Your code') + '</div>'
      + '<div class="qhg-rfc">' + esc(refCode()) + '</div>'
      + '<button class="btn full" id="qhg-copy" style="margin-top:4px">' + T('انسخ الكود', 'Copy the code') + '</button>'
      + '<a class="btn gold-b full" style="display:block;text-align:center;margin-top:8px;text-decoration:none" href="' + shareHref() + '">' + T('شارك على واتساب', 'Share on WhatsApp') + '</a>'
      + '<div id="qhg-copymsg" class="sub" style="margin-top:8px;min-height:16px"></div></div>'
      + '<div class="card"><div style="font-weight:900;margin-bottom:10px">' + T('اللي اشترك بكودك', 'Signed up with your code') + '</div>'
      + '<div class="qhg-grid"><div class="qhg-box"><b class="gold" id="qhg-refn">—</b><small>' + T('تفعيل بكودك', 'Activations') + '</small></div>'
      + '<div class="qhg-box"><b class="gold" style="font-size:15px">' + T('تُتفق', 'Agreed') + '</b><small>' + T('المكافأة', 'The reward') + '</small></div></div>'
      + '<div class="sub" style="margin-top:10px">' + T('العدد بيتحدّث من السيرفر لما النت يكون موجود.', 'The count updates from the server when you are online.') + '</div></div>'
      + '<div class="card"><div style="font-weight:900;margin-bottom:12px">' + T('بيشتغل إزاي', 'How it works') + '</div>'
      + '<div class="qhg-step"><i>1</i><div>' + T('ابعت كودك لصاحبك على واتساب.', 'Send your code to a friend on WhatsApp.') + '</div></div>'
      + '<div class="qhg-step"><i>2</i><div>' + T('هو يفتح «النسخة الكاملة» ويكتب الكود في خانة «كود صديق» مع كود التفعيل بتاعه.', 'They open “Full version” and type your code in the “Friend code” box along with their activation code.') + '</div></div>'
      + '<div class="qhg-step"><i>3</i><div>' + T('أول ما التفعيل يتم، بيتسجل باسمك، والمكافأة تتحسب بعد كده.', 'As soon as their activation goes through it is recorded against your code, and the reward is settled after that.') + '</div></div></div>'
      + '<div class="note">' + T('مفيش خصم ولا كاش بيتحسب لوحده. الإحالة بتتسجل بس، والمكافأة بتتفق عليها معانا وتتصرف يدوي.', 'Nothing is discounted or paid automatically. Referrals are only recorded; the reward is agreed with us and paid by hand.') + '</div>';
  }
  Invite.after = function () {
    var b = document.getElementById('qhg-copy');
    if (b) b.onclick = function () {
      var m = document.getElementById('qhg-copymsg');
      try {
        navigator.clipboard.writeText(refCode()).then(function () { if (m) m.textContent = T('اتنسخ', 'Copied'); },
          function () { if (m) m.textContent = T('الكود: ', 'Code: ') + refCode(); });
      } catch (e) { if (m) m.textContent = T('الكود: ', 'Code: ') + refCode(); }
    };
    try {
      codeSvc({ action: 'ref', ref: refCode() }).then(function (d) {
        var e = document.getElementById('qhg-refn');
        if (e && d && d.ok && typeof d.n === 'number') e.textContent = d.n;
      }).catch(function () { });
    } catch (e) { }
  };

  /* ---------- شاشة /trainer ---------- */
  function Trainer() {
    return hdr('/full', T('لوحة المدرب', 'Trainer'))
      + '<div class="hero"><h1 class="gold" style="font-size:26px;margin:0">' + T('لوحة المدرب', 'Trainer') + '</h1>'
      + '<div class="sub" style="margin-top:8px">' + T('كل كود بيبيع بيه المدرب بيبدأ بحرف T وبعده اسمه. اللوحة بتوريه مبيعاته ونسبته.', 'Every code a trainer sells starts with T and then their name. This screen shows a trainer their sales and their share.') + '</div></div>'
      + '<div class="card"><div style="font-weight:800;margin-bottom:10px">' + T('كود المدرب', 'Trainer code') + '</div>'
      + '<input id="qhg-tr" autocomplete="off" spellcheck="false" placeholder="T-AHMED-01" style="width:100%;padding:13px 14px;border-radius:14px;border:1px solid var(--bd);background:var(--soft2);color:var(--tx);font:inherit;font-weight:800;text-align:center;letter-spacing:2px;direction:ltr">'
      + '<button class="btn gold-b full" id="qhg-trgo" style="margin-top:10px">' + T('اعرض', 'Show') + '</button>'
      + '<div id="qhg-trmsg" class="sub" style="margin-top:10px;text-align:center;min-height:18px"></div></div>'
      + '<div id="qhg-trres"></div>'
      + '<div class="note">' + T('الأرقام بتيجي من شيت الأكواد: كل كود متسجل على جهاز ومفعّل بيتحسب للمدرب صاحبه. النسبة بتتصرف يدوي كل شهر.', 'The numbers come from the codes sheet: every code that is linked to a device and active counts for the trainer who owns it. The share is paid by hand each month.') + '</div>';
  }
  Trainer.after = function () {
    var b = document.getElementById('qhg-trgo');
    if (!b) return;
    var say = function (x) { var e = document.getElementById('qhg-trmsg'); if (e) e.textContent = x; };
    b.onclick = function () {
      var inp = document.getElementById('qhg-tr');
      var c = String((inp && inp.value) || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
      if (!c) { say(T('اكتب كود المدرب.', 'Enter the trainer code.')); return; }
      b.disabled = true; say(T('بنجيب الأرقام…', 'Fetching…'));
      Promise.resolve(codeSvc({ action: 'trainer', code: c })).then(function (d) {
        b.disabled = false;
        if (!d || !d.ok) {
          say(d && d.reason === 'notrainer' ? T('الكود ده مش متسجل كمدرب.', 'That code is not a registered trainer.') : T('محتاج نت عشان نجيب الأرقام.', 'This needs internet to fetch the numbers.'));
          return;
        }
        say('');
        var n = +d.n || 0, com = +d.com || 0, due = +d.due || 0;
        var box = document.getElementById('qhg-trres');
        if (!box) return;
        box.innerHTML = '<div class="card" style="border-color:rgba(232,135,58,.45)"><div class="pill">' + esc(d.name || c) + '</div>'
          + '<div class="qhg-grid" style="grid-template-columns:repeat(3,1fr);margin-top:12px">'
          + '<div class="qhg-box"><b class="gold">' + n + '</b><small>' + T('كود مفعّل', 'Activated') + '</small></div>'
          + '<div class="qhg-box"><b class="gold">' + com + '</b><small>' + T('نسبة الكود (ج.م)', 'Per code (EGP)') + '</small></div>'
          + '<div class="qhg-box"><b class="gold">' + due + '</b><small>' + T('المستحق (ج.م)', 'Due (EGP)') + '</small></div></div>'
          + '<div class="sub" style="margin-top:10px">' + T('المستحق = عدد الأكواد المفعّلة × نسبة الكود.', 'Due = activated codes × the per-code share.') + '</div></div>';
      }).catch(function () { b.disabled = false; say(T('محتاج نت عشان نجيب الأرقام.', 'This needs internet to fetch the numbers.')); });
    };
  };

  QHG.Invite = Invite;
  QHG.Trainer = Trainer;

  /* ---------- حقن خانة «كود صديق» + كارت الإحالة جوه شاشة النسخة الكاملة ---------- */
  function growthFullAfter() {
    try {
      var fcode = document.getElementById('fcode');
      if (fcode && !document.getElementById('qhg-fref')) {
        var card = fcode.closest('.card'), btn = document.getElementById('fact');
        if (card && btn && btn.parentNode === card) {
          var w = document.createElement('div');
          w.innerHTML = '<div style="margin-top:14px;font-weight:800;font-size:13px">' + T('كود صديق (اختياري)', 'Friend code (optional)') + '</div>'
            + '<input id="qhg-fref" autocomplete="off" spellcheck="false" placeholder="R-XXXX-XXXX" style="width:100%;padding:12px 14px;border-radius:14px;border:1px solid var(--bd);background:var(--soft2);color:var(--tx);font:inherit;font-weight:800;text-align:center;letter-spacing:2px;direction:ltr;margin-top:6px">'
            + '<div class="sub" style="margin-top:6px">' + T('لو حد عرّفك على التطبيق اكتب كوده هنا، وهيتحسبله.', 'If someone pointed you here, put their code so they get the credit.') + '</div>';
          card.insertBefore(w, btn);
          // خلي رسالة واتساب تودّي كود الصديق كمان (بيشتغل حتى قبل تحديث السكريبت)
          var wa = document.querySelector('#app a[href^="https://wa.me/"]');
          var inp = document.getElementById('qhg-fref');
          if (wa && inp) {
            var base = wa.getAttribute('href');
            var sync = function () {
              var v = String(inp.value || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
              wa.setAttribute('href', v ? base + '%0A' + encodeURIComponent(T('كود صديقي: ', 'My friend code: ') + v) : base);
            };
            inp.addEventListener('input', sync); inp.addEventListener('change', sync); sync();
          }
        }
      }
      if (isPro() && !document.getElementById('qhg-refcard')) {
        var view = document.querySelector('#app .view');
        if (view) {
          var d = document.createElement('div'); d.id = 'qhg-refcard'; d.innerHTML = InviteCard();
          var note = view.querySelector('.note');
          if (note && note.parentNode) note.parentNode.insertBefore(d, note); else view.appendChild(d);
        }
      }
    } catch (e) { }
  }

  try {
    if (typeof Full === 'function') {
      var prev = Full.after;
      Full.after = function () {
        if (typeof prev === 'function') { try { prev.apply(this, arguments); } catch (e) { } }
        growthFullAfter();
      };
    }
  } catch (e) { }

  /* ---------- التفعيل بياخد كود الصديق معاه ---------- */
  /* لو الصفحة اتفتحت على لينك مباشر لشاشة من شاشتينا، ارسمها بعد ما الملف يتحمّل */
  try {
    var hv = String(location.hash || '').replace(/^#\/?/, '').split('/')[0];
    if ((hv === 'invite' || hv === 'trainer') && !document.querySelector('#app .view')) setTimeout(function () { try { route(); } catch (e) { } }, 0);
  } catch (e) { }

  try {
    if (typeof codeSvc === 'function') {
      var svc = codeSvc;
      codeSvc = function (p) {
        try {
          if (p && p.action === 'redeem' && !p.ref) {
            var el = document.getElementById('qhg-fref');
            if (el) {
              var v = String(el.value || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
              if (v) p.ref = v;
            }
          }
        } catch (e) { }
        return svc(p);
      };
    }
  } catch (e) { }
})();
