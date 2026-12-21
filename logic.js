const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const iso=(d=new Date())=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const empty=()=>({v:1,goals:[],stages:[],tasks:[],log:[],reminders:[]});
const due=(t,d)=>t.repeat==='once'?t.date===d:d>=t.date&&(t.repeat==='daily'||t.days.includes(new Date(d+'T12:00').getDay()));
const done=(db,t,d)=>db.log.some(l=>l.taskId===t.id&&(t.repeat==='once'||l.date===d));
function toggle(db,id,d){const t=db.tasks.find(x=>x.id===id);
 if(done(db,t,d))db.log=db.log.filter(l=>!(l.taskId===id&&(t.repeat==='once'||l.date===d)));
 else db.log.push({id:uid(),taskId:id,goalId:t.goalId,stageId:t.stageId,title:t.title,date:d,at:new Date().toISOString()});}
const clamp=n=>Math.max(0,Math.min(100,Math.round(n||0)));
const ratio=(db,ts)=>ts.length?clamp(100*ts.filter(t=>done(db,t,t.date)).length/ts.length):0;
function stagePct(db,s){const ts=db.tasks.filter(t=>t.stageId===s.id&&t.repeat==='once');return ts.length?ratio(db,ts):clamp(s.pct)}
function progress(db,g){
 if(g.method==='manual')return clamp(g.pct);
 if(g.method==='tasks')return ratio(db,db.tasks.filter(t=>t.goalId===g.id&&t.repeat==='once'));
 if(g.method==='numeric'){const sum=db.log.filter(l=>l.goalId===g.id).reduce((a,l)=>a+(+l.value||0),0);
  return g.target==g.start?0:clamp(100*((+g.current||0)+sum-g.start)/(g.target-g.start))}
 const ss=db.stages.filter(s=>s.goalId===g.id),w=ss.reduce((a,s)=>a+(+s.weight||0),0);
 return w?clamp(ss.reduce((a,s)=>a+stagePct(db,s)*s.weight,0)/w):0}
const valid=d=>!!d&&d.v===1&&(d.reminders===undefined||Array.isArray(d.reminders))&&['goals','stages','tasks','log'].every(k=>Array.isArray(d[k])&&d[k].every(x=>x&&/^[\w-]+$/.test(x.id)));
const hm=d=>d.toTimeString().slice(0,5);
const gap=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const hit=(r,d)=>r.mode==='yearly'?d.slice(5)===(r.date||'').slice(5):r.mode==='every'?gap(r.date,d)>=0&&gap(r.date,d)%(r.every||1)===0:!(r.days||[]).length||r.days.includes(new Date(d+'T12:00').getDay());
function remind(db,now=new Date()){const d=iso(now),t=hm(now),out=[];
 for(const r of db.reminders||[]){if(r.enabled==='0'||!hit(r,d))continue;
  const p=(r.times||[]).filter(x=>x<=t).sort().pop();if(!p)continue;
  const slot=d+' '+p;if((r.fired||'')>=slot)continue;r.fired=slot;
  if((+t.slice(0,2)-+p.slice(0,2))*60+(+t.slice(3)-+p.slice(3))>360)continue;
  const k=db.tasks.find(x=>x.id===r.taskId);if(k&&done(db,k,d))continue;
  const g=db.goals.find(x=>x.id===(k?k.goalId:r.goalId)),pr=g?` (${g.name}: ${progress(db,g)}%)`:'';
  out.push({tag:r.id+slot,body:r.title?r.title+pr:k?'حان وقت: '+k.title:g?`وين وصلت في هدف «${g.name}»؟ التقدم الآن ${progress(db,g)}%`:'تذكير'})}
 return out}
if(typeof module!=='undefined')module.exports={remind,empty,due,done,toggle,progress,valid};
