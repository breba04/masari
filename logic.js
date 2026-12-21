const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const iso=(d=new Date())=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const empty=()=>({v:1,goals:[],stages:[],tasks:[],log:[]});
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
const valid=d=>!!d&&d.v===1&&['goals','stages','tasks','log'].every(k=>Array.isArray(d[k])&&d[k].every(x=>x&&/^[\w-]+$/.test(x.id)));
if(typeof module!=='undefined')module.exports={empty,due,done,toggle,progress,valid};
