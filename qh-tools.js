window.QHTools=function(ctx){
'use strict';
const t=ctx.t,E=ctx.E,AR=ctx.AR,hdr=ctx.hdr,go=ctx.go,route=ctx.route,save=ctx.save,proOn=ctx.proOn,ST=ctx.ST,SES=ctx.SES;
/* ===== Quality tools: complaint analysis · culture survey ===== */
const QT_CSS=`<style id="qtcss">
.qt-in,.qt-ta,.qt-sel{width:100%;padding:12px 14px;border-radius:14px;border:1px solid var(--bd);background:var(--card);color:var(--tx);font:inherit;font-size:14.5px;line-height:1.6;position:relative;z-index:2;pointer-events:auto;touch-action:auto;-webkit-user-select:text;user-select:text}
.qt-raw input:focus,.qt-raw textarea:focus{outline:2px solid var(--g1);outline-offset:1px}
.qt-ta{resize:vertical;min-height:66px}
.qt-sel{appearance:none;background-image:none}
.qt-lbl{display:block;font-size:12.5px;font-weight:800;color:var(--mu);margin:14px 2px 6px}
.qt-chips{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 2px}
.qt-chip{border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:999px;padding:8px 13px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;transition:.15s}
.qt-chip.on{background:var(--g1);border-color:var(--g1);color:var(--onor)}
.qt-chip:active{transform:scale(.97)}
.qt-badge{display:inline-block;padding:2px 10px;border-radius:99px;font-size:11.5px;font-weight:900;border:1px solid var(--bd);background:var(--soft);color:var(--tx)}
.qt-step{display:flex;gap:10px;align-items:center;padding:12px;border-radius:16px;border:1px solid var(--bd);background:var(--card);margin-bottom:8px;cursor:pointer}
.qt-n{flex:none;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:var(--soft);font-weight:900;font-size:13px;direction:ltr}
.qt-mini{border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:11px;padding:6px 10px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer}
.qt-mini.g{background:var(--g1);color:var(--onor);border-color:var(--g1)}
.qt-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:16px;border:1px solid var(--bd)}
.qt-tbl{width:100%;border-collapse:collapse;font-size:12.5px;min-width:640px}
.qt-tbl th,.qt-tbl td{border-bottom:1px solid var(--bd);border-inline-start:1px solid var(--bd);padding:8px 9px;text-align:start;vertical-align:top;line-height:1.55}
.qt-tbl th{background:var(--soft);font-weight:900;white-space:nowrap}
.qt-tbl td:first-child,.qt-tbl th:first-child{border-inline-start:0}
.qt-hz{border:1px solid var(--bd);border-radius:16px;background:var(--card);padding:13px;margin-bottom:10px}
.qt-q{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:9px 0;border-top:1px dashed var(--bd);font-size:13px;line-height:1.55}
.qt-yn{display:flex;gap:6px;flex:none}
.qt-yn button{width:38px;padding:6px 0;border-radius:10px;border:1px solid var(--bd);background:var(--card);color:var(--tx);font:inherit;font-weight:900;font-size:12.5px;cursor:pointer}
.qt-yn button.on{background:var(--g1);color:var(--onor);border-color:var(--g1)}
.qt-kv{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:5px 0}
.qt-kv b{font-weight:900}
.qt-hl{background:var(--soft);border-radius:14px;padding:12px 13px;font-size:13.5px;line-height:1.7}
.qt-code{background:var(--soft2);border:1px solid var(--bd);border-radius:14px;padding:12px;font-size:12.5px;line-height:1.75;white-space:pre-wrap;direction:rtl;max-height:340px;overflow:auto}
html[dir=ltr] .qt-code{direction:ltr}
.qt-bar{height:9px;border-radius:9px;background:var(--track);overflow:hidden}
.qt-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--g2),var(--g1))}
.qt-dim{margin:12px 0}
.qt-dot{width:9px;height:9px;border-radius:50%;display:inline-block}
</style>`;
(function(){const s=document.createElement('style');s.textContent=QT_CSS.replace(/<\/?style[^>]*>/g,'');document.head.appendChild(s)})();
function qhId(){return Math.random().toString(36).slice(2,8)}
function qhSave(){try{save()}catch(e){}}
function qhRe(){const y=window.scrollY;try{route()}catch(e){}try{window.scrollTo(0,y)}catch(e){}}
function qhGo(h){go(h)}

/* ---------- complaint analysis ---------- */
const CT={
 fb:{n:['جسم غريب','Foreign body'],r:2,ia:[['احتجز الدفعة وافصل المنتج المرتجع في مكان مقفول','Hold the batch and segregate the returned product'],['افحص عينة الاحتفاظ من نفس الدفعة','Inspect the retention sample from the same batch'],['تتبّع الدفعة: فين اتوزعت وكام وحدة','Trace the batch: where it went and how many units'],['افحص خط الإنتاج: المعدات والمناخل والكاشف','Inspect the line: equipment, sieves, detector']],
  c:[['تآكل أو كسر في أجزاء المعدة','Worn or broken machine part'],['خطوة نخل أو تصفية مش كافية','Sieving or straining not adequate'],['تلوث من العبوة أو التغليف','Contamination from the packaging'],['أجسام غريبة من البيئة أو العمال','Foreign matter from the environment or people'],['كاشف المعادن مش مغطي (لو الجسم معدني)','Metal detector not covering it (if metallic)']]},
 taste:{n:['طعم أو رائحة غريبة','Off-taste or off-odour'],r:1,ia:[['احتجز الدفعة وتأكد من عينة الاحتفاظ','Hold the batch and check the retention sample'],['راجع سجل التنظيف قبل التشغيلة','Check the cleaning record before the run'],['راجع المواد الخام المستلمة في نفس اليوم','Check raw materials received the same day']],
  c:[['بقايا منظفات أو مواد تنظيف','Cleaning or sanitiser residues'],['مادة خام ردية أو منتهية','Poor or expired raw material'],['تحلل ميكروبي مبكر','Early microbial spoilage'],['تفاعل مع مادة التغليف','Reaction with packaging material'],['تخزين أو نقل في حرارة عالية','Storage or transport at high temperature']]},
 spoil:{n:['تلف أو عفن','Spoilage or mould'],r:2,ia:[['احتجز الدفعة كلها ووقّف التوزيع','Hold the whole batch and stop distribution'],['افحص عينة الاحتفاظ وحرارة المخزن','Inspect the retention sample and store temperature'],['راجع سجلات سلسلة التبريد من الإنتاج للتجزئة','Review cold chain records from production to retail'],['قيّم احتمال السحب من السوق','Assess whether a recall is needed']],
  c:[['كسر سلسلة التبريد','Cold chain break'],['معالجة حرارية غير كافية','Inadequate heat treatment'],['تلوث بعد المعالجة الحرارية','Post-process contamination'],['عبوة غير محكمة','Inadequate seal integrity'],['نشاط مائي أو pH بيسمح بالنمو','Water activity or pH allowing growth']]},
 leak:{n:['تسريب أو عيب عبوة','Leak or packaging defect'],r:2,ia:[['اختبر عبوات من نفس الدفعة (ضغط/فراغ)','Test packs from the same batch (pressure/vacuum)'],['راجع إعدادات ماكينة الغلق','Check the sealing machine settings'],['افحص حالة النقل والتخزين','Inspect transport and storage handling']],
  c:[['ضبط غير صحيح لماكينة الغلق','Incorrect sealer settings'],['مادة تغليف معيبة','Defective packaging material'],['تلف ميكانيكي أثناء النقل','Mechanical damage in transit'],['تبريد أو تجميد غيّر خصائص العبوة','Cooling or freezing altering the pack'],['تراكم منتج على سير الغلق','Product build-up on the sealing jaw']]},
 weight:{n:['وزن أقل من المكتوب','Underweight'],r:1,ia:[['وزن 10 عبوات من نفس الدفعة','Weigh 10 packs from the same batch'],['راجع معايرة الميزان وسجل الوزن','Check scale calibration and the weight log'],['راجع ضبط ماكينة التعبئة','Check the filling machine setting']],
  c:[['ميزان غير معاير','Scale out of calibration'],['ضبط حجم التعبئة اتغير','Filling volume drifted'],['فقد منتج أثناء التعبئة','Product loss during filling'],['وزن العبوة الفارغة اتغير','Tare weight changed']]},
 label:{n:['بطاقة أو مسبب حساسية','Label or allergen'],r:3,ia:[['وقّف توزيع الدفعة فورًا','Stop distribution of the batch immediately'],['قارن البطاقة بالمواصفة المعتمدة','Compare the label to the approved specification'],['راجع احتمال وجود مسبب حساسية غير معلن','Assess undeclared allergen risk'],['قيّم السحب من السوق فورًا','Assess immediate recall']],
  c:[['بطاقة قديمة استُخدمت في التشغيلة','Old label used for the run'],['تغيير تركيبة بدون تحديث البطاقة','Recipe changed without a label update'],['انتقال مسبب حساسية من تشغيلة سابقة','Allergen carry-over from a previous run'],['خطأ في تاريخ الإنتاج أو الصلاحية','Wrong production or expiry date']]},
 illness:{n:['ادعاء مرض أو إصابة','Illness or injury claim'],r:3,ia:[['وقّف الدفعة وقيّم السحب فورًا','Stop the batch and assess a recall now'],['بلّغ الإدارة العليا وجهة الصحة المختصة حسب اللوائح','Notify top management and the authority as required'],['ابعت عينات للمعمل (منتج + عينة احتفاظ)','Send samples to the lab (product + retention)'],['سجّل كل تفاصيل الشكوى والتواصل مع العميل','Record every complaint detail and the customer contact']],
  c:[['مسبب مرضي نجا من المعالجة الحرارية','Pathogen survived the heat treatment'],['تلوث بعد المعالجة','Post-process contamination'],['كسر سلسلة التبريد','Cold chain break'],['مسبب حساسية غير معلن','Undeclared allergen'],['تلوث كيميائي أو جسم غريب حاد','Chemical contamination or a sharp foreign body']]},
 texture:{n:['قوام أو لون غير طبيعي','Texture or colour'],r:1,ia:[['راجع عينة الاحتفاظ وصور الشكوى','Check the retention sample and the customer photos'],['راجع سجلات العملية (حرارة/زمن/خلط)','Check process records (temperature/time/mixing)'],['راجع دفعات المواد الخام','Check raw material lots']],
  c:[['اختلاف في المادة الخام','Raw material variation'],['انحراف في زمن أو حرارة العملية','Process time or temperature drift'],['خطأ في الخلط أو النسبة','Mixing or ratio error'],['تغير في ظروف التخزين','Change in storage conditions'],['تفاعل مع التغليف','Interaction with packaging']]},
 expired:{n:['منتهي الصلاحية عند الاستلام','Expired on receipt'],r:2,ia:[['احتجز الكمية فورًا','Hold the quantity immediately'],['راجع تاريخ الإنتاج وسياسة الاستلام','Check the production date and the receiving policy'],['راجع مخزون نفس المورد','Check stock from the same supplier']],
  c:[['سياسة استلام مش بتحدد حد أدنى للصلاحية المتبقية','Receiving policy has no minimum remaining shelf life'],['خطأ في تدوير المخزون (FIFO)','FIFO rotation error'],['المورد شحن مخزون قديم','Supplier shipped old stock'],['خطأ في قراءة التاريخ','Date misread']]},
 other:{n:['شكوى تانية','Other complaint'],r:1,ia:[['احتجز الدفعة المرتبطة وافحص عينة الاحتفاظ','Hold the related batch and check the retention sample'],['اجمع تفاصيل كاملة من العميل','Collect full details from the customer'],['راجع سجلات الدفعة','Review the batch records']],
  c:[['خطأ بشري في التنفيذ','Human error in execution'],['عيب في المعدة','Equipment fault'],['مادة خام غير مطابقة','Non-conforming raw material'],['طريقة أو إجراء غير واضح','Unclear method or procedure'],['ظروف بيئية غير مضبوطة','Uncontrolled environmental conditions']]}
};
function cqState(){ST.cmp=ST.cmp||{list:[]};return ST.cmp}
function cpRiskLabel(r){return r>=3?t('حرج — سلامة الغذاء','Critical - food safety'):r===2?t('عالي','High'):r===1?t('متوسط','Medium'):t('منخفض','Low')}
function cpRiskCls(r){return r>=3?'bad':r===2?'mid':'ok'}
function cpFind(id){return cqState().list.find(x=>x.id===id)}
function CP(h){
 if(h[1]==='new')return cpNew();
 if(h[1]==='r')return cpResult(h[2]);
 const list=cqState().list;
 return hdr('/home',t('تحليل شكاوى العملاء','Complaint analysis'))
 +`<div class="hero" style="padding:18px"><div class="sub" style="color:var(--g1);font-weight:800">${t('أداة جودة','Quality tool')}</div><h1 class="gold" style="font-size:23px;margin:6px 0 8px">${t('من الشكوى لتقرير جاهز','From complaint to a finished report')}</h1><div class="sub">${t('تكتب الشكوى، والتطبيق يطلعلك تصنيف الخطر، الإجراء الفوري، الأسباب المحتملة، والسبب الجذري والإجراء التصحيحي والوقائي.','Enter the complaint and get the risk level, immediate action, likely causes, then the root cause, corrective and preventive action.')}</div></div>`
 +`<button class="btn gold-b full" style="margin-top:14px" data-go="${(!proOn()&&cqState().list.length>=1)?'/full':'/comp/new'}">+ ${t('شكوى جديدة','New complaint')}</button>`
 +(list.length?`<div class="sec">${t('الشكاوى المحللة','Analysed complaints')} (${AR(list.length)})</div>`+list.slice().reverse().map(x=>`<div class="qt-step" data-go="/comp/r/${x.id}"><span class="qt-n">${x.risk>=3?'!':x.risk===2?'▲':'•'}</span><div style="flex:1"><b style="font-size:14px">${E(x.prod||t('منتج','Product'))}</b><div class="sub">${E(t(CT[x.type].n[0],CT[x.type].n[1]))} · ${cpRiskLabel(x.risk)} · ${E(x.at||'')}</div></div><span style="color:var(--g1)">‹</span></div>`).join('')
  :`<div class="card" style="margin-top:14px"><div class="sub">${t('مفيش شكاوى محللة لسه.','No analysed complaints yet.')}</div></div>`)
 +`<div class="note" style="margin-top:12px">${t('الأداة مبنية على 8.5.3 و10.2 في ISO 9001 ومبدأ ISO 10002: الاستلام والتوثيق، التصنيف، الإجراء الفوري، السبب الجذري، التصحيح والوقاية، والتحقق من الفاعلية.','Built on 8.5.3 and 10.2 of ISO 9001 and the ISO 10002 principle: record, classify, immediate action, root cause, correction and prevention, effectiveness check.')}</div>`;
}
function cpNew(){
 return hdr('/comp',t('شكوى جديدة','New complaint'))
 +`<div class="card"><label class="qt-lbl">${t('المنتج','Product')}</label><input type="text" autocomplete="off" spellcheck="false" dir="auto" style="width:100%;border:1px solid var(--bd);border-radius:14px;padding:12px;font:inherit;font-size:15px;background:var(--bg);color:var(--tx);text-align:start" id="cn_prod" placeholder="${t('اسم المنتج','Product name')}">
 <label class="qt-lbl">${t('رقم الدفعة','Batch number')}</label><input type="text" autocomplete="off" spellcheck="false" dir="auto" style="width:100%;border:1px solid var(--bd);border-radius:14px;padding:12px;font:inherit;font-size:15px;background:var(--bg);color:var(--tx);text-align:start" id="cn_batch" placeholder="${t('مثال: B-2026-114','e.g. B-2026-114')}">
 <label class="qt-lbl">${t('نوع الشكوى','Complaint type')}</label><div class="qt-chips" id="cn_type">`
 +Object.keys(CT).map(k=>`<button class="qt-chip" data-cnt="${k}">${t(CT[k].n[0],CT[k].n[1])}</button>`).join('')
 +`</div>
 <label class="qt-lbl">${t('الخطورة','Severity')}</label><div class="qt-chips" id="cn_sev"><button class="qt-chip" data-cns="0">${t('جودة بس','Quality only')}</button><button class="qt-chip" data-cns="1">${t('خطر محتمل','Possible hazard')}</button><button class="qt-chip" data-cns="2">${t('مرض أو إصابة','Illness or injury')}</button></div>
 <label class="qt-lbl">${t('عدد الوحدات المتأثرة','Units affected')}</label><input type="text" autocomplete="off" spellcheck="false" dir="auto" style="width:100%;border:1px solid var(--bd);border-radius:14px;padding:12px;font:inherit;font-size:15px;background:var(--bg);color:var(--tx);text-align:start" id="cn_qty" inputmode="numeric" placeholder="0">
 <label class="qt-lbl">${t('وصف الشكوى بكلامك','The complaint in your words')}</label><textarea dir="auto" style="width:100%;border:1px solid var(--bd);border-radius:14px;padding:12px;font:inherit;font-size:15px;background:var(--bg);color:var(--tx);text-align:start;min-height:90px;resize:vertical;line-height:1.7" id="cn_txt" placeholder="${t('مثال: عميل لقى جسم صلب في عبوة زبادي','e.g. customer found a hard object in a yoghurt pack')}"></textarea></div>`
 +`<div id="cn_err" class="sub" style="color:var(--rd);margin-top:10px;min-height:16px"></div>`
 +`<button class="btn gold-b full" style="margin-top:6px" id="cn_go">${t('حلّل الشكوى','Analyse')}</button>`;
}
function cpAnalyse(o){
 const base=CT[o.type].r;let risk=base;
 if(o.sev===2)risk=3;else if(o.sev===1&&risk<2)risk=2;
 const x={id:qhId(),at:new Date().toISOString().slice(0,10),prod:o.prod,batch:o.batch,type:o.type,sev:o.sev,qty:o.qty,txt:o.txt,risk,cause:-1,why5:'',corr:'',prev:'',done:{}};
 cqState().list.push(x);if(cqState().list.length>40)cqState().list.shift();qhSave();return x}
function cpResult(id){
 const x=cpFind(id);if(!x)return hdr('/comp',t('شكوى','Complaint'))+`<div class="card"><div class="sub">${t('مش موجودة.','Not found.')}</div></div>`;
 const T=CT[x.type],ia=T.ia.concat([[t('سجّل الشكوى في سجل الشكاوى وحدّد مسؤول وميعاد','Log it in the complaint register with an owner and a due date')]]);
 const causes=T.c;
 const chosen=x.cause>=0?causes[x.cause]:null;
 return hdr('/comp',t('تحليل الشكوى','Complaint analysis'))
 +`<div class="card"><div class="row" style="justify-content:space-between"><b>${E(x.prod||t('منتج','Product'))}</b><span class="qt-badge ${cpRiskCls(x.risk)}">${cpRiskLabel(x.risk)}</span></div><div class="sub" style="margin-top:6px">${E(t(T.n[0],T.n[1]))}${x.batch?' · '+t('دفعة','batch')+' '+E(x.batch):''}${x.qty?' · '+AR(x.qty)+' '+t('وحدة','units'):''} · ${E(x.at||'')}</div>${x.txt?`<div class="qt-hl" style="margin-top:10px">${E(x.txt)}</div>`:''}</div>`
 +`<div class="sec">${t('الإجراء الفوري','Immediate action')}</div>`
 +ia.map((a,i)=>`<button class="item" data-cpd="${x.id}|${i}" style="width:100%;text-align:start"><span style="flex:none;width:22px;height:22px;border-radius:7px;border:1.5px solid var(--bd);display:grid;place-items:center;font-size:13px;${(x.done||{})[i]?'background:var(--em);color:#04230f;border-color:var(--em)':''}">${(x.done||{})[i]?'✓':''}</span><span class="tt">${E(a[0])}</span></button>`).join('')
 +`<div class="sec">${t('السبب الجذري — اختار الأقرب','Root cause - pick the closest')}</div>`
 +causes.map((cc,i)=>`<button class="opt ${x.cause===i?'sel':''}" data-cpc="${x.id}|${i}" style="width:100%"><span style="flex:1;font-size:14px">${E(t(cc[0],cc[1]))}</span></button>`).join('')
 +`<label class="qt-lbl">${t('ليه؟ ليه؟ — سطر لكل ليه','5 Whys - one line per why')}</label><textarea dir="auto" style="width:100%;border:1px solid var(--bd);border-radius:14px;padding:12px;font:inherit;font-size:15px;background:var(--bg);color:var(--tx);text-align:start;min-height:90px;resize:vertical;line-height:1.7;min-height:120px" id="cp_w5" data-cpw="${x.id}" placeholder="${t('ليه 1: ...','Why 1: ...')}">${E(x.why5||'')}</textarea>`
 +`<label class="qt-lbl">${t('الإجراء التصحيحي','Corrective action')}</label><textarea dir="auto" style="width:100%;border:1px solid var(--bd);border-radius:14px;padding:12px;font:inherit;font-size:15px;background:var(--bg);color:var(--tx);text-align:start;min-height:90px;resize:vertical;line-height:1.7;min-height:110px" id="cp_corr" data-cpcorr="${x.id}">${E(x.corr||'')}</textarea>`
 +`<label class="qt-lbl">${t('الإجراء الوقائي','Preventive action')}</label><textarea dir="auto" style="width:100%;border:1px solid var(--bd);border-radius:14px;padding:12px;font:inherit;font-size:15px;background:var(--bg);color:var(--tx);text-align:start;min-height:90px;resize:vertical;line-height:1.7;min-height:110px" id="cp_prev" data-cpprev="${x.id}">${E(x.prev||'')}</textarea>`
 +`<button class="btn full" style="margin-top:10px" id="cp_fill">✨ ${t('املا التصحيحي والوقائي من السبب اللي اخترته','Fill corrective and preventive from the chosen cause')}</button>`
 +`<div class="sec">${t('التقرير','The report')}</div>`
 +`<div class="qt-code" id="cp_txt">${E(cpReport(x))}</div>`
 +`<button class="btn full" style="margin-top:10px" data-aiask="1">AI — ${t('راجع السبب الجذري مع مساعد الجودة','Review the root cause with the assistant')}</button><div class="row" style="gap:8px;margin-top:10px"><button class="qt-mini g" id="cp_copy" style="flex:1">📋 ${t('انسخ التقرير','Copy the report')}</button><button class="qt-mini" id="cp_share" style="flex:1">📤 ${t('شارك','Share')}</button></div>`
 +`<div class="note" style="margin-top:12px">${t('التحليل مسودة استرشادية، والقرار النهائي لفريق الجودة بعد التحقق من الأدلة.','This analysis is a guided draft; the final decision is the quality team\'s after checking the evidence.')}</div>`;
}
function cpReport(x){
 const T=CT[x.type],causes=T.c,ch=x.cause>=0?causes[x.cause]:null;
 const L=[];
 L.push(t('تقرير شكوى عميل','Customer complaint report'));
 L.push(t('التاريخ','Date')+': '+(x.at||''));
 L.push(t('المنتج','Product')+': '+(x.prod||'—')+'   '+t('الدفعة','Batch')+': '+(x.batch||'—')+'   '+t('الكمية','Qty')+': '+(x.qty||'—'));
 L.push(t('النوع','Type')+': '+t(T.n[0],T.n[1])+'   '+t('تصنيف الخطر','Risk')+': '+cpRiskLabel(x.risk));
 if(x.txt)L.push(t('الوصف','Description')+': '+x.txt);
 L.push('');
 L.push(t('الإجراء الفوري','Immediate action')+':');
 T.ia.forEach(a=>L.push('• '+a[0]));
 L.push('');
 L.push(t('السبب الجذري','Root cause')+': '+(ch?t(ch[0],ch[1]):t('لسه محددش','not set yet')));
 if(x.why5)L.push(t('سلسلة الليه','5 Whys')+':\n'+x.why5);
 L.push('');
 L.push(t('الإجراء التصحيحي','Corrective action')+': '+(x.corr||'—'));
 L.push(t('الإجراء الوقائي','Preventive action')+': '+(x.prev||'—'));
 L.push(t('التحقق من الفاعلية','Effectiveness check')+': '+t('مراجعة 3 دفعات بعد الإجراء + مؤشر الشكاوى المتكررة','review the next 3 batches + the repeat-complaint trend'));
 return L.join('\n')}
/* ---------- quality culture survey ---------- */
const CL=[
 {k:'lead',n:['التزام الإدارة العليا','Top management commitment'],s:[
  ['الإدارة بتتكلم عن الجودة كأولوية حقيقية، مش شعار','Management treats quality as a real priority, not a slogan'],
  ['الإدارة بتوفر وقت وفلوس للجودة لما نطلب','Management provides time and money for quality when we ask'],
  ['المديرين بيراجعوا مؤشرات الجودة بأنفسهم','Managers review quality indicators themselves']],
  act:['اجتماع شهري قصير للإدارة يراجع مؤشرات الجودة وقراراته موثقة','A short monthly management review of quality indicators with documented decisions','حط هدف جودة واحد لكل قسم في تقييم الأداء','Put one quality objective per department into performance reviews']},
 {k:'comm',n:['التواصل','Communication'],s:[
  ['كل واحد عارف أهداف الجودة بتاعة شغله','Everyone knows the quality goals for their own work'],
  ['المعلومات عن الأخطاء والمشاكل بتوصل لكل اللي محتاجها بسرعة','Information about problems reaches everyone who needs it quickly'],
  ['فيه قنوات واضحة أقول فيها المشكلة من غير خوف','There are clear channels to raise a problem without fear']],
  act:['لوحة يومية في الخط فيها آخر المشاكل والقرارات','A daily board on the line with the latest issues and decisions','اجتماع 5 دقائق في بداية الوردية عن مشاكل اليوم اللي قبله','A 5-minute shift-start huddle on yesterday\'s issues']},
 {k:'train',n:['التدريب والكفاءة','Training and competence'],s:[
  ['كل واحد اتدرّب على المهام اللي بيعملها قبل ما يبدأ','Everyone is trained for their tasks before starting'],
  ['التدريب بيتحدث لما الإجراءات أو المنتجات تتغير','Training is updated when procedures or products change'],
  ['بنقيس كفاءة التدريب بأثره في الشغل مش بحضور المحاضرات','We measure training by its effect on the work, not attendance']],
  act:['مصفوفة مهارات لكل وظيفة وتحديثها كل 6 شهور','A skills matrix per role, refreshed every 6 months','تقييم عملي بعد كل تدريب (مش شهادة حضور بس)','A practical assessment after each training, not just attendance']},
 {k:'own',n:['التمكين والمسؤولية','Ownership and empowerment'],s:[
  ['كل واحد مسؤول عن جودة شغله وبيعرف حدوده','Everyone owns the quality of their work and knows their limits'],
  ['أي حد يقدر يوقف خط أو دفعة لو شاف مشكلة','Anyone can stop a line or a batch if they see a problem'],
  ['الاقتراحات من العمال بتتنفذ فعلاً','Suggestions from operators actually get implemented']],
  act:['حق إيقاف الخط مكتوب وواضح لكل مشغّل','A written stop-the-line right for every operator','شهر للاقتراحات مع رد مكتوب على كل اقتراح','A suggestion month with a written reply to every idea']},
 {k:'learn',n:['التعلم من الأخطاء','Learning from mistakes'],s:[
  ['لما يحصل خطأ بنسأل ليه مش مين','When something goes wrong we ask why, not who'],
  ['بناخد العبرة من الشكاوى والأخطاء وبنغيّر النظام','We learn from complaints and errors and change the system'],
  ['الناس بتقول الحقيقة عن الأخطاء من غير ما تخاف العقاب','People report mistakes without fear of punishment']],
  act:['سياسة "الإبلاغ المبكر مش عقاب" مكتوبة ومعروفة','A written "early reporting is not punished" policy','مراجعة أخطاء شهرية بأمثلة حقيقية ونتيجة واضحة','A monthly error review with real examples and an outcome']},
 {k:'res',n:['الموارد والتحفيز','Resources and recognition'],s:[
  ['عندنا الأدوات والمعدات والوقت اللي محتاجينه','We have the tools, equipment and time we need'],
  ['الأداء في الجودة بيتقدّر وبيتحفّز عليه','Good quality performance is recognised and rewarded'],
  ['عدد الناس في الجودة مناسب لحجم الشغل','The number of people in quality fits the workload']],
  act:['جولة شهرية لتحديد نقص الأدوات وترتيب الأولويات','A monthly walk to list tool gaps and rank them','تقدير علني لفريق حقق أفضل تحسن في الجودة','Public recognition for the team with the best quality improvement']}
];
function CULN(){var n=0;for(var i=0;i<CL.length;i++)n+=(CL[i].s||[]).length;return n}
const CLSCALE=[[1,'أرفض بشدة','Strongly disagree'],[2,'أرفض','Disagree'],[3,'محايد','Neutral'],[4,'أوافق','Agree'],[5,'أوافق بشدة','Strongly agree']];
function culState(){ST.cul=ST.cul||{resp:[]};ST.cul.resp=ST.cul.resp||[];return ST.cul}
function culItems(){const out=[];CL.forEach((d,di)=>d.s.forEach((s,si)=>out.push({d:di,i:si,ar:s[0],en:s[1],r:s.r?1:0})));return out}
function culScore(ans){
 const per=CL.map(()=>({n:0,sum:0}));
 culItems().forEach((it,i)=>{const v=ans[i];if(v){per[it.d].n++;per[it.d].sum+=(it.r?6-v:v)}});
 const pct=a=>a.n?((a.sum/a.n)-1)/4*100:0;
 const dims=per.map((p,i)=>({k:CL[i].k,p:pct(p),n:p.n}));
 const all=per.reduce((a,p)=>({n:a.n+p.n,sum:a.sum+p.sum}),{n:0,sum:0});
 return {dims,total:pct(all),n:all.n}}
function culBand(p){return p>=85?[t('ثقافة قوية','Strong culture'),'ok']:p>=70?[t('جيدة','Good'),'ok']:p>=50?[t('ناشئة','Developing'),'mid']:[t('ضعيفة','Weak'),'bad']}
function culAvg(){
 const r=culState().resp;if(!r.length)return null;
 const n=culItems().length;const ans=[];
 for(let i=0;i<n;i++){const vs=r.map(x=>x.ans[i]).filter(Boolean);ans[i]=vs.length?vs.reduce((a,b)=>a+b,0)/vs.length:0}
 return {ans,score:culScore(ans),count:r.length}}
function CUL(h){
 if(h[1]==='q')return culQ(+h[2]||0);
 if(h[1]==='r')return culR();
 const a=culAvg();
 return hdr('/home',t('مقياس ثقافة الجودة','Quality culture survey'))
 +`<div class="hero" style="padding:18px"><div class="sub" style="color:var(--g1);font-weight:800">${t('أداة جودة','Quality tool')}</div><h1 class="gold" style="font-size:23px;margin:6px 0 8px">${t('قيس ثقافة الجودة عندك','Measure the quality culture where you are')}</h1><div class="sub">${t(CULN()+' سؤال قصير، الفريق يجاوب عليها، والتطبيق يطلعلك النسبة ونقاط الضعف وإيه اللي تعمله.',CULN()+' short questions the team answers; you get the score, the weak areas and what to do.')}</div></div>`
 +(a?`<div class="card" style="margin-top:14px" data-go="/cul/r"><div class="row" style="justify-content:space-between"><b>${t('آخر نتيجة','Latest result')}</b><span class="qt-badge ${culBand(a.score.total)[1]}">${AR(Math.round(a.score.total))}٪ · ${culBand(a.score.total)[0]}</span></div><div class="sub" style="margin-top:6px">${AR(a.count)} ${t('استجابة','responses')} · ${t('افتح التفاصيل','open the details')} ‹</div></div>`:'')
 +`<button class="btn gold-b full" style="margin-top:14px" data-culstart>+ ${t('استجابة جديدة','New response')}</button>`
 +(culState().resp.length?`<button class="btn full" style="margin-top:8px" data-go="/cul/r">${t('شوف النتيجة','See the result')}</button><button class="btn full" style="margin-top:8px" data-culclear>${t('امسح كل الاستجابات','Clear all responses')}</button>`:'')
 +`<div class="note" style="margin-top:12px">${t('الاستبيان بيغطي 6 أبعاد: التزام الإدارة، التواصل، التدريب، التمكين، التعلم من الأخطاء، الموارد. جاوب بصراحة — النتيجة للتحسين مش للتقييم.','The survey covers 6 dimensions: management commitment, communication, training, empowerment, learning from mistakes, resources. Answer honestly - it is for improvement, not appraisal.')}</div>`;
}
function culQ(page){
 const items=culItems();const per=3;const start=page*per;const slice=items.slice(start,start+per);
 const cur=ST.culCur||(ST.culCur={ans:{}});
 const total=Math.ceil(items.length/per);
 return hdr('/cul',t('استبيان ثقافة الجودة','Quality culture survey'))
 +`<div class="card"><div class="row" style="justify-content:space-between"><b>${t('صفحة','Page')} ${AR(page+1)}/${AR(total)}</b><span class="qt-badge">${CL[slice[0].d].n[LANG==='en'?1:0]}</span></div><div class="qt-bar" style="margin-top:10px"><i style="width:${Math.round((start+slice.length)/items.length*100)}%"></i></div></div>`
 +slice.map(it=>{const idx=items.indexOf(it);const v=cur.ans[idx];
  return `<div class="card" style="margin-top:12px"><div style="font-weight:800;font-size:14.5px;line-height:1.6">${E(t(it.ar,it.en))}</div><div class="qt-chips" style="margin-top:10px">`
  +CLSCALE.map(sc=>`<button class="qt-chip ${v===sc[0]?'on':''}" data-culset="${idx}|${sc[0]}">${AR(sc[0])}</button>`).join('')
  +`</div><div class="sub" style="margin-top:6px">${AR(1)} = ${t(CLSCALE[0][1],CLSCALE[0][2])} — ${AR(5)} = ${t(CLSCALE[4][1],CLSCALE[4][2])}</div></div>`}).join('')
 +`<div class="row" style="gap:8px;margin-top:16px">${page>0?`<button class="btn" style="flex:1" data-go="/cul/q/${page-1}">${t('السابق','Back')}</button>`:''}<button class="btn gold-b" style="flex:1" data-culnext="${page}">${page>=total-1?t('خلص','Finish'):t('التالي','Next')}</button></div>`;
}
function culR(){
 const a=culAvg();
 if(!a)return hdr('/cul',t('النتيجة','Result'))+`<div class="card"><div class="sub">${t('مفيش استجابات لسه.','No responses yet.')}</div></div>`;
 const s=a.score,band=culBand(s.total);
 const dims=s.dims.slice().sort((x,y)=>x.p-y.p);
 const weak=dims.filter(d=>d.p<60);
 const acts=[];weak.forEach(d=>{const c=CL.find(x=>x.k===d.k);for(let i=0;i<c.act.length;i+=2)acts.push({d:c.n[LANG==='en'?1:0],t:[c.act[i],c.act[i+1]]})});
 const lines=[];
 lines.push(t('نتيجة مقياس ثقافة الجودة','Quality culture survey result'));
 lines.push(t('عدد الاستجابات','Responses')+': '+a.count+'   '+t('التاريخ','Date')+': '+new Date().toISOString().slice(0,10));
 lines.push(t('النسبة العامة','Overall')+': '+Math.round(s.total)+'%  ('+band[0]+')');
 lines.push('');
 dims.slice().sort((x,y)=>y.p-x.p).forEach(d=>{const c=CL.find(x=>x.k===d.k);lines.push('• '+t(c.n[0],c.n[1])+': '+Math.round(d.p)+'%')});
 if(weak.length){lines.push('');lines.push(t('أضعف نقطة','Weakest')+': '+t(CL.find(x=>x.k===weak[0].k).n[0],CL.find(x=>x.k===weak[0].k).n[1]));
  lines.push(t('خطة التحسين','Improvement plan')+':');acts.forEach((x,i)=>lines.push((i+1)+') '+x.t))}
 const txt=lines.join('\n');
 return hdr('/cul',t('النتيجة','Result'))
 +`<div class="hero" style="padding:18px"><div class="sub" style="color:var(--g1);font-weight:800">${t('ثقافة الجودة','Quality culture')}</div><h1 class="gold" style="font-size:40px;margin:4px 0 0">${AR(Math.round(s.total))}٪</h1><div class="sub" style="margin-top:4px">${band[0]} · ${AR(a.count)} ${t('استجابة','responses')}</div></div>`
 +`<div class="sec">${t('الأبعاد','Dimensions')}</div><div class="card">`
 +s.dims.slice().sort((x,y)=>y.p-x.p).map(d=>{const c=CL.find(x=>x.k===d.k);const p=Math.round(d.p);
  return `<div class="qt-dim"><div class="row" style="justify-content:space-between;font-size:13.5px"><b>${E(t(c.n[0],c.n[1]))}</b><span class="qt-badge ${p>=70?'ok':p>=50?'mid':'bad'}">${AR(p)}٪</span></div><div class="qt-bar" style="margin-top:6px"><i style="width:${p}%"></i></div></div>`}).join('')
 +`</div>`
 +`<div class="sec">${t('إيه اللي تعمله','What to do')}</div>`
 +(acts.length?`<div class="card">${acts.map((x,i)=>`<div style="padding:8px 0;border-bottom:1px solid var(--bd)"><div class="sub" style="font-size:11.5px;color:var(--g1);font-weight:900">${E(x.d)}</div><div style="font-size:14px;line-height:1.65">${AR(i+1)}. ${E(t(x.t[0],x.t[1]))}</div></div>`).join('')}</div>`
  :`<div class="card ok"><b>✅ ${t('كل الأبعاد فوق 60٪','All dimensions above 60%')}</b><div class="sub" style="margin-top:4px">${t('حافظ على المراجعة الدورية والتحسين المستمر.','Keep the periodic review and improvement going.')}</div></div>`)
 +`<div class="sec">${t('الملخص','Summary')}</div><div class="qt-code" id="cul_txt">${E(txt)}</div>`
 +`<div class="row" style="gap:8px;margin-top:10px"><button class="qt-mini g" id="cul_copy" style="flex:1">📋 ${t('انسخ الملخص','Copy the summary')}</button><button class="qt-mini" id="cul_share" style="flex:1">📤 ${t('شارك','Share')}</button></div>`
 +`<button class="btn full" style="margin-top:10px" data-culstart>+ ${t('استجابة كمان من الفريق','Another team response')}</button>`
 +`<div class="note" style="margin-top:12px">${t('النتيجة انطباع الفريق عن الثقافة، مش تدقيق. كرّرها كل 3–6 شهور واتابع الفرق.','This is the team\'s perception, not an audit. Repeat it every 3-6 months and track the change.')}</div>`;
}
CL[0].s.push(['لما يبقى فيه ضغط تسليم، أول حاجة بتتنازل عنها هي إجراءات الجودة','When delivery pressure hits, quality steps are the first thing dropped']);CL[0].s[3].r=1;
CL[1].s.push(['أغلب اللي بيحصل في الورديات التانية بيعرفوه الناس متأخر أو مش بيعرفوه','Most of what happens on other shifts is learned late or not at all']);CL[1].s[3].r=1;
/* ---------- wiring ---------- */
function qtToast(m){let d=document.getElementById('qtt');if(d)d.remove();d=document.createElement('div');d.id='qtt';d.textContent=m;
 d.style.cssText='position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:var(--g1);color:var(--onor);padding:11px 18px;border-radius:14px;font-weight:800;font-size:14px;z-index:10000;box-shadow:var(--sh)';
 document.body.appendChild(d);setTimeout(()=>{if(d)d.remove()},1800)}
function qtCopy(txt){
 try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(()=>qtToast(t('اتنسخ','Copied')),()=>qtCopyOld(txt));return}}catch(e){}
 qtCopyOld(txt)}
function qtCopyOld(txt){const a=document.createElement('textarea');a.value=txt;a.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy');qtToast(t('اتنسخ','Copied'))}catch(e){qtToast(t('مش قادر أنسخ','Cannot copy'))}a.remove()}
function qtShare(txt){try{if(navigator.share){navigator.share({text:txt}).catch(()=>{});return}}catch(e){}window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank')}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-cnt],[data-cns],[data-cpd],[data-cpc],[data-culstart],[data-culset],[data-culnext],[data-culclear],[data-aiask],#hpsave,#cn_go,#cp_fill,#cp_copy,#cp_share,#hcpdf,#hctxt,#cul_copy,#cul_share');
 if(!el)return;const d=el.dataset;
              if(d.cnt){ST.cnT=d.cnt;document.querySelectorAll('[data-cnt]').forEach(b=>b.classList.toggle('on',b.dataset.cnt===d.cnt));return}
 if(d.cns){ST.cnS=+d.cns;document.querySelectorAll('[data-cns]').forEach(b=>b.classList.toggle('on',+b.dataset.cns===+d.cns));return}
 if(el.id==='cn_go'){const g=id=>{const n=document.getElementById(id);return n?n.value.trim():''};
  if(!proOn()&&cqState().list.length>=1){const ap=document.getElementById('app');if(ap){ap.innerHTML='<div class="view">'+Full(t('تحليل الشكاوى','Complaint analysis'))+'</div>';if(Full.after)Full.after();window.scrollTo(0,0)}return}
  const err=document.getElementById('cn_err');
  if(!ST.cnT){if(err)err.textContent=t('اختار نوع الشكوى.','Pick the complaint type.');return}
  const x=cpAnalyse({prod:g('cn_prod'),batch:g('cn_batch'),type:ST.cnT,sev:(ST.cnS===undefined?-1:ST.cnS),qty:g('cn_qty'),txt:g('cn_txt')});
  ST.cnT=null;ST.cnS=undefined;go('/comp/r/'+x.id);return}
 if(d.cpd){const p=d.cpd.split('|');const x=cpFind(p[0]);if(!x)return;x.done=x.done||{};if(x.done[p[1]])delete x.done[p[1]];else x.done[p[1]]=1;qhSave();qhRe();return}
 if(d.cpc){const p=d.cpc.split('|');const x=cpFind(p[0]);if(!x)return;x.cause=+p[1];qhSave();qhRe();return}
 if(el.id==='cp_fill'){const x=cpFind(SES.h[2]);if(!x||x.cause<0){qtToast(t('اختار سبب جذري الأول','Pick a root cause first'));return}
  const cc=CT[x.type].c[x.cause];
  x.corr=t('تصحيح فوري: إزالة أثر «','Immediate correction: remove the effect of "')+t(cc[0],cc[1])+t('» في الدفعة الحالية وإعادة التحقق قبل الإفراج.','" in the current batch and re-verify before release.');
  x.prev=t('وقاية: تعديل النظام لمنع تكرار «','Prevention: change the system so "')+t(cc[0],cc[1])+t('» (إجراء موثق + تدريب + تحقق من الفاعلية).','" cannot repeat (documented procedure + training + effectiveness check).');
  qhSave();qhRe();return}
 if(el.id==='cp_copy'){qtCopy(cpReport(cpFind(SES.h[2])));return}
 if(el.id==='cp_share'){qtShare(cpReport(cpFind(SES.h[2])));return}
 if(d.aiask){const x=cpFind(SES.h[2]);if(!x)return;
  var ask=t('راجع تحليل شكوى عميل كخبير جودة. المنتج ','Review a customer complaint as a quality expert. Product ')+(x.prod||'-')+t('، الدفعة ',' , batch ')+(x.batch||'-')+t('، النوع ',' , type ')+t(CT[x.type].n[0],CT[x.type].n[1])+t('، والوصف: ',' , description: ')+(x.txt||'-')+t('. اذكر أهم سببين جذريين محتملين وإجراء تصحيحي ووقائي لكل واحد.','. Give the two most likely root causes with a corrective and preventive action for each.');
  qtCopy(ask);qtToast(t('السؤال اتنسخ — الصقه في مساعد الجودة','Copied - paste it in the Quality assistant'));go('/ai');return}
 if(d.culstart!==undefined){ST.culCur={ans:{}};go('/cul/q/0');return}
 if(d.culset){const p=d.culset.split('|');ST.culCur=ST.culCur||{ans:{}};ST.culCur.ans[+p[0]]=+p[1];qhSave();qhRe();return}
 if(d.culnext!==undefined){const page=+d.culnext;const items=culItems();const total=Math.ceil(items.length/3);
  const need=items.slice(page*3,page*3+3).map((_,k)=>page*3+k);
  if(need.some(i=>!ST.culCur||!ST.culCur.ans[i])){qtToast(t('جاوب على الأسئلة التلاتة','Answer all three questions'));return}
  if(page>=total-1){const ans=ST.culCur.ans;const full=items.map((_,i)=>ans[i]||0);
   culState().resp.push({at:new Date().toISOString().slice(0,10),ans:full});ST.culCur=null;qhSave();go('/cul/r');return}
  go('/cul/q/'+(page+1));return}
 if(d.culclear!==undefined){(window.qhAsk||function(m,cb){if(confirm(m))cb()})(t('تمسح كل الاستجابات؟','Clear all responses?'),function(){ST.cul={resp:[]};qhSave();go('/cul')});return}
 if(el.id==='cul_copy'){if(!culAvg())return;qtCopy(document.getElementById('cul_txt').textContent);return}
 if(el.id==='cul_share'){qtShare(document.getElementById('cul_txt').textContent);return}
});
document.addEventListener('input',e=>{
 const el=e.target;const ds=el.dataset||{};
  if(ds.cpw){const x=cpFind(ds.cpw);if(x){x.why5=el.value;qhSave();const b=document.getElementById('cp_txt');if(b)b.textContent=cpReport(x)}return}
 if(ds.cpcorr){const x=cpFind(ds.cpcorr);if(x){x.corr=el.value;qhSave();const b=document.getElementById('cp_txt');if(b)b.textContent=cpReport(x)}return}
 if(ds.cpprev){const x=cpFind(ds.cpprev);if(x){x.prev=el.value;qhSave();const b=document.getElementById('cp_txt');if(b)b.textContent=cpReport(x)}return}
});
function qtCards(){
 const a=culAvg();
 return `<div class="sec">${t('أدوات الجودة','Quality tools')}</div><div class="grid2">`
  +`<button class="tile" data-go="/comp"><span class="ico">📮</span><b>${t('تحليل شكاوى','Complaints')}</b><span>${t('سبب جذري وتقرير','Root cause and report')}</span></button>`
 +`<button class="tile" data-go="/cul"><span class="ico">🧭</span><b>${t('ثقافة الجودة','Culture')}</b><span>${a?AR(Math.round(a.score.total))+'٪ '+t('آخر قياس','latest'):t(CULN()+' سؤال للفريق',CULN()+' team questions')}</span></button>`
 +`</div>`;
}

document.addEventListener('touchend',function(e){
 var el=e.target&&e.target.closest?e.target.closest('.qt-raw input,.qt-raw textarea'):null;
 if(!el)return;
 if(document.activeElement!==el){setTimeout(function(){try{el.focus();if(el.setSelectionRange&&el.value){el.setSelectionRange(el.value.length,el.value.length)}}catch(x){}},0)}
},false);

CP=(function(f){return function(h){return '<div class="qt-raw">'+f(h)+'</div>'}})(CP);
CUL=(function(f){return function(h){return '<div class="qt-raw">'+f(h)+'</div>'}})(CUL);
return {CP:CP,CUL:CUL,qtCards:qtCards};
};
