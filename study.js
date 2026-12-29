/* Study Centre. Public syllabus + private GitHub study.json; no browser data store. */
'use strict';
const Study=(()=>{
 let catalog=null,data=null,mode='giis',termId='',subjectId='',topicId='',view='home',loading=false,busy=false,error='',epoch=0,pendingRecordId=null;
 let materials=null,materialsError='',books=null,booksError='',packId='',packTrail=[];
 const japaneseVariant=()=>data?.japaneseVariant||'language-b';
 const statuses=[['not-started','Not started'],['studying','Studying'],['understood','Understood'],['practiced','Practiced'],['exam-ready','Exam ready']];
 const fresh=()=>({format:'ibstudy-study-v1',terms:[],topics:{},japaneseVariant:null});
 const copy=d=>JSON.parse(JSON.stringify(d));
 const subjects=()=>SUBJECTS.map(([id,name,level,target])=>({id,name,level,target}));
 const core=()=>Object.entries(catalog?.core||{}).map(([id,s])=>({id,name:s.title,level:'',target:null}));
 const subjectDef=id=>id==='jpn'?(catalog?.subjects.jpn?.variants?.[japaneseVariant()]||null):(catalog?.subjects[id]||catalog?.core[id]||null);
 const topicKey=(id,t)=>id+':'+(id==='jpn'?japaneseVariant()+':':'')+t.id;
 const list=id=>(subjectDef(id)?.units||[]).flatMap(u=>u.topics.map(t=>({...t,key:topicKey(id,t),group:u.title})));
 const allTopics=id=>[...list(id),...(subjectDef(id)?.skills||[]).flatMap(u=>u.topics.map(t=>({...t,key:topicKey(id,t),group:u.title})) )];
 const labelStatus=x=>statuses.find(([k])=>k===x)?.[1]||'Not started';
 const progress=t=>{
  const r=data?.topics[t.key]||{status:'not-started',attempts:[]},id=t.key.split(':')[0];
  if(r.status!=='not-started')return r;
  const related=materials?.subjects?.[id]?.studyPack?.lessons||[];
  return related.some(l=>l.topicIds?.includes(t.id)&&['understood','practiced','exam-ready'].includes(data?.topics[id+':pack:'+l.id]?.status))?{...r,status:'studying'}:r;
 };
 const latestPractice=t=>(progress(t).attempts||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)||a.recordedAt.localeCompare(b.recordedAt)).at(-1);
 const actualRecord=id=>state.terms.find(t=>t.id===id&&t.kind==='Term'&&!t.archived)||null;
 const activeTerms=()=>{
  const saved=data?.terms||[], used=new Set(saved.map(t=>t.recordId).filter(Boolean));
  const records=sorted().filter(t=>t.kind==='Term'&&!used.has(t.id)).map(t=>({id:'record:'+t.id,label:t.name,recordId:t.id,date:t.date,topics:{}}));
  return [...saved.map(t=>({...t,label:t.recordId&&actualRecord(t.recordId)?actualRecord(t.recordId).name:t.label,date:actualRecord(t.recordId)?.date||t.date||''})),...records].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||a.label.localeCompare(b.label));
 };
 const selected=()=>activeTerms().find(t=>t.id===termId)||null;
 const scoped=id=>{const a=list(id);if(mode==='ib')return a;const keys=new Set(selected()?.topics?.[id]||[]);return a.filter(t=>keys.has(t.key))};
 const formatScore=(t)=>{const c=calc(t);return c.complete?(c.full!==null?c.full+'/45':c.total+'/42'):'Not entered'};
 const pct=n=>Math.max(0,Math.min(100,Math.round(n)));
 function metrics(ts){
  const studied=ts.filter(t=>progress(t).status!=='not-started').length,ready=ts.filter(t=>progress(t).status==='exam-ready').length;
  const tested=ts.map(t=>latestPractice(t)).filter(a=>a&&a.max>0);
  return {total:ts.length,studied,ready,coverage:ts.length?pct(studied/ts.length*100):null,mastery:tested.length?pct(tested.reduce((n,a)=>n+a.score/a.max*100,0)/tested.length):null,tested:tested.length};
 }
 function bar(label,value,detail='',kind='study-cover'){
  return '<div class="study-meter"><div class="row"><span>'+esc(label)+'</span><strong>'+(value===null?'—':value+'%')+'</strong></div><div class="bar '+kind+'"><span style="width:'+(value??0)+'%"></span></div>'+(detail?'<div class="hint">'+esc(detail)+'</div>':'')+'</div>';
 }
 function metricsHTML(ts){
  const m=metrics(ts);
  return bar('Syllabus studied',m.coverage,m.total?m.studied+' of '+m.total+' topics':'No topics assigned')+bar('Practice mastery',m.mastery,m.tested?'Average latest practice score · '+m.tested+' of '+m.total+' topics tested':'No practice scores recorded','study-mastery')+bar('Exam ready',m.total?pct(m.ready/m.total*100):null,m.ready+' topics marked exam ready','study-ready');
 }
 function plot(points,maximum,target,label){
  if(!points.length)return '<p class="hint">No recorded results for this chart.</p>';
  const w=340,h=150,pad=30,plotW=w-2*pad,plotH=h-2*pad;
  const xy=points.map((p,i)=>[points.length===1?w/2:pad+i*plotW/(points.length-1),h-pad-p.value/maximum*plotH]);
  const marks=maximum===100?[0,25,50,75,100]:maximum===7?[0,2,4,6,7]:[0,Math.round(maximum/3),Math.round(maximum*2/3),maximum];
  return '<div class="study-chart"><svg viewBox="0 0 340 160" role="img" aria-label="'+esc(label)+'">'+marks.map(v=>{let y=h-pad-v/maximum*plotH;return '<line x1="'+pad+'" y1="'+y+'" x2="'+(w-pad)+'" y2="'+y+'" stroke="var(--line)"/><text x="3" y="'+(y+4)+'" font-size="11" fill="var(--muted)">'+v+'</text>'}).join('')+(target!==null?'<line x1="'+pad+'" y1="'+(h-pad-target/maximum*plotH)+'" x2="'+(w-pad)+'" y2="'+(h-pad-target/maximum*plotH)+'" stroke="var(--warn)" stroke-width="1.5" stroke-dasharray="5 4"/>':'')+'<polyline fill="none" stroke="var(--primary)" stroke-width="3" points="'+xy.map(p=>p.join(',')).join(' ')+'"/>'+xy.map((p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="var(--primary)"><title>'+esc(points[i].label)+': '+points[i].value+(maximum===100?'%':'/'+maximum)+'</title></circle>'+((points.length<=7||i===0||i===xy.length-1)?'<text x="'+p[0]+'" y="'+Math.max(12,p[1]-9)+'" text-anchor="middle" font-size="11" fill="var(--ink)">'+points[i].value+'</text>':'')).join('')+'<text x="'+pad+'" y="145" font-size="10" fill="var(--muted)">'+esc(points[0].label.slice(0,16))+'</text>'+(points.length>1?'<text x="'+(w-pad)+'" y="145" text-anchor="end" font-size="10" fill="var(--muted)">'+esc(points.at(-1).label.slice(0,16))+'</text>':'')+'</svg></div>';
 }
 function markChart(id=null){
  let a=sorted().filter(t=>t.kind==='Term');
  if(id){const def=subjects().find(s=>s.id===id);if(!def)return '';let p=a.filter(t=>validGrade(t.grades[id])).map(t=>({label:dateLabel(t.date),value:t.grades[id]})).slice(-12);return '<div class="card"><h3>School grade trend</h3>'+plot(p,7,def.target,'Recorded school grades out of 7')+'<p class="hint">School-reported grades /7 · dashed line = subject target '+def.target+'/7.</p></div>'}
  let complete=a.filter(t=>calc(t).complete);
  const full=complete.length>0&&complete.every(t=>calc(t).full!==null), max=full?45:42,target=full?state.target:Math.min(42,Math.max(0,state.target-state.coreTarget));
  const p=complete.map(t=>({label:dateLabel(t.date),value:full?calc(t).full:calc(t).total})).slice(-12);
  return '<div class="card"><h3>School marks trend</h3>'+plot(p,max,target,'School term scores out of '+max)+'<p class="hint">'+(full?'Six subjects and recorded core /45.':'Six subjects /42; core excluded for a consistent comparison.')+' Dashed line = personal target '+target+'/'+max+'. No practice scores included.</p></div>';
 }
 function attempts(ts,termOnly=false,filterTerm=termId){
  return ts.flatMap(t=>(progress(t).attempts||[]).filter(a=>!termOnly||a.termId===filterTerm).map(a=>({...a,topic:t.title}))).sort((a,b)=>a.date.localeCompare(b.date)||a.recordedAt.localeCompare(b.recordedAt));
 }
 function practiceChart(ts,filterTerm=null){
  const a=attempts(ts,filterTerm!==null,filterTerm),p=a.slice(-12).map(t=>({label:dateLabel(t.date),value:pct(t.score/t.max*100)}));
  return '<div class="card"><h3>Practice test trend</h3>'+plot(p,100,null,'Practice percentages')+'<p class="hint">'+(filterTerm!==null?'Practice attempts recorded in this selected term.':'All recorded practice attempts for these topics.')+' Percentages are not IB grades.</p></div>';
 }
 function cardButton(key,title,desc,meta='',ico='guide',m=null){
  return '<button class="module-card" data-study-subject="'+esc(key)+'"><span class="module-icon '+ico+'">'+icon(ico)+'</span><span class="module-text"><strong>'+esc(title)+'</strong><span>'+esc(desc)+'</span>'+(m&&m.total?'<span class="study-mini" aria-label="Syllabus studied '+m.coverage+' percent"><span class="bar study-cover"><span style="width:'+m.coverage+'%"></span></span><small>'+m.coverage+'% studied</small></span>'+(m.mastery!==null?'<span class="study-mini" aria-label="Practice mastery '+m.mastery+' percent"><span class="bar study-mastery"><span style="width:'+m.mastery+'%"></span></span><small>'+m.mastery+'% practice</small></span>':''):'')+'</span>'+(meta?'<span class="study-card-meta">'+esc(meta)+'</span>':'')+'<span class="chevron" aria-hidden="true">›</span></button>';
 }
 function root(){
  const term=selected(),isIB=mode==='ib',r=!isIB?actualRecord(term?.recordId):null;
  const choices=activeTerms(),all=subjects().flatMap(s=>scoped(s.id)),m=metrics(all);
  let html='<details class="card study-details" '+(termSettingsOpen?'open':'')+'><summary>Term & curriculum settings</summary><div class="study-mode-card"><div class="study-switch" role="group" aria-label="Study view"><button class="button '+(isIB?'secondary':'')+'" data-study-mode="giis" aria-pressed="'+!isIB+'">GIIS terms</button><button class="button '+(isIB?'':'secondary')+'" data-study-mode="ib" aria-pressed="'+isIB+'">IB syllabus</button></div>';
  /* legacy planner entry moved below the subject list */
  if(!isIB){
   html+='<div class="field"><label for="studyTerm">School term</label><select id="studyTerm">'+(!choices.length?'<option value="">No school term recorded</option>':'')+choices.map(t=>'<option value="'+esc(t.id)+'" '+(t.id===termId?'selected':'')+'>'+esc(t.label)+(t.date?' · '+esc(dateLabel(t.date)):'')+'</option>').join('')+'</select></div><button class="button secondary full" data-study-action="new-term">Add study term</button>';
   if(term)html+='<p class="hint">Assign topics using the actual GIIS term or exam syllabus. Scope is not inferred from the full IB curriculum.</p>';
   else html+='<p class="hint">Select an existing Term record or add a named school term before assigning topics.</p>';
  }else html+='<p class="hint">Full published 2028 topic index. School-selected content requires confirmation.</p>';
  html+='</div>';
  if(term&&!isIB){
   html+='<div class="card"><h3>'+esc(term.label)+'</h3><div class="study-mark"><span class="big">'+esc(formatScore(r))+'</span><span class="hint">Personal target '+state.target+'/45</span></div>'+(r?'':'<p class="hint">No associated marks record yet.</p>')+'<div class="row"><button class="button secondary" data-study-action="link-term">Link term marks</button><button class="button secondary" data-go="terms">Term records</button></div></div>';
  }
  if(isIB||term)html+='<div class="card"><h3>'+(isIB?'Syllabus progress':'Term study progress')+'</h3>'+metricsHTML(all)+(!isIB?'<p class="hint">'+subjects().filter(s=>scoped(s.id).length).length+' / 6 subjects have assigned numbered topics.</p>':'<p class="hint">Coverage uses indexed topics only. School-selected content must still be confirmed.</p>')+'</div>';
  html+=markChart();
  if(!isIB){const exams=(SchoolArchive.schedule(archiveData())||[]).filter(x=>x.date>=localDate()).sort((a,b)=>a.date.localeCompare(b.date));if(exams.length)html+='<div class="card"><h3>Next school examination</h3><p><strong>'+esc(exams[0].subject)+'</strong></p><p class="hint">'+esc(dateLabel(exams[0].date))+' · School-wide schedule; verify in MyGIIS.</p><button class="button secondary full" data-go="schoolSchedule">All school exams</button></div>';}
  const settings=html+'</details>';
  html='<div class="module-list">'+subjects().map(s=>{
    const def=subjectDef(s.id),ts=scoped(s.id),v=metrics(ts),grade=r?.grades?.[s.id];
    let desc=!def?'Confirm exact Japanese course':(!isIB&&!term?'Select a term':!isIB&&!ts.length?'Assign term syllabus':v.studied+'/'+v.total+' topics studied'+(v.mastery===null?'':' · practice '+v.mastery+'%'));
    if(materials?.subjects?.[s.id]?.studyPack)desc='Study plan & materials · '+desc;
    let meta=validGrade(grade)?grade+'/7':'';
    return cardButton(s.id,s.id==='jpn'?(def?.title||'Japanese B SL'):s.id==='eng'?'English A SL':s.name+' '+s.level,'Study plan, syllabus & textbooks',meta,'guide',v);
  }).join('')+'</div>';
  if(isIB)html+='<div class="section-label">IB Core</div><div class="module-list">'+core().map(s=>cardButton(s.id,s.name,'Coursework & progress')).join('')+'</div>';
  html+='<div class="module-list">'+subjectCard('Master Study Planner','Shared timetable for all subjects','planner-home')+'</div>'+moduleCards([['academics','My Academics','Term marks & academic progress','','terms'],['school','MyGIIS','School records, exams & updates','','home']])+settings;
  if(!isIB)html+='<button class="button secondary full" data-go="schoolLearning">View saved GIIS learning records</button>';
  html+='<button class="button secondary full" data-study-action="refresh">Reload study data</button><p class="hint">Syllabus '+esc(catalog.catalogVersion)+' · private progress is saved to GitHub only.</p>';
  return html;
 }

 // One shared timetable: fixed subject days, flexible session lengths for uninterrupted timed papers.
 const plannerStart='2027-01-04',plannerEnd='2028-05-29';
 const plannerDays=[['bio','eng'],['math','jpn'],['chem','bus'],['bio','eng'],['math','jpn'],['chem','bus']];
 const plannerTargets={bio:180,chem:180,math:180,eng:150,jpn:120,bus:120};
 const plannerNames=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 let plannerWeek='',plannerKey='',plannerReturn=false;
 const addDate=(v,n)=>{const d=new Date(v+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
 const monday=v=>{const d=new Date(v+'T00:00:00Z');return addDate(v,-((d.getUTCDay()+6)%7))};
 const clampWeek=v=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v+'T00:00:00Z')))return plannerStart;return [plannerStart,monday(v),plannerEnd].sort()[1]};
 const plannerPrefs=()=>data?.planner||{start:'17:30',logs:{}};
 const duration=n=>n<60?(n===0?'0h':n+'m'):Math.floor(n/60)+'h'+(n%60?' '+n%60+'m':'');
 const timeMinutes=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
 const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
 const plannerLabel=id=>{const s=subjects().find(x=>x.id===id);return s?s.name+' '+s.level:'Flexible revision'};
 const plannerPack=id=>materials?.subjects?.[id]?.studyPack||null;
 const plannerWeekData=(id,w)=>plannerPack(id)?.studyPlan?.weeks?.find(x=>x.start===w)||null;
 function plannerItems(id,w){
  const p=plannerPack(id),week=plannerWeekData(id,w);if(!p||!week)return [];
  return [...(week.lessonIds||[]).map(k=>({...p.lessons.find(x=>x.id===k),kind:'lesson'})),...(week.practiceIds||[]).map(k=>({...p.practice.find(x=>x.id===k),kind:'practice'}))].filter(x=>x.id&&Number.isFinite(x.minutes)&&x.minutes>0);
 }
 function plannerSplit(id,w){
  const all=plannerItems(id,w),base=plannerTargets[id],sum=a=>a.reduce((n,x)=>n+x.minutes,0);
  // Preserve question order; reserve a complete block for each practice instead of splitting a paper.
  let best=null;
  for(let i=0;i<=all.length;i++){
   const left=all.slice(0,i),right=all.slice(i),a=sum(left),b=sum(right);
   const first=Math.max(a,Math.min(base/2,base-b)),second=Math.max(b,base-first);
   const cost=(first+second-base)*1000+Math.abs(first-second)+Math.abs(a-b)/100;
   if(!best||cost<best.cost)best={slots:[{minutes:first,items:left},{minutes:second,items:right}],cost};
  }
  return best.slots;
 }
 const plannerLog=key=>plannerPrefs().logs?.[key]||null;
 function plannerExams(){
  try{return (SchoolArchive.schedule(archiveData())||[]).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&typeof x.subject==='string').map(x=>({...x,id:subjects().find(s=>{const name=x.subject.toLowerCase();return s.id==='math'?/math/.test(name):s.id==='bus'?/business/.test(name):name.includes(s.name.toLowerCase())})?.id})).filter(x=>x.id).sort((a,b)=>a.date.localeCompare(b.date))}catch{return []}
 }
 function plannerPriority(day,exams,w){
  const upcoming=exams.find(e=>e.date>=day&&e.date<=addDate(day,7));
  if(upcoming)return {subject:upcoming.id,reason:'Upcoming GIIS exam · '+dateLabel(upcoming.date)};
  const gap=subjects().map(s=>{const grade=sorted().filter(t=>t.kind==='Term'&&t.date<=day&&validGrade(t.grades?.[s.id])).at(-1)?.grades?.[s.id];return {...s,grade,gap:validGrade(grade)?s.target-grade:-1}}).sort((a,b)=>b.gap-a.gap)[0];
  if(gap?.gap>0)return {subject:gap.id,reason:'Largest recorded gap to subject target · '+gap.grade+'/'+gap.target};
  const remaining=subjects().map(s=>({id:s.id,minutes:plannerItems(s.id,w).filter(x=>!['understood','practiced','exam-ready'].includes(data?.topics[s.id+':pack:'+x.id]?.status)).reduce((n,x)=>n+x.minutes,0)})).sort((a,b)=>b.minutes-a.minutes)[0];
  return remaining?.minutes>0?{subject:remaining.id,reason:'Unfinished weekly materials'}:{subject:'',reason:'Rest or revise any weak topic'};
 }
 function plannerSchedule(w){
  const splits=Object.fromEntries(Object.keys(plannerTargets).map(id=>[id,plannerSplit(id,w)])),count={},exams=plannerExams(),begin=timeMinutes(plannerPrefs().start||'17:30');
  const days=plannerDays.map((ids,i)=>{
   const date=addDate(w,i);let next=begin;
   const slots=ids.map(id=>{const n=count[id]||0;count[id]=n+1;const split=splits[id][n],start=next,end=start+split.minutes;next=end+15;const exam=exams.find(x=>x.id===id&&x.date>=date&&x.date<=addDate(date,7));return {...split,subject:id,date,key:date+':'+id,start,end,exam,week:plannerWeekData(id,w),index:n,optional:false}});
   return {date,slots};
  });
  const date=addDate(w,6),key=date+':flex',existing=plannerLog(key),priority=plannerPriority(date,exams,w),subject=existing?existing.subject:priority.subject;
  days.push({date,slots:[{subject,date,key,start:begin,end:begin+60,minutes:60,items:[],optional:true,reason:existing?'Saved revision subject':priority.reason,week:subject?plannerWeekData(subject,w):null}]});
  return days;
 }
 const plannerAll=()=>plannerSchedule(plannerWeek).flatMap(d=>d.slots);
 const plannerSlot=()=>plannerAll().find(x=>x.key===plannerKey);
 function plannerRow(action,id,title,detail){
  return '<button class="study-topic-row" data-study-action="'+esc(action)+'" data-planner-id="'+esc(id)+'"><span><strong>'+esc(title)+'</strong><small>'+esc(detail)+'</small></span><span class="chevron" aria-hidden="true">›</span></button>';
 }
 function plannerOverview(){
  if(!plannerWeek)plannerWeek=clampWeek(localDate());
  const days=plannerSchedule(plannerWeek),all=days.flatMap(d=>d.slots),required=all.filter(x=>!x.optional),planned=required.reduce((n,x)=>n+x.minutes,0),actual=all.reduce((n,x)=>n+(plannerLog(x.key)?.minutes||0),0),logged=all.filter(x=>plannerLog(x.key)).length;
  let html='<div class="card"><div class="field"><label for="plannerWeekDate">Study week</label><input type="date" id="plannerWeekDate" min="'+plannerStart+'" max="'+plannerEnd+'" value="'+esc(plannerWeek)+'"></div><div class="row"><button class="button secondary" data-study-action="planner-prev" '+(plannerWeek===plannerStart?'disabled':'')+'>Previous week</button><button class="button secondary" data-study-action="planner-next" '+(plannerWeek===plannerEnd?'disabled':'')+'>Next week</button></div><p class="hint">'+esc(dateLabel(plannerWeek))+' – '+esc(dateLabel(addDate(plannerWeek,6)))+' · Japan time</p><div class="study-mark"><span class="big">'+duration(planned)+'</span><span class="hint">Planned this week</span></div>'+bar('Study time recorded',pct(actual/planned*100),duration(actual)+' recorded · '+logged+' sessions logged')+'<p class="hint">Sunday is optional. Timed papers stay in one block; the weekly total may rise slightly to fit them. Proposed self-study schedule, not the GIIS school timetable.</p></div>';
  const exams=plannerExams().filter(x=>x.date>=plannerWeek&&x.date<=addDate(plannerWeek,13));
  if(exams.length)html+='<details class="card study-details"><summary>GIIS exams · '+exams.length+' upcoming</summary>'+exams.map(x=>'<p><strong>'+esc(plannerLabel(x.id))+'</strong><br>'+esc(dateLabel(x.date))+'</p>').join('')+'<p class="hint">Saved school exam schedule; verify dates in MyGIIS. Sunday revision prioritizes the nearest upcoming exam.</p></details>';
  html+=days.map((d,i)=>'<div class="card"><h3>'+plannerNames[i]+'</h3><p class="hint">'+esc(dateLabel(d.date))+'</p>'+d.slots.map(x=>{const log=plannerLog(x.key);return plannerRow('planner-session',x.key,(x.optional?'Optional revision'+(x.subject?' · '+plannerLabel(x.subject):''):plannerLabel(x.subject)),clock(x.start)+'–'+clock(x.end)+' · '+duration(x.minutes)+(log?' · '+duration(log.minutes)+' logged':'')+(x.exam?' · Exam '+dateLabel(x.exam.date):''))}).join('')+'</div>').join('');
  html+='<details class="card study-details"><summary>Study hours by subject</summary>'+subjects().map(s=>{const plan=required.filter(x=>x.subject===s.id).reduce((n,x)=>n+x.minutes,0),used=all.filter(x=>(plannerLog(x.key)?plannerLog(x.key).subject:x.subject)===s.id).reduce((n,x)=>n+(plannerLog(x.key)?.minutes||0),0);return bar(plannerLabel(s.id),pct(used/plan*100),duration(used)+' recorded / '+duration(plan)+' planned')}).join('')+'</details><div class="card"><h3>Schedule settings</h3><form id="plannerSettingsForm"><div class="field"><label>Daily study start (Japan time)</label><input name="start" type="time" min="06:00" max="18:00" required value="'+esc(plannerPrefs().start||'17:30')+'"></div><p class="hint">A 15-minute break separates the two subjects each day. Change the start time to suit school and family commitments.</p><button type="submit" class="button secondary full">Save start time</button></form></div>';
  return html;
 }
 function plannerSession(){
  const x=plannerSlot();if(!x)return '<div class="card">Session is not available.</div>';
  const log=plannerLog(x.key),p=plannerPack(x.subject),week=x.week;
  let html='<div class="card"><p class="hint">'+esc(dateLabel(x.date))+' · '+clock(x.start)+'–'+clock(x.end)+' JST</p><h2>'+esc(x.optional?'Optional revision':plannerLabel(x.subject))+'</h2><p class="hint">'+duration(x.minutes)+(x.optional?' optional · '+x.reason:' planned study')+'</p>'+(x.exam?'<p class="notice">GIIS exam: '+esc(dateLabel(x.exam.date))+' · check the actual test scope.</p>':'')+(week?'<p><strong>'+esc(week.focus)+'</strong></p>':'')+'</div>';
  if(x.optional)html+='<div class="card"><h3>Suggested revision</h3><p>'+esc(x.subject?plannerLabel(x.subject)+' · '+x.reason:'Use the reserve only if needed; take a rest otherwise.')+'</p>'+(week?plannerRow('planner-open','week','Weekly study materials',week.focus):'')+'</div>';
  else if(week){
   const total=x.items.reduce((n,a)=>n+a.minutes,0),free=x.minutes-total;
   html+='<div class="card"><h3>Session tasks</h3>'+x.items.map(a=>plannerRow('planner-open',a.id,a.title,a.minutes+' min · '+a.kind+(['understood','practiced','exam-ready'].includes(data.topics[x.subject+':pack:'+a.id]?.status)?' · Completed':''))).join('')+(free>0?'<p class="hint">'+free+' min remaining for active recall, school homework or corrections.</p>':'')+(week.flashcardIds?.length&&free>0?plannerRow('planner-open','flash','Weekly flashcards','Review the key terminology and examples'):'')+plannerRow('planner-open','week','Full weekly materials','Lessons, practice and printable booklet')+'</div>';
  }else html+='<div class="card"><h3>Session tasks</h3><p>Use GIIS homework, assigned syllabus topics and school notes. A dedicated weekly pack for this subject and date has not been added yet.</p>'+plannerRow('planner-subject','','Open subject syllabus','GIIS term topics / IB syllabus')+'</div>';
  html+='<div class="card"><h3>Record actual study time</h3><form id="plannerLogForm">'+(x.optional?'<div class="field"><label>Subject studied (optional)</label><select name="subject"><option value="">General revision / rest</option>'+subjects().map(s=>'<option value="'+s.id+'" '+((log?log.subject:x.subject)===s.id?'selected':'')+'>'+esc(plannerLabel(s.id))+'</option>').join('')+'</select></div>':'')+'<div class="field"><label>Actual minutes</label><input name="minutes" type="number" min="0" max="720" step="1" required placeholder="e.g. '+x.minutes+'" value="'+(log?log.minutes:'')+'"></div><div class="field"><label>Study note (optional)</label><textarea name="note" rows="3" maxlength="1000">'+esc(log?.note||'')+'</textarea></div><button type="submit" class="button full">Save study time</button><p class="hint">Only the time you enter is counted as actual study time. Saved in private GitHub.</p></form></div>';
  return html;
 }
 function plannerClick(action,id){
  if(action==='planner-home'){plannerWeek=plannerWeek||clampWeek(localDate());view='planner';repaint();return}
  if(action==='planner-prev'||action==='planner-next'){plannerWeek=clampWeek(addDate(plannerWeek,action==='planner-prev'?-7:7));repaint();return}
  if(action==='planner-session'){if(plannerAll().some(x=>x.key===id)){plannerKey=id;view='planner-session';repaint()}return}
  const x=plannerSlot();if(!x||!x.subject)return;
  if(action==='planner-subject'){subjectId=x.subject;plannerReturn=true;view='subject';repaint();return}
  if(action==='planner-open'&&x.week){subjectId=x.subject;packTrail=[];if(id==='week')packGo('pack-week',plannerWeek);else if(id==='flash')packGo('pack-week-flash',plannerWeek);else{const a=x.items.find(i=>i.id===id);if(a)packGo(a.kind==='lesson'?'pack-lesson':'pack-practice-one',id)}}
 }

 function sourceLinks(def){
  const a=(def.sources||[]).filter(x=>typeof x.url==='string'&&/^https:\/\//.test(x.url));
  return a.length?'<details class="card study-details"><summary>Official syllabus & assessment</summary>'+a.map(x=>'<p><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.label)+'</a></p>').join('')+(def.assessment||[]).map(a=>'<div class="subject row"><span>'+esc(a.label)+'</span><strong>'+esc(a.weight==null?'':a.weight+'%')+'</strong></div>').join('')+'</details>':'';
 }
 function groupRows(ts){
  const groups=new Map();for(const t of ts){if(!groups.has(t.group))groups.set(t.group,[]);groups.get(t.group).push(t)}
  return [...groups].map(([name,topics],i)=>'<details class="card study-details" '+(i===0?'open':'')+'><summary>'+esc(name)+' <span class="hint">'+topics.filter(t=>progress(t).status!=='not-started').length+'/'+topics.length+'</span></summary>'+topics.map(t=>'<button class="study-topic-row" data-study-topic="'+esc(t.key)+'"><span><small>'+esc(t.code)+(t.scope==='hl-only'?' · HL':'')+'</small><strong>'+esc(t.title)+'</strong><small>'+esc(labelStatus(progress(t).status))+'</small></span><span class="chevron">›</span></button>').join('')+'</details>').join('');
 }
 const pack=()=>materials?.subjects?.[subjectId]?.studyPack||null;
 const packKey=id=>subjectId+':pack:'+id;
 const packRecord=id=>data?.topics[packKey(id)]||{status:'not-started',attempts:[],note:''};
 const done=id=>['understood','practiced','exam-ready'].includes(packRecord(id).status);
 const items=(p)=>[...p.lessons,...p.practice,...p.flashcards];
 const packItem=(id)=>items(pack()).find(x=>x.id===id);
 const weekCards=(p,w)=>(w?.flashcardIds||[]).map(id=>p.flashcards.find(x=>x.id===id)).filter(Boolean);
 const flashTitle=x=>x.word&&x.pos?x.word+' ('+x.pos+')':x.front;
 const dictionaryReference=(x,printed=false)=>{
  const r=x.dictionary;if(!r||typeof r.url!=='string'||!/^https:\/\//i.test(r.url))return '';
  return '<p class="'+(printed?'bk-source':'hint')+'"><strong>Dictionary reference:</strong> <a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc((r.provider||'Dictionary')+(r.headword?' · '+r.headword:''))+'</a>'+(printed?'<br>'+esc(r.url):'')+'</p>';
 };
 const vocabularyDetails=(x,printed=false)=>{
  if(!x.meaning||!x.example)return '<p>'+esc(x.back)+'</p>';
  let h='<p><strong>Meaning:</strong> '+esc(x.meaning)+'</p><p><strong>Example:</strong> '+esc(x.example)+'</p>';
  for(const [key,label] of [['synonyms','Similar words (in context)'],['antonyms','Opposites (in context)'],['wordFamily','Word forms / family']]){
   if(Array.isArray(x[key])&&x[key].length)h+='<p><strong>'+label+':</strong> '+esc(x[key].join(' · '))+'</p>';
  }
  if(x.usage)h+='<p><strong>Usage:</strong> '+esc(x.usage)+'</p>';
  return h+dictionaryReference(x,printed);
 };
 const packExtra=p=>[['lessons','lessonIds'],['practice','practiceIds'],['flashcards','flashcardIds']].flatMap(([kind,field])=>{const assigned=new Set(p.studyPlan.weeks.flatMap(w=>w[field]||[]));return (p[kind]||[]).filter(x=>!assigned.has(x.id)).map(item=>({kind,item}))});
 const flashDeck=p=>{const parent=packTrail.at(-1);return parent?.view==='pack-week-flash'?weekCards(p,p.studyPlan.weeks.find(w=>w.start===parent.id)):parent?.view==='pack-extra'?packExtra(p).filter(x=>x.kind==='flashcards').map(x=>x.item):p.flashcards};
 const component=(id)=>pack()?.assessment.components.find(c=>c.id===id);
 const practiceCriteria=(item,p=pack())=>{
  if(!item)return null;
  const groups=item.markGroups;
  if(Array.isArray(groups)&&groups.length&&groups.every(g=>Array.isArray(g)&&g.length===3&&typeof g[0]==='string'&&/^[a-z0-9_-]+$/i.test(g[0])&&typeof g[1]==='string'&&Number.isInteger(g[2])&&g[2]>0)&&new Set(groups.map(g=>g[0])).size===groups.length&&groups.reduce((sum,g)=>sum+g[2],0)===item.maxMarks)return {criteria:groups,maxMarks:item.maxMarks,custom:true};
  const c=p?.assessment?.components?.find(x=>x.id===item.criteriaId);
  return c&&item.component===c.id&&item.maxMarks===c.maxMarks&&c.criteria?.length?c:null;
 };
 const packButton=(title,desc,action,id='')=>'<button class="module-card" data-study-action="'+esc(action)+'" data-pack-id="'+esc(id)+'"><span class="module-icon guide">'+icon('guide')+'</span><span class="module-text"><strong>'+esc(title)+'</strong><span>'+esc(desc)+'</span></span><span class="chevron">›</span></button>';
 const packRow=(title,desc,action,id='')=>'<button class="study-topic-row" data-study-action="'+esc(action)+'" data-pack-id="'+esc(id)+'"><span><strong>'+esc(title)+'</strong><small>'+esc(desc)+'</small></span><span class="chevron">›</span></button>';
 const paragraphs=(a)=>a.map(x=>'<p>'+esc(x)+'</p>').join('');
 const answer=(v)=>'<details class="study-answer"><summary>Show answer / guidance</summary>'+paragraphs(Array.isArray(v)?v:[v])+'</details>';
 const sourceList=rs=>rs.filter(x=>typeof x.url==='string'&&/^https:\/\//i.test(x.url)).map(x=>'<div class="pack-source"><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.title)+'</a><p class="hint">'+esc([x.access?.replaceAll('-',' '),x.note].filter(Boolean).join(' · '))+'</p></div>').join('');
 function packEntry(){
  const p=pack();
  if(!p)return (subjectId==='eng'||subjectId==='bio')&&materialsError?'<div class="card"><h3>Study materials unavailable</h3><p class="hint">'+esc(materialsError)+'</p><button class="button secondary full" data-study-action="refresh">Reload study data</button></div>':'';
  return '<div class="pack-entry">'+packButton('Study plan','January–March revision · '+p.lessons.filter(x=>done(x.id)).length+'/'+p.lessons.length+' lessons completed','pack-home')+'</div>';
 }
 function packGo(v,id=''){packTrail.push({view,id:packId});view=v;packId=id;repaint()}
 function packList(p,kind){
  const arr=p[kind];
  return '<div class="card"><h3>'+({lessons:'Lessons',practice:'Practice assessments',flashcards:'Flashcards'}[kind])+'</h3>'+arr.map(x=>packRow(x.title||flashTitle(x),(done(x.id)?'Completed · ':'')+(x.minutes?x.minutes+' min':kind==='flashcards'?'Tap to review':'Practice'),kind==='lessons'?'pack-lesson':kind==='practice'?'pack-practice-one':'pack-flash-one',x.id)).join('')+'</div>';
 }
 function packCompletion(item){
  return '<button class="button '+(done(item.id)?'secondary ':'')+'full" data-study-action="pack-complete" data-pack-id="'+esc(item.id)+'" '+(done(item.id)?'disabled':'')+'>'+ (done(item.id)?'Completed · saved to GitHub':'Mark complete')+'</button>';
 }
 function packResults(p){
  const results=p.practice.flatMap(x=>packRecord(x.id).attempts.map(a=>({...a,title:x.title,component:x.component}))).sort((a,b)=>a.date.localeCompare(b.date)||a.recordedAt.localeCompare(b.recordedAt));
  let html='<div class="card"><h3>Study progress</h3>'+bar('Lessons completed',pct(p.lessons.filter(x=>done(x.id)).length/p.lessons.length*100),p.lessons.filter(x=>done(x.id)).length+' of '+p.lessons.length)+bar('Practice completed',pct(p.practice.filter(x=>done(x.id)).length/p.practice.length*100),p.practice.filter(x=>done(x.id)).length+' of '+p.practice.length)+bar('Flashcards reviewed',pct(p.flashcards.filter(x=>done(x.id)).length/p.flashcards.length*100),p.flashcards.filter(x=>done(x.id)).length+' of '+p.flashcards.length)+'</div>';
  const weekly=p.practice.filter(x=>practiceCriteria(x,p)?.custom);
  if(weekly.length){
   const a=weekly.flatMap(x=>packRecord(x.id).attempts.filter(t=>t.max===x.maxMarks).map(t=>({...t,practiceId:x.id,title:x.title}))).sort((a,b)=>a.date.localeCompare(b.date)||a.recordedAt.localeCompare(b.recordedAt)),last=a.at(-1);
   html+='<div class="card"><h3>Weekly practice test trend</h3>'+plot(a.slice(-12).map(x=>({label:dateLabel(x.date),value:pct(x.score/x.max*100)})),100,null,'Weekly practice percentages');
   if(last){const item=weekly.find(x=>x.id===last.practiceId),c=practiceCriteria(item,p);html+='<p class="hint">'+esc(last.title)+' · '+esc(last.score+'/'+last.max)+' · '+esc(last.scoreSource||'Recorded')+'</p>';if(last.criteriaMarks){html+=c.criteria.map(([k,label,max])=>bar(k+' · '+label,last.criteriaMarks[k]==null?null:pct(last.criteriaMarks[k]/max*100),last.criteriaMarks[k]==null?'':last.criteriaMarks[k]+'/'+max)).join('');const weak=c.criteria.filter(([k])=>last.criteriaMarks[k]!=null).sort((a,b)=>last.criteriaMarks[a[0]]/a[2]-last.criteriaMarks[b[0]]/b[2])[0];if(weak)html+='<p class="notice">Review next: '+esc(weak[1])+'</p>';}}
   html+='<p class="hint">Original topic tests of different difficulty; percentages show practice performance, not official IB grades.</p></div>';
  }
  for(const c of p.assessment.components.filter(x=>x.criteria?.length)){
   const a=results.filter(x=>x.component===c.id&&x.max===c.maxMarks),last=a.at(-1);
   html+='<div class="card"><h3>'+esc(c.title)+'</h3>'+plot(a.slice(-12).map(x=>({label:dateLabel(x.date),value:pct(x.score/x.max*100)})),100,null,c.title+' practice percentages');
   if(last&&last.criteriaMarks){
    const marks=last.criteriaMarks;
    html+='<p class="hint">Latest result: '+esc(last.score+'/'+last.max)+' · '+esc(last.scoreSource||'Recorded')+'</p>'+c.criteria.map(([k,label,max])=>bar(label,marks[k]==null?null:pct(marks[k]/max*100),marks[k]==null?'':marks[k]+'/'+max)).join('');
    const weak=c.criteria.filter(([k])=>marks[k]!=null).sort((a,b)=>marks[a[0]]/a[2]-marks[b[0]]/b[2])[0];
    if(weak)html+='<p class="notice">Review next: '+esc(weak[1])+'</p>';
   }
   html+='<p class="hint">Practice percentages, not official IB grades.</p></div>';
  }
  return html+markChart(subjectId);
 }

 const bookletStyle=".weekly-booklet{padding:18px;background:var(--surface,#fff);color:var(--ink,#162d33);border:1px solid var(--line,#dce6e4);border-radius:12px;overflow-wrap:anywhere}.weekly-booklet h1{font-size:1.52em;line-height:1.18;letter-spacing:-.02em;margin:8px 0}.weekly-booklet h2{font-size:1.22em;line-height:1.25;margin:1.3em 0 .5em;padding-bottom:.35em;border-bottom:1px solid var(--line,#dce6e4)}.weekly-booklet h3{font-size:1.07em;line-height:1.35;margin:1em 0 .35em}.weekly-booklet p{margin:.4em 0 .7em;white-space:pre-wrap}.weekly-booklet ul,.weekly-booklet ol{padding-left:1.35em;margin:.4em 0 .8em}.weekly-booklet li{margin:.25em 0}.weekly-booklet .bk-meta{font-size:.88em;color:var(--muted,#52666a)}.weekly-booklet .bk-vocab{padding:.6em 0;border-bottom:1px solid var(--line,#dce6e4)}.weekly-booklet .bk-vocab p{margin:.25em 0}.weekly-booklet .bk-passage{white-space:pre-wrap;border-left:3px solid var(--line,#dce6e4);padding:.5em .9em;margin:.6em 0}.weekly-booklet .bk-lines{height:2.9em;background:repeating-linear-gradient(to bottom,transparent 0,transparent calc(1.45em - 1px),var(--line,#b7c4c6) calc(1.45em - 1px),var(--line,#b7c4c6) 1.45em);margin:.5em 0 1em}.weekly-booklet a{color:inherit;overflow-wrap:anywhere}.weekly-booklet .bk-source{font-size:.86em;margin:.5em 0}.weekly-booklet .bk-end{font-size:.8em;margin-top:1.5em;color:var(--muted,#52666a)}.booklet-controls .button+.button{margin-top:10px}\n@page{size:A4 portrait;margin:15mm 14mm}\n@media print{body:has(#weeklyStudyBooklet){background:#fff!important;color:#111!important;margin:0!important;padding:0!important;overflow:visible!important;color-scheme:light}body:has(#weeklyStudyBooklet) #shell,body:has(#weeklyStudyBooklet) #app>:not(#studyLayout),body:has(#weeklyStudyBooklet) #studyLayout>:not(#weeklyStudyBooklet),.booklet-controls{display:none!important}body:has(#weeklyStudyBooklet) #app,body:has(#weeklyStudyBooklet) #studyLayout{display:block!important;width:auto!important;max-width:none!important;margin:0!important;padding:0!important;overflow:visible!important}.weekly-booklet{--line:#bbb;--muted:#444;--ink:#111;--surface:#fff;background:#fff!important;color:#111!important;box-shadow:none!important;border:0!important;border-radius:0!important;padding:0!important;margin:0!important;max-width:none!important;font:11pt/1.43 Arial,sans-serif!important}.weekly-booklet h1{font-size:22pt}.weekly-booklet h2{font-size:15pt}.weekly-booklet h3{font-size:12pt}.weekly-booklet h1,.weekly-booklet h2,.weekly-booklet h3{break-after:avoid;page-break-after:avoid}.weekly-booklet .bk-vocab,.weekly-booklet .bk-exercise,.weekly-booklet .bk-answer{break-inside:avoid;page-break-inside:avoid}.weekly-booklet .bk-answerkey{break-before:page;page-break-before:always}.weekly-booklet .bk-lines{background:none;border-bottom:1px solid #aaa;height:2.9em;position:relative}.weekly-booklet .bk-lines:before{content:\"\";position:absolute;top:50%;left:0;right:0;border-top:1px solid #aaa}.weekly-booklet p,.weekly-booklet li{orphans:2;widows:2}.weekly-booklet a{color:#111!important;text-decoration:none}}";
 const bkText=v=>v==null?'':Array.isArray(v)?v.map(x=>'<p>'+esc(x)+'</p>').join(''):'<p>'+esc(v)+'</p>';
 const bkList=a=>a?.length?'<ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'';
 function weeklyBooklet(p,w){
  const lessons=(w.lessonIds||[]).map(id=>p.lessons.find(x=>x.id===id)).filter(Boolean),practices=(w.practiceIds||[]).map(id=>p.practice.find(x=>x.id===id)).filter(Boolean),cards=weekCards(p,w),weekNo=p.studyPlan.weeks.indexOf(w)+1;
  let answers='',h='<article id="weeklyStudyBooklet" class="weekly-booklet"><div class="bk-meta">IBStudy · '+esc(p.subject)+' · Week '+weekNo+' · '+esc(dateLabel(w.start))+'</div><h1>'+esc(w.focus)+'</h1><p class="bk-meta">Supplementary revision · Suggested plan, not a confirmed GIIS syllabus. Follow your school instructions.</p>';
  if(lessons.length){
   h+='<h2>Study lessons</h2>';
   for(const lesson of lessons){
    h+='<h3>'+esc(lesson.title)+'</h3><p class="bk-meta">'+esc(lesson.minutes)+' minutes</p><strong>Learning objectives</strong>'+bkList(lesson.objectives)+'<strong>Study notes</strong>'+bkText(lesson.notes);
    if(lesson.exercises?.length){
     h+='<h3>Practice exercises</h3>';
     answers+='<h3>'+esc(lesson.title)+'</h3>';
     lesson.exercises.forEach((x,i)=>{h+='<div class="bk-exercise"><p><strong>'+esc((i+1)+'. '+x.q)+'</strong></p><div class="bk-lines"></div></div>';answers+='<div class="bk-answer"><p><strong>'+esc((i+1)+'. '+x.q)+'</strong></p>'+bkText(x.answer)+'</div>'});
    }
   }
  }
  if(cards.length){
   h+='<h2>Vocabulary and examples</h2>';
   for(const x of cards){h+='<div class="bk-vocab"><strong>'+esc(flashTitle(x))+'</strong>'+vocabularyDetails(x,true)+'</div>'}
   if(p.vocabularyNote)h+='<p class="bk-meta">'+esc(p.vocabularyNote)+'</p>';
  }
  if(w.examTips?.length)h+='<h2>Exam tips</h2>'+bkList(w.examTips);
  if(practices.length){
   h+='<h2>Practice assessments</h2><p class="bk-meta">Write extended responses on separate paper. Use the answer key after attempting each task.</p>';
   for(const x of practices){
    h+='<h3>'+esc(x.title)+'</h3><p class="bk-meta">'+esc(x.minutes)+' minutes'+(x.maxMarks?' · '+esc(x.maxMarks)+' marks':'')+' · Original practice</p>'+bkText(x.instructions);
    if(x.text)h+='<div class="bk-passage">'+esc(x.text)+'</div>';
    if(x.texts)for(const t of x.texts){h+='<h3>'+esc(t.type.replaceAll('-',' '))+'</h3><div class="bk-passage">'+esc(t.text)+'</div>'}
    if(x.markGroups?.length){h+=x.markGroups.map(([key,label,max])=>'<div class="bk-exercise"><p><strong>'+esc(key+' ['+max+' marks] — '+label)+'</strong></p><div class="bk-lines"></div></div>').join('')}else if(x.question)h+='<p><strong>'+esc(x.question)+'</strong></p>';
    if(x.note)h+=bkText(x.note);
    if(x.scoring)h+=bkText(x.scoring);
    if(x.options)for(const [i,o] of x.options.entries()){h+='<h3>Option '+(i+1)+' · '+esc(o.textType)+'</h3><div class="bk-passage">'+esc(o.text)+'</div><p><strong>'+esc(o.question)+'</strong></p>'}
    const c=practiceCriteria(x,p);
    if(c&&!c.custom)h+='<h3>Assessment criteria</h3>'+bkList(c.criteria.map(([key,label,max])=>key+' · '+label+' /'+max));
    if(x.answerGuide||x.options?.some(o=>o.answerGuide)){answers+='<h3>'+esc(x.title)+'</h3>'+bkText(x.answerGuide);for(const [i,o] of (x.options||[]).entries()){if(o.answerGuide)answers+='<h3>Option '+(i+1)+'</h3>'+bkText(o.answerGuide)}}
   }
  }
  if(!lessons.length&&!practices.length)h+='<h2>Revision activity</h2><p>Review weak areas using previous weeks and follow the school exam instructions.</p>';
  const ids=new Set(lessons.flatMap(l=>l.resourceIds||[])),rs=(p.resources||[]).filter(x=>ids.has(x.id)&&typeof x.url==='string'&&/^https:\/\//i.test(x.url));
  if(rs.length)h+='<h2>Related learning resources</h2>'+rs.map(x=>'<p class="bk-source"><strong>'+esc(x.title)+'</strong><br><a href="'+esc(x.url)+'">'+esc(x.url)+'</a>'+(x.note?'<br>'+esc(x.note):'')+'</p>').join('');
  if(answers)h+='<section class="bk-answerkey"><h2>Answer key and guidance</h2><p class="bk-meta">These are model responses and revision guidance, not official IB mark schemes.</p>'+answers+'</section>';
  return h+'<p class="bk-end">IBStudy · Study materials '+esc(p.version||'')+' · Original supplementary practice.</p></article>';
 }
 function exportWeeklyBooklet(p,w){
  if(!w)return;
  const title='IBStudy - '+p.subject+' - Week '+(p.studyPlan.weeks.indexOf(w)+1),filename='IBStudy-'+p.subject.replace(/[^a-z0-9]+/gi,'-')+'-Weekly-Study-'+w.start+'.html';
  const doc='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>'+esc(title)+'</title><style>body{margin:16px auto;padding:0 12px;max-width:850px;font:16px/1.5 Arial,sans-serif;background:#fff;color:#162d33}'+bookletStyle+'<\/style></head><body>'+weeklyBooklet(p,w)+'</body></html>';
  const blob=new Blob([doc],{type:'text/html;charset=utf-8'});
  const download=()=>{const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)};
  try{const file=new File([blob],filename,{type:'text/html'});if(navigator.canShare?.({files:[file]})){navigator.share({files:[file],title}).catch(e=>{if(e?.name!=='AbortError')download()});return}}catch(e){}
  download();
 }

 function packScreen(){
  const p=pack();if(!p)return '<div class="card">Study materials are unavailable. Go back and reload study data.</div>';
  const item=packItem(packId);
  if(view==='pack-home'||view==='pack-weeks'){
   const n=p.lessons.filter(x=>done(x.id)).length,weeks=p.studyPlan.weeks,week=weeks.findLast(w=>w.start<=localDate())||weeks[0],extra=packExtra(p);
   return '<div class="card"><h2>'+esc(p.subject)+'</h2>'+bar('Lessons completed',p.lessons.length?pct(n/p.lessons.length*100):0,n+' of '+p.lessons.length)+'<p class="hint">Suggested revision plan · confirm term content with GIIS.</p></div><div class="module-list">'+weeks.map((w,i)=>{const ids=[...(w.lessonIds||[]),...(w.practiceIds||[])],completed=ids.filter(done).length,current=week?.start===w.start;return packButton(w.focus,'Week '+(i+1)+' · '+dateLabel(w.start)+(current?(w.start>localDate()?' · Coming up':' · Current week'):'')+(ids.length?' · '+completed+'/'+ids.length+' complete':''),'pack-week',w.start)}).join('')+'</div>'+(extra.length?'<div class="card">'+packRow('Extra revision',extra.length+' additional materials not scheduled in a week','pack-extra')+'</div>':'');
  }
  if(view==='pack-week'){
   const w=p.studyPlan.weeks.find(x=>x.start===packId);if(!w)return '';
   const cards=weekCards(p,w);
   return '<div class="card"><p class="hint">'+esc(dateLabel(w.start))+'</p><h2>'+esc(w.focus)+'</h2>'+(w.lessonIds||[]).map(id=>{const x=packItem(id);return x?packRow(x.title,done(id)?'Completed':x.minutes+' min · Lesson','pack-lesson',id):''}).join('')+(w.practiceIds||[]).map(id=>{const x=packItem(id);return x?packRow(x.title,done(id)?'Completed':x.minutes+' min · Practice','pack-practice-one',id):''}).join('')+(!(w.lessonIds?.length||w.practiceIds?.length)?'<p>Review weak areas and follow the school exam instructions.</p>':'')+(cards.length?packRow('Flashcards',cards.filter(x=>done(x.id)).length+'/'+cards.length+' reviewed','pack-week-flash',w.start):'')+(w.examTips?.length?packRow('Exam tips',w.examTips.length+' revision tips','pack-week-tips',w.start):'')+packRow('Export / print weekly study','A4 booklet · all weekly materials','pack-week-print',w.start)+'</div>';
  }
  if(view==='pack-extra'){
   const extras=packExtra(p);
   return '<div class="card"><h2>Extra revision</h2><p class="hint">Optional items not assigned to a study week. Use during spare revision time.</p>'+extras.map(x=>packRow(x.item.title||flashTitle(x.item),done(x.item.id)?'Completed':x.kind==='flashcards'?'Flashcard':x.item.minutes+' min · '+(x.kind==='lessons'?'Lesson':'Practice'),x.kind==='lessons'?'pack-lesson':x.kind==='practice'?'pack-practice-one':'pack-flash-one',x.item.id)).join('')+'</div>';
  }
  if(view==='pack-week-print'){
   const w=p.studyPlan.weeks.find(x=>x.start===packId);if(!w)return '<div class="card">Study week not available.</div>';
   return '<div class="card booklet-controls"><h2>Weekly study booklet</h2><p class="hint">A4 format · complete study materials and answer key. No personal records included.</p><button class="button full" data-study-action="pack-print-now" data-pack-id="'+esc(w.start)+'">Print / save as PDF</button><button class="button secondary full" data-study-action="pack-export-html" data-pack-id="'+esc(w.start)+'">Save / share HTML booklet</button><p class="hint">PDF is saved through your device’s print options, if supported. The HTML booklet can also be opened and printed in a browser.</p></div>'+weeklyBooklet(p,w);
  }
  if(view==='pack-week-flash'){
   const w=p.studyPlan.weeks.find(x=>x.start===packId),cards=weekCards(p,w);
   if(!cards.length)return '<div class="card">No vocabulary cards for this week yet.</div>';
   return '<div class="card"><p class="hint">'+esc(dateLabel(w.start))+'</p><h2>Vocabulary flashcards</h2><p class="hint">Recall the meaning and an example before revealing the answer.</p>'+cards.map(x=>packRow(flashTitle(x),(x.category?x.category+' · ':'')+(done(x.id)?'Reviewed':'Tap to review'),'pack-flash-one',x.id)).join('')+'</div>';
  }
  if(view==='pack-week-tips'){
   const w=p.studyPlan.weeks.find(x=>x.start===packId);
   if(!w?.examTips?.length)return '<div class="card">No exam tips for this week yet.</div>';
   return '<div class="card"><p class="hint">'+esc(dateLabel(w.start))+'</p><h2>'+esc(w.focus)+'</h2><h3>Exam tips</h3><ul>'+w.examTips.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p class="hint">These are revision strategies, not guaranteed marks.</p></div>';
  }
  if(view==='pack-lessons')return packList(p,'lessons');
  if(view==='pack-practice')return packList(p,'practice');
  if(view==='pack-flash')return packList(p,'flashcards');
  if(view==='pack-progress')return packResults(p);
  if(view==='pack-resources')return '<div class="card"><h3>Official IB assessment</h3><p class="hint">First assessment '+esc(p.assessment.firstAssessment||'')+' · final IB assessment, not school term weighting.</p>'+p.assessment.components.map(c=>'<div class="pack-source"><strong>'+esc(c.title)+' · '+c.weight+'%</strong><p class="hint">'+(c.id==='ia'&&c.minutes===600?'Suggested 10 hours':c.minutes+' minutes')+' · '+c.maxMarks+' marks</p></div>').join('')+(p.assessment.note?'<p class="hint">'+esc(p.assessment.note)+'</p>':'')+'</div><div class="card"><h3>Learning resources</h3>'+sourceList(p.resources)+'</div>';
  if(!item)return '<div class="card">This item is not available.</div>';
  if(view==='pack-lesson')return '<div class="card"><p class="hint">'+esc(item.minutes)+' min · '+esc(done(item.id)?'Completed':'Lesson')+'</p><h2>'+esc(item.title)+'</h2><h3>Learning objectives</h3><ul>'+item.objectives.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><h3>Study notes</h3>'+paragraphs(item.notes)+'<div class="divider"></div><h3>Practice exercises</h3>'+item.exercises.map((x,i)=>'<div class="pack-source"><strong>'+esc((i+1)+'. '+x.q)+'</strong>'+answer(x.answer)+'</div>').join('')+'<div class="divider"></div><h3>Related resources</h3>'+sourceList(p.resources.filter(x=>item.resourceIds.includes(x.id)))+'<button class="button secondary full" data-study-action="lesson-books">Subject textbooks & resources</button>'+packCompletion(item)+'</div>';
  if(view==='pack-flash-one'){
   const deck=flashDeck(p),i=deck.findIndex(x=>x.id===item.id),prev=deck[i-1],next=deck[i+1];
   return '<div class="card"><p class="hint">Card '+(i+1)+' of '+deck.length+(item.category?' · '+esc(item.category):'')+'</p><h2>'+esc(flashTitle(item))+'</h2>'+(item.meaning&&item.example?'<details class="study-answer"><summary>Show meaning, example and word forms</summary>'+vocabularyDetails(item)+'</details>':answer(item.back))+'</div>'+packCompletion(item)+'<div class="row pack-nav">'+(prev?'<button class="button secondary" data-study-action="pack-flash-step" data-pack-id="'+esc(prev.id)+'">Previous</button>':'')+(next?'<button class="button secondary" data-study-action="pack-flash-step" data-pack-id="'+esc(next.id)+'">Next</button>':'')+'</div>';
  }
  if(view==='pack-practice-one'){
   const c=practiceCriteria(item),prev=packRecord(item.id),graded=!!c;
   let h='<div class="card"><p class="hint">'+item.minutes+' minutes · Original practice'+(graded?' · '+item.maxMarks+' marks':'')+'</p><h2>'+esc(item.title)+'</h2>'+paragraphs([item.instructions,item.markGroups?.length?null:item.question,item.note].filter(Boolean));
   if(item.text)h+='<div class="pack-passage">'+esc(item.text)+'</div>';
   if(item.texts)h+=item.texts.map(x=>'<h3>'+esc(x.type.replaceAll('-',' '))+'</h3><div class="pack-passage">'+esc(x.text)+'</div>').join('');
   if(item.markGroups?.length)h+=item.markGroups.map(([key,label,max])=>'<div class="pack-source"><strong>'+esc(key+' ['+max+' marks] — '+label)+'</strong></div>').join('');
   if(item.answerGuide)h+=answer(item.answerGuide);
   if(item.options)h+=item.options.map((x,i)=>'<div class="pack-source"><h3>Option '+(i+1)+' · '+esc(x.textType)+'</h3><div class="pack-passage">'+esc(x.text)+'</div><p><strong>'+esc(x.question)+'</strong></p>'+answer(x.answerGuide)+'</div>').join('');
   h+='</div>';
   if(graded){
    h+='<div class="card"><h3>Record assessment result</h3><p class="hint">Use teacher feedback or your own review of the marking guidance. This app does not automatically grade responses.</p><form id="studyPackResultForm"><div class="field"><label for="packScoreSource">Marking source</label><select id="packScoreSource" name="scoreSource"><option>Teacher feedback</option><option>Self-assessed</option></select></div>'+c.criteria.map(([k,label,max])=>'<div class="field"><label for="pack-criterion-'+esc(k)+'">'+esc(k+' · '+label)+' /'+max+'</label><input id="pack-criterion-'+esc(k)+'" name="criterion-'+esc(k)+'" type="number" required min="0" max="'+max+'" step="1" inputmode="numeric"></div>').join('')+'<div class="field"><label>Practice date</label><input name="date" type="date" required value="'+localDate()+'"></div><div class="field"><label>Feedback / next action</label><textarea name="note" maxlength="2000" rows="3"></textarea></div><button class="button full" type="submit">Save practice result</button></form></div>';
    if(prev.attempts.length)h+='<details class="card study-details"><summary>Saved results ('+prev.attempts.length+')</summary>'+prev.attempts.slice().reverse().map(a=>'<div class="pack-source"><strong>'+esc(a.score+'/'+a.max+' · '+dateLabel(a.date))+'</strong><p class="hint">'+esc(a.scoreSource||'Recorded')+'</p>'+(a.feedback?'<p>'+esc(a.feedback)+'</p>':'')+'</div>').join('')+'</details>';
   }
   return h+packCompletion(item);
  }
  return '';
 }

 let topicParent='subject-all',formReturn='home',semesterChoice=null,booksReturn='subject',termSettingsOpen=false;
 function semesterTerm(){
  const terms=activeTerms();
  if(semesterChoice!==null)return terms.find(t=>t.id===semesterChoice)||null;
  return terms.filter(t=>t.date&&t.date>=localDate()).sort((a,b)=>a.date.localeCompare(b.date))[0]||null;
 }
 function semesterTopics(){
  const ts=list(subjectId),term=semesterTerm(),keys=new Set(term?.topics?.[subjectId]||[]),confirmed=ts.filter(t=>keys.has(t.key));
  if(confirmed.length)return {confirmed:true,topics:confirmed};
  const p=pack(),lessonIds=new Set((p?.studyPlan?.weeks||[]).flatMap(w=>w.lessonIds||[])),ids=new Set((p?.lessons||[]).filter(l=>lessonIds.has(l.id)).flatMap(l=>l.topicIds||[]));
  return {confirmed:false,topics:ts.filter(t=>ids.has(t.id))};
 }
 function subjectCard(title,desc,action){
  return '<button class="module-card" data-study-action="'+action+'"><span class="module-icon guide">'+icon('guide')+'</span><span class="module-text"><strong>'+esc(title)+'</strong><span>'+esc(desc)+'</span></span><span class="chevron">›</span></button>';
 }
 function japaneseSelect(){
  return subjectId==='jpn'?'<div class="card"><div class="field"><label for="studyJapanese">Exact Japanese course</label><select id="studyJapanese"><option value="">Not confirmed</option>'+Object.entries(catalog.subjects.jpn.variants).map(([id,v])=>'<option value="'+esc(id)+'" '+(japaneseVariant()===id?'selected':'')+'>'+esc(v.title)+'</option>').join('')+'</select></div><p class="hint">Choose the course confirmed by GIIS.</p></div>':'';
 }
 function subject(){
  if(!subjects().some(s=>s.id===subjectId))return subjectAll();
  const ts=list(subjectId),scope=semesterTopics();
  return '<div class="module-list">'+subjectCard('Upcoming semester',pack()?pack().studyPlan.weeks.length+' weeks · study materials & practice': 'School term syllabus & study plan','subject-semester')+subjectCard('Complete IB syllabus',ts.length?ts.length+' syllabus topics · complete course':'Confirm course syllabus','subject-all')+subjectCard('Textbooks & resources','Digital books, study websites & official IB links','subject-books')+subjectCard('My progress','Study completion, practice and school grades','subject-progress')+'</div>';
 }
 function subjectAll(){
  const def=subjectDef(subjectId),s=subjects().find(x=>x.id===subjectId)||core().find(x=>x.id===subjectId),ts=list(subjectId);
  let html=japaneseSelect();
  if(!def)return html+'<div class="card">Confirm the exact course first.</div>';
  const r=sorted().filter(t=>t.kind==='Term').at(-1);
  html+='<div class="card"><h2>'+esc(s.name+(s.level?' '+s.level:''))+'</h2>'+ (s.target!==null?'<div class="row"><span>School grade</span><strong>'+esc(validGrade(r?.grades?.[s.id])?r.grades[s.id]+'/7':'Not entered')+'</strong></div><div class="row"><span>Subject target</span><strong>'+s.target+'/7</strong></div>':'')+metricsHTML(ts)+'</div>'+groupRows(ts);
  if(def.skills?.length){const skillTopics=allTopics(subjectId).filter(t=>!ts.some(x=>x.key===t.key));html+='<div class="section-label">Coursework & skills</div>'+groupRows(skillTopics)}
  if(s.target!==null&&!subjects().some(x=>x.id===subjectId))html+=markChart(s.id);
  return html;
 }
 function subjectSemester(){
  const term=semesterTerm(),scope=semesterTopics(),p=pack(),choices=activeTerms(),def=subjectDef(subjectId);
  let html=japaneseSelect();
  html+='<div class="card"><div class="field"><label for="semesterTerm">GIIS semester</label><select id="semesterTerm"><option value="" '+(!term?'selected':'')+'>Not confirmed</option>'+choices.map(t=>'<option value="'+esc(t.id)+'" '+(term?.id===t.id?'selected':'')+'>'+esc(t.label)+(t.date?' · '+esc(dateLabel(t.date)):'')+'</option>').join('')+'</select></div>';
  if(term&&def)html+='<button class="button secondary full" data-study-action="semester-assign">Select confirmed school topics</button>';
  else if(!term)html+='<button class="button secondary full" data-study-action="semester-new-term">Add upcoming semester</button>';
  html+='<p class="hint">'+(scope.confirmed?'Showing topics assigned to '+esc(term.label)+'.':scope.topics.length?'Provisional topics for the suggested January–March 2027 revision plan. GIIS has not confirmed this semester scope.':'No confirmed semester syllabus yet. Add the school term and select its topics.')+'</p>';
  if(p)html+=packRow('Weekly study plan',p.studyPlan.weeks.length+' weeks · supplementary revision','pack-home');else html+='<p class="hint">Weekly lesson materials are not available for this subject yet. Textbooks and resources are available from the subject page.</p>';
  if(scope.topics.length)html+=metricsHTML(scope.topics);
  html+='</div>'+groupRows(scope.topics);
  if(scope.topics.length)html+=practiceChart(scope.topics,scope.confirmed?term.id:null);
  return html;
 }
 function assign(){
  const term=formReturn==='subject-semester'?semesterTerm():selected(),def=subjectDef(subjectId);
  if(!term||!def)return '<div class="card">Select a term and subject first.</div>';
  const saved=new Set(term.topics?.[subjectId]||[]);
  return '<div class="card"><h2>Assign term syllabus</h2><p class="hint">'+esc(term.label)+' · '+esc(def.title)+'. Select only topics confirmed by the school. No topic sequence is assumed.</p></div><form id="studyAssignForm">'+(def.units||[]).map((u,i)=>'<details class="card study-details" '+(i===0?'open':'')+'><summary>'+esc(u.title)+'</summary>'+u.topics.map(t=>{let k=topicKey(subjectId,t);return '<label class="study-check"><input type="checkbox" name="topic" value="'+esc(k)+'" '+(saved.has(k)?'checked':'')+'><span><small>'+esc(t.code)+'</small><strong>'+esc(t.title)+'</strong></span></label>'}).join('')+'</details>').join('')+'<button type="submit" class="button full">Save term syllabus</button></form>';
 }
 function textbookLinks(){
  const items=books?.subjects?.[subjectId]||[];
  return items.map(x=>'<div class="pack-source"><strong>'+esc(x.title)+'</strong><p class="hint">'+esc(x.access)+' · '+esc(x.description)+'</p>'+x.links.filter(l=>/^https:\/\//i.test(l.url)).map(l=>'<p><a href="'+esc(l.url)+'" target="_blank" rel="noopener noreferrer">'+esc(l.label)+'</a></p>').join('')+'</div>').join('');
 }
 function subjectBooks(){
  const def=subjectDef(subjectId),p=pack();
  return '<div class="card"><h3>Textbooks & study resources</h3><p class="hint">Check GIIS access before purchasing. Supplementary books are not school-assigned unless confirmed.</p>'+(booksError?'<p class="notice">'+esc(booksError)+'</p><button class="button secondary full" data-study-action="refresh-books">Retry</button>':textbookLinks()||'<p>No sources catalogued yet.</p>')+'</div>'+(p?'<div class="card">'+packRow('IB assessment & lesson references','Official rules and resources used in the study plan','pack-resources')+'</div>':'')+(def?sourceLinks(def):'');
 }
 function subjectProgress(){const ts=allTopics(subjectId),p=pack();return '<div class="card"><h3>Syllabus progress</h3>'+metricsHTML(ts)+'</div>'+practiceChart(ts)+(p?packResults(p):markChart(subjectId));}
 function topicMaterials(t){
  const p=pack(),linked=(p?.lessons||[]).filter(x=>x.topicIds?.includes(t.id));
  if(!linked.length)return '<div class="card"><h3>Study materials</h3><p class="hint">Materials for this syllabus topic have not been prepared yet. Use the subject reference books or GIIS materials.</p><button class="button secondary full" data-study-action="topic-books">Open textbooks & resources</button></div>';
  const ids=new Set(linked.map(x=>x.id)),weeks=p.studyPlan.weeks.filter(w=>(w.lessonIds||[]).some(id=>ids.has(id)));
  return '<div class="card"><h3>Study materials</h3>'+linked.map(x=>packRow(x.title,done(x.id)?'Completed':x.minutes+' min · Lesson','pack-lesson',x.id)).join('')+weeks.map(w=>packRow('Week of '+dateLabel(w.start),'Related practice, flashcards and tips','pack-week',w.start)).join('')+'<p class="hint">These lessons are shared with the weekly plan. Completing one counts as study started, not mastery of the entire topic.</p></div>';
 }
 function recordTerm(){
  const contexts=[view,...packTrail.map(x=>x.view)];
  if(contexts.includes('subject-semester')||(contexts.includes('topic')&&topicParent==='subject-semester'))return semesterTerm()?.id||null;
  if(contexts.includes('subject-all')||(contexts.includes('topic')&&topicParent==='subject-all'))return null;
  return mode==='giis'?termId||null:null;
 }
 function topic(){
  const t=allTopics(subjectId).find(t=>t.key===topicId);if(!t)return '<div class="card">This topic is not available in the current syllabus.</div>';
  const v=progress(t),a=(v.attempts||[]).slice().sort((x,y)=>x.date.localeCompare(y.date)||x.recordedAt.localeCompare(y.recordedAt));
  return topicMaterials(t)+'<div class="card"><p class="hint">'+esc(subjectDef(subjectId)?.title)+' · '+esc(t.code)+'</p><h2>'+esc(t.title)+'</h2><p class="muted">'+esc(t.group)+'</p><form id="studyTopicForm"><div class="field"><label for="studyStatus">Study status</label><select id="studyStatus" name="status">'+statuses.map(([k,n])=>'<option value="'+k+'" '+(v.status===k?'selected':'')+'>'+n+'</option>').join('')+'</select></div><div class="divider"></div><h3>Record a practice result (optional)</h3><div class="field"><label>Marks earned</label><input name="score" type="number" min="0" max="10000" step="any" inputmode="decimal" placeholder="e.g. 18"></div><div class="field"><label>Maximum marks</label><input name="max" type="number" min="0.01" max="10000" step="any" inputmode="decimal" placeholder="e.g. 25"></div><div class="field"><label>Practice date</label><input name="date" type="date" value="'+localDate()+'"></div><div class="field"><label>Revision note (optional)</label><textarea name="note" maxlength="2000" rows="3">'+esc(v.note||'')+'</textarea></div><button type="submit" class="button full">Save progress</button></form></div>'+practiceChart([t],recordTerm())+(a.length?'<details class="card study-details"><summary>Practice history ('+a.length+')</summary>'+a.slice(-15).reverse().map(x=>'<div class="subject row"><span>'+esc(dateLabel(x.date))+'</span><strong>'+esc(x.score+'/'+x.max)+' · '+pct(x.score/x.max*100)+'%</strong></div>').join('')+'</details>':'');
 }
 function termForm(link=false){
  const term=selected(),records=sorted().filter(t=>t.kind==='Term'),used=new Set((data.terms||[]).filter(t=>t.id!==termId).map(t=>t.recordId).filter(Boolean));
  return '<div class="card"><h2>'+(link?'Link school marks':'Add school study term')+'</h2><form id="'+(link?'studyLinkForm':'studyTermForm')+'">'+(!link?'<div class="field"><label>Actual school term name</label><input name="label" required maxlength="100" placeholder="Enter a GIIS term name"></div><div class="field"><label>Date (optional)</label><input name="date" type="date"></div>':'<p class="hint">Choose the matching existing Term record. No grade records will be modified.</p>')+'<div class="field"><label>School marks record (optional)</label><select name="recordId"><option value="">Not linked</option>'+records.filter(t=>!used.has(t.id)).map(t=>'<option value="'+esc(t.id)+'" '+(link&&term?.recordId===t.id?'selected':'')+'>'+esc(t.name+' · '+dateLabel(t.date))+'</option>').join('')+'</select></div><button type="submit" class="button full">Save term</button></form></div>';
 }
 function renderPage(){
  if(loading)return '<div class="card" role="status">Loading syllabus and private study progress…</div>';
  if(error&&!data)return '<div class="card"><h3>Study data unavailable</h3><p class="notice">'+esc(error)+'</p><button class="button full" data-study-action="refresh">Retry</button></div>';
  if(!catalog||!data)return '<div class="card"><p>Study data has not been loaded.</p><button class="button full" data-study-action="refresh">Load study data</button></div>';
  const html=view==='subject-all'?subjectAll():view==='subject-semester'?subjectSemester():view==='subject-books'||view==='linked-books'?subjectBooks():view==='subject-progress'?subjectProgress():view==='planner'?plannerOverview():view==='planner-session'?plannerSession():view.startsWith('pack-')?packScreen():view==='subject'?subject():view==='assign'?assign():view==='topic'?topic():view==='new-term'?termForm():view==='link-term'?termForm(true):root();
  return '<div class="study-layout" id="studyLayout"><div id="studyMessage" role="status">'+(error?'<p class="notice">'+esc(error)+'</p>':'')+'</div>'+html+'</div>';
 }
 function repaint(){if(page==='study'){render();window.scrollTo(0,0)}}
 function validateCatalog(c){
  if(c?.schemaVersion!==1||!c.subjects||!c.core||!subjects().every(s=>c.subjects[s.id])||typeof c.catalogVersion!=='string')throw Error('Invalid syllabus catalog.');
  for(const def of [...Object.values(c.subjects),...Object.values(c.core),...Object.values(c.subjects.jpn.variants||{})]){
   const topics=[...(def.units||[]),...(def.skills||[])].flatMap(u=>u.topics||[]);
   if(topics.some(t=>typeof t.id!=='string'||typeof t.title!=='string')||new Set(topics.map(t=>t.id)).size!==topics.length)throw Error('Invalid or duplicate syllabus topic IDs.');
  }
  return c;
 }
 async function enter(){
  const g=++epoch;loading=true;error='';data=null;repaint();
  try{
   const [c,d,m,b]=await Promise.all([fetch('syllabus.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>{if(!r.ok)throw Error('Syllabus download failed ('+r.status+')');return r.json()}),TrackerDB.studyRead(),fetch('materials-pilot.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>{if(!r.ok)throw Error('Materials download failed ('+r.status+')');return r.json()}).then(v=>{if(v?.format!=='ibstudy-materials-pilot-v1'||!v.subjects)throw Error('Invalid materials catalog');return {value:v}}).catch(e=>({error:e.message||'Materials unavailable'})),fetch('textbooks.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>{if(!r.ok)throw Error('Textbook catalogue unavailable');return r.json()}).then(v=>{if(v.schemaVersion!==1||!v.subjects)throw Error('Invalid textbook catalogue');return {value:v}}).catch(e=>({error:e.message}))]);
   if(g!==epoch)return;
   catalog=validateCatalog(c);data=d||fresh();materials=m.value||null;materialsError=m.error||'';books=b.value||null;booksError=b.error||'';
   if(pendingRecordId!==null){termId=activeTerms().find(t=>t.recordId===pendingRecordId)?.id||termId;pendingRecordId=null;}
   if(!activeTerms().some(t=>t.id===termId))termId=activeTerms()[0]?.id||'';
  }catch(e){if(g===epoch){data=null;error=e.message||'Could not load study data.'}}
  finally{if(g===epoch){loading=false;repaint()}}
 }
 function reset(){topicParent='subject-all';formReturn='home';semesterChoice=null;plannerWeek='';plannerKey='';plannerReturn=false;epoch++;catalog=null;materials=null;materialsError='';books=null;booksError='';termSettingsOpen=false;packId='';packTrail=[];data=null;loading=false;busy=false;error='';view='home';mode='giis';termId='';subjectId='';topicId='';pendingRecordId=null}
 function back(){
  if(busy)return true;
  if(view==='home')return false;
  if(view==='linked-books'){view=booksReturn;repaint();return true}
  if(view==='planner-session'){view='planner';error='';repaint();return true}
  if(view==='planner'){view='home';error='';repaint();return true}
  if(view==='subject'&&plannerReturn){plannerReturn=false;view='planner-session';repaint();return true}
  if(view.startsWith('pack-')){const last=packTrail.pop();view=last?.view||'subject';packId=last?.id||'';error='';repaint();return true}
  view=view==='topic'?topicParent:(view==='assign'||view==='new-term')?formReturn:(['subject-all','subject-semester','subject-books','subject-progress'].includes(view))?'subject':'home';error='';repaint();return true;
 }
 function openTerm(id){if(busy)return;mode='giis';pendingRecordId=id;termId='record:'+id;view='home';go('study')}
 function status(message){const el=document.getElementById('studyMessage');if(el)el.innerHTML='<p class="notice">'+esc(message)+'</p>'}
 async function commit(next,after){
  if(busy||!data)return;
  busy=true;status('Saving study progress to private GitHub…');
  const controls=[...document.querySelectorAll('#studyLayout button,#studyLayout input,#studyLayout select,#studyLayout textarea')];const disabled=controls.map(x=>x.disabled);controls.forEach(x=>x.disabled=true);
  try{const result=await TrackerDB.studySave(next);data=result;error='';after?.();repaint();const el=document.getElementById('studyMessage');if(el)el.innerHTML='<p class="hint">Saved to private GitHub.</p>'}
  catch(e){status('Not saved. '+(e.message||'GitHub write failed.')+' Your previous saved data is unchanged. Retry, or reload study data if another device saved changes.');controls.forEach((x,i)=>x.disabled=disabled[i])}
  finally{busy=false}
 }
 function storeTerm(next,t){const existing=next.terms.findIndex(x=>x.id===t.id);if(existing<0)next.terms.push(t);else next.terms[existing]=t}
 function click(b){
  if(b.dataset.studyOpenTerm!==undefined){openTerm(b.dataset.studyOpenTerm);return true}
  if(page!=='study')return false;
  const {studyMode,studySubject,studyTopic,studyAction}=b.dataset;
  if(studyMode===undefined&&studySubject===undefined&&studyTopic===undefined&&studyAction===undefined)return false;
  if(busy)return true;
  if(studyAction?.startsWith('planner-')){plannerClick(studyAction,b.dataset.plannerId||'');return true}
  if(studyAction?.startsWith('pack-')){
   const p=pack(),id=b.dataset.packId||'';if(!p)return true;
   if(studyAction==='pack-complete'){const x=packItem(id);if(!x||done(id))return true;const next=copy(data),record=copy(packRecord(id));record.status='understood';record.updatedAt=new Date().toISOString();next.topics[packKey(id)]=record;commit(next);return true}
   if(studyAction==='pack-print-now'){try{window.print()}catch(e){status('Printing is unavailable here. Save the HTML booklet and open it in Safari or another browser.')}return true}
   if(studyAction==='pack-export-html'){exportWeeklyBooklet(p,p.studyPlan.weeks.find(w=>w.start===id));return true}
   if(studyAction==='pack-flash-step'){if(flashDeck(p).some(x=>x.id===id)){packId=id;repaint()}return true}
   packGo(studyAction,id);return true;
  }
  if(studyMode){termSettingsOpen=true;mode=studyMode;view='home';packTrail=[];repaint()}
  else if(studySubject){plannerReturn=false;subjectId=studySubject;view='subject';packTrail=[];packId='';repaint()}
  else if(studyTopic){topicParent=view;topicId=studyTopic;view='topic';repaint()}
  else if(studyAction==='lesson-books'||studyAction==='topic-books'){booksReturn=view;view='linked-books';repaint()}
  else if(studyAction==='refresh-books'){enter()}
  else if(['subject-all','subject-semester','subject-books','subject-progress'].includes(studyAction)){view=studyAction;repaint()}
  else if(studyAction==='semester-assign'){formReturn='subject-semester';view='assign';repaint()}
  else if(studyAction==='semester-new-term'){formReturn='subject-semester';view='new-term';repaint()}
  else if(studyAction==='assign'){formReturn='subject';view='assign';repaint()}
  else if(studyAction==='new-term'){formReturn='home';view='new-term';repaint()}
  else if(studyAction==='link-term'){view='link-term';repaint()}
  else if(studyAction==='refresh'){view='home';enter()}
  return true;
 }
 function change(x){
  if(page!=='study')return false;
  if(x.id==='plannerWeekDate'){plannerWeek=clampWeek(x.value);repaint();return true}
  if(x.id==='semesterTerm'){semesterChoice=x.value;repaint();return true}
  if(x.id==='studyTerm'){termSettingsOpen=true;termId=x.value;view='home';repaint();return true}
  if(x.id==='studyJapanese'){
   if(busy||!data)return true;const next=copy(data);next.japaneseVariant=x.value||null;commit(next);return true;
  }
  return false;
 }
 function submit(e){
  if(page!=='study'||!['studyAssignForm','studyTopicForm','studyTermForm','studyLinkForm','studyPackResultForm','plannerSettingsForm','plannerLogForm'].includes(e.target.id))return false;
  e.preventDefault();if(busy||!data)return true;
  const f=new FormData(e.target),next=copy(data);
  if(e.target.id==='plannerSettingsForm'){
   const start=String(f.get('start')||'');if(!/^((0[6-9]|1[0-7]):[0-5][0-9]|18:00)$/.test(start)){status('Choose a start time between 06:00 and 18:00.');return true}
   next.planner=copy(plannerPrefs());next.planner.start=start;commit(next);
  }else if(e.target.id==='plannerLogForm'){
   const x=plannerSlot(),raw=f.get('minutes'),minutes=Number(raw);if(!x||raw===null||raw===''||!Number.isInteger(minutes)||minutes<0||minutes>720){status('Enter actual minutes from 0 to 720.');return true}
   const subject=x.optional?String(f.get('subject')||''):x.subject;if(subject&&!subjects().some(s=>s.id===subject)){status('Select a valid subject.');return true}
   next.planner=copy(plannerPrefs());next.planner.logs??={};next.planner.logs[x.key]={date:x.date,subject,minutes,note:String(f.get('note')||'').slice(0,1000),updatedAt:new Date().toISOString()};commit(next);
  }else if(e.target.id==='studyPackResultForm'){
   const item=pack()?.practice.find(x=>x.id===packId),c=practiceCriteria(item);if(!c)return true;
   const marks={},date=String(f.get('date')||''),scoreSource=String(f.get('scoreSource')||'');
   for(const [k,label,max] of c.criteria){const raw=f.get('criterion-'+k),v=Number(raw);if(raw===null||raw===''||!Number.isInteger(v)||v<0||v>max){status('Enter valid marks for '+label+'.');return true}marks[k]=v}
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!['Teacher feedback','Self-assessed'].includes(scoreSource)){status('Enter the practice date and marking source.');return true}
   const record=copy(packRecord(item.id)),feedback=String(f.get('note')||'').slice(0,2000);record.status='practiced';record.updatedAt=new Date().toISOString();record.attempts.push({id:uniqueID(),date,recordedAt:record.updatedAt,score:Object.values(marks).reduce((a,b)=>a+b,0),max:c.maxMarks,criteriaMarks:marks,scoreSource,feedback,termId:recordTerm()});next.topics[packKey(item.id)]=record;commit(next);
  }else if(e.target.id==='studyAssignForm'){
   const selectedTerm=formReturn==='subject-semester'?semesterTerm():selected();if(!selectedTerm)return true;const t=copy(selectedTerm);
   const valid=new Set(list(subjectId).map(x=>x.key)),old=t.topics[subjectId]||[];
   t.topics[subjectId]=[...new Set([...old.filter(x=>!valid.has(x)),...f.getAll('topic').filter(x=>valid.has(x))])];
   storeTerm(next,t);commit(next,()=>{view=formReturn==='subject-semester'?'subject-semester':'subject'});
  }else if(e.target.id==='studyTopicForm'){
   const t=allTopics(subjectId).find(t=>t.key===topicId);if(!t)return true;
   const current=copy(progress(t)),score=f.get('score'),max=f.get('max');
   if(score!==''||max!==''){
    const n=Number(score),m=Number(max),date=String(f.get('date')||'');
    if(score===''||max===''||!Number.isFinite(n)||!Number.isFinite(m)||n<0||m<=0||n>m||!/^\d{4}-\d{2}-\d{2}$/.test(date)){status('Enter both valid marks earned and maximum marks, with a date.');return true}
    current.attempts.push({id:uniqueID(),date,recordedAt:new Date().toISOString(),score:n,max:m,termId:recordTerm()});
   }
   current.status=String(f.get('status'));current.note=String(f.get('note')||'').slice(0,2000);current.updatedAt=new Date().toISOString();next.topics[t.key]=current;
   commit(next);
  }else{
   const recordId=String(f.get('recordId')||'')||null,record=actualRecord(recordId),link=e.target.id==='studyLinkForm';
   const label=link?selected()?.label:String(f.get('label')||'').trim();if(!label){status('Enter the school term name.');return true}
   const t=link?copy(selected()):{id:'study:'+uniqueID(),label,date:String(f.get('date')||''),topics:{}};
   if(!t)return true;
   if(recordId&&!record){status('The selected marks record is unavailable.');return true}
   // If a record already has an explicit term mapping, never merge or replace its topics silently.
   if(recordId&&next.terms.some(x=>x.id!==t.id&&x.recordId===recordId)){status('That marks record is already linked to a saved study term.');return true}
   t.recordId=recordId;t.label=record?.name||label;t.date=record?.date||t.date||'';storeTerm(next,t);
   commit(next,()=>{termId=t.id;if(!link&&formReturn==='subject-semester'){semesterChoice=t.id;view='subject-semester'}else view='home'});
  }
  return true;
 }
 return {renderPage,enter,reset,back,click,change,submit,isBusy:()=>busy,openHome:()=>{view='home';packTrail=[];plannerReturn=false;},title:()=>view==='subject-books'||view==='linked-books'?'Textbooks & resources':view==='subject-progress'?'My progress':view==='subject-all'?'All IB units':view==='subject-semester'?'Upcoming semester':view==='planner'?'Master Study Planner':view==='planner-session'?'Study session':view.startsWith('pack-')?({'pack-home':'Study plan','pack-weeks':'Weekly plan','pack-extra':'Extra revision','pack-week':'Study week','pack-week-print':'Weekly study booklet','pack-week-flash':'Vocabulary flashcards','pack-week-tips':'Exam tips','pack-lessons':'Lessons','pack-lesson':'Study lesson','pack-practice':'Practice assessments','pack-practice-one':'Practice','pack-flash':'Flashcards','pack-flash-one':'Flashcard','pack-progress':'Study progress','pack-resources':'Resources'}[view]||'Study plan'):view==='assign'?'Term syllabus':view==='topic'?'Study topic':view==='subject'?((subjectId==='jpn'?subjectDef('jpn')?.title:subjectId==='eng'?'English A SL':subjects().find(s=>s.id===subjectId)?.name)||core().find(s=>s.id===subjectId)?.name||'Subject'):view==='new-term'?'Add school term':view==='link-term'?'Link term marks':'My Study'};
})();
