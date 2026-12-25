/* =========================================================================
   Quality Hub — «لعبة المصنع» (Your Plant) · factory simulation, idea #40
   Self-contained add-on. No app globals used: own storage, own strings,
   own header. Needs only: a route entry  game:Game  and this script tag.
   Offline. No AI, no network, no Sheet.
   build 2026-12-22b — option order shuffled per question per run (balanced).
   ========================================================================= */
(function(){
'use strict';
var FGKEY='qhg1', FGMEM=null, FGCSS=false;
function fgLoad(){var a=null,b=null;
 try{a=JSON.parse(localStorage.getItem(FGKEY)||'null')}catch(e){}
 try{if(window.ISOSTORE){var all=JSON.parse(ISOSTORE.get()||'{}')||{};b=all[FGKEY]||null}}catch(e){}
 if(a&&b)return ((b.at||0)>(a.at||0))?b:a;
 return a||b||{}}
function fgSave(o){var d=(o===undefined?FG:o);d.at=Date.now();FGMEM=d;
 try{localStorage.setItem(FGKEY,JSON.stringify(d))}catch(e){}
 try{if(window.ISOSTORE){var all=JSON.parse(ISOSTORE.get()||'{}')||{};all[FGKEY]=d;ISOSTORE.set(JSON.stringify(all))}}catch(e){}}
var FG=fgLoad();
/* keep our key alive when the app rewrites its own blob */
try{if(window.ISOSTORE&&!ISOSTORE.__fgw){var _s=ISOSTORE.set.bind(ISOSTORE);
 ISOSTORE.set=function(j){try{if(FGMEM){var o=JSON.parse(j)||{};o[FGKEY]=FGMEM;j=JSON.stringify(o)}}catch(e){};return _s(j)};
 ISOSTORE.__fgw=1}}catch(e){}
var isEn=function(){return document.documentElement.lang==='en'};
var t=function(a,e){return isEn()?e:a};
var E=function(s){return String(s).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})};
var AR=function(n){return isEn()?String(n):String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})};
function fgHdr(back,title){
 var dk=document.documentElement.classList.contains('dk'), en=isEn();
 return '<div class="top">'+(back
   ?'<button class="back" data-go="'+back+'" aria-label="رجوع">'+(en?'←':'→')+'</button>'
   :'<button type="button" class="brand" data-go="/about" aria-label="About"><span class="logo" aria-hidden="true">QH</span><span class="brand-copy"><span>Quality Hub</span><span class="aboutchip">'+t('عن التطبيق','About')+' ‹</span></span></button>')
  +(title?'<div style="font-weight:800;font-size:15px">'+title+'</div>':'')
  +'<div class="langbox"><button class="langb" data-theme>'+(dk?'☀️':'🌙')+'</button><button class="langb" data-lang>'+(en?'عربي':'EN')+'</button></div></div>'}
function fgCSS(){
 if(FGCSS||document.getElementById('fgcss'))return;FGCSS=true;
 var st=document.createElement('style');st.id='fgcss';st.textContent=FG_CSS;
 (document.head||document.documentElement).appendChild(st);
}
var FG_CSS="\n/* ===== factory game (\"مصنعك\") ===== */\n.fgbar{height:9px;border-radius:9px;background:var(--soft2);overflow:hidden}\n.fgbar>i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--acc2),var(--acc));animation:fgfill .8s cubic-bezier(.2,.8,.2,1) both}\n@keyframes fgfill{from{width:0}}\n.fgm{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}\n.fgm>div{background:var(--soft2);border:1px solid var(--bd);border-radius:14px;padding:8px 10px}\n.fgm b{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11.5px;font-weight:800;margin-bottom:5px}\n.fgm b span{color:var(--mu);direction:ltr;font-variant-numeric:tabular-nums}\n.fgtag{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:900;padding:2px 9px;border-radius:99px;background:var(--soft);color:var(--acc);border:1px solid var(--bd);direction:ltr;letter-spacing:.3px}\nhtml.en #fgopts .opt{text-align:left}\n.fgsit{font-size:15.5px;line-height:1.9;margin:10px 0 14px}\n.fgfb{margin-top:4px;padding:13px 14px;border-radius:16px;border:1px solid var(--bd);background:var(--soft2);font-size:14px;line-height:1.85;animation:rise .45s both}\n.fgfb.good{border-color:rgba(31,157,107,.45);background:rgba(31,157,107,.10)}\n.fgfb.bad{border-color:rgba(214,69,69,.45);background:rgba(214,69,69,.08)}\n.fgd{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}\n.fgd i{font-style:normal;font-size:11.5px;font-weight:900;padding:2px 8px;border-radius:99px;background:var(--card);border:1px solid var(--bd);direction:ltr}\n.fgd i.up{color:var(--em);border-color:rgba(31,157,107,.4)}\n.fgd i.dn{color:var(--rd);border-color:rgba(214,69,69,.4)}\n.fgscore{font-size:54px;font-weight:900;line-height:1;direction:ltr;letter-spacing:-2px;font-variant-numeric:tabular-nums}\n.fgstars{font-size:20px;letter-spacing:3px}\n.fgrev{border-inline-start:3px solid var(--rd);padding:10px 12px;margin:10px 0 0;border-radius:12px;background:var(--soft2);font-size:13.5px;line-height:1.8}\n.fgrev b{display:block;margin-bottom:2px;font-size:13.5px}\n.fgrev .fgok{display:block;margin-top:5px;color:var(--em);font-weight:800}\n.fgrow{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--bd);font-size:13.5px}\n.fgrow:last-child{border-bottom:0}\n.fgrow b{flex:0 0 30px;font-size:18px;text-align:center}\n.fgrow span{flex:1}\n.fgrow i{font-style:normal;color:var(--mu);font-size:12px;direction:ltr}\n.fgnew{font-size:10px;font-weight:900;padding:1px 7px;border-radius:99px;background:var(--acc2);color:#fff;letter-spacing:.5px}\n";
const FG_RUN=10;
const FG_AX=[['الجودة','Quality'],['الامتثال','Compliance'],['التكلفة','Cost'],['الثقة','Trust']];
const FG_TAG={gmp:['تصنيع','Manufacturing'],ghp:['نظافة','Hygiene'],gsp:['تخزين','Storage']};
/* d = [quality, compliance, cost, trust] — كل الأرقام: الأعلى أحسن */
const FGD=[
{k:'gmp',n:['ملصق بتاريخ قديم','Old date label'],
 s:['خط التعبئة وقف فجأة: عبوة طلعت بملصق تاريخ إنتاج قديم، والوردية مستعجلة تخلّص طلبية كبيرة.',
    'The filling line stopped: a bottle came out with an old production-date label, and the shift is rushing a big order.'],
 o:[
 {t:['توقف الخط، تعزل العبوة والدفعة اللي قبلها، وتفتح تقرير عدم مطابقة.',
     'Stop the line, segregate the bottle and the batch before it, and open a non-conformity report.'],
  d:[8,9,-8,3],ok:1,f:['ده الصح: أي حاجة مش مطابقة تتعزل قبل ما يتقرر مصيرها. الملصق الغلط ممكن يخلّي المنتج يتباع بتاريخ ميت. (GMP · 8.7)',
     'Right: anything non-conforming gets segregated before a disposition is decided. A wrong date can put a dead-dated product on a shelf. (GMP · 8.7)']},
 {t:['تشيل الملصق الغلط وتكمّل التعبئة عادي.','Peel off the wrong label and keep filling.'],
  d:[-9,-11,6,-4],f:['ده إخفاء لعدم مطابقة: المشكلة بتتدفن، ونفس الخطأ بيكرر على الدفعة كلها.',
     'That hides a non-conformity: the problem gets buried and the same error repeats across the batch.']},
 {t:['تسيبها للمشرف يقرر، والوردية تكمّل.','Leave it to the supervisor to decide and keep running.'],
  d:[-3,-4,3,-1],f:['القرار لازم يبقى مكتوب وموثّق، وإلا مفيش دليل إن المشكلة اتعالجت.',
     'The decision needs to be written and recorded, or there is no evidence the problem was handled.']}
 ]},
{k:'ghp',n:['إيدين من غير غسل','Unwashed hands'],
 s:['عامل رجع لخط التعبئة بعد دورة المياه من غير ما يغسل إيديه، وقدامه عبوة مفتوحة.',
    'A worker came back to the filling line from the toilet without washing his hands, with an open bottle in front of him.'],
 o:[
 {t:['توقفه، يغسل إيديه بالمطهر ويرجع، وتسجل الحادثة وتعيد تدريبه.',
     'Stop him, have him wash and sanitise, log the incident and retrain him.'],
  d:[7,9,-6,2],ok:1,f:['الإيدين أكبر ناقل للتلوث الميكروبي على خط التعبئة. وقفة دقيقتين أرخص بكتير من سحب دفعة كاملة. (GHP)',
     'Hands are the biggest carrier of microbial contamination on a filling line. Two minutes of downtime is far cheaper than a full recall. (GHP)']},
 {t:['تنبهه بصوت واطي وتكمّل.','Mutter a warning and keep going.'],
  d:[-2,-4,1,-1],f:['تنبيه شفهي من غير تسجيل مش هيمنع التكرار، ومش هيفيدك لو حد سأل عن الدليل.',
     'A quiet warning with no record will not stop a repeat and gives you no evidence later.']},
 {t:['تسكت عشان الإنتاج ما يتعطلش.','Say nothing so production is not disrupted.'],
  d:[-10,-12,5,-6],f:['ده أرخص قرار النهاردة وأغلى قرار الشهر الجاي: تلوث ميكروبي في منتج بياخده أطفال.',
     'Cheapest decision today, most expensive next month: microbial contamination in a product children drink.']}
 ]},
{k:'gsp',n:['سلسلة تبريد مكسورة','Cold chain broken'],
 s:['شحنة خامة وصلت ودرجة حرارة العربية ١٢° بدل ٤°، والسواق مستعجل يمشي.',
    'An incoming material arrived with the truck at 12°C instead of 4°C, and the driver wants to leave.'],
 o:[
 {t:['ترفض الاستلام أو تعزلها في منطقة حجز، وتبلغ الجودة وتاخد قرار موثّق مع المورد.',
     'Reject it or put it in a quarantine area, tell quality, and take a documented decision with the supplier.'],
  d:[8,9,-7,2],ok:1,f:['سلسلة التبريد لو اتكسرت الخامة مش زي ما كانت، حتى لو الشكل سليم. القرار لازم يبقى مكتوب. (GSP)',
     'Once the cold chain breaks the material is not the same, even if it looks fine. The decision must be written down. (GSP)']},
 {t:['تستلم وتكتب ملاحظة على الورق.','Accept it and write a note on the paperwork.'],
  d:[-8,-9,5,-5],f:['ملاحظة على ورق مش قرار: الخامة دخلت المخزون وممكن حد يستخدمها بكرة.',
     'A note is not a decision: the material is now in stock and someone will use it tomorrow.']},
 {t:['تستلم وتدخلها التلاجة بسرعة.','Accept it and rush it into the chiller.'],
  d:[-2,-3,3,0],f:['التبريد بعد كسر السلسلة مش بيعوّض. لازم تقييم وموافقة مكتوبة قبل الاستخدام.',
     'Cooling it down afterwards does not undo the break. You need an assessment and a written release before use.']}
 ]},
{k:'gmp',n:['جهاز قياس غير معاير','Uncalibrated meter'],
 s:['جهاز قياس الـpH اللي بيقيس حموضة الشراب معايرته منتهية من ٣ شهور، والوردية بتستخدمه عادي.',
    'The pH meter that checks the drink acidity is three months past calibration and the shift uses it anyway.'],
 o:[
 {t:['توقف القياس، تعاير الجهاز، وتراجع الدفعات اللي اتقاست بيه.',
     'Stop the measurement, recalibrate, and review the batches measured with it.'],
  d:[8,10,-6,2],ok:1,f:['نتيجة من جهاز مش معاير مش دليل على حاجة. والمراجعة الرجعية بتحميك من سحب مفاجئ. (GMP · 7.1.5)',
     'A reading from an uncalibrated meter proves nothing, and the look-back protects you from a surprise recall. (GMP · 7.1.5)']},
 {t:['تكمّل لأن النتايج منطقية والفرق بسيط.','Carry on, the numbers look reasonable.'],
  d:[-8,-10,5,-4],f:['"النتايج منطقية" مش معايرة. أول مرة الجهاز يغشك، مش هتعرف.',
     '"The numbers look right" is not calibration. The first time the meter lies, you will not know.']},
 {t:['تعايره بكرة الصبح وتكمّل النهاردة.','Calibrate it tomorrow morning and keep using it today.'],
  d:[-4,-6,4,-2],f:['الوردية كلها نتايجها مش موثوقة. المعايرة مش حاجة تتعمل "بعدين".',
     'A whole shift of readings becomes unreliable. Calibration is not a "later" task.']}
 ]},
{k:'ghp',n:['حشرة في المخزن','Pest in the store'],
 s:['لقيت صرصور قريب من شكاير السكر في مخزن الخامات، والمخزن ملاصق لمنطقة التعبئة.',
    'You found a cockroach near the sugar bags in the raw-material store, right next to the filling area.'],
 o:[
 {t:['تعزل المنطقة، تبلغ شركة مكافحة معتمدة، وتفتح سجل رصد حشرات.',
     'Isolate the area, call a licensed pest-control company, and open a pest-monitoring log.'],
  d:[7,9,-6,2],ok:1,f:['الحشرة مش مشكلة فردية، دي مؤشر على مدخل ومصدر. السجل هو اللي يثبت إنك بتتحكم. (GHP)',
     'A pest is not a one-off, it is a sign of an entry point and a source. The log is your proof of control. (GHP)']},
 {t:['ترش مبيد بنفسك في المخزن وتقفل المكان ساعتين.','Spray insecticide yourself and close the store for two hours.'],
  d:[-7,-9,4,-3],f:['المبيد نفسه ملوّث للخامة، ولازم مواد مسموحة وشركة متخصصة وسجل. ده بيحوّل مشكلة حشرة لمشكلة تلوث كيميائي.',
     'The insecticide itself contaminates the material. Licensed chemicals, a specialist and a record are required, otherwise you trade a pest for a chemical contamination.']},
 {t:['تطنش، حشرة واحدة مش مشكلة.','Ignore it, one insect is nothing.'],
  d:[-9,-11,5,-5],f:['حشرة واحدة في المخزن معناها عشرين مش باينين. التدقيق بيدوّر على السجل مش على الحشرة.',
     'One visible pest means twenty you cannot see, and an auditor looks for the log, not the insect.']}
 ]},
{k:'gsp',n:['الأقدم يمشي الأول','First expired, first out'],
 s:['عميل طلب ٥٠٠ كرتونة. في المخزن دفعة تنتهي بعد شهر، ودفعة تانية بعد سنة.',
    'A customer ordered 500 cartons. In the store one batch expires in a month, another in a year.'],
 o:[
 {t:['تصرف الدفعة الأقرب للانتهاء الأول (FEFO) وتوضح الصلاحية للعميل.',
     'Ship the batch expiring first (FEFO) and tell the customer the shelf life.'],
  d:[5,8,-2,6],ok:1,f:['اللي بيفضل في المخزن هو اللي بيترمي. ترتيب الصرف بالصلاحية بيحوّل خسارة مؤكدة لمبيعات. (GSP)',
     'Whatever stays behind is what gets thrown away. Dispensing by expiry turns a certain loss into sales. (GSP)']},
 {t:['تصرف الدفعة الأحدث عشان العميل يبقى مبسوط.','Ship the fresher batch to keep the customer happy.'],
  d:[-6,-8,2,-4],f:['كده القديم بيقعد لحد ما ينتهي ويترمي، والخسارة بتيجي بعدين وبتبان أكبر.',
     'Now the old batch sits until it expires and gets dumped. The loss just arrives later and looks bigger.']},
 {t:['تصرف اللي قدامك على الباب.','Ship whatever is nearest the door.'],
  d:[-3,-4,0,-2],f:['الصرف بالصدفة مش نظام: بيسيب مخزون قديم مدفون في الضهر.',
     'Shipping by chance is not a system: it buries old stock at the back.']}
 ]},
{k:'gmp',n:['مورد سكر جديد','New sugar supplier'],
 s:['المشتريات جابت سكر من مورد جديد أرخص ١٥٪، وعايزين يدخل الإنتاج بكرة.',
    'Purchasing found a new sugar supplier 15% cheaper and wants it on the line tomorrow.'],
 o:[
 {t:['تقييم مورد + عينة وتجربة على دفعة تجريبية + موافقة موثقة قبل الاستخدام.',
     'Supplier assessment, a sample trial run, and a documented approval before use.'],
  d:[8,10,-8,3],ok:1,f:['التغيير غير الموثق أشهر سبب لعدم مطابقة مش معروف مصدرها. التوفير ١٥٪ ممكن يتبخر في سحب دفعة. (GMP · 8.4)',
     'Undocumented change is the most common source of unexplained non-conformity. The 15% saving can vanish in one recalled batch. (GMP · 8.4)']},
 {t:['يستخدموه على أول دفعة، ولو فيه مشكلة نبطّل.','Use it on the first batch, and stop if there is a problem.'],
  d:[-8,-9,6,-5],f:['كده المنتج النهائي هو التجربة، والعميل هو اللي بيدفع التمن.',
     'That makes the finished product the experiment, and the customer pays for it.']},
 {t:['يستخدموه، بس ياخدوا شهادة تحليل من المورد.','Use it, just get a certificate of analysis from the supplier.'],
  d:[-3,-2,3,0],f:['شهادة التحليل ورق من المورد، مش بديل عن تقييم المورد وتجربة الاستخدام عندك.',
     'A certificate is the supplier\'s paper, not a substitute for your own assessment and trial.']}
 ]},
{k:'gmp',n:['سجل ناقص توقيع','Missing sign-off'],
 s:['سجل الدفعة النهاردة ناقص توقيع مراجع الجودة، والإدارة عايزة الشحنة تخرج النهاردة.',
    'Today\'s batch record is missing the quality reviewer\'s signature and management wants it shipped today.'],
 o:[
 {t:['ما تخرجش غير بعد مراجعة وتوقيع فعلي من المراجع.',
     'It does not ship until it is actually reviewed and signed.'],
  d:[7,10,-7,2],ok:1,f:['التوقيع معناه إن حد قرأ واتأكد. تأخير شحنة أهون من دفعة خرجت من غير مراجعة. (GMP · 8.6)',
     'A signature means someone read it and verified it. A late shipment is cheaper than an unreviewed batch. (GMP · 8.6)']},
 {t:['تمضي إنت مكان المراجع.','Sign it yourself on the reviewer\'s behalf.'],
  d:[-12,-14,6,-8],f:['ده تزوير في سجل. أخطر من أي تأخير: سجل مش صادق معناه النظام كله مش مصدّق.',
     'That is falsification. Worse than any delay: a record that lies makes the whole system untrustworthy.']},
 {t:['تخرج وتكمّل الورق بكرة.','Ship it and finish the paperwork tomorrow.'],
  d:[-6,-8,5,-3],f:['الورق اللي بيتكتب بعدين بيتكتب بالذاكرة، والذاكرة مش دليل.',
     'Paperwork written later is written from memory, and memory is not evidence.']}
 ]},
{k:'ghp',n:['من غير كمامة','No protective wear'],
 s:['تلات عمال في منطقة التعبئة من غير كمامة ولا غطاء رأس، والمشرف بيقول الجو حر.',
    'Three workers in the filling area with no mask or hair cover; the supervisor says it is hot.'],
 o:[
 {t:['توقف الخط، توفّر الكمامات وغطاء الرأس، وتشرح السبب للفريق.',
     'Stop the line, provide masks and hair covers, and explain why to the team.'],
  d:[6,9,-5,2],ok:1,f:['الشعر والرزاز من الفم بيوصلوا للعبوة المفتوحة. المعدات جزء من الشغل مش رفاهية. (GHP)',
     'Hair and droplets reach an open bottle. Protective wear is part of the job, not a luxury. (GHP)']},
 {t:['تنبههم شفهي وتكمّل.','Tell them off verbally and continue.'],
  d:[-3,-5,2,-1],f:['من غير توفير المعدات، التنبيه هيضيع بعد نص ساعة.',
     'Without actually providing the kit, the warning is gone in half an hour.']},
 {t:['تكمّل، الحر عذر مقبول.','Continue, heat is a fair excuse.'],
  d:[-8,-10,5,-4],f:['الحر مش بيغيّر المواصفة. لو المنتج اتلوث، العميل مش هيسأل عن درجة الحرارة.',
     'Heat does not change the specification. If the product is contaminated, the customer will not ask about the weather.']}
 ]},
{k:'gsp',n:['نقل من غير تبريد','Unrefrigerated transport'],
 s:['شحنة عصير هتطلع للعميل في يوليو بعربية نقل عادية مش مبردة، والمشوار ٦ ساعات.',
    'A juice shipment goes out in July on a normal, unrefrigerated truck, and the trip is six hours.'],
 o:[
 {t:['تأجل الشحنة أو توفّر عربية مبردة، وتسجل درجة الحرارة طول الطريق.',
     'Delay the shipment or get a refrigerated truck, and record the temperature in transit.'],
  d:[8,9,-8,4],ok:1,f:['العصير في ٤٠° ست ساعات معناه تخمّر وانتفاخ عبوات. النقل جزء من سلسلة التبريد. (GSP)',
     'Juice at 40°C for six hours means fermentation and swollen bottles. Transport is part of the cold chain. (GSP)']},
 {t:['تبعت عادي، العميل مش هياخد باله.','Send it, the customer will not notice.'],
  d:[-9,-10,6,-9],f:['هياخد باله في أول عبوة منفوخة، وساعتها الشحنة كلها بترجع عليك.',
     'They will notice at the first swollen bottle, and the whole shipment comes back to you.']},
 {t:['تحط تلج في العربية وتبعت.','Throw ice in the truck and send it.'],
  d:[-3,-3,3,-2],f:['تلج من غير عزل ومراقبة حرارة مش نظام تبريد، ومش هتقدر تثبت حاجة.',
     'Ice with no insulation or monitoring is not a cold chain, and you cannot prove anything afterwards.']}
 ]},
{k:'gmp',n:['نتيجة خارج المواصفة','Out of specification'],
 s:['نتيجة تحليل دفعة طلعت خارج المواصفة (حموضة عالية)، والوردية عايزة تعيد التحليل على طول.',
    'A batch result came back out of specification (high acidity) and the shift wants to retest right away.'],
 o:[
 {t:['تحقيق OOS كامل قبل أي إعادة تحليل: خطأ معملي ولا منتج فعلاً مش مطابق.',
     'A full OOS investigation before any retest: lab error or a genuinely non-conforming product.'],
  d:[9,11,-7,2],ok:1,f:['التحقيق هو اللي بيقولك السبب. إعادة التحليل من غير سبب بتدوّر على نتيجة تعجبك. (GMP · 8.7)',
     'The investigation tells you the cause. A blind retest is just looking for an answer you like. (GMP · 8.7)']},
 {t:['تعيد التحليل لحد ما تطلع مطابقة.','Retest until it passes.'],
  d:[-11,-13,5,-6],f:['ده اسمه Testing into compliance: بتدوّر على النتيجة اللي تعجبك مش على الحقيقة.',
     'That is testing into compliance: hunting the answer you want instead of the truth.']},
 {t:['ترفض الدفعة على طول من غير تحقيق.','Reject the batch immediately, no investigation.'],
  d:[-2,-4,2,0],f:['الرفض من غير تحقيق بيضيع دفعة سليمة، ومش بيمنع السبب يتكرر.',
     'Rejecting without investigating wastes a good batch and does nothing to stop the cause.']}
 ]},
{k:'ghp',n:['مياه التعبئة','Filling water'],
 s:['نتيجة فحص مياه التعبئة ميكروبيولوجي طلعت أعلى من الحد المسموح.',
    'The microbiological result for the filling water came back above the limit.'],
 o:[
 {t:['توقف التعبئة، تتحقق من مصدر المياه والمعالجة، تعالج وتعيد الفحص قبل الرجوع.',
     'Stop filling, check the water source and treatment, fix it and retest before restarting.'],
  d:[9,11,-9,3],ok:1,f:['المياه بتلمس كل عبوة، فنتيجة واحدة مش مطابقة معناها الدفعة كلها مش مطابقة. (GHP)',
     'Water touches every bottle, so one failing result means the whole run is suspect. (GHP)']},
 {t:['تزوّد الكلور شوية وتكمّل.','Add a bit more chlorine and continue.'],
  d:[-8,-9,4,-4],f:['زيادة الكلور مش علاج: بيداري النتيجة ويعمل مشكلة طعم وكيمياء جديدة.',
     'More chlorine is not a fix: it masks the result and creates a new taste and chemistry problem.']},
 {t:['تاخد عينة تانية وتشوف.','Take another sample and see.'],
  d:[-4,-6,2,-2],f:['عينة تانية من غير ما تعرف السبب مش هتغيّر الحقيقة، وممكن تطلع حلوة وتخدعك.',
     'A second sample without knowing the cause will not change reality, and a lucky pass will fool you.']}
 ]},
{k:'gsp',n:['خامة منتهية وسط السليم','Expired material in stock'],
 s:['لقيت شكارة خامة منتهية الصلاحية واقفة وسط خامات سليمة في المخزن.',
    'You found a bag of expired material sitting among good materials in the store.'],
 o:[
 {t:['تعزلها في مكان مخصص بعلامة واضحة، وتتخلص منها بشكل موثّق.',
     'Move it to a dedicated area with a clear label and dispose of it with a record.'],
  d:[7,10,-6,1],ok:1,f:['الخامة المنتهية جنب السليمة = خطر استخدام بالغلط. العزل والتخلص الموثق هو اللي بيقفل الباب. (GSP)',
     'Expired next to good means someone will use it by mistake. Segregation and documented disposal close that door. (GSP)']},
 {t:['تسيبها مكانها وتكتب عليها بالقلم.','Leave it there and write on it with a pen.'],
  d:[-6,-8,4,-2],f:['علامة بالقلم بتتمسح، والموقع نفسه مش معزول. الكارثة بتبدأ من هنا.',
     'A pen mark rubs off and the location is not segregated. This is exactly where accidents start.']},
 {t:['تستخدمها في دفعة قريبة، الفرق بسيط.','Use it in a near batch, the difference is small.'],
  d:[-10,-12,6,-5],f:['ده منتج بصلاحية كاذبة. لو اتمسك، مش هتكون مشكلة جودة بس.',
     'That ships a product with a false shelf life. If it is caught, it is not just a quality problem.']}
 ]},
{k:'gmp',n:['تنظيف بدون سجل','Cleaning with no record'],
 s:['خط التعبئة اتغسل امبارح بس مفيش سجل تنظيف ولا توقيع ولا ميعاد.',
    'The filling line was cleaned yesterday, but there is no cleaning record, signature or time.'],
 o:[
 {t:['تعمل سجل تنظيف وتحقق (CIP) بميعاد وتوقيع ومراجعة.',
     'Set up a cleaning record (CIP) with time, signature and review.'],
  d:[6,10,-5,1],ok:1,f:['اللي مش مكتوب مش حاصل. السجل هو اللي يفرق بين "اتغسل" و"أنا فاكر إنه اتغسل". (GMP · 7.5)',
     'If it is not written, it did not happen. The record separates "it was cleaned" from "I think it was cleaned". (GMP · 7.5)']},
 {t:['تعتمد على كلام العمال إنهم غسلوا.','Rely on the operators saying they cleaned it.'],
  d:[-7,-9,4,-3],f:['الكلام مش دليل، وأول تدقيق هيقف عند النقطة دي بالظبط.',
     'Word of mouth is not evidence, and the first audit will stop exactly here.']},
 {t:['تكتب السجل بأثر رجعي الأسبوع الجاي.','Write the record retroactively next week.'],
  d:[-8,-11,4,-3],f:['سجل بأثر رجعي = سجل مش صادق. أسوأ من إنك ما تكتبش أصلاً.',
     'A retrospective record is a false record. Worse than having none at all.']}
 ]},
{k:'gmp',n:['موظف جديد لوحده','New hire alone'],
 s:['موظف جديد اتحط على ماكينة التعبئة الحساسة لوحده من أول يوم.',
    'A new hire was put alone on the critical filling machine on his first day.'],
 o:[
 {t:['ما يشتغلش لوحده غير بعد تدريب موثق وتقييم كفاءة.',
     'He does not work alone until there is documented training and a competence check.'],
  d:[6,9,-6,2],ok:1,f:['الكفاءة لازم تبقى مثبتة بورق وتقييم، مش بحسن النية. (GMP · 7.2)',
     'Competence has to be proven with a record and an assessment, not good intentions. (GMP · 7.2)']},
 {t:['يتعلم مع زميله وهو شغال.','He learns alongside a colleague while working.'],
  d:[-3,-4,2,0],f:['ده مقبول كمرحلة، بس لازم يبقى فيه مدة محددة وتقييم قبل ما يبقى لوحده.',
     'That is fine as a stage, but it needs a defined period and an assessment before he works alone.']},
 {t:['يبدأ وياخد وقته، الخبرة بتيجي بالشغل.','Let him start and find his feet, experience comes with doing.'],
  d:[-7,-9,4,-4],f:['على ماكينة حساسة، أول غلطة بتبقى دفعة كاملة. التدريب أرخص من الدفعة.',
     'On a critical machine the first mistake is a whole batch. Training is cheaper than the batch.']}
 ]},
{k:'gmp',n:['تسريب في السقف','Ceiling leak'],
 s:['فيه تسريب مياه من سقف منطقة التعبئة، وحطوا برميل تحته وكمّلوا الشغل.',
    'Water is leaking from the ceiling in the filling area; they put a drum under it and carried on.'],
 o:[
 {t:['توقف المنطقة، تصلح التسريب، وتتحقق من سلامة المنتج قبل الرجوع.',
     'Stop the area, fix the leak, and verify product safety before restarting.'],
  d:[8,10,-7,2],ok:1,f:['مياه من السقف معناها مصدر تلوث فوق خط مفتوح. المبنى جزء من نظام الجودة. (GMP · 7.1.3)',
     'Water from the ceiling is a contamination source over an open line. The building is part of the quality system. (GMP · 7.1.3)']},
 {t:['تسيبه ببرميل لحد آخر الوردية.','Keep the drum there until the shift ends.'],
  d:[-7,-9,5,-3],f:['كل عبوة اتعبّت تحت التسريب مش مضمونة، وهتكون مضطر تسحبها بعدين.',
     'Every bottle filled under that leak is suspect, and you will end up pulling them later.']},
 {t:['تصلحه بعد ما الطلبية تخلص.','Fix it once the order is finished.'],
  d:[-4,-6,3,-2],f:['الطلبية مش أهم من إن المنتج يطلع سليم. الأولوية للخط اللي بيلمس المنتج.',
     'The order is not more important than a safe product. The line that touches the product comes first.']}
 ]},
{k:'gmp',n:['نفس المشكلة تاني','Same problem again'],
 s:['نفس مشكلة الملصقات اتكررت ٣ مرات في شهر، وكل مرة بيتعمل تدريب للفريق.',
    'The same labelling problem came back three times this month, and each time the answer was more training.'],
 o:[
 {t:['تحليل جذر (٥ ليه / عظمة السمكة) وإجراء يمنع التكرار، مع متابعة فعاليته.',
     'Root-cause analysis (5 whys / fishbone), an action that prevents recurrence, and a follow-up on effectiveness.'],
  d:[8,11,-7,2],ok:1,f:['التكرار معناه إن السبب الحقيقي لسه موجود. التدريب حل للسبب اللي هو "مش فاهم"، مش لكل سبب. (GMP · 10.2)',
     'Repetition means the real cause is still there. Training fixes a "does not know" cause, not every cause. (GMP · 10.2)']},
 {t:['تعمل تدريب تاني للفريق.','Run the training again.'],
  d:[-5,-6,2,-3],f:['لو السبب ملصقات متلخبطة أو ماكينة بايظة، التدريب مش هيحل حاجة.',
     'If the cause is mixed-up labels or a faulty machine, training fixes nothing.']},
 {t:['تنبيه عام في الاجتماع الصباحي.','A general reminder at the morning meeting.'],
  d:[-6,-7,3,-3],f:['"خدوا بالكم" مش إجراء تصحيحي، ومش هيفرق معاك في التدقيق.',
     '"Be careful" is not a corrective action and will not help you in an audit.']}
 ]},
{k:'ghp',n:['جرح في إيد العامل','Cut on a worker\'s hand'],
 s:['عامل عنده جرح في إيده الشمال ومغطيه بمنديل ورق، وهو بيشتغل على الخط.',
    'A worker has a cut on his left hand covered with a paper tissue, and he is working on the line.'],
 o:[
 {t:['توقفه، تغطي الجرح بضمادة ملونة مقاومة للماء، تعيد تدريبه وتسجل.',
     'Stop him, cover the cut with a waterproof blue plaster, retrain him and log it.'],
  d:[6,9,-4,2],ok:1,f:['الضمادة الملونة بتبان لو وقعت في المنتج، والمنديل الورقي بيتفرفط ويسيب ألياف. (GHP)',
     'A blue plaster is visible if it falls into product; a paper tissue disintegrates and sheds fibres. (GHP)']},
 {t:['تنقله لمكان تاني بعيد عن الخط.','Move him somewhere away from the line.'],
  d:[-2,-3,1,-1],f:['حل نصه: المشكلة مش مكانه، المشكلة إن الجرح مش مغطى صح.',
     'Half a fix: the problem is not where he stands, it is that the wound is not covered properly.']},
 {t:['تسيبه، جرح صغير.','Leave him, it is a small cut.'],
  d:[-8,-10,4,-4],f:['جرح مكشوف على خط تعبئة = مصدر تلوث مباشر، ومخالفة بتتشاف في أول جولة.',
     'An uncovered wound on a filling line is a direct contamination source and the first thing a walk-through catches.']}
 ]},
{k:'gsp',n:['ترموستات بايظ','Broken thermostat'],
 s:['ترموستات مخزن التبريد بايظ، والعمال بيقولوا "الجو ساقع كفاية".',
    'The cold-store thermostat is broken and the workers say "it feels cold enough".'],
 o:[
 {t:['تصلح وتعاير الترموستات، تركّب مراقبة مستمرة، وتقيّم المخزون اللي كان جواه.',
     'Repair and calibrate the thermostat, add continuous monitoring, and assess the stock that was inside.'],
  d:[7,10,-7,2],ok:1,f:['"ساقع كفاية" مش قياس. المراقبة المستمرة هي اللي بتديك منحنى حرارة تثبت بيه سلامة المخزون. (GSP)',
     '"Feels cold" is not a measurement. Continuous monitoring gives you the temperature curve that proves the stock is safe. (GSP)']},
 {t:['تعتمد على إحساس العمال مؤقتاً.','Rely on the workers\' feeling for now.'],
  d:[-7,-9,4,-4],f:['حرارة المخزن بتتغير في الليل وفي الصيف من غير ما حد يحس. أول ما تلاقي تلف، هتكون خسرت المخزون.',
     'Store temperature drifts at night and in summer without anyone noticing. By the time you see spoilage, the stock is gone.']},
 {t:['تجيب ترموستات جديد وتسيبه يتركب بكرة.','Buy a new thermostat and have it fitted tomorrow.'],
  d:[-3,-4,2,-1],f:['النهاردة لسه من غير قياس. لازم بديل مؤقت (مقياس مسجل) لحد ما يتركب.',
     'Today is still unmeasured. You need a temporary logged thermometer until it is fitted.']}
 ]},
{k:'gmp',n:['إفراج من غير مراجع','Release without the reviewer'],
 s:['الدفعة جاهزة ومراجع الجودة مش موجود، ومدير المبيعات بيطلب تخرج للعميل المهم حالاً.',
    'The batch is ready, the quality reviewer is away, and the sales manager wants it shipped to an important customer now.'],
 o:[
 {t:['ما تخرجش غير بموافقة مكتوبة من المراجع أو بديله المصرح.',
     'It does not ship without a written release from the reviewer or an authorised deputy.'],
  d:[8,11,-8,3],ok:1,f:['الإفراج مسؤولية موقعة، والبديل لازم يكون مصرح له كتابة. العلاقة مع العميل مش مبرر تكسر النظام. (GMP · 8.6)',
     'Release is a signed responsibility and a deputy must be authorised in writing. A customer relationship is no reason to break the system. (GMP · 8.6)']},
 {t:['تخرجها بموافقة شفهية على التليفون.','Ship it on a verbal OK by phone.'],
  d:[-7,-9,6,-3],f:['موافقة على التليفون مش موجودة لما حد يسأل بعد شهر.',
     'A phone OK does not exist a month later when someone asks.']},
 {t:['تخرجها للعميل المهم عشان العلاقة.','Ship it for the relationship.'],
  d:[-9,-11,6,-6],f:['ده بيحوّل مشكلة إدارية لمشكلة منتج مش مضمون عند عميل كبير.',
     'That turns an admin problem into an unreleased product sitting at a big customer.']}
 ]}
];

/* ---------- بنك الأسئلة: ٢٠ موقف مصنع + ١٨٠ سؤال = ٢٠٠ ---------- */
function fgBank(){
 if(window.__FGBANK)return window.__FGBANK;
 var out=[];
 try{
  FGD.forEach(function(x){
   var ok=0;for(var i=0;i<x.o.length;i++)if(x.o[i].ok)ok=i;
   out.push({k:String(x.k||'gmp').toUpperCase(),s:x.s[0],
    o:x.o.map(function(o){return{t:o.t[0],ok:!!o.ok,f:o.f[0]}}),ok:ok});
  });
 }catch(e){}
 try{
  (window.QHGAME||[]).forEach(function(g){
   out.push({k:String(g.cl||''),s:g.q,
    o:(g.o||[]).map(function(tx,i){return{t:tx,ok:i===g.ok,f:i===g.ok?(g.e||''):''}}),ok:g.ok});
  });
 }catch(e){}
 window.__FGBANK=out;return out;
}
/* ---------- state ---------- */
function fgState(){if(!FG||typeof FG!=='object')FG={};if(FG.runs==null)FG.runs=0;return FG}
function fgFreeLeft(){try{if(proOn())return -1}catch(e){}const g=fgState();return Math.max(0,3-(g.runs||0))}
function fgNote(){const n=fgFreeLeft();if(n<0)return '';if(n===0)return '<div class="sub" style="text-align:center;margin-top:10px;font-size:12px">'+t('خلصت الـ٣ جولات المجانية — النسخة الكاملة بتفتح اللعبة من غير حدود','All 3 free rounds used - the full version opens the game without limits')+'</div>';return '<div class="sub" style="text-align:center;margin-top:10px;font-size:12px">'+t('فاضل '+AR(n)+' من ٣ جولات مجانية',n+' of 3 free rounds left')+'</div>'}
function fgGate(){if(fgFreeLeft()!==0)return false;const ap=document.getElementById('app');if(ap){ap.innerHTML='<div class="view">'+Full(t('لعبة المصنع','Factory game'))+'</div>';if(Full.after)Full.after();window.scrollTo(0,0)}return true}
function fgShuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=a[i];a[i]=a[j];a[j]=x}return a}
function fgPick(){
 const B=fgBank(),g=fgState(),seen={};(g.seen||[]).forEach(function(i){seen[i]=1});
 let pool=[],i;
 for(i=0;i<B.length;i++)if(!seen[i])pool.push(i);
 if(pool.length<FG_RUN){g.seen=[];pool=[];for(i=0;i<B.length;i++)pool.push(i)}
 fgShuffle(pool);
 const pick=pool.slice(0,FG_RUN);
 g.seen=((g.seen||[]).concat(pick)).slice(-80);
 return pick;
}
function fgBuildOrd(r){
 const B=fgBank();r.ord=[];
 for(let i=0;i<r.pool.length;i++){
  const q=B[r.pool[i]],n=q.o.length,ok=q.ok;
  const rest=[];for(let j=0;j<n;j++)if(j!==ok)rest.push(j);
  fgShuffle(rest);
  const slot=(i+(r.off||0))%n;
  const perm=[];let k=0;
  for(let d=0;d<n;d++)perm.push(d===slot?ok:rest[k++]);
  r.ord.push(perm);
 }
 return r.ord;
}
function fgNew(){
 const g=fgState();
 if(!(function(){try{return proOn()}catch(e){return false}})()){g.runs=(g.runs||0)+1}
 const pool=fgPick();
 g.run={pool:pool,i:0,picks:[],good:0,await:null,done:false,score:0,off:Math.floor(Math.random()*3)};
 fgBuildOrd(g.run);fgSave();return g.run;
}
function fgChoose(d){
 const g=fgState(),r=g.run;if(!r||r.done||r.await!=null)return;
 if(!r.ord||r.ord.length!==FG_RUN)fgBuildOrd(r);
 const q=fgBank()[r.pool[r.i]],perm=r.ord[r.i]||[0,1,2],oi=perm[d];
 if(!q||!q.o[oi])return;
 r.picks.push({s:r.pool[r.i],o:oi});if(q.o[oi].ok)r.good++;r.await=d;fgSave();
}
function fgNext(){
 const g=fgState(),r=g.run;if(!r||r.await==null||r.done)return;r.await=null;
 if(r.i>=FG_RUN-1){
  r.done=true;r.score=r.good;const rk=fgRank(fgPct(r));r.rank=isEn()?rk.en:rk.ar;
  if(!g.best||r.score>g.best.score)g.best={score:r.score,rank:r.rank,good:r.good,at:Date.now()};
 } else r.i++;
 fgSave();
}
function fgPct(r){return Math.round((r.good||0)/FG_RUN*100)}
function fgRank(p){
 if(p>=90)return{ic:'🏆',ar:'خبير جودة',en:'Quality Expert',co:'var(--em)'};
 if(p>=80)return{ic:'🥇',ar:'مدير جودة',en:'Quality Manager',co:'var(--acc)'};
 if(p>=70)return{ic:'🥈',ar:'مشرف جودة',en:'QA Supervisor',co:'var(--acc)'};
 if(p>=50)return{ic:'🥉',ar:'مدقق داخلي',en:'Internal Auditor',co:'var(--am)'};
 return{ic:'📘',ar:'متدرب',en:'Trainee',co:'var(--rd)'};
}
function fgOpt(o,i,picked){
 const LET=isEn()?['A','B','C','D']:['أ','ب','ج','د'];
 let cls='opt';if(picked!=null){if(o.ok)cls+=' ok';else if(i===picked)cls+=' no'}
 return `<button type="button" class="${cls}" data-fgo="${i}"${picked!=null?' disabled':''}><b>${LET[i]}</b><span style="flex:1">${E(o.t)}</span></button>`;
}
function fgFeedback(q,o,isLast){
 const right=q.o[q.ok];
 return `<div class="fgfb ${o.ok?'good':'bad'}"><b style="display:block;font-size:13.5px;margin-bottom:4px">${o.ok?t('إجابة صح ✓','Correct ✓'):t('إجابة غلط ✗','Wrong ✗')}</b>${o.f?E(o.f):''}${!o.ok?`<div style="margin-top:6px;color:var(--em);font-weight:800">${t('الصح','Right answer')}: ${E(right.t)}</div>${right.f?`<div class="note" style="margin-top:4px">${E(right.f)}</div>`:''}`:''}</div>
 <button type="button" class="btn gold-b full" id="fgnext" style="margin-top:12px">${isLast?t('شوف نتيجتك','See your result'):t('السؤال اللي بعده','Next question')} ←</button>`;
}
/* ---------- views ---------- */
function fgIntro(g){
 const best=g.best,B=fgBank();
 return fgHdr('/home',t('لعبة المصنع','Factory game'))+
 `<div class="hero" style="padding:20px"><div style="font-size:46px;line-height:1">🏭</div>
  <h1 class="gold" style="font-size:27px;margin:6px 0 8px">${t('مصنعك','Your Plant')}</h1>
  <div class="sub" style="font-size:13.5px;color:rgba(255,255,255,.9)">${t('بنك '+AR(B.length)+' سؤال. كل جولة '+AR(FG_RUN)+' أسئلة، إجابة واحدة صح، ودرجتك من '+AR(FG_RUN)+'.','A bank of '+B.length+' questions. Each round is '+FG_RUN+' questions, one right answer, scored out of '+FG_RUN+'.')}</div></div>
 <div class="sec">${t('إزاي تلعب','How to play')}</div>
 <div class="card"><ul class="wnl" style="margin:0">
  <li>${t('١. '+AR(FG_RUN)+' أسئلة في كل جولة، من غير تكرار في نفس الجولة.','1. '+FG_RUN+' questions per round, no repeats inside a round.')}</li>
  <li>${t('٢. اختار إجابة واحدة — وبعدها تعرف الصح وليه.','2. Pick one answer — then you see the right one and why.')}</li>
  <li>${t('٣. درجة من '+AR(FG_RUN)+' ورتبة على حسب نسبتك.','3. A score out of '+FG_RUN+' and a rank from your percentage.')}</li>
  <li>${t('٤. تقدمك محفوظ — تقدر تقفل وتكمّل بعدين.','4. Your progress is saved — stop and continue later.')}</li>
 </ul></div>
 ${best?`<div class="card" style="margin-top:12px"><div class="row"><div style="flex:1"><b>${t('أفضل نتيجة','Best score')}: <span style="direction:ltr;display:inline-block">${AR(best.score)}/${AR(FG_RUN)}</span></b><div class="sub">${E(best.rank||'')}${g.runs?' · '+t('عدد الجولات','runs')+': '+AR(g.runs):''}</div></div><span style="font-size:26px">🏅</span></div></div>`:''}
 <button type="button" class="btn gold-b full" id="fgstart" style="margin-top:14px">${t('ابدأ الجولة','Start the round')} ←</button>${fgNote()}
 <div class="note" style="text-align:center;margin-top:10px">${t('اللعبة شغالة أوفلاين، من غير أي استهلاك للنت.','Works offline, no data used.')}</div>`;
}
function fgPlay(run){
 if(!run.ord||run.ord.length!==FG_RUN)fgBuildOrd(run);
 const q=fgBank()[run.pool[run.i]],picked=run.await,isLast=run.i>=FG_RUN-1;
 const perm=run.ord[run.i]||[0,1,2];
 const pct=Math.round(((run.i+(picked!=null?1:0))/FG_RUN)*100);
 return fgHdr('/home',t('سؤال','Question')+' '+AR(run.i+1)+' / '+AR(FG_RUN))+
 `<div class="card" style="padding:14px">
   <div class="row" style="justify-content:space-between;margin-bottom:8px"><b style="font-size:13px">${t('سؤال','Question')} ${AR(run.i+1)} ${t('من','of')} ${AR(FG_RUN)}</b>
   <span class="note">${t('إجابات صح','Correct')}: <b style="color:var(--em)">${AR(run.good)}</b></span></div>
   <div class="fgbar"><i style="width:${pct}%"></i></div></div>
 <div class="card" style="margin-top:12px">
   <div class="row" style="justify-content:space-between"><span class="fgtag">${E(q.k)}</span><span class="note">${t('إجابة واحدة صح','One right answer')}</span></div>
   <div class="fgsit">${E(q.s)}</div>
   <div id="fgopts">${perm.map((oi,d)=>fgOpt(q.o[oi],d,picked)).join('')}</div>
   ${picked!=null?fgFeedback(q,q.o[perm[picked]],isLast):''}</div>`;
}
function fgResult(g,run){
 const sc=run.score,p=fgPct(run),rk=fgRank(p),stars=p>=90?3:p>=70?2:1;
 const B=fgBank();
 const wrongs=run.picks.filter(function(x){return !B[x.s].o[x.o].ok}).slice(0,3).map(function(x){return{s:B[x.s],o:B[x.s].o[x.o]}});
 const bestLine=g.best&&g.best.score>sc?t('أفضل نتيجة عندك','Your best')+': '+AR(g.best.score)+'/'+AR(FG_RUN):t('دي أفضل نتيجة ليك لحد الآن','Your best so far');
 return fgHdr('/home',t('النتيجة','Result'))+
 `<div class="hero" style="padding:20px;text-align:center">
   <div style="font-size:40px;line-height:1">${rk.ic}</div>
   <div class="fgstars" style="margin-top:4px;color:#ffd98a">${'★'.repeat(stars)}<span style="opacity:.28">${'★'.repeat(3-stars)}</span></div>
   <h1 style="font-size:24px;margin:6px 0 2px;color:#fff">${t(rk.ar,rk.en)}</h1>
   <div class="fgscore" style="margin:8px 0 2px;color:#ffe9a8">${AR(sc)}<span style="font-size:18px;opacity:.6"> / ${AR(FG_RUN)}</span></div>
   <div class="sub" style="color:rgba(255,255,255,.9)">${t('نسبتك','Your percentage')}: <b style="color:#fff">${AR(p)}٪</b></div>
   <div class="note" style="margin-top:6px;color:rgba(255,255,255,.72)">${bestLine}</div></div>
 <div class="sec">${t('اللي غلطت فيه','What you missed')}</div>
 ${wrongs.length?wrongs.map(function(w){const r=w.s.o[w.s.ok];return `<div class="fgrev"><b>${E(w.s.s)}</b>${t('اخترت','You chose')}: ${E(w.o.t)}<span class="fgok">${t('الصح كان','Right was')}: ${E(r.t)}</span>${r.f?`<div class="note" style="margin-top:5px">${E(r.f)}</div>`:''}</div>`}).join('')
  :`<div class="card"><b>${t('مفيش ولا إجابة غلط 👏','No wrong answers 👏')}</b><div class="note" style="margin-top:4px">${t('كده انت جاهز. جرّب جولة تانية — الأسئلة بتتغير كل مرة.','You are ready. Play again — the questions change every round.')}</div></div>`}
 <div class="row" style="margin-top:14px;gap:10px">
   <button type="button" class="btn gold-b" id="fgstart" style="flex:1">${t('العب تاني','Play again')}</button>
   <button type="button" class="btn" id="fgshare" style="flex:1">${t('شارك نتيجتك','Share score')}</button></div>
 <div class="note" id="fgcopied" style="text-align:center;margin-top:8px;min-height:18px"></div>
 <button type="button" class="btn full" data-go="/home" style="margin-top:4px">${t('رجوع للرئيسية','Back home')}</button>`;
}
function fgShare(){
 const g=fgState(),r=g.run;if(!r||!r.done)return;
 const rk=fgRank(fgPct(r));
 const txt=isEn()
  ?`My plant score: ${r.score}/${FG_RUN} — ${rk.en}\nFactory game inside the Quality Hub app`
  :`نتيجتي في لعبة «مصنعك»: ${AR(r.score)} من ${AR(FG_RUN)} — ${rk.ar}\nاللعبة جوه تطبيق Quality Hub`;
 const done=msg=>{const el=document.getElementById('fgcopied');if(el){el.textContent=msg;el.style.color='var(--em)'}};
 try{if(navigator.share){navigator.share({text:txt}).then(()=>done(t('اتفتح المشاركة ✓','Share opened ✓'))).catch(()=>{});return}}catch(e){}
 try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(()=>done(t('اتنسخت ✓','Copied ✓'))).catch(()=>{const el=document.getElementById('fgcopied');if(el)el.textContent=txt});return}}catch(e){}
 const el=document.getElementById('fgcopied');if(el)el.textContent=txt;
}
function fgHomeCard(){
 const g=fgState(),r=g.run;
 const st=r&&!r.done?(t('كمّل من سؤال','Continue from question')+' '+AR(r.i+1)):(g.best?(t('أفضل نتيجة','Best')+': '+AR(g.best.score)+'/'+AR(FG_RUN)+' · '+E(g.best.rank||'')):t('١٠ أسئلة · إجابة واحدة صح','10 questions · one right answer'));
 return `<div class="sec">${t('اللعب','Play')}<span class="fgnew">${t('جديد','NEW')}</span></div><div class="card" data-go="/game" style="cursor:pointer"><div class="row"><div class="cl-num" style="width:50px;height:50px;font-size:22px">🏭</div><div style="flex:1"><b>${t('لعبة المصنع','Factory game')}</b><div class="sub">${st}</div></div><span style="color:var(--g1);font-size:20px">‹</span></div></div>`;
}
function fgMountCard(){
 try{
  const host=document.querySelector('#app .view');if(!host||host.querySelector('#fgcard'))return;
  const hero=host.querySelector('.home-hero');if(!hero)return;
  const d=document.createElement('div');d.id='fgcard';d.innerHTML=fgHomeCard();
  hero.parentNode.insertBefore(d,hero.nextSibling);
 }catch(e){}
}
function Game(){
 const g=fgState(),r=g.run;
 if(r&&!r.done)return fgPlay(r);
 if(r&&r.done)return fgResult(g,r);
 return fgIntro(g);
}
Game.after=function(){
 fgCSS();
 const on=(id,fn)=>{const el=document.getElementById(id);if(el)el.addEventListener('click',fn)};
 on('fgstart',()=>{if(fgGate())return;fgNew();window.route()});
 on('fgnext',()=>{fgNext();window.route()});
 on('fgshare',()=>fgShare());
 const box=document.getElementById('fgopts');
 if(box)box.querySelectorAll('[data-fgo]').forEach(b=>b.addEventListener('click',()=>{fgChoose(+b.getAttribute('data-fgo'));window.route()}));
};

/* ---- public surface: only what the route map needs ---- */
window.Game=Game;
})();
