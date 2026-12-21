let db=empty(),idb,view='home',cur=null;
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const M={stages:'المراحل الموزونة',tasks:'المهام (غير المتكررة)',numeric:'رقمي',manual:'يدوي'};
const S=['نشط','لم يبدأ','متوقف مؤقتاً','مؤجل','مكتمل'];
const fail=()=>alert('تعذّر الحفظ أو القراءة. صدّر نسخة احتياطية ثم أعد فتح التطبيق.');
function save(){const tx=idb.transaction('s','readwrite');tx.objectStore('s').put(db,'db');tx.onerror=tx.onabort=fail;render()}
const opts=(list,val)=>list.map(([v,n])=>`<option value="${v}" ${v==val?'selected':''}>${esc(n)}</option>`).join('');
const names=(k,none)=>[['',none],...db[k].map(x=>[x.id,x.name])];
const forms={reminders:()=>[['title','نص التذكير (اختياري، يُولَّد من الهدف إن تُرك فارغاً)'],['goalId','الهدف',names('goals','بدون')],['taskId','المهمة (تُتخطّى إن أُنجزت اليوم)',names('tasks','بدون')],['mode','النوع',[['daily','يومي (كل الأيام أو أيام محددة)'],['every','كل عدد من الأيام (أسبوعي 7، شهري 30)'],['yearly','سنوي']]],['times','الأوقات، مثل 08:00,20:00'],['days','أيام الأسبوع للنوع اليومي: 0 الأحد … 6 السبت (فارغ = كل الأيام)'],['every','عدد الأيام (للنوع «كل عدد من الأيام»)','number'],['date','تاريخ البدء أو يوم السنة','date'],['enabled','الحالة',[['1','مفعّل'],['0','متوقف']]]],

 goals:()=>[['name','اسم الهدف'],['desc','الوصف'],['area','المجال'],['status','الحالة',S.map(x=>[x,x])],['method','طريقة القياس',Object.entries(M)],['now','الوضع الحالي'],['result','النتيجة المستهدفة'],['startDate','تاريخ البداية','date'],['date','الموعد المستهدف','date'],['priority','الأولوية',['عادية','عالية','منخفضة'].map(x=>[x,x])],['start','قيمة البداية (رقمي)','number'],['current','القيمة الحالية (رقمي)','number'],['target','المستهدف (رقمي)','number'],['pct','النسبة (يدوي)','number'],['notes','ملاحظات']],
 stages:()=>[['name','اسم المرحلة'],['desc','الوصف'],['weight','الوزن','number'],['pct','النسبة (إن لم تكن لها مهام)','number'],['status','الحالة',S.map(x=>[x,x])],['date','تاريخ مستهدف','date'],['notes','ملاحظات']],
 tasks:()=>[['title','المهمة'],['date','التاريخ','date'],['time','الوقت','time'],['repeat','التكرار',[['once','مرة واحدة'],['daily','يومي'],['days','أيام محددة / أسبوعي']]],['days','الأيام (0 الأحد … 6 السبت)، مثل 1,4'],['goalId','الهدف',names('goals','بدون')],['stageId','المرحلة',names('stages','بدون')],['notes','ملاحظات']],
 log:()=>[['title','الإنجاز'],['goalId','الهدف',names('goals','بدون')],['stageId','المرحلة',names('stages','بدون')],['date','التاريخ','date'],['value','الكمية (تُضاف للهدف الرقمي)','number'],['notes','ملاحظة']]};
function edit(k,id,preset={}){
 const old=db[k].find(x=>x.id===id),o=old||{date:iso(),repeat:'once',weight:1,method:'stages',status:'نشط',...preset};
 $('dialog').innerHTML=`<form method="dialog">${forms[k]().map(([n,l,t])=>{const v=Array.isArray(o[n])?o[n].join(','):o[n]??'';return `<label>${l}${Array.isArray(t)?`<select name="${n}">${opts(t,v)}</select>`:`<input name="${n}" type="${t||'text'}" step="any" value="${esc(v)}" ${n==='name'||n==='title'?'required':''}>`}</label>`}).join('')}<button>حفظ</button><button value="x" formnovalidate>إلغاء</button></form>`;
 const gs=$('[name=goalId]'),ss=$('[name=stageId]');
 if(gs&&ss){const sync=()=>{const k=ss.value;ss.innerHTML=opts([['','بدون'],...db.stages.filter(x=>gs.value&&x.goalId===gs.value).map(x=>[x.id,x.name])],k)};gs.onchange=()=>{ss.value='';sync()};sync()}
 $('form').onsubmit=e=>{if(e.submitter.value==='x')return;const f=Object.fromEntries(new FormData(e.target));
  if(k==='reminders'){f.times=f.times.split(/[,،]/).map(x=>x.trim()).filter(x=>/^\d{1,2}:\d{2}$/.test(x)).map(x=>x.padStart(5,'0')).sort();if(!f.times.length)f.times=['09:00'];f.days=f.days.split(/[,،]/).filter(x=>x.trim()).map(Number);f.every=+f.every||1;f.date=f.date||iso()}
  if(k==='tasks'){f.days=f.days.split(/[,،]/).filter(x=>x.trim()).map(Number);f.date=f.date||iso()}
  if(k==='log')f.date=f.date||iso();
  const s=db.stages.find(x=>x.id===f.stageId);if(s)f.goalId=s.goalId;
  if(old){Object.assign(old,f);if(k==='tasks')db.log.filter(l=>l.taskId===id).forEach(l=>Object.assign(l,{title:f.title,goalId:f.goalId,stageId:f.stageId}))}
  else db[k].push({id:uid(),...f});save()};
 $('dialog').showModal()}
function del(k,id){if(!confirm('سيُحذف العنصر وما يتبعه من مراحل ومهام وسجل. متابعة؟'))return;
 const key={goals:'goalId',stages:'stageId',tasks:'taskId'}[k];db[k]=db[k].filter(x=>x.id!==id);db.reminders=db.reminders.filter(r=>k==='goals'?r.goalId!==id:k==='tasks'?r.taskId!==id:true);
 if(k==='goals')['stages','tasks','log'].forEach(c=>db[c]=db[c].filter(x=>x.goalId!==id));
 if(k==='stages')[...db.tasks,...db.log].forEach(x=>{if(x[key]===id)x[key]=''});
 if(k==='tasks')db.log=db.log.filter(x=>x.taskId!==id);
 if(k==='goals')view='goals';save()}
const btn=(a,t)=>`<button onclick="${a}">${t}</button>`;
const tools=(k,x)=>btn(`edit('${k}','${x.id}')`,'تعديل')+btn(`del('${k}','${x.id}')`,'حذف');
const bar=p=>`<div class="bar"><i style="width:${p}%"></i></div><small>${p}%</small>`;
const task=(t,d=iso())=>`<li class="${done(db,t,d)?'ok':''}"><button class="check" aria-label="إكمال" onclick="toggle(db,'${t.id}','${d}');save()">${done(db,t,d)?'✓':''}</button><span>${esc(t.title)}<small>${d!==iso()?d:esc(t.time)}</small></span>${tools('tasks',t)}</li>`;
const list=(a,f)=>a.length?`<ul>${a.map(f).join('')}</ul>`:'<p>لا يوجد شيء بعد.</p>';
const entry=l=>`<li><span>${esc(l.title)}<small>${l.date} ${esc(db.goals.find(g=>g.id===l.goalId)?.name)}</small></span>${l.taskId?'':tools('log',l)}</li>`;
const card=g=>`<article onclick="view='goal';cur='${g.id}';render()" tabindex="0"><b>${esc(g.name)}</b><small>${esc(g.status)}</small>${bar(progress(db,g))}</article>`;
const recent=a=>[...a].sort((x,y)=>y.date.localeCompare(x.date));
function render(){const d=iso();let h='';
 if(view==='home'){const late=db.tasks.filter(t=>t.repeat==='once'&&t.date<d&&!done(db,t,t.date)),today=db.tasks.filter(t=>due(t,d));
  h=`<h1>اليوم</h1><p>${today.filter(t=>done(db,t,d)).length} من ${today.length} مكتملة</p>${list(today,t=>task(t))}${late.length?'<h2>متأخرة</h2>'+list(late,t=>task(t,t.date)):''}<h2>الأهداف النشطة</h2>${db.goals.filter(g=>g.status==='نشط').map(card).join('')}<h2>آخر الإنجازات</h2>${list(recent(db.log).slice(0,5),entry)}`}
 if(view==='goals')h=`<h1>الأهداف</h1>${btn("edit('goals')",'إضافة هدف')}${S.map(s=>{const a=db.goals.filter(g=>g.status===s);return a.length?`<h2>${s}</h2>`+a.map(card).join(''):''}).join('')}`;
 if(view==='goal'){const g=db.goals.find(x=>x.id===cur),ss=db.stages.filter(s=>s.goalId===cur),p=`{goalId:'${cur}'}`;
  h=`<h1>${esc(g.name)}</h1>${bar(progress(db,g))}<p>${[g.desc,g.now,g.result,g.notes].filter(Boolean).map(esc).join('<br>')}</p><p>القياس: ${M[g.method]}</p>${tools('goals',g)}${btn(`edit('reminders',null,{goalId:'${cur}',mode:'every',every:30,times:['09:00'],date:'${d}'})`,'تذكير بالهدف')}
  <h2>المراحل</h2>${btn(`edit('stages',null,${p})`,'إضافة مرحلة')}${list(ss,(s,i)=>`<li><span>${esc(s.name)}<small>وزن ${esc(s.weight)}، ${stagePct(db,s)}%</small></span>${i?btn(`up('${s.id}')`,'↑'):''}${tools('stages',s)}</li>`)}
  <h2>المهام</h2>${btn(`edit('tasks',null,${p})`,'إضافة مهمة')}${list(db.tasks.filter(t=>t.goalId===cur),t=>task(t,t.repeat==='once'?t.date:d))}
  <h2>الإنجازات</h2>${btn(`edit('log',null,${p})`,'تسجيل إنجاز')}${list(recent(db.log.filter(l=>l.goalId===cur)),entry)}`}
 if(view==='rem')h=`<h1>التذكيرات</h1><small>${'Notification'in window?{granted:'الإشعارات مفعّلة',denied:'الإشعارات محظورة من إعدادات المتصفح',default:'الإشعارات غير مفعّلة بعد'}[Notification.permission]:'المتصفح لا يدعم الإشعارات'}. تصل الإشعارات أثناء فتح التطبيق أو بعده بقليل؛ ولتنبيه مضمون والتطبيق مغلق صدّرها إلى تقويم الهاتف.</small>${btn("edit('reminders',null,{mode:'daily',times:['09:00'],every:7,date:'"+d+"'})",'＋ تذكير')}${btn('notif()','تفعيل الإشعارات')}${btn('testN()','تجربة')}${btn('ics()','تصدير للتقويم')}${list(db.reminders,r=>`<li><span>${esc(remLabel(r))}<small>${modeTxt(r)} · ${r.times.join('، ')}${r.enabled==='0'?' · متوقف':''}</small></span>${tools('reminders',r)}</li>`)}`;
 if(view==='data')h=`<h1>البيانات</h1><p>محفوظة على هذا الجهاز فقط، ولا توجد مزامنة.</p>${btn('backup()','تصدير نسخة احتياطية')}<label class="file">استعادة نسخة أو استيراد أهدافي<input type="file" accept=".json" onchange="restore(this.files[0])"></label>`;
 $('main').innerHTML=h;$('#sub').textContent=new Date().toLocaleDateString('ar',{weekday:'long',day:'numeric',month:'long'});document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===(view==='goal'?'goals':view)))}
function up(id){const a=db.stages,i=a.findIndex(s=>s.id===id);let j=i-1;while(j>=0&&a[j].goalId!==a[i].goalId)j--;if(j>=0)[a[i],a[j]]=[a[j],a[i]];save()}
function backup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download=`backup-${iso()}.json`;a.click()}
async function restore(f){try{const d=JSON.parse(await f.text());if(!valid(d))throw 0;if(confirm('ستُستبدل كل البيانات الحالية. متابعة؟')){db=d;db.reminders??=[];view='home';save()}}catch{alert('الملف ليس نسخة احتياطية صالحة. لم يتغير شيء.')}}
const r=indexedDB.open('goals',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onerror=fail;
r.onsuccess=()=>{idb=r.result;const q=idb.transaction('s').objectStore('s').get('db');q.onsuccess=()=>{db=q.result||db;db.reminders??=[];if(!q.result)view='data';render()};q.onerror=fail};
navigator.storage?.persist?.();navigator.serviceWorker?.register('sw.js');

const DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const modeTxt=r=>r.mode==='yearly'?'سنوياً':r.mode==='every'?`كل ${r.every} يوم`:r.days.length?r.days.map(x=>DAYS[x]).join('، '):'يومياً';
const remLabel=r=>{const k=db.tasks.find(x=>x.id===r.taskId),g=db.goals.find(x=>x.id===r.goalId);return r.title||(k?k.title:g?'متابعة: '+g.name:'تذكير')};
const persist=()=>idb.transaction('s','readwrite').objectStore('s').put(db,'db');
const show=(b,tag)=>navigator.serviceWorker.ready.then(r=>r.showNotification('مساري',{body:b,tag,icon:'icon-192.png',badge:'icon-192.png',dir:'rtl',lang:'ar'}));
function fire(){if(!idb||!('Notification'in window)||Notification.permission!=='granted')return;const h=remind(db);if(h.length){persist();h.forEach(x=>show(x.body,x.tag))}}
async function notif(){if(!('Notification'in window))return alert('المتصفح لا يدعم الإشعارات');await Notification.requestPermission();try{const r=await navigator.serviceWorker.ready;await r.periodicSync.register('remind',{minInterval:36e5})}catch{}render()}
function testN(){Notification.permission==='granted'?show('هكذا سيظهر التذكير','test'):alert('فعّل الإشعارات أولاً')}
function ics(){const D=['SU','MO','TU','WE','TH','FR','SA'],z=new Date().toISOString().replace(/[-:]|\.\d+/g,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//masari//AR'];
 db.reminders.filter(r=>r.enabled!=='0').forEach(r=>r.times.forEach(t=>{const s=r.date.replace(/-/g,'')+'T'+t.replace(':','')+'00',x=remLabel(r).replace(/[,;\n]/g,' ');
  const u=r.mode==='yearly'?'FREQ=YEARLY':r.mode==='every'?'FREQ=DAILY;INTERVAL='+r.every:r.days.length?'FREQ=WEEKLY;BYDAY='+r.days.map(i=>D[i]).join(','):'FREQ=DAILY';
  L.push('BEGIN:VEVENT','UID:'+r.id+t.replace(':','')+'@masari','DTSTAMP:'+z,'DTSTART:'+s,'DURATION:PT10M','RRULE:'+u,'SUMMARY:'+x,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+x,'TRIGGER:PT0M','END:VALARM','END:VEVENT')}));
 if(L.length<4)return alert('لا توجد تذكيرات مفعّلة');L.push('END:VCALENDAR');const e=document.createElement('a');e.href=URL.createObjectURL(new Blob([L.join('\r\n')],{type:'text/calendar'}));e.download='masari-reminders.ics';e.click()}
setInterval(fire,3e4);document.addEventListener('visibilitychange',fire);setTimeout(fire,1500);
