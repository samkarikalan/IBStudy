/* Study Centre. Public syllabus + private GitHub study.json; no browser data store. */
'use strict';
const Study=(()=>{
 let catalog=null,data=null,mode='giis',termId='',subjectId='',topicId='',view='home',loading=false,busy=false,error='',epoch=0,pendingRecordId=null;
 let materials=null,materialsError='',books=null,booksError='',packId='',packTrail=[];
 let readings=null,readingsError='';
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
 const latestPractice=t=>(progress(t).attempts||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)||a.recordedAt.localeCompare(b.recordedAt)).slice(-1)[0];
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
  return '<div class="study-chart"><svg viewBox="0 0 340 160" role="img" aria-label="'+esc(label)+'">'+marks.map(v=>{let y=h-pad-v/maximum*plotH;return '<line x1="'+pad+'" y1="'+y+'" x2="'+(w-pad)+'" y2="'+y+'" stroke="var(--line)"/><text x="3" y="'+(y+4)+'" font-size="11" fill="var(--muted)">'+v+'</text>'}).join('')+(target!==null?'<line x1="'+pad+'" y1="'+(h-pad-target/maximum*plotH)+'" x2="'+(w-pad)+'" y2="'+(h-pad-target/maximum*plotH)+'" stroke="var(--warn)" stroke-width="1.5" stroke-dasharray="5 4"/>':'')+'<polyline fill="none" stroke="var(--primary)" stroke-width="3" points="'+xy.map(p=>p.join(',')).join(' ')+'"/>'+xy.map((p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="var(--primary)"><title>'+esc(points[i].label)+': '+points[i].value+(maximum===100?'%':'/'+maximum)+'</title></circle>'+((points.length<=7||i===0||i===xy.length-1)?'<text x="'+p[0]+'" y="'+Math.max(12,p[1]-9)+'" text-anchor="middle" font-size="11" fill="var(--ink)">'+points[i].value+'</text>':'')).join('')+'<text x="'+pad+'" y="145" font-size="10" fill="var(--muted)">'+esc(points[0].label.slice(0,16))+'</text>'+(points.length>1?'<text x="'+(w-pad)+'" y="145" text-anchor="end" font-size="10" fill="var(--muted)">'+esc(points.slice(-1)[0].label.slice(0,16))+'</text>':'')+'</svg></div>';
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
  return '<div class="module-list">'+subjectCard('IB','Complete syllabus, study materials and progress','ib-home')+subjectCard('GIIS','School term examinations, weekly plan and marks','giis-home')+subjectCard('Flashcards','Daily review and subject decks','flash-home')+'</div>';
 }
 function ibHome(){
  return '<p class="hint">'+esc(dateLabel(plannerWeek))+' – '+esc(dateLabel(addDate(plannerWeek,6)))+' · Japan time</p><div class="module-list">'+subjects().map(s=>{
   const def=subjectDef(s.id),v=metrics(allTopics(s.id));
   return cardButton(s.id,s.id==='jpn'?(def?.title||'Japanese B SL'):s.id==='eng'?'English A SL':s.name+' '+s.level,'Syllabus, textbooks & progress','','guide',v);
  }).join('')+'</div><details class="card study-details"><summary>IB Core · TOK, EE & CAS</summary>'+core().map(s=>'<button class="study-topic-row" data-study-subject="'+esc(s.id)+'"><span><strong>'+esc(s.name)+'</strong></span><span class="chevron">›</span></button>').join('')+'</details>';
 }
 function giisHome(){
  return '<div class="module-list">'+subjectCard('Term examination','Select school-confirmed topics from the IB syllabus','term-home')+subjectCard('Weekly study plan','One timetable for all six subjects','planner-home')+subjectCard('Subject study plan','Semester plan, chapter PDFs & videos','planner-subject-home')+'</div>'+moduleCards([['academics','School marks & progress','School reports, grades and records','','terms']]);
 }
 function termHome(){
  const term=selected(),choices=activeTerms();
  return '<div class="card"><div class="field"><label for="studyTerm">GIIS school term</label><select id="studyTerm">'+(!choices.length?'<option value="">No school term recorded</option>':'')+choices.map(t=>'<option value="'+esc(t.id)+'" '+(t.id===termId?'selected':'')+'>'+esc(t.label)+(t.date?' · '+esc(dateLabel(t.date)):'')+'</option>').join('')+'</select></div><button class="button secondary full" data-study-action="new-term">Add school term</button>'+(term?'<button class="button secondary full" data-study-action="link-term">Link existing marks record</button>':'')+'<p class="hint">Only select topics confirmed by GIIS for this term. All topics and materials come from the IB master syllabus.</p><button class="button secondary full" data-go="schoolSchedule">School exam dates</button></div>'+(term?'<div class="module-list">'+subjects().map(s=>cardButton(s.id,s.id==='jpn'?(subjectDef(s.id)?.title||'Japanese B SL'):s.id==='eng'?'English A SL':s.name+' '+s.level,scoped(s.id).length+' confirmed topics','','guide')).join('')+'</div>':'');
 }

 // One shared timetable: fixed subject days, flexible session lengths for uninterrupted timed papers.
 const plannerStart='2027-01-04',plannerEnd='2028-05-29';
 const plannerDays=[['bio','eng'],['math','jpn'],['chem','bus'],['bio','eng'],['math','jpn'],['chem','bus']];
 const plannerTargets={bio:180,chem:180,math:180,eng:150,jpn:120,bus:120};
 const plannerNames=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 let plannerWeek='',plannerSubjectId='',plannerRun=null;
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
  const keys=selected()?.topics?.[id]||[],allowed=new Set(list(id).filter(t=>keys.includes(t.key)).map(t=>t.id));
  if(allowed.size&&(!(week.lessonIds||[]).length||!(week.lessonIds||[]).every(k=>{const l=p.lessons.find(x=>x.id===k);return l?.topicIds?.length&&l.topicIds.every(t=>allowed.has(t))})))return [];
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
  const gap=subjects().map(s=>{const grade=sorted().filter(t=>t.kind==='Term'&&t.date<=day&&validGrade(t.grades?.[s.id])).slice(-1)[0]?.grades?.[s.id];return {...s,grade,gap:validGrade(grade)?s.target-grade:-1}}).sort((a,b)=>b.gap-a.gap)[0];
  if(gap?.gap>0)return {subject:gap.id,reason:'Largest recorded gap to subject target · '+gap.grade+'/'+gap.target};
  const remaining=subjects().map(s=>({id:s.id,minutes:plannerItems(s.id,w).filter(x=>!['understood','practiced','exam-ready'].includes(data?.topics[s.id+':pack:'+x.id]?.status)).reduce((n,x)=>n+x.minutes,0)})).sort((a,b)=>b.minutes-a.minutes)[0];
  return remaining?.minutes>0?{subject:remaining.id,reason:'Unfinished weekly materials'}:{subject:'',reason:'Rest or revise any weak topic'};
 }
 function plannerSchedule(w){
  const splits=Object.fromEntries(Object.keys(plannerTargets).map(id=>[id,plannerSplit(id,w)])),count={},exams=plannerExams(),begin=timeMinutes(plannerPrefs().start||'17:30');
  const days=plannerDays.map((ids,i)=>{
   const date=addDate(w,i);let next=begin;
   const slots=ids.map(id=>{const n=count[id]||0;count[id]=n+1;const split=splits[id][n],start=next,end=start+split.minutes;next=end+15;const exam=exams.find(x=>x.id===id&&x.date>=date&&x.date<=addDate(date,7));return {...split,subject:id,date,key:date+':'+id,start,end,exam,week:plannerItems(id,w).length?plannerWeekData(id,w):null,index:n,optional:false}});
   return {date,slots};
  });
  const date=addDate(w,6),key=date+':flex',existing=plannerLog(key),priority=plannerPriority(date,exams,w),subject=existing?existing.subject:priority.subject;
  days.push({date,slots:[{subject,date,key,start:begin,end:begin+60,minutes:60,items:[],optional:true,reason:existing?'Saved revision subject':priority.reason,week:subject&&plannerItems(subject,w).length?plannerWeekData(subject,w):null}]});
  return days;
 }
 const plannerAll=()=>plannerSchedule(plannerWeek).flatMap(d=>d.slots);
 const plannerSlot=()=>plannerRun?.slot||null;
 function plannerRow(action,id,title,detail){
  return '<button class="study-topic-row" data-study-action="'+esc(action)+'" data-planner-id="'+esc(id)+'"><span><strong>'+esc(title)+'</strong><small>'+esc(detail)+'</small></span><span class="chevron" aria-hidden="true">›</span></button>';
 }
 function plannerSubjectHome(){
  return '<div class="module-list">'+subjects().map(s=>{
   const p=plannerPack(s.id),weeks=p?.studyPlan?.weeks||[],lessons=p?.lessons||[];
   const completed=lessons.filter(l=>['understood','practiced','exam-ready'].includes(data?.topics?.[s.id+':pack:'+l.id]?.status)).length;
   const detail=weeks.length?weeks.length+' weeks · '+completed+'/'+lessons.length+' lessons completed':'Study plan not yet prepared';
   return '<button class="module-card" data-study-action="planner-subject-select" data-planner-id="'+esc(s.id)+'"><span class="module-icon guide">'+icon('guide')+'</span><span class="module-text"><strong>'+esc(plannerLabel(s.id))+'</strong><span>'+esc(detail)+'</span></span><span class="chevron" aria-hidden="true">›</span></button>';
  }).join('')+'</div>';
 }
 function plannerSubjectPlan(){
  const id=plannerSubjectId,p=plannerPack(id),weeks=p?.studyPlan?.weeks||[],lessons=p?.lessons||[],n=lessons.filter(l=>done(l.id)).length;
  const pdfs=validChapterReadings(readings?.subjects?.[id],[],true),videos=subjectVideoList(id);
  let h='<div class="card"><h2>'+esc(plannerLabel(id))+'</h2>'+(weeks.length?'<p class="hint">'+esc(dateLabel(weeks[0].start))+' – '+esc(dateLabel(addDate(weeks[weeks.length-1].start,6)))+' · '+weeks.length+' planned weeks</p>'+bar('Lessons completed',lessons.length?pct(n/lessons.length*100):0,n+' of '+lessons.length)+'<p class="hint">Suggested IB revision plan; confirm school examination scope separately.</p>':'<p class="hint">Semester lessons have not been prepared for this subject yet.</p>')+'</div>';
  h+='<div class="module-list">'+subjectCard('Chapter PDFs',pdfs.length?pdfs.length+' available chapter PDFs':readingsError?'Private PDF links unavailable':'No chapter PDFs added yet','planner-subject-pdfs')+subjectCard('Study videos',videos.length?videos.length+' available video resources':'No videos added yet','planner-subject-videos')+subjectCard('Study timetable','Daily sessions and study time','planner-subject-schedule')+'</div>';
  if(weeks.length){
   h+='<div class="card"><h3>Semester study plan</h3>'+weeks.map((w,i)=>{
    const ids=[...new Set([...(w.lessonIds||[]),...(w.practiceIds||[])])],completed=ids.filter(done).length;
    return packRow(w.focus,'Week '+(i+1)+' · '+dateLabel(w.start)+(ids.length?' · '+completed+'/'+ids.length+' complete':''),'pack-week',w.start);
   }).join('')+'</div>';
   const extras=packExtra(p);
   if(extras.length)h+='<div class="module-list">'+packButton('Extra revision',extras.length+' additional materials not scheduled in a week','pack-extra')+'</div>';
  }
  return h;
 }
 function plannerSubjectPDFs(){
  const r=readings?.subjects?.[plannerSubjectId],pdfs=validChapterReadings(r,[],true);
  return '<div class="card"><h2>'+esc(plannerLabel(plannerSubjectId))+'</h2>'+(pdfs.length?textbookReadingSection([],true):'<p class="hint">'+(readingsError?'Private PDF links unavailable. Retry by reopening Study.':'No chapter PDFs have been added for this subject.')+'</p>')+'</div>';
 }
 function plannerSubjectVideos(){
  const vs=subjectVideoList(plannerSubjectId);
  return '<div class="card"><h2>'+esc(plannerLabel(plannerSubjectId))+'</h2>'+(vs.length?vs.map(v=>'<div class="pack-source"><strong>'+esc(v.title)+'</strong><p class="hint">'+esc([v.duration,v.private?'Private Google Drive':'External video resource',v.description].filter(Boolean).join(' · '))+'</p>'+(v.lessons.length?'<p class="hint">'+esc(v.lessons.join(' · '))+'</p>':'')+'<a class="button secondary full" href="'+esc(v.url)+'" target="_blank" rel="noopener noreferrer">Watch video ↗</a></div>').join(''):'<p class="hint">'+(readingsError?'Private video links unavailable. Retry by reopening Study.':'No study videos have been added for this subject.')+'</p>')+'</div>';
 }
 function plannerOverview(onlySubject=''){
  if(!plannerWeek)plannerWeek=clampWeek(localDate());
  const schedule=plannerSchedule(plannerWeek),days=onlySubject?schedule.map(d=>({...d,slots:d.slots.filter(x=>(plannerLog(x.key)?plannerLog(x.key).subject:x.subject)===onlySubject)})).filter(d=>d.slots.length):schedule;
  const all=days.flatMap(d=>d.slots),required=all.filter(x=>!x.optional),planned=required.reduce((n,x)=>n+x.minutes,0),actual=all.reduce((n,x)=>n+(plannerLog(x.key)?.minutes||0),0),logged=all.filter(x=>plannerLog(x.key)).length;
  let html='<div class="card"><div class="field"><label for="plannerWeekDate">Study week</label><input type="date" id="plannerWeekDate" min="'+plannerStart+'" max="'+plannerEnd+'" value="'+esc(plannerWeek)+'"></div><div class="row"><button class="button secondary" data-study-action="planner-prev" '+(plannerWeek===plannerStart?'disabled':'')+'>Previous week</button><button class="button secondary" data-study-action="planner-next" '+(plannerWeek===plannerEnd?'disabled':'')+'>Next week</button></div><p class="hint">'+esc(dateLabel(plannerWeek))+' – '+esc(dateLabel(addDate(plannerWeek,6)))+' · Japan time</p><div class="study-mark"><span class="big">'+duration(planned)+'</span><span class="hint">Planned this week</span></div>'+bar('Study time recorded',pct(planned?actual/planned*100:0),duration(actual)+' recorded · '+logged+' sessions logged')+'<p class="hint">Sunday is optional. Timed papers stay in one block; the weekly total may rise slightly to fit them. Proposed self-study schedule, not the GIIS school timetable.</p></div>';
  html+='<div class="field"><label for="plannerTerm">School term scope</label><select id="plannerTerm">'+(!activeTerms().length?'<option value="">No school term recorded</option>':'')+activeTerms().map(t=>'<option value="'+esc(t.id)+'" '+(t.id===termId?'selected':'')+'>'+esc(t.label)+'</option>').join('')+'</select></div><p class="hint">Subjects without confirmed topics use suggested IB revision, not a school-confirmed scope.</p>';
  const exams=plannerExams().filter(x=>(!onlySubject||x.id===onlySubject)&&x.date>=plannerWeek&&x.date<=addDate(plannerWeek,13));
  if(exams.length)html+='<details class="card study-details"><summary>GIIS exams · '+exams.length+' upcoming</summary>'+exams.map(x=>'<p><strong>'+esc(plannerLabel(x.id))+'</strong><br>'+esc(dateLabel(x.date))+'</p>').join('')+'<p class="hint">Saved school exam schedule; verify dates in MyGIIS. Sunday revision prioritizes the nearest upcoming exam.</p></details>';
  if(onlySubject){const week=plannerWeekData(onlySubject,plannerWeek),items=plannerItems(onlySubject,plannerWeek);if(week&&items.length){const n=items.filter(x=>['understood','practiced','exam-ready'].includes(data.topics[onlySubject+':pack:'+x.id]?.status)).length;html+='<div class="card">'+plannerRow('planner-materials',onlySubject,week.focus,n+'/'+items.length+' complete · Lessons, practice & flashcards')+'</div>'}else html+='<p class="hint">No prepared tasks for this week and selected scope. Use the IB syllabus in a study session.</p>';}
  html+=days.map(d=>{
   const weekday=(new Date(d.date+'T00:00:00Z').getUTCDay()+6)%7;
   return '<div class="card planner-day planner-day-'+weekday+'"><div class="planner-day-heading"><span>'+esc(plannerNames[weekday])+'</span><span>'+esc(dateLabel(d.date))+'</span></div>'+d.slots.map(x=>{
    const log=plannerLog(x.key);
    const label=onlySubject?(x.optional?'Optional revision':x.items.length?x.items[0].title+(x.items.length>1?' + '+(x.items.length-1)+' more':''):'Syllabus revision'):(x.optional?'Optional revision'+(x.subject?' · '+plannerLabel(x.subject):''):plannerLabel(x.subject));
    return plannerRow('planner-session',x.key,label,clock(x.start)+'–'+clock(x.end)+' · '+duration(x.minutes)+(log?' · '+duration(log.minutes)+' logged':'')+(x.exam?' · Exam '+dateLabel(x.exam.date):''));
   }).join('')+'</div>';
  }).join('');
  if(onlySubject)return html;
  html+='<details class="card study-details"><summary>Study hours by subject</summary>'+subjects().map(s=>{const plan=required.filter(x=>x.subject===s.id).reduce((n,x)=>n+x.minutes,0),used=all.filter(x=>(plannerLog(x.key)?plannerLog(x.key).subject:x.subject)===s.id).reduce((n,x)=>n+(plannerLog(x.key)?.minutes||0),0);return bar(plannerLabel(s.id),pct(used/plan*100),duration(used)+' recorded / '+duration(plan)+' planned')}).join('')+'</details><div class="card"><h3>Schedule settings</h3><form id="plannerSettingsForm"><div class="field"><label>Daily study start (Japan time)</label><input name="start" type="time" min="06:00" max="18:00" required value="'+esc(plannerPrefs().start||'17:30')+'"></div><p class="hint">A 15-minute break separates the two subjects each day. Change the start time to suit school and family commitments.</p><button type="submit" class="button secondary full">Save start time</button></form></div>';
  return html;
 }
 function plannerOpen(x){
  plannerRun={slot:x,origin:view==='planner-subject-schedule'?'planner-subject-schedule':'planner',index:0,finished:new Set(),returnView:null};
  packTrail=[];packId='';subjectId=x.subject||'';
  plannerOpenTask();
 }
 function plannerOpenTask(){
  const x=plannerSlot(),a=x?.items[plannerRun.index];
  packTrail=[];packId='';
  if(a){view=a.kind==='lesson'?'pack-lesson':'pack-practice-one';packId=a.id}
  else if(x.subject){view=semesterTopics().confirmed?'subject-semester':'subject-all'}
  else view='planner-revision';
  plannerRun.rootView=view;error='';repaint();
 }
 function plannerAtTask(){
  if(!plannerRun||view==='planner-finish'||packTrail.length)return false;
  const a=plannerSlot().items[plannerRun.index];
  return a?view===plannerRun.rootView&&packId===a.id:view===plannerRun.rootView||(view==='topic'&&topicParent===plannerRun.rootView);
 }
 function plannerLeave(){
  view=plannerRun?.origin||'planner';plannerRun=null;packTrail=[];packId='';error='';repaint();
 }
 function plannerAdvance(){
  if(!plannerAtTask())return;
  const x=plannerSlot(),a=x.items[plannerRun.index];
  if(a)plannerRun.finished.add(a.id);
  if(plannerRun.index+1<x.items.length){plannerRun.index++;plannerOpenTask();return}
  plannerRun.returnView=view;view='planner-finish';error='';repaint();
 }
 function plannerStudyAction(){
  if(!plannerAtTask())return '';
  const x=plannerSlot(),more=plannerRun.index+1<x.items.length;
  return '<div class="lesson-completion"><button class="button full" data-study-action="planner-advance">'+(more?'Next study task':'Finish study')+'</button></div>';
 }
 function plannerRevision(){
  return '<div class="card"><h2>Optional revision</h2><p class="hint">Revise a weak topic, review your notes or take a rest.</p></div>';
 }
 function plannerFinish(){
  const x=plannerSlot();if(!x)return '';
  const log=plannerLog(x.key);
  return '<div class="card planner-finish"><h2>Finish study session</h2><p class="hint">'+esc(x.subject?plannerLabel(x.subject):'Optional revision')+' · '+esc(dateLabel(x.date))+'</p><div class="subject row"><span>Planned study time</span><strong>'+x.minutes+' min</strong></div><div class="divider"></div><form id="plannerLogForm">'+(x.optional?'<div class="field"><label for="plannerLogSubject">Subject studied (optional)</label><select id="plannerLogSubject" name="subject"><option value="">General revision / rest</option>'+subjects().map(s=>'<option value="'+s.id+'" '+((log?log.subject:x.subject)===s.id?'selected':'')+'>'+esc(plannerLabel(s.id))+'</option>').join('')+'</select></div>':'')+'<div class="field"><label for="plannerActualMinutes">Actual study time (minutes)</label><input id="plannerActualMinutes" name="minutes" type="number" inputmode="numeric" min="0" max="720" step="1" required placeholder="Enter minutes" value="'+(log?log.minutes:'')+'"></div><div class="field"><label for="plannerStudyNote">Study note (optional)</label><textarea id="plannerStudyNote" name="note" rows="4" maxlength="1000" placeholder="Enter your study notes...">'+esc(log?.note||'')+'</textarea></div><button type="submit" class="button full">Save &amp; Finish</button></form></div>';
 }

 function plannerClick(action,id){
  if(action==='planner-home'){plannerRun=null;plannerWeek=plannerWeek||clampWeek(localDate());view='planner';repaint();return}
  if(action==='planner-subject-home'){plannerRun=null;view='planner-subject-home';repaint();return}
  if(action==='planner-subject-select'&&subjects().some(s=>s.id===id)){plannerSubjectId=id;subjectId=id;packTrail=[];packId='';plannerWeek=plannerWeek||clampWeek(localDate());view='planner-by-subject';repaint();return}
  if(['planner-subject-pdfs','planner-subject-videos','planner-subject-schedule'].includes(action)&&view==='planner-by-subject'){subjectId=plannerSubjectId;view=action;repaint();return}
  if(action==='planner-materials'&&view==='planner-subject-schedule'&&id===plannerSubjectId&&plannerItems(id,plannerWeek).length){subjectId=id;packTrail=[];packGo('pack-week',plannerWeek);return}
  if(action==='planner-prev'||action==='planner-next'){plannerWeek=clampWeek(addDate(plannerWeek,action==='planner-prev'?-7:7));repaint();return}
  if(action==='planner-session'){const x=plannerAll().find(x=>x.key===id);if(x)plannerOpen(x);return}
  if(action==='planner-advance'){plannerAdvance();return}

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
 // Flashcards reuse existing material IDs and private topic records.
 let flashSession=null,flashRevealed=false,flashReturn=null,flashSubject='',flashCategory='',flashDirection='forward',flashShuffle=false;
 const flashCards=(sid='')=>subjects().filter(s=>!sid||s.id===sid).flatMap(s=>(materials?.subjects?.[s.id]?.studyPack?.flashcards||[]).map(card=>({key:s.id+':pack:'+card.id,subject:s.id,card})));
 const flashRec=k=>data?.topics[k];
 const flashState=k=>flashRec(k)?.flashReview;
 const flashMastered=k=>{const r=flashState(k);return !!r&&r.successes>=3&&r.interval>=14};
 const flashNew=k=>!flashState(k)&&!['understood','practiced','exam-ready'].includes(flashRec(k)?.status);
 const flashDue=(k,now=Date.now())=>!flashNew(k)&&(!flashState(k)||Date.parse(flashState(k).dueAt)<=now);
 const flashCounts=cards=>({new:cards.filter(x=>flashNew(x.key)).length,due:cards.filter(x=>flashDue(x.key)).length,mastered:cards.filter(x=>flashMastered(x.key)).length});
 const flashName=id=>{const s=subjects().find(x=>x.id===id);return s?s.name+' '+s.level:''};
 const flashBtn=(action,label,extra='',value='')=>'<button type="button" class="button '+extra+'" data-study-action="'+action+'" data-flash-value="'+esc(value)+'">'+esc(label)+'</button>';
 const flashStats=cards=>{const c=flashCounts(cards);return '<div class="flash-stats">'+[['New',c.new],['Due',c.due],['Mastered',c.mastered]].map(([label,n])=>'<div><strong>'+n+'</strong><small>'+label+'</small></div>').join('')+'</div>'};
 const flashValidSession=s=>{const keys=new Set(flashCards().map(x=>x.key));return s&&Array.isArray(s.queue)&&s.queue.length&&s.queue.every(k=>keys.has(k))};
 function flashStart(cards,{daily=false,first='',direction=flashDirection,shuffle=flashShuffle}={}){
  let a=[...new Map(cards.map(x=>[x.key,x])).values()];
  if(daily){const due=a.filter(x=>flashDue(x.key)).sort((x,y)=>String(flashState(x.key)?.dueAt||'').localeCompare(String(flashState(y.key)?.dueAt||'')));const fresh=a.filter(x=>flashNew(x.key));a=[...due,...fresh.slice(0,20)].slice(0,30)}
  if(shuffle&&!first)for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  if(first){const i=a.findIndex(x=>x.key===first);if(i>=0)a=[...a.slice(i),...a.slice(0,i)]}
  if(!a.length)return;
  flashReturn={view,id:packId};flashSession={queue:a.map(x=>x.key),total:a.length,finished:0,again:0,hard:0,easy:0,direction};flashRevealed=false;view='flash-session';repaint();
 }
 function flashResume(){
  if(!flashValidSession(data?.flashSession))return;
  flashReturn={view,id:packId};flashSession=copy(data.flashSession);flashRevealed=false;view='flash-session';repaint();
 }
 function flashLeave(){view=flashReturn?.view||'flash-home';packId=flashReturn?.id||'';flashSession=null;flashRevealed=false;flashReturn=null;repaint()}
 function flashSchedule(old,rating,now){
  const interval=rating==='again'?0:rating==='hard'?Math.max(1,Math.round((old?.interval||1)/2)):Math.min(90,Math.max(4,(old?.interval||0)*2));
  const successes=rating==='again'?0:rating==='hard'?Math.max(0,(old?.successes||0)-1):(old?.successes||0)+1;
  return {rating,interval,successes,reviews:(old?.reviews||0)+1,reviewedAt:new Date(now).toISOString(),dueAt:new Date(now+(rating==='again'?0:interval*86400000)).toISOString()};
 }
 function flashRate(rating){
  if(view!=='flash-session'||!flashRevealed||!['again','hard','easy'].includes(rating)||!flashSession?.queue.length)return;
  const next=copy(data),s=copy(flashSession),key=s.queue.shift(),old=next.topics[key]||{status:'not-started',attempts:[],note:''},review=flashSchedule(old.flashReview,rating,Date.now());
  s[rating]++;if(rating==='again')s.queue.push(key);else s.finished++;
  next.topics[key]={...old,status:rating==='again'?(old.status==='not-started'?'studying':old.status):(['not-started','studying'].includes(old.status)?'understood':old.status),updatedAt:review.reviewedAt,flashReview:review};
  next.flashSession=s.queue.length?s:null;
  commit(next,()=>{flashSession=s;flashRevealed=false},true);
 }
 function flashDeckControls(cards,subject=''){
  const c=flashCounts(cards);
  return '<div class="card flash-deck">'+flashStats(cards)+(c.due+c.new?flashBtn('flash-daily','Start daily review','full',subject):'<p class="flash-empty">You are up to date.</p>')+(cards.length?flashBtn('flash-all','Practise all cards','secondary full',subject):'')+'</div>';
 }
 function flashHome(){
  const cards=flashCards();
  return (flashValidSession(data?.flashSession)?'<div class="card flash-resume"><strong>Continue your session</strong><p class="hint">'+data.flashSession.queue.length+' cards left</p>'+flashBtn('flash-resume','Resume review','full')+'</div>':'')+flashDeckControls(cards)+'<div class="module-list">'+subjects().map(s=>{const a=flashCards(s.id),c=flashCounts(a);return '<button class="module-card flash-subject" data-study-action="flash-subject" data-flash-value="'+esc(s.id)+'"><span class="module-icon guide">'+icon('guide')+'</span><span class="module-text"><strong>'+esc(flashName(s.id))+'</strong><span>'+ (a.length?a.length+' cards · '+c.due+' due':'No cards yet')+'</span></span><span class="chevron">›</span></button>'}).join('')+'</div>';
 }
 function flashFiltered(sid){
  const week=flashCategory.startsWith('week:')?materials?.subjects?.[sid]?.studyPack?.studyPlan?.weeks?.find(w=>'week:'+w.start===flashCategory):null;
  return flashCards(sid).filter(x=>!flashCategory||(week?(week.flashcardIds||[]).includes(x.card.id):x.card.category===flashCategory));
 }
 function flashSubjectPage(){
  const all=flashCards(flashSubject),categories=[...new Set(all.map(x=>x.card.category).filter(Boolean))],weeks=(materials?.subjects?.[flashSubject]?.studyPack?.studyPlan?.weeks||[]).filter(w=>w.flashcardIds?.length),cards=flashFiltered(flashSubject);
  if(!all.length)return '<div class="card"><p>No flashcards are available for this subject yet.</p></div>';
  return '<div class="card flash-options"><div class="field"><label for="flashCategory">Topic / category</label><select id="flashCategory"><option value="">All cards</option>'+categories.map(c=>'<option value="'+esc(c)+'" '+(c===flashCategory?'selected':'')+'>'+esc(c)+'</option>').join('')+weeks.map(w=>'<option value="week:'+esc(w.start)+'" '+(flashCategory==='week:'+w.start?'selected':'')+'>'+esc(w.focus||w.start)+'</option>').join('')+'</select></div><div class="field"><label for="flashDirection">Study direction</label><select id="flashDirection"><option value="forward" '+(flashDirection==='forward'?'selected':'')+'>Term → Meaning</option><option value="reverse" '+(flashDirection==='reverse'?'selected':'')+'>Meaning → Term</option></select></div><label class="flash-check"><input type="checkbox" id="flashShuffle" '+(flashShuffle?'checked':'')+'> Shuffle cards</label></div>'+flashDeckControls(cards,flashSubject)+'<details class="card study-details"><summary>Browse cards ('+cards.length+')</summary>'+cards.map(x=>'<button class="study-topic-row" data-study-action="flash-individual" data-flash-value="'+esc(x.key)+'"><span><strong>'+esc(flashTitle(x.card))+'</strong><small>'+ (flashNew(x.key)?'New':flashDue(x.key)?'Due':flashMastered(x.key)?'Mastered':'Learning')+'</small></span><span class="chevron">›</span></button>').join('')+'</details>';
 }
 function flashSessionPage(){
  const s=flashSession;if(!s)return '<div class="card">No active session.</div>';
  if(!s.queue.length)return '<div class="card flash-summary"><span class="flash-done-icon" aria-hidden="true">✓</span><h2>Session complete</h2><p>'+s.finished+' cards reviewed</p><div class="flash-stats">'+[['Again',s.again],['Hard',s.hard],['Easy',s.easy]].map(([l,n])=>'<div><strong>'+n+'</strong><small>'+l+'</small></div>').join('')+'</div>'+flashBtn('flash-exit','Done','full')+'</div>';
  const x=flashCards().find(x=>x.key===s.queue[0]);if(!x)return '<div class="card">This card is no longer available.</div>'+flashBtn('flash-exit','Back','secondary full');
  const card=x.card,reverse=s.direction==='reverse',front=reverse?(card.meaning||card.back):flashTitle(card),back=reverse?'<h2>'+esc(flashTitle(card))+'</h2>':vocabularyDetails(card),n=s.finished;
  const interval=r=>flashSchedule(flashState(x.key),r,Date.now()).interval;
  return '<section class="flash-session"><div class="flash-progress"><span>'+esc(flashName(x.subject))+'</span><strong>'+n+' / '+s.total+'</strong></div><div class="bar" role="progressbar" aria-valuenow="'+n+'" aria-valuemax="'+s.total+'" aria-valuemin="0"><span style="width:'+pct(n/s.total*100)+'%"></span></div><div class="flash-card '+(flashRevealed?'is-answer':'')+'">'+(flashRevealed?'<div class="flash-answer"><small>'+esc(reverse?'TERM':flashTitle(card))+'</small>'+back+'</div>'+flashBtn('flash-flip','Show question','secondary full'):'<button type="button" class="flash-face" data-study-action="flash-flip"><small>'+esc(card.category||'Recall')+'</small><strong>'+esc(front)+'</strong><span>↻ Tap to reveal answer</span></button>')+'</div>'+(flashRevealed?'<div class="flash-ratings" aria-label="Rate your recall">'+[['again','Again','This session'],['hard','Hard',interval('hard')+' day'+(interval('hard')===1?'':'s')],['easy','Easy',interval('easy')+' days']].map(([r,label,when])=>'<button type="button" class="flash-rating '+r+'" data-study-action="flash-rate" data-flash-value="'+r+'"><strong>'+label+'</strong><small>'+when+'</small></button>').join('')+'</div>':'')+'<p class="flash-remaining">'+s.queue.length+' remaining'+(s.again?' · '+s.again+' retry rating'+(s.again===1?'':'s'):'')+'</p></section>';
 }
 function flashClick(action,b){
  const val=b.dataset.flashValue||'';
  if(action==='flash-home'){flashReturn=null;flashSession=null;flashCategory='';view='flash-home';repaint()}
  else if(action==='flash-subject'){flashSubject=val;flashCategory='';view='flash-subject';repaint()}
  else if(action==='flash-daily'||action==='flash-all'){flashStart(val?flashFiltered(val):flashCards(),{daily:action==='flash-daily',direction:val?flashDirection:'forward',shuffle:val?flashShuffle:false})}
  else if(action==='flash-individual')flashStart(flashFiltered(flashSubject),{first:val});
  else if(action==='flash-resume')flashResume();
  else if(action==='flash-flip'&&view==='flash-session'){flashRevealed=!flashRevealed;repaint()}
  else if(action==='flash-rate')flashRate(val);
  else if(action==='flash-exit')flashLeave();
 }

 const packExtra=p=>[['lessons','lessonIds'],['practice','practiceIds'],['flashcards','flashcardIds']].flatMap(([kind,field])=>{const assigned=new Set(p.studyPlan.weeks.flatMap(w=>w[field]||[]));return (p[kind]||[]).filter(x=>!assigned.has(x.id)).map(item=>({kind,item}))});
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

 // Shared lesson/print formatter. Original notes are escaped, never rewritten.
 const biologyNoteHeadings={"bio-l01":["","Evolution and allele frequency","Evidence of common ancestry","Biological species concept","Allopatric speciation","","","","Homology and analogy","","","","",""],"bio-l02":["","Heritable variation","Selection versus evolution","Three types of selection","Allele frequency calculation","","","","","","","","Artificial selection",""],"bio-l03":["","Genotype and phenotype","Complete dominance","Meiosis and gametes","Monohybrid cross","","Meiosis and fertilization","Genotype, environment and phenotype","","","","Phenylketonuria","",""],"bio-l04":["","Independent assortment","Linked genes","X-linked inheritance","Codominance","","","","","","","Polygenic inheritance","","",""],"bio-l05":["","Mutation","Substitution","Insertion and deletion","Regulatory mutations","","Gene mutation","Coding substitutions","Frameshift mutations","","Effects on gene expression","Germline versus somatic mutations","Conserved sequences","",""],"bio-l06":["","Gene editing","CRISPR-Cas mechanism","Evidence of a phenotype","Experimental evaluation","","Gene knockout","","Gene editing versus expression","Experimental design","","","",""],"bio-l07":["","Gene expression","Transcription factors","Chromatin and epigenetics","Levels of regulation","","Genome and cell specialization","Transcriptional regulation","Post-transcriptional regulation","","Cell differentiation","Environmental effects","","",""],"bio-l08":["","Reading graphs and tables","Mean and percent change","Experimental variables","Variation and error","","","Association and causation","","","","","",""],"bio-l09":["","","","","","","","","","","","Error log","",""]};
 const noteTerms={"bio":["evolution","allele frequency","gene pool","homologous structures","common ancestry","biological species concept","interbreeding","fertile offspring","reproductive isolation","allopatric speciation","sympatric speciation","geographic barrier","gene flow","genetic drift","natural selection","mutation","selection pressure","reproductive success","heritable variation","phenotypic differences","directional selection","stabilizing selection","disruptive selection","Hardy–Weinberg equilibrium","fitness","artificial selection","genotype","phenotype","complete dominance","meiosis","gametes","haploid","diploid","fertilization","homologous chromosomes","monohybrid cross","Punnett table","test cross","incomplete dominance","codominance","independent assortment","linked genes","crossing over","X-linked recessive","polygenic inheritance","chi-square","recombinants","substitution","synonymous substitution","nucleotide","amino acid","frameshift","reading frame","gene expression","germline mutations","somatic mutations","purifying selection","gene editing","guide RNA","Cas9","CRISPR–Cas9","gene knockout","negative control","off-target","transcription factors","chromatin","DNA methylation","histone modifications","transcription","translation","mRNA","protein synthesis","epigenetic marks","independent variable","dependent variable","percent change","percentage point change","association","causation","measurement error","adaptive radiation","prezygotic barriers","postzygotic barriers","polyploid","homology","analogy","DNA sequences","fossils","adaptation","variation","inheritance","DNA","RNA"],"chem":["atomic number","mass number","relative atomic mass","relative abundance","mass-to-charge ratio","isotope","protons","neutrons","electrons","kinetic energy","potential energy","boiling point","heating curve","chemical bonding","electronegativity","equilibrium constant","enthalpy change","activation energy","reaction rate","oxidation state","limiting reactant","intermolecular forces","hydrogen bonding","molar mass","amount of substance","electron configuration","Lewis structure","electron pair","resonance","formal charge","ideal gas","partial pressure","mole fraction","empirical formula","molecular formula","collision theory","standard conditions","acid","base","pH"],"eng":["audience","purpose","context","genre","text evidence","guiding question","tone","contrast","pronouns","visual order","framing","white space","headline","imagery","metaphor","juxtaposition","diction","syntax","thesis","topic sentence","specific evidence","effect","interpretation","comparative analysis","global issue","authorial choice","structure","language","connotation","register","perspective","argument","rhetorical question"]};
 function studyNotesHTML(p,lesson,visual=false,omitReference=false){
  const subject=String(lesson.id||'').split('-')[0],notes=Array.isArray(lesson.notes)?lesson.notes:[];
  const week=p.studyPlan?.weeks?.find(w=>(w.lessonIds||[]).includes(lesson.id));
  const cards=week?(week.flashcardIds||[]).map(id=>p.flashcards?.find(x=>x.id===id)).filter(Boolean):[];
  const terms=[...(noteTerms[subject]||[]),...cards.map(c=>c.word||c.front)].filter(x=>typeof x==='string'&&x.length>=3&&x.length<=65&&/[A-Za-z\u3040-\u30ff\u3400-\u9fff]/.test(x));
  const unique=[...new Map(terms.map(x=>[x.toLowerCase(),x])).values()].sort((a,b)=>b.length-a.length);
  const escapePattern=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  let matcher=null;
  if(unique.length){
   const alternatives=unique.map(escapePattern).join('|');
   // Use a captured leading boundary, not lookbehind (older iPad Safari).
   try{matcher=new RegExp('(^|[^\\p{L}\\p{N}])('+alternatives+')(?![\\p{L}\\p{N}])','giu')}
   catch(e){try{matcher=new RegExp('(^|[^A-Za-z0-9])('+alternatives+')(?![A-Za-z0-9])','gi')}catch(ignore){}}
  }
  function mark(value){
   if(!matcher)return esc(value);
   let out='',last=0,count=0,m;const used=new Set();
   matcher.lastIndex=0;
   while(count<5&&(m=matcher.exec(value))!==null){
    const term=m[2],key=term.toLowerCase(),index=m.index+m[1].length;
    if(used.has(key))continue;
    out+=esc(value.slice(last,index))+'<mark class="note-key">'+esc(term)+'</mark>';
    last=index+term.length;used.add(key);count++;
   }
   return out+esc(value.slice(last));
  }
  if(visual)return visualLessonNotes(p,lesson,notes,mark);
  return '<div class="study-notes">'+notes.map((value,i)=>{
   const raw=String(value),reference=/^(?:Textbook study:|IB .{1,35}· Textbook reading)/i.test(raw);
   if(omitReference&&reference)return '';
   const pref=raw.match(/^([^:\n]{1,65}:)(\s+)/);
   const type=reference?'ref':/^(?:Conclusion|Lesson conclusion|Core distinction|Formula recap)/i.test(raw)?'summary':/^(?:Worked|Example:|Illustrative|Synthetic|Model sentence|Graph interpretation example|Integrated example)/i.test(raw)?'example':/^(?:Revision:|Draw |Diagram task:|Mark-improvement tip:|Final revision routine:|Make an error log)/i.test(raw)?'tip':'concept';
   let title='',body='';
   if(reference){title=pref?pref[1]:'Textbook reference';body=pref?esc(raw.slice(pref[0].length)):esc(raw)}
   else if(pref){title=pref[1];body=mark(raw.slice(pref[0].length))}
   else {title=p.version==='2026-12-30.2'?biologyNoteHeadings[lesson.id]?.[i]||'':'';body=mark(raw)}
   return '<section class="note-block note-'+type+'">'+(title?'<strong class="note-heading">'+esc(title)+'</strong>':'')+'<p>'+body+'</p></section>';
  }).join('')+'</div>';
 }


 const lessonHeadings={
 'eng-l01':['Audience and context','Topic versus purpose','Reader response','Analytical vocabulary','Model sentence','Exam tip','Conclusion'],
 'eng-l02':['Language choices','Visual hierarchy','Evidence and effect','Analytical vocabulary','Model sentence','Exam tip','Conclusion'],
 'eng-l03':['Thesis','Analytical paragraphs','Conclusion structure','Analytical vocabulary','Sentence structure','Exam tip','Conclusion'],
 'eng-l04':['Narrative voice','Setting and characterization','Symbolism','Analytical vocabulary','Model sentence','Exam tip','Conclusion'],
 'eng-l05':['Question choice','Comparative structure','Evidence matrix','Analytical vocabulary','Model sentence','Exam tip','Conclusion'],
 'eng-l06':['Global issue','Extract and whole work','Oral practice','Analytical vocabulary','Oral signposts','Exam tip','Conclusion'],
 'eng-l07':['Precise analytical verbs','Editing an argument','Evidence and quotations','Precision upgrades','Cautious analysis','Exam tip','Conclusion'],
 'eng-l08':['Time management','Criterion feedback','Interpreting practice marks','Review vocabulary','Final checklist','Exam tip','Conclusion'],
 'chem-l01':['','Elements, compounds and mixtures','Separation techniques','Particle model','Heating and changes of state','Temperature and state symbols','Diagram practice','Conclusion'],
 'chem-l02':['','Subatomic particles','Isotopes','Relative atomic mass','Abundance calculation','HL mass spectra','Applications','Conclusion'],
 'chem-l03':['','Quantized energy','Orbitals and subshells','Electron configurations','First ionization energy','HL exceptions','Emission spectra','Conclusion'],
 'chem-l04':['','Amount of substance','Relative formula mass','Empirical formula','Concentration','Standard solutions','Gas volumes','Conclusion'],
 'chem-l05':['','Ideal gas assumptions','Gas relationships','Ideal gas equation','Combined gas equation','Gas molar mass','Graph practice','Conclusion'],
 'chem-l06':['','Ion formation','Ionic bonding','Ionic formulas','Lattice attraction','Electrical conductivity','Solubility','Conclusion'],
 'chem-l07':['','Covalent bonds','Molecular geometry','Polarity','Intermolecular forces','HL formal charge','Benzene and delocalization','Conclusion'],
 'chem-l08':['','Metallic bonding','Conductivity','Malleability','Bond strength','HL transition metals','Alloys','Conclusion'],
 'chem-l09':['','Bonding continuum','Alloys','Addition polymers','Condensation polymers','','Material properties','','Diagram practice','Conclusion'],
 'chem-l10':['','Across a period','','Down a group','First ionization energy','Exceptions','Group trends','','Oxide behavior','Conclusion'],
 'chem-l11':['','Homologous series','Naming molecules','Structural and E/Z isomers','Enantiomers','Mass spectrometry','NMR spectroscopy','Conclusion'],
 'chem-l12':['','Systems and surroundings','Calorimetry equation','Molar enthalpy','Standard states','Energy profiles','Experimental limitations','Conclusion'],
 'chem-l13':['','Hess’s law','Formation enthalpy calculation','Formation enthalpy','Combustion cycles','Bond enthalpy','Limitations','Conclusion'],
 'chem-l14':['','Combustion','Energy density','Fuel sustainability','Hydrogen fuel cell','Methanol fuel cell','Environmental impact','Conclusion'],
 'chem-l15':['','Entropy','Entropy calculation','Gibbs energy','Spontaneity','Crossover temperature','Equilibrium relation','Conclusion'],
 'chem-l16':['','Balanced equations','Mole conversions','Limiting reactant','Percentage yield','Atom economy','Titrations','Conclusion'],
 'chem-l17':['','Reaction rate','Collision theory','Catalysts','HL rate law','Half-life and Arrhenius','Reaction mechanisms','Conclusion'],
 'chem-l18':['','Dynamic equilibrium','Equilibrium expression','Reaction quotient','Le Châtelier’s principle','ICE table','Free energy and equilibrium','Conclusion'],
 'chem-l19':['','Acid–base pairs','Strong and weak acids','Acid dissociation','Buffers','Titration curves','Lewis acids and bases','Conclusion'],
 'chem-l20':['','Oxidation and reduction','Oxidation states','Half-equations','Voltaic cells','','Standard cell potential','Electrolysis','','Conclusion'],
 'chem-l21':['','Radicals','Initiation','Propagation','Termination','Further substitution','Electron movement','Conclusion'],
 'chem-l22':['','Heterolytic fission','Nucleophilic substitution','','SN2 mechanism','SN1 mechanism','Electrophilic addition','Lewis reactions','Conclusion']
 };
 function lessonProcess(steps){
  return '<ol class="lesson-process">'+steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
 }
 function limbComparison(){
  const limbs=[['Human arm',[[31,8,51,39],[48,39,38,69],[55,39,48,69],[43,70,25,86],[43,70,35,93],[43,70,47,95],[43,70,58,91],[43,70,66,83]]],['Whale flipper',[[23,10,57,38],[54,38,35,61],[61,39,46,65],[41,64,21,75],[41,64,32,84],[41,64,44,85],[41,64,55,81],[41,64,63,73]]],['Bat wing',[[25,8,32,36],[29,36,56,60],[35,36,57,56],[57,59,31,92],[57,59,48,98],[57,59,66,96],[57,59,86,86],[57,59,78,60]]]];
  return '<figure class="limb-figure"><div class="limb-grid">'+limbs.map(([name,segments])=>'<div><div class="limb-shape" aria-hidden="true">'+segments.map(([x,y,x2,y2],i)=>'<span class="bone bone-'+(i===0?'upper':i<3?'fore':'digit')+'" style="left:'+x+'%;top:'+y+'%;height:'+Math.sqrt((x2-x)*(x2-x)+(y2-y)*(y2-y))+'%;transform:rotate('+(-Math.atan2(x2-x,y2-y)*180/Math.PI)+'deg)"></span>').join('')+'</div><strong>'+esc(name)+'</strong></div>').join('')+'</div><figcaption><span class="bone-key upper">Humerus</span><span class="bone-key fore">Radius / ulna</span><span class="bone-key digit">Hand / digits</span><small>Conceptual comparison, not to anatomical scale.</small></figcaption></figure>';
 }
 function matterDiagram(){
  const positions=[[[20,20],[50,20],[80,20],[20,50],[50,50],[80,50],[20,80],[50,80],[80,80]],[[13,67],[35,45],[60,70],[84,55],[36,85],[78,87],[10,88],[57,42],[59,91]],[[9,9],[46,18],[83,6],[23,47],[68,42],[92,71],[12,86],[50,91],[77,97]]];
  return '<figure class="matter-figure"><div class="matter-grid">'+['Solid','Liquid','Gas'].map((x,i)=>'<div><div class="particle-box" aria-hidden="true">'+positions[i].map(([a,b])=>'<span style="left:'+a+'%;top:'+b+'%"></span>').join('')+'</div><strong>'+x+'</strong></div>').join('')+'</div><figcaption>Same particles, different arrangement and spacing (schematic).</figcaption></figure>';
 }
 function visualLessonNotes(p,lesson,notes,mark){
  const headings=lessonHeadings[lesson.id]||biologyNoteHeadings[lesson.id]||[];
  const cards=[];
  function card(title,body,type='concept'){return '<section class="card lesson-concept lesson-'+type+'">'+(title?'<h3>'+esc(title)+'</h3>':'')+body+'</section>'}
  function para(x){return '<p>'+mark(x)+'</p>'}
  function callout(title,body,type='definition'){return '<aside class="lesson-callout lesson-'+type+'"><strong>'+esc(title)+'</strong>'+para(body)+'</aside>'}
  const references=[];
  for(let i=0;i<notes.length;i++){
   const raw=String(notes[i]),ref=/^(?:Textbook study:|IB .{1,35}· Textbook reading)/i.test(raw);
   if(ref){references.push(raw);continue}
   if(/^\s/.test(raw)&&cards.length){cards[cards.length-1]=cards[cards.length-1].replace(/<\/section>$/,para(raw.trim())+'</section>');continue}
   if(lesson.id==='bio-l01'){
    if(i===1){const parts=raw.split(' Allele frequency is ');if(parts.length===2){cards.push(card('Evolution and allele frequency',para(parts[0])+callout('Key definition','Allele frequency is '+parts[1])));continue}}
    if(i===2){cards.push(card('Evidence of common ancestry',limbComparison()+para(raw)));continue}
    if(i===3){const parts=raw.split('; it has limitations for ');if(parts.length===2){cards.push(card('Biological species concept',para(parts[0]+'.')+callout('Limitations','The species concept has limitations for '+parts[1],'warning')));continue}}
    if(i===4){cards.push(card('Allopatric speciation',lessonProcess(['Original population','Geographic barrier','Reduced gene flow','Genetic divergence','Reproductive isolation (if it develops)'])+para(raw)));continue}
    if(i===5){cards.push(card('Remember for exams',para(raw.replace(/^Conclusion(?: \/ self-check)?:\s*/i,'')),'exam'));continue}
   }
   const prefix=raw.match(/^([^:\n]{1,65}):\s+/);
   const type=/^(?:Conclusion|Lesson conclusion|Core distinction|Formula recap)/i.test(raw)?'summary':/^(?:Worked|Example:|Illustrative|Synthetic|Model sentence|Graph interpretation example|Integrated example|Sentence structure)/i.test(raw)?'example':/^(?:Revision:|Draw |Diagram task:|Mark-improvement tip:|Final revision routine:|Make an error log|Graph task:)/i.test(raw)?'exam':'concept';
   const heading=headings[i]||(prefix?prefix[1]:'');
   const body=prefix&&(!headings[i]||headings[i].toLowerCase()===prefix[1].toLowerCase()||/^(?:Conclusion|Lesson conclusion|Conclusion \/ self-check|Mark-improvement tip|Model sentence|Useful verbs|Diagram task|Graph task)$/i.test(prefix[1]))?raw.slice(prefix[0].length):raw;
   let visual='';
   if(lesson.id==='chem-l01'&&i===3)visual=matterDiagram();
   if(lesson.id==='eng-l03'&&i===1)visual=lessonProcess(['Make a claim','Select precise evidence','Analyze the choice and effect','Link back to the question']);
   cards.push(card(heading||({summary:'Key takeaway',example:'Worked example',exam:'Exam practice'}[type]||''),visual+para(body),type));
  }
  // Move the source citation to a dedicated reference area without discarding its full wording.
  return '<div class="visual-study-notes">'+cards.join('')+(references.length?'<details class="card lesson-reference"><summary>Textbook reference details</summary>'+references.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':'')+'</div>';
 }

// Biology first: one readable revision page; full source notes remain available.
 const revisionData=id=>id?.startsWith('chem-')?(typeof ChemistryRevision!=='undefined'?ChemistryRevision[id]:null):(typeof BiologyRevision!=='undefined'?BiologyRevision[id]:null);
 function biologyRevisionHTML(item,printed=false,part='all',extra=''){
  const d=revisionData(item.id);if(!d)return '';
  const points=a=>a.map(([term,description])=>'<p class="bio-point"><strong class="bio-term">'+esc(term)+'</strong> — '+esc(description)+'</p>').join('');
  const list=a=>'<ol class="bio-steps">'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
  const matrix=rows=>'<table class="bio-print-table"><thead><tr>'+rows[0].map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  function visual(f){
   if(!f)return '';
   if(f==='limbs')return limbComparison();
   if(f==='particles')return matterDiagram();
   const [title,kind,items,cue]=f;
   if(typeof VisualAids!=='undefined'&&VisualAids.inline)return VisualAids.inline(f);
   let body=kind==='flow'?list(items):kind==='matrix'?matrix(items):kind==='bars'?matrix([['Group','% of reference'],...items]):kind==='plot'?items.series.map(([name,ps])=>'<p><strong>'+esc(name)+'</strong></p>'+matrix([[items.x,items.y],...ps])).join(''):'';
   return '<div class="bio-print-visual"><h4>'+esc(title)+'</h4>'+body+'<p>'+esc(cue)+'</p></div>';
  }
  const exam='<section class="bio-section"><h3>How to answer for marks</h3><p><strong>'+esc(d.exam[0])+'</strong></p>'+(printed?list(d.exam[1]):'<details class="study-answer"><summary>Reveal model answer and marking points</summary>'+list(d.exam[1])+'</details>')+'<div class="bio-warning"><strong>Common mistake</strong><p>'+esc(d.pitfall)+'</p></div></section>';
  const recall='<section class="bio-section"><h3>Recall without looking</h3><ul>'+d.recall.map(q=>'<li>'+esc(q)+'</li>').join('')+'</ul>'+(printed?'<h4>Self-check answers</h4>'+list(d.recallAnswers):'<details class="study-answer"><summary>Check your recall</summary>'+list(d.recallAnswers)+'</details>')+'</section>';
  if(part==='exam')return exam;
  if(part==='recall')return recall;
  let h='<div class="bio-revision'+(printed?' bio-print':' card')+'"><h3>Understand the topic</h3><p class="bio-intro">'+esc(d.intro)+'</p>';
  for(const [heading,terms,figure] of d.concepts)h+='<section class="bio-section"><h3>'+esc(heading)+'</h3>'+points(terms)+visual(figure)+(item.id==='chem-l01'&&heading==='Particles and energy'?matterDiagram():'')+'</section>';
  if(d.formulas.length)h+='<section class="bio-section"><h3>Formulas to remember</h3>'+d.formulas.map(([label,f,detail])=>'<div class="bio-formula"><strong>'+esc(label)+'</strong><p class="bio-equation">'+esc(f)+'</p><p>'+esc(detail)+'</p></div>').join('')+'</section>';
  h+='<section class="bio-section"><h3>Worked example</h3><div class="bio-example"><strong>'+esc(d.example[0])+'</strong><p>'+esc(d.example[1])+'</p>'+list(d.example[2])+'</div></section>';
  const study=h+extra+'</div>';
  return part==='study'?study:study+recall+exam;
 }
 function bioTraining(item,printed=false){
  const qs=item.id.startsWith('chem-')?(typeof ChemistryExamTraining!=='undefined'?ChemistryExamTraining[item.id]||[]:[]):(typeof BiologyExamTraining!=='undefined'?BiologyExamTraining[item.id]||[]:[]);
  const model=(points,tip)=>'<div class="bio-marking"><strong>Model answer · marking points</strong><ol class="bio-steps">'+points.map(x=>'<li>'+esc(x)+' <span class="bio-mark">[1]</span></li>').join('')+'</ol></div><div class="bio-warning"><strong>Avoid losing marks</strong><p>'+esc(tip)+'</p></div>';
  const intro='<h3>Exam-style question bank</h3><p class="hint">Original questions, not official IB papers. Attempt before checking the answer. Each marking point is worth one practice mark.</p>';
  if(printed)return {questions:intro+qs.map(([kind,q,points],i)=>'<div class="bk-exercise"><p class="bk-meta">'+esc(kind)+' · '+points.length+' marks</p><p><strong>'+esc((i+1)+'. '+q)+'</strong></p><div class="bk-lines"></div></div>').join(''),answers:'<h3>'+esc(item.title)+' — Exam-style answers</h3>'+qs.map(([kind,q,points,tip],i)=>'<div class="bk-answer"><strong>'+esc((i+1)+'. '+q)+'</strong>'+model(points,tip)+'</div>').join('')};
  return '<section class="bio-section bio-training">'+intro+qs.map(([kind,q,points,tip],i)=>'<div class="bio-question"><p class="bio-question-meta"><span>'+esc(kind)+'</span><span class="bio-mark">'+points.length+' '+(points.length===1?'mark':'marks')+'</span></p><p><strong>'+esc(q)+'</strong></p><details class="study-answer"><summary>Reveal answer and marking points</summary>'+model(points,tip)+'</details></div>').join('')+'</section>';
 }
 const driveFileURL=url=>typeof url==='string'&&/^https:\/\/drive\.google\.com\/file\/d\/[a-zA-Z0-9_-]+\/view(?:\?usp=drivesdk)?$/.test(url);
 function lessonVideoEntries(item,id=subjectId){
  const rows=readings?.subjects?.[id]?.videos?.[item.id];
  const personal=Array.isArray(rows)?rows.filter(v=>v&&typeof v.title==='string'&&driveFileURL(v.url)).map(v=>({...v,private:true})):[];
  const external=id==='chem'?(typeof ChemistryLessonVideos!=='undefined'?ChemistryLessonVideos[item.id]||[]:[]):id==='bio'?(typeof BiologyLessonVideos!=='undefined'?(BiologyLessonVideos[item.id]||[]).map(k=>BiologyVideoLibrary[k]).filter(Boolean):[]):[];
  return [...personal,...external.filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&typeof x[1]==='string'&&/^https:\/\//i.test(x[1])).map(([title,url])=>({title,url,private:false}))];
 }
 function subjectVideoList(id){
  const lessons=plannerPack(id)?.lessons||[],found=new Map();
  for(const l of lessons)for(const v of lessonVideoEntries(l,id)){
   const prior=found.get(v.url);if(prior){if(!prior.lessons.includes(l.title))prior.lessons.push(l.title)}else found.set(v.url,{...v,lessons:[l.title]});
  }
  // Keep an uploaded video discoverable even if its lesson has not yet been scheduled.
  const rows=readings?.subjects?.[id]?.videos||{};
  for(const [key,raw] of Object.entries(rows))if(!lessons.some(l=>l.id===key)&&Array.isArray(raw))for(const v of raw)if(v&&typeof v.title==='string'&&driveFileURL(v.url)&&!found.has(v.url))found.set(v.url,{...v,private:true,lessons:[]});
  return [...found.values()].sort((a,b)=>Number(b.private)-Number(a.private));
 }
 function bioLearningLinks(item,kind,printed=false){
  const entries=kind==='video'?lessonVideoEntries(item):[];
  const videos=entries.filter(v=>v.private);
  const links=kind==='video'?entries.filter(v=>!v.private).map(v=>[v.title,v.url]):item.id.startsWith('chem-')?(typeof ChemistryOfficialPapers!=='undefined'?ChemistryOfficialPapers:[]):(typeof BiologyOfficialPapers!=='undefined'?BiologyOfficialPapers:[]);
  if(!links.length&&!videos.length)return '';
  const title=kind==='video'?'Video lessons':'Official IB exam papers';
  const description=kind==='video'?'Optional revision · external videos aligned to the 2025 syllabus. Mixed revision links cover supporting topics.':'Full-paper resources, not chapter-specific or GIIS exam papers. Official markschemes where available; do not confuse with original practice answers.';
  const own=videos.map(v=>'<div class="pack-source"><strong>'+esc(v.title)+'</strong><p class="hint">'+esc([v.duration,'Private Google Drive',v.description].filter(Boolean).join(' · '))+'</p>'+(printed?'<p><a href="'+esc(v.url)+'">'+esc(v.url)+'</a></p>':'<a class="button secondary full" href="'+esc(v.url)+'" target="_blank" rel="noopener noreferrer">Watch video ↗</a>')+'</div>').join('');
  const body=own+(links.length?'<p class="hint">'+esc(description)+'</p>'+links.map(([name,url])=>'<div class="pack-source"><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a>'+(printed?'<p>'+esc(url)+'</p>':'')+'</div>').join(''):'');
  return printed?'<h3>'+title+'</h3>'+body:'<details class="lesson-reference bio-full-notes bio-external"'+(videos.length?' open':'')+'><summary>'+title+'</summary>'+body+'</details>';
 }
 // Biology interactive assessment: no duplicate progress store. All finished attempts
 // use the existing private study.json topics/attempts structure.
 let bioRun=null,bioClock=null;
 const quizBank=()=>subjectId==='chem'?(typeof ChemistryMCQ==='undefined'?{}:ChemistryMCQ):subjectId==='bio'?(typeof BiologyMCQ==='undefined'?{}:BiologyMCQ):{};
 const bioQuestions=()=>Object.entries(quizBank()).flatMap(([lesson,qs])=>qs.map(([question,options,correct,explanation],i)=>({id:lesson+'-mcq'+(i+1),lesson,question,options,correct,explanation})));
 const bioAttemptKey=()=>subjectId+':quiz:mcq-v1';
 const bioAttempts=()=>((data?.topics?.[bioAttemptKey()]?.attempts)||[]).filter(a=>a.quizVersion===1&&Array.isArray(a.quizAnswers)).slice().sort((a,b)=>a.recordedAt.localeCompare(b.recordedAt));
 function bioStats(){
  const questions=bioQuestions(),byId=new Map(questions.map(q=>[q.id,q])),stats={};
  for(const a of bioAttempts())for(const row of a.quizAnswers){
   const q=byId.get(row.id);if(!q||!(row.choice===null||(Number.isInteger(row.choice)&&row.choice>=0&&row.choice<q.options.length)))continue;
   const correct=row.choice===q.correct,s=stats[q.id]||{attempts:0,errors:0,stage:0,due:null,lastDate:null,lastChoice:null};
   s.attempts++;s.lastChoice=row.choice;s.correct=correct;s.lastDate=a.date;
   if(!correct){s.errors++;s.lastWrongChoice=row.choice;s.stage=0;s.due=addDate(a.date,1)}
   else if(s.errors&&s.due&&a.date>=s.due){s.stage++;s.due=s.stage>=4?null:addDate(a.date,[1,3,7,14][s.stage])}
   stats[q.id]=s;
  }
  return stats;
 }
 function bioDue(stats=bioStats()){return bioQuestions().filter(q=>stats[q.id]?.due&&stats[q.id].due<=localDate())}
 function bioReviewPanel(p){
  if(!bioQuestions().length)return '';
  const stats=bioStats(),all=bioQuestions(),missed=all.filter(q=>stats[q.id]?.errors),due=bioDue(stats),weak=p.lessons.filter(l=>all.some(q=>q.lesson===l.id)).map(l=>{const qs=all.filter(q=>q.lesson===l.id),tested=qs.filter(q=>stats[q.id]);return {lesson:l,count:qs.length,tested:tested.length,score:tested.filter(q=>stats[q.id].correct).length}}),tested=weak.filter(x=>x.tested).sort((a,b)=>a.score/a.tested-b.score/b.tested||b.tested-a.tested);
  return '<section class="card bio-revision bio-review-panel"><h3>Exam preparation</h3><p class="hint">Latest answers per question · practice evidence, not IB grades or complete syllabus mastery.</p>'+weak.map(x=>bar(x.lesson.title,x.tested?pct(x.score/x.tested*100):null,x.tested?x.score+'/'+x.tested+' correct · '+x.tested+'/'+x.count+' questions attempted':'Not tested','study-mastery')).join('')+(tested.length?'<div class="bio-warning"><strong>Review priority</strong><p>'+esc(tested[0].score===tested[0].tested?'All attempted questions are correct; try untested lessons and scheduled reviews.':tested[0].lesson.title)+'</p></div>':'')+'<div class="bio-section"><h3>Mistake notebook</h3><p>'+missed.length+' missed questions · '+due.length+' due for revision</p><p class="hint">A missed answer is scheduled for tomorrow. Correct due reviews are spaced 3, 7 and 14 days apart; a new error resets the sequence.</p>'+(due.length?'<button class="button full" data-study-action="bio-quiz-start" data-pack-id="review">Review due questions ('+due.length+')</button>':'')+(missed.length?'<details class="study-answer"><summary>Review mistake history ('+missed.length+')</summary>'+missed.map(q=>{const m=stats[q.id];return '<div class="bio-question"><p><strong>'+esc(q.question)+'</strong></p><p class="hint">'+m.errors+' missed · '+(m.due?'Next review '+esc(dateLabel(m.due)):'Spaced reviews complete')+'</p><details class="study-answer"><summary>Show correct answer</summary><div class="bio-marking"><p>Last missed answer: '+esc(m.lastWrongChoice==null?'Unanswered':q.options[m.lastWrongChoice])+'</p><strong>'+esc(q.options[q.correct])+'</strong><p>'+esc(q.explanation)+'</p></div></details></div>'}).join('')+'</details>':'<p class="hint">Incorrect and unanswered submitted quiz questions will appear here.</p>')+'</div><div class="bio-section"><h3>Timed mixed mock</h3>'+plot(bioAttempts().filter(a=>a.quizMode==='mock').slice(-10).map(a=>({label:dateLabel(a.date),value:pct(a.score/a.max*100)})),100,null,'Timed mixed mock results')+'<p>'+(Object.keys(quizBank()).length*3)+' original multiple-choice questions · 30 minutes · 3 per prepared lesson.</p><p class="hint">Paper 1A-style practice, not a full official paper. Answers are hidden until submission.</p><button class="button full" data-study-action="bio-quiz-start" data-pack-id="mock">Start timed mock</button></div></section>';
 }
 function bioStopClock(){if(bioClock!==null){clearInterval(bioClock);bioClock=null}}
 function bioReset(){bioStopClock();bioRun=null}
 function bioTimeText(ms){const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
 function bioTick(){
  if(!bioRun||bioRun.phase!=='questions'||view!=='pack-quiz'||page!=='study'){bioStopClock();return}
  const left=bioRun.deadline-Date.now(),el=document.getElementById('bioQuizTimer');if(el)el.textContent=bioTimeText(left);
  if(left<=0)bioFinish(true);
 }
 function bioStart(id){
  const all=bioQuestions();if(!all.length)return;
  let mode=id==='mock'?'mock':id==='review'?'review':'chapter',qs=mode==='review'?bioDue():mode==='mock'?[]:all.filter(q=>q.lesson===id);
  // Rotate the selected questions by completed mock count. Keep question IDs stable.
  if(mode==='mock'){const step=bioAttempts().filter(a=>a.quizMode==='mock').length;qs=Object.keys(quizBank()).flatMap(lesson=>{const a=all.filter(q=>q.lesson===lesson);return Array.from({length:3},(_,i)=>a[(step+i)%a.length])});}
  if(!qs.length){status('No questions currently due.');return}
  bioReset();bioRun={mode,questions:qs,index:0,answers:{},phase:'questions',started:Date.now(),deadline:mode==='mock'?Date.now()+30*60000:null,attempt:null,saved:false};
  packGo('pack-quiz',id);if(bioRun.deadline)bioClock=setInterval(bioTick,250);
 }
 function bioQuizPage(){
  const r=bioRun;if(!r)return '<div class="card">No active quiz. Go back to the lesson or progress page.</div>';
  const label=r.mode==='mock'?'Timed mixed mock':r.mode==='review'?'Spaced revision':'Chapter quiz';
  if(r.phase==='result'){
   const a=r.attempt;return '<section class="card bio-revision"><h2>'+label+' result</h2><div class="study-mark"><span class="big">'+a.score+'/'+a.max+'</span><span class="hint">'+pct(a.score/a.max*100)+'% · '+Math.ceil(a.elapsedSeconds/60)+' min</span></div><p class="hint">'+(a.timedOut?'Time expired. ':'')+(r.saved?'Saved to private GitHub.':'Not yet saved to private GitHub.')+' Practice score only.</p>'+(!r.saved?'<button class="button full" data-study-action="bio-quiz-save">Save results / retry</button>':'')+r.questions.map((q,i)=>{const chosen=r.answers[q.id],correct=chosen===q.correct;return '<div class="bio-question"><p><strong>'+esc((i+1)+'. '+q.question)+'</strong></p><div class="'+(correct?'bio-marking':'bio-warning')+'"><strong>'+(correct?'Correct':chosen==null?'Unanswered':'Incorrect')+'</strong><p>Your answer: '+esc(chosen==null?'Not answered':q.options[chosen])+'</p><p>Correct answer: '+esc(q.options[q.correct])+'</p><p>'+esc(q.explanation)+'</p></div></div>'}).join('')+'<button class="button secondary full" data-study-action="bio-quiz-exit">'+(r.saved?'Done':'Return without saving')+'</button></section>';
  }
  const q=r.questions[r.index],choice=r.answers[q.id],answered=Object.keys(r.answers).length,feedback=r.mode!=='mock'&&choice!==undefined;
  return '<section class="card bio-revision"><h2>'+label+'</h2><div class="row"><strong>Question '+(r.index+1)+' of '+r.questions.length+'</strong>'+(r.deadline?'<strong id="bioQuizTimer" class="bio-timer" role="timer">'+bioTimeText(r.deadline-Date.now())+'</strong>':'')+'</div>'+bar('Answered',pct(answered/r.questions.length*100),answered+' of '+r.questions.length)+'<h3>'+esc(q.question)+'</h3><div class="bio-options">'+q.options.map((o,i)=>'<button class="button secondary full bio-option '+(choice===i?'selected ':'')+(feedback?(i===q.correct?'correct':choice===i?'incorrect':''):'')+'" data-study-action="bio-quiz-answer" data-choice="'+i+'" aria-pressed="'+(choice===i)+'" '+(feedback?'disabled':'')+'><strong>'+String.fromCharCode(65+i)+'.</strong> '+esc(o)+'</button>').join('')+'</div>'+(feedback?'<div class="'+(choice===q.correct?'bio-marking':'bio-warning')+'"><strong>'+(choice===q.correct?'Correct':'Not quite')+'</strong><p>'+esc(q.explanation)+'</p></div>':'')+'<div class="row bio-quiz-nav"><button class="button secondary" data-study-action="bio-quiz-prev" '+(r.index===0?'disabled':'')+'>Previous</button><button class="button secondary" data-study-action="bio-quiz-next" '+(r.index===r.questions.length-1?'disabled':'')+'>Next</button></div><button class="button full" data-study-action="bio-quiz-submit">Submit answers</button><p class="hint">'+(r.mode==='mock'?'Time continues if you switch apps. The timed attempt ends when time expires. ':'Answers are scored automatically. ')+'Finish and save before closing the app; unfinished attempts are not stored.</p></section>';
 }
 function bioSave(){
  const r=bioRun;if(!r||!r.attempt||r.saved||busy)return;
  const next=copy(data),record=copy(next.topics[bioAttemptKey()]||{status:'not-started',attempts:[],note:''});
  if(!record.attempts.some(a=>a.id===r.attempt.id))record.attempts.push(r.attempt);
  record.status='practiced';record.updatedAt=r.attempt.recordedAt;next.topics[bioAttemptKey()]=record;
  commit(next,()=>{if(bioRun===r)r.saved=true});
 }
 function bioFinish(timedOut=false){
  const r=bioRun;if(!r||r.phase!=='questions')return;
  if(r.deadline&&Date.now()>=r.deadline)timedOut=true;
  bioStopClock();
  const quizAnswers=r.questions.map(q=>({id:q.id,choice:r.answers[q.id]??null}));
  r.attempt={id:uniqueID(),date:localDate(),recordedAt:new Date().toISOString(),score:r.questions.filter(q=>r.answers[q.id]===q.correct).length,max:r.questions.length,termId:recordTerm(),scoreSource:'Auto-marked MCQ',quizVersion:1,quizMode:r.mode,quizAnswers,elapsedSeconds:Math.max(0,Math.round((Math.min(Date.now(),r.deadline??Infinity)-r.started)/1000)),timedOut};
  r.phase='result';repaint();bioSave();
 }
 function bioExit(){
  if(busy)return true;
  if(bioRun&&(!bioRun.saved)&&typeof window.confirm==='function'&&!window.confirm('Leave without saving this attempt?'))return true;
  bioReset();const last=packTrail.pop();view=last?.view||'subject-progress';packId=last?.id||'';repaint();return true;
 }
 function bioClick(action,b){
  if(action==='bio-quiz-start'){bioStart(b.dataset.packId||'');return}
  if(view!=='pack-quiz'||!bioRun)return;
  const r=bioRun;
  if(action==='bio-quiz-exit'){bioExit();return}
  if(action==='bio-quiz-save'){bioSave();return}
  if(r.phase!=='questions')return;
  if(r.deadline&&Date.now()>=r.deadline){bioFinish(true);return}
  if(action==='bio-quiz-answer'){
   const q=r.questions[r.index],v=Number(b.dataset.choice);
   if(Number.isInteger(v)&&v>=0&&v<q.options.length&&(r.mode==='mock'||r.answers[q.id]===undefined)){r.answers[q.id]=v;repaint()}
  }else if(action==='bio-quiz-next'&&r.index<r.questions.length-1){r.index++;repaint()}
  else if(action==='bio-quiz-prev'&&r.index>0){r.index--;repaint()}
  else if(action==='bio-quiz-submit'){
   if(Object.keys(r.answers).length<r.questions.length&&typeof window.confirm==='function'&&!window.confirm('Submit with unanswered questions? They will count as missed.'))return;
   bioFinish();
  }
 }

 function biologyLessonPage(p,item,hero,rawRef,w){
  const objectives='<section class="card lesson-objectives"><h3>Learning objectives</h3><ul>'+item.objectives.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>';
  const detailed='<details class="lesson-reference bio-full-notes"><summary>Full detailed study notes</summary>'+studyNotesHTML(p,item,false,true)+'</details>';
  const study=biologyRevisionHTML(item,false,'study',detailed+bioLearningLinks(item,'video'));
  const resources=sourceList(p.resources.filter(x=>item.resourceIds.includes(x.id)));
  const reading='<section class="card lesson-reading">'+lessonReading(item,rawRef)+'<button class="button secondary full" data-study-action="lesson-books">Subject textbooks & resources</button>'+(resources?'<details class="lesson-reference bio-full-notes"><summary>Related learning resources</summary>'+resources+'</details>':'')+'</section>';
  const practice='<section class="card bio-revision"><h3>Practice exercises</h3>'+item.exercises.map((x,i)=>'<div class="pack-source"><strong>'+esc((i+1)+'. '+x.q)+'</strong>'+answer(x.answer)+'</div>').join('')+biologyRevisionHTML(item,false,'recall')+bioTraining(item)+bioLearningLinks(item,'papers')+(bioQuestions().some(q=>q.lesson===item.id)?'<div class="bio-section"><h3>Interactive chapter test</h3><p class="hint">5 questions · instant feedback and automatic mistake tracking.</p><button class="button full" data-study-action="bio-quiz-start" data-pack-id="'+esc(item.id)+'">Start chapter quiz</button></div>':'')+'</section>';
  const conclusion=(item.notes||[]).find(x=>/^Conclusion(?: \/ self-check)?:\s*/i.test(x));
  const exam='<section class="card bio-revision bio-exam"><h3>Exam tips &amp; key takeaways</h3>'+biologyRevisionHTML(item,false,'exam')+(w?.examTips?.length?'<ul>'+w.examTips.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+(conclusion?'<div class="bio-example"><strong>Key takeaway</strong><p>'+esc(conclusion.replace(/^Conclusion(?: \/ self-check)?:\s*/i,''))+'</p></div>':'')+'</section>';
  return '<article class="visual-lesson">'+hero+objectives+study+reading+practice+exam+(plannerAtTask()?'':'<div class="lesson-completion">'+packCompletion(item)+'</div>')+'</article>';
 }
 function visualLessonPage(p,item){
  const codes=(item.topicIds||[]).filter(id=>/^[a-z]\d+-\d+$/i.test(id)).map(id=>id.replace(/([a-z])(\d+)-(\d+)/i,(_,a,b,c)=>a.toUpperCase()+b+'.'+c));
  const rawRef=(item.notes||[]).find(x=>/^(?:Textbook study:|IB .{1,35}· Textbook reading)/i.test(x))||'';
  const pageRef=rawRef.match(/(?:pp?\.\s*)(\d+\s*[–-]\s*\d+|\d+)/i);
  const w=p.studyPlan?.weeks?.find(w=>(w.lessonIds||[]).includes(item.id));
  const heading=item.id==='bio-l01'?'Evolution and speciation':item.title;
  const improved=!!revisionData(item.id);
  const hero='<div class="lesson-hero"><div class="lesson-hero-top"><p class="lesson-kicker">'+esc(p.subject)+(codes.length?' · '+esc(codes.join(', ')):'')+'</p>'+(improved?'<button class="lesson-print" aria-label="Print entire chapter" data-study-action="pack-chapter-print" data-pack-id="'+esc(item.id)+'">Print</button>':'')+'</div><h2>'+esc(heading)+'</h2>'+(heading!==item.title?'<p>'+esc(item.title)+'</p>':'')+(pageRef&&!improved?'<p>Textbook reference: pages '+esc(pageRef[1])+('')+'</p>':'')+'<p class="lesson-duration">'+esc(item.minutes)+' min · '+esc(done(item.id)?'Completed':'Lesson')+'</p></div>';
  if(improved)return biologyLessonPage(p,item,hero,rawRef,w);
  return '<article class="visual-lesson">'+hero+(typeof VisualAids!=='undefined'?VisualAids.lesson(item.id):'')+studyNotesHTML(p,item,true)+bioLearningLinks(item,'video')+'<details class="card lesson-reference"><summary>Learning objectives</summary><ul>'+item.objectives.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>'+(rawRef?'<div class="card lesson-reading">'+lessonReading(item,rawRef)+'<button class="button secondary full" data-study-action="lesson-books">Subject textbooks & resources</button></div>':'')+'<div class="card"><h3>Practice exercises</h3>'+item.exercises.map((x,i)=>'<div class="pack-source"><strong>'+esc((i+1)+'. '+x.q)+'</strong>'+answer(x.answer)+'</div>').join('')+'</div>'+(w?.examTips?.length?'<div class="card lesson-exam"><h3>Exam tips for this week</h3><ul>'+w.examTips.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'')+'<details class="card lesson-reference"><summary>Related resources</summary>'+sourceList(p.resources.filter(x=>item.resourceIds.includes(x.id)))+(!rawRef?'<button class="button secondary full" data-study-action="lesson-books">Subject textbooks & resources</button>':'')+'</details>'+(plannerAtTask()?'':'<div class="lesson-completion">'+packCompletion(item)+'</div>')+'</article>';
 }
 const paragraphs=(a)=>a.map(x=>'<p>'+esc(x)+'</p>').join('');
 const answer=(v)=>'<details class="study-answer"><summary>Show answer / guidance</summary>'+paragraphs(Array.isArray(v)?v:[v])+'</details>';
 const sourceList=rs=>rs.filter(x=>typeof x.url==='string'&&/^https:\/\//i.test(x.url)).map(x=>'<div class="pack-source"><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.title)+'</a><p class="hint">'+esc([x.access?.replace(/-/g,' '),x.note].filter(Boolean).join(' · '))+'</p></div>').join('');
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
  if(plannerAtTask())return '';
  return '<button class="button '+(done(item.id)?'secondary ':'')+'full" data-study-action="pack-complete" data-pack-id="'+esc(item.id)+'" '+(done(item.id)?'disabled':'')+'>'+ (done(item.id)?'Completed · saved to GitHub':'Mark complete')+'</button>';
 }
 function packResults(p){
  const results=p.practice.flatMap(x=>packRecord(x.id).attempts.map(a=>({...a,title:x.title,component:x.component}))).sort((a,b)=>a.date.localeCompare(b.date)||a.recordedAt.localeCompare(b.recordedAt));
  let html='<div class="card"><h3>Study progress</h3>'+bar('Lessons completed',pct(p.lessons.filter(x=>done(x.id)).length/p.lessons.length*100),p.lessons.filter(x=>done(x.id)).length+' of '+p.lessons.length)+bar('Practice completed',pct(p.practice.filter(x=>done(x.id)).length/p.practice.length*100),p.practice.filter(x=>done(x.id)).length+' of '+p.practice.length)+bar('Flashcards reviewed',pct(p.flashcards.filter(x=>done(x.id)).length/p.flashcards.length*100),p.flashcards.filter(x=>done(x.id)).length+' of '+p.flashcards.length)+'</div>';
  const weekly=p.practice.filter(x=>practiceCriteria(x,p)?.custom);
  if(weekly.length){
   const a=weekly.flatMap(x=>packRecord(x.id).attempts.filter(t=>t.max===x.maxMarks).map(t=>({...t,practiceId:x.id,title:x.title}))).sort((a,b)=>a.date.localeCompare(b.date)||a.recordedAt.localeCompare(b.recordedAt)),last=a.slice(-1)[0];
   html+='<div class="card"><h3>Weekly practice test trend</h3>'+plot(a.slice(-12).map(x=>({label:dateLabel(x.date),value:pct(x.score/x.max*100)})),100,null,'Weekly practice percentages');
   if(last){const item=weekly.find(x=>x.id===last.practiceId),c=practiceCriteria(item,p);html+='<p class="hint">'+esc(last.title)+' · '+esc(last.score+'/'+last.max)+' · '+esc(last.scoreSource||'Recorded')+'</p>';if(last.criteriaMarks){html+=c.criteria.map(([k,label,max])=>bar(k+' · '+label,last.criteriaMarks[k]==null?null:pct(last.criteriaMarks[k]/max*100),last.criteriaMarks[k]==null?'':last.criteriaMarks[k]+'/'+max)).join('');const weak=c.criteria.filter(([k])=>last.criteriaMarks[k]!=null).sort((a,b)=>last.criteriaMarks[a[0]]/a[2]-last.criteriaMarks[b[0]]/b[2])[0];if(weak)html+='<p class="notice">Review next: '+esc(weak[1])+'</p>';}}
   html+='<p class="hint">Original topic tests of different difficulty; percentages show practice performance, not official IB grades.</p></div>';
  }
  for(const c of p.assessment.components.filter(x=>x.criteria?.length)){
   const a=results.filter(x=>x.component===c.id&&x.max===c.maxMarks),last=a.slice(-1)[0];
   html+='<div class="card"><h3>'+esc(c.title)+'</h3>'+plot(a.slice(-12).map(x=>({label:dateLabel(x.date),value:pct(x.score/x.max*100)})),100,null,c.title+' practice percentages');
   if(last&&last.criteriaMarks){
    const marks=last.criteriaMarks;
    html+='<p class="hint">Latest result: '+esc(last.score+'/'+last.max)+' · '+esc(last.scoreSource||'Recorded')+'</p>'+c.criteria.map(([k,label,max])=>bar(label,marks[k]==null?null:pct(marks[k]/max*100),marks[k]==null?'':marks[k]+'/'+max)).join('');
    const weak=c.criteria.filter(([k])=>marks[k]!=null).sort((a,b)=>marks[a[0]]/a[2]-marks[b[0]]/b[2])[0];
    if(weak)html+='<p class="notice">Review next: '+esc(weak[1])+'</p>';
   }
   html+='<p class="hint">Practice percentages, not official IB grades.</p></div>';
  }
  return html+bioReviewPanel(p)+markChart(subjectId);
 }

 const bookletStyle=".weekly-booklet{padding:18px;background:var(--surface,#fff);color:var(--ink,#162d33);border:1px solid var(--line,#dce6e4);border-radius:12px;overflow-wrap:anywhere}.weekly-booklet h1{font-size:1.52em;line-height:1.18;letter-spacing:-.02em;margin:8px 0}.weekly-booklet h2{font-size:1.22em;line-height:1.25;margin:1.3em 0 .5em;padding-bottom:.35em;border-bottom:1px solid var(--line,#dce6e4)}.weekly-booklet h3{font-size:1.07em;line-height:1.35;margin:1em 0 .35em}.weekly-booklet p{margin:.4em 0 .7em;white-space:pre-wrap}.weekly-booklet ul,.weekly-booklet ol{padding-left:1.35em;margin:.4em 0 .8em}.weekly-booklet li{margin:.25em 0}.weekly-booklet .bk-meta{font-size:.88em;color:var(--muted,#52666a)}.weekly-booklet .bk-vocab{padding:.6em 0;border-bottom:1px solid var(--line,#dce6e4)}.weekly-booklet .bk-vocab p{margin:.25em 0}.weekly-booklet .bk-passage{white-space:pre-wrap;border-left:3px solid var(--line,#dce6e4);padding:.5em .9em;margin:.6em 0}.weekly-booklet .bk-lines{height:2.9em;background:repeating-linear-gradient(to bottom,transparent 0,transparent calc(1.45em - 1px),var(--line,#b7c4c6) calc(1.45em - 1px),var(--line,#b7c4c6) 1.45em);margin:.5em 0 1em}.weekly-booklet a{color:inherit;overflow-wrap:anywhere}.weekly-booklet .bk-source{font-size:.86em;margin:.5em 0}.weekly-booklet .bk-end{font-size:.8em;margin-top:1.5em;color:var(--muted,#52666a)}.booklet-controls .button+.button{margin-top:10px}\n@page{size:A4 portrait;margin:15mm 14mm}\n@media print{body:has(#weeklyStudyBooklet){background:#fff!important;color:#111!important;margin:0!important;padding:0!important;overflow:visible!important;color-scheme:light}body:has(#weeklyStudyBooklet) #shell,body:has(#weeklyStudyBooklet) #app>:not(#studyLayout),body:has(#weeklyStudyBooklet) #studyLayout>:not(#weeklyStudyBooklet),.booklet-controls{display:none!important}body:has(#weeklyStudyBooklet) #app,body:has(#weeklyStudyBooklet) #studyLayout{display:block!important;width:auto!important;max-width:none!important;margin:0!important;padding:0!important;overflow:visible!important}.weekly-booklet{--line:#bbb;--muted:#444;--ink:#111;--surface:#fff;background:#fff!important;color:#111!important;box-shadow:none!important;border:0!important;border-radius:0!important;padding:0!important;margin:0!important;max-width:none!important;font:11pt/1.43 Arial,sans-serif!important}.weekly-booklet h1{font-size:22pt}.weekly-booklet h2{font-size:15pt}.weekly-booklet h3{font-size:12pt}.weekly-booklet h1,.weekly-booklet h2,.weekly-booklet h3{break-after:avoid;page-break-after:avoid}.weekly-booklet .bk-vocab,.weekly-booklet .bk-exercise,.weekly-booklet .bk-answer{break-inside:avoid;page-break-inside:avoid}.weekly-booklet .bk-answerkey{break-before:page;page-break-before:always}.weekly-booklet .bk-lines{background:none;border-bottom:1px solid #aaa;height:2.9em;position:relative}.weekly-booklet .bk-lines:before{content:\"\";position:absolute;top:50%;left:0;right:0;border-top:1px solid #aaa}.weekly-booklet p,.weekly-booklet li{orphans:2;widows:2}.weekly-booklet a{color:#111!important;text-decoration:none}}";
 const notePrintStyle="\n/* Study notes: readable concept blocks inside the existing lesson card. */\n.study-notes{--note-term:#11624f;--note-term-bg:#e2f2ec;--note-info:#225a91;--note-info-bg:#edf4fc;--note-tip:#825220;--note-tip-bg:#fff4dc;--note-main:#11624f;--note-main-bg:#eaf5ef;min-width:0;margin:.65em 0 1em;overflow-wrap:anywhere}\n:root[data-theme=\"dark\"] .study-notes{--note-term:#a2e7cf;--note-term-bg:#21453e;--note-info:#b4d6ff;--note-info-bg:#1d3446;--note-tip:#ffd591;--note-tip-bg:#3b3020;--note-main:#a2e7cf;--note-main-bg:#203a33}\n.study-notes .note-block{padding:.85em 0;border-top:1px solid var(--line,#ddd)}\n.study-notes .note-block:first-child{border-top:0;padding-top:0}\n.study-notes .note-block p{margin:0;line-height:1.58;white-space:pre-wrap}\n.study-notes .note-heading{display:block;font-size:1.02em;line-height:1.35;font-weight:750;color:var(--note-info);margin:0 0 .4em}\n.study-notes .note-key{font-weight:700;color:var(--note-term);background:var(--note-term-bg);border-radius:.18em;padding:0 .07em;box-decoration-break:clone;-webkit-box-decoration-break:clone}\n.study-notes .note-ref{color:var(--muted,#52666a);font-size:.86em;line-height:1.5}\n.study-notes .note-ref .note-heading{color:inherit}\n.study-notes .note-example,.study-notes .note-summary,.study-notes .note-tip{margin:.45em 0;padding:.8em .75em;border:0;border-left:3px solid var(--note-info);border-radius:0 .45em .45em 0;background:var(--note-info-bg)}\n.study-notes .note-summary{border-left-color:var(--note-main);background:var(--note-main-bg)}\n.study-notes .note-summary .note-heading{color:var(--note-main)}\n.study-notes .note-tip{border-left-color:var(--note-tip);background:var(--note-tip-bg)}\n.study-notes .note-tip .note-heading{color:var(--note-tip)}\n.study-notes .note-example:first-child,.study-notes .note-summary:first-child,.study-notes .note-tip:first-child{padding:.8em .75em}\n@media print{.study-notes,.study-notes .note-key{color:#111!important;background:transparent!important}.study-notes .note-key{font-weight:750;text-decoration:underline;text-decoration-color:#777}.study-notes .note-heading{color:#111!important}.study-notes .note-block{break-inside:avoid;page-break-inside:avoid;padding:.55em 0}.study-notes .note-example,.study-notes .note-summary,.study-notes .note-tip{background:transparent!important;border-left:2px solid #777;padding:.55em .6em}}\n";
 const chapterPrintStyle='.weekly-booklet .particle-box{aspect-ratio:1;border:1px solid #a2b7c6;background:#eaf3fc;border-radius:8px;position:relative;padding:5%;overflow:hidden}.weekly-booklet .particle-box span{position:absolute;width:9%;aspect-ratio:1;transform:translate(-50%,-50%);background:#1b5ba4;border-radius:50%}.weekly-booklet .matter-figure{max-width:420px;break-inside:avoid;page-break-inside:avoid}@supports not (aspect-ratio:1){.weekly-booklet .particle-box{height:100px}.weekly-booklet .particle-box span{height:9%}}'+":root{--ink:#162d33;--surface:#fff;--soft:#e4edf1;--muted:#52666a;--line:#dce6e4}.limb-figure,.matter-figure{margin:.65em 0 1em}\n.limb-grid,.matter-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.4em;text-align:center}\n.limb-grid strong,.matter-grid strong{font-size:.76em;font-weight:600;display:block;line-height:1.3;margin-top:.4em}\n.limb-shape{width:100%;aspect-ratio:1;position:relative;margin:0 auto;max-width:155px}\n.bone{position:absolute;display:block;width:7%;border-radius:100px;transform-origin:50% 0}\n.bone-upper{background:#d99d49;width:10%}.bone-fore{background:#68a8cc;width:6%}.bone-digit{background:#54a889;width:4.5%}\n.limb-figure figcaption,.matter-figure figcaption{font-size:.74em;color:var(--muted);line-height:1.4;margin:.6em 0 0}\n.bone-key{display:inline-block;margin:0 .55em .25em 0}.bone-key:before{content:\"\";display:inline-block;width:.65em;height:.65em;border-radius:50%;margin-right:.25em}\n.bone-key.upper:before{background:#d99d49}.bone-key.fore:before{background:#68a8cc}.bone-key.digit:before{background:#54a889}\n.limb-figure figcaption small{display:block;font-size:inherit}\n.va-card{--va-blue:#1b5ba4;--va-blue-bg:#eaf3fc;--va-green:#26794f;--va-green-bg:#e7f5ed;--va-amber:#a75b18;--va-amber-bg:#fff2db;min-width:0;overflow-wrap:anywhere}\n:root[data-theme=\"dark\"] .va-card{--va-blue:#9acbff;--va-blue-bg:#223c53;--va-green:#9ee8b1;--va-green-bg:#234239;--va-amber:#ffd28e;--va-amber-bg:#453622}\n.va-card h3{font-size:1.15em;line-height:1.32;margin:0 0 .85em;color:var(--ink)}\n.va-figure{margin:0;min-width:0}\n.va-figure figcaption{font-size:.9em;line-height:1.55;background:var(--va-green-bg);color:var(--va-green);padding:.8em;border-radius:10px;margin:.9em 0 0}\n.va-compare{display:grid;gap:.55em}\n.va-compare>div{padding:.8em;border-left:4px solid var(--va-blue);background:var(--va-blue-bg);border-radius:10px;display:grid;gap:.3em}\n.va-compare>div:nth-child(2n){border-left-color:var(--va-amber);background:var(--va-amber-bg)}\n.va-compare>div strong{font-size:1em;color:var(--ink)}.va-compare>div span{font-size:.91em;line-height:1.5;color:var(--ink)}\n.va-flow{list-style:none;margin:0!important;padding:0!important}\n.va-flow li{position:relative;text-align:center;background:var(--va-blue-bg);padding:.62em;border-radius:10px;color:var(--va-blue);font-weight:650;margin:0 0 1.7em!important;line-height:1.45}\n.va-flow li:not(:last-child):after{content:\"\u2193\";position:absolute;left:0;right:0;top:100%;line-height:1.7em;color:var(--muted)}\n.va-flow li:last-child{margin-bottom:0!important}\n.va-matrix{width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;font-size:.85em;line-height:1.45}\n.va-matrix th,.va-matrix td{text-align:left;vertical-align:top;padding:.55em .4em;border-radius:5px;background:var(--va-blue-bg);overflow-wrap:anywhere}\n.va-matrix thead th{background:var(--va-blue);color:var(--surface)}\n:root[data-theme=\"dark\"] .va-matrix thead th{color:#142c42}\n.va-matrix tbody th{font-weight:650}.va-matrix tbody tr:nth-child(even) td,.va-matrix tbody tr:nth-child(even) th{background:var(--va-green-bg)}\n.va-bars{display:grid;gap:.8em}\n.va-bar-label{display:flex;justify-content:space-between;gap:.5em;font-size:.85em;line-height:1.4}\n.va-bar-label strong{color:var(--va-blue);white-space:nowrap}\n.va-bar-track{height:1.05em;background:var(--soft);border-radius:6px;margin-top:.25em;overflow:hidden}\n.va-bar-track div{height:100%;background:var(--va-blue);border-radius:6px}\n.va-chart{padding:.45em .25em;font-size:.75em}\n.va-axis-title,.va-x-title{font-size:1em;font-weight:650;color:var(--muted);margin:.3em 0;text-align:center}\n.va-plot-wrap{display:flex;gap:.4em;align-items:stretch;padding:.5em .3em .1em 0}\n.va-y-labels{display:flex;flex-direction:column;justify-content:space-between;min-width:3.1em;text-align:right;color:var(--muted);line-height:1;position:relative;margin:-.5em 0}\n.va-plot{height:0;padding-top:58%;position:relative;flex:1;min-width:0;border-left:1px solid var(--muted);border-bottom:1px solid var(--muted);background-image:linear-gradient(to top,var(--line) 1px,transparent 1px),linear-gradient(to right,var(--line) 1px,transparent 1px);background-size:25% 25%;margin-right:.3em}\n.va-dot{position:absolute;width:3.5px;height:3.5px;border-radius:50%;transform:translate(-50%,50%);pointer-events:none}\n.va-series-0{background:var(--va-blue)}.va-series-1{background:var(--va-amber)}\n.va-x-labels{display:flex;justify-content:space-between;margin:.3em .5em 0 3.3em;color:var(--muted);font-variant-numeric:tabular-nums}\n.va-legend-row{display:flex;flex-wrap:wrap;gap:.5em 1em;margin:.7em 0;justify-content:center}\n.va-legend-row span{display:inline-flex;gap:.35em;align-items:center}.va-legend{width:10px;height:10px;border-radius:50%;display:inline-block}\n.va-point{width:11px;height:11px;border:2px solid var(--surface);background:var(--va-green);position:absolute;border-radius:50%;transform:translate(-50%,50%);z-index:2}\n.va-marker-text{margin:.5em 0;text-align:center;color:var(--va-green);font-weight:700}\n.va-shade{position:absolute;bottom:0;background:var(--va-blue);opacity:.2}\n.va-lattice{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.4em;max-width:270px;margin:0 auto}\n.va-ion{border-radius:50%;display:flex;align-items:center;justify-content:center;min-height:2.8em;font-size:.9em;font-weight:650}\n.va-ion-0{background:var(--va-blue-bg);color:var(--va-blue)}.va-ion-1{background:var(--va-green-bg);color:var(--va-green)}\n.va-metal{position:relative;background:var(--va-blue-bg);display:grid;grid-template-columns:repeat(3,1fr);gap:1.1em;padding:1em;border-radius:12px;max-width:300px;margin:0 auto}\n.va-metal-core{display:grid;place-items:center;border-radius:50%;min-height:2.5em;color:var(--va-blue);border:1px solid var(--va-blue);font-weight:650}\n.va-electron{position:absolute;color:var(--va-amber);font-size:.75em;font-weight:700;transform:translate(-50%,-50%)}\n@media print{.va-card{break-inside:avoid;box-shadow:none}.va-card *{-webkit-print-color-adjust:exact;print-color-adjust:exact}}\n\n\n.weekly-booklet .va-card{margin:.65em 0 1em;border:1px solid var(--line,#ccc);border-radius:8px;padding:.7em;max-width:480px}\n.weekly-booklet .limb-figure{max-width:430px}\n.weekly-booklet .va-plot{padding-top:45%}\n.weekly-booklet .bio-figure,.weekly-booklet .limb-figure,.weekly-booklet .va-card{break-inside:avoid;page-break-inside:avoid}\n.weekly-booklet .bio-mark{font-weight:bold;color:var(--muted,#52666a)}\n.weekly-booklet .bio-warning{border-left:3px solid #b97918;padding-left:.65em}\n.weekly-booklet .bio-equation{background:#ecf4fb;color:#17436e}\n@media print{\n body.ibstudy-print-booklet{background:#fff!important;color:#111!important;margin:0!important;padding:0!important;overflow:visible!important;color-scheme:light}\n body.ibstudy-print-booklet #shell,body.ibstudy-print-booklet #app>:not(#studyLayout),body.ibstudy-print-booklet #studyLayout>:not(#weeklyStudyBooklet),.booklet-controls{display:none!important}\n body.ibstudy-print-booklet #app,body.ibstudy-print-booklet #studyLayout{display:block!important;width:auto!important;max-width:none!important;margin:0!important;padding:0!important;overflow:visible!important}\n .weekly-booklet{--ink:#172d3c;--muted:#435965;--surface:#fff;--soft:#e4edf1;--line:#c3d0d7;color:#172d3c!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}\n .weekly-booklet .va-card{--va-blue:#1b5ba4!important;--va-blue-bg:#eaf3fc!important;--va-green:#26794f!important;--va-green-bg:#e7f5ed!important;--va-amber:#a75b18!important;--va-amber-bg:#fff2db!important}\n .weekly-booklet .va-matrix thead th{color:#fff!important}\n .weekly-booklet h1,.weekly-booklet h2,.weekly-booklet h3,.weekly-booklet h4{color:#17436e!important;break-after:avoid;page-break-after:avoid}\n .weekly-booklet .bio-term,.weekly-booklet .study-notes .note-key{color:#11624f!important;background:#e2f2ec!important}\n .weekly-booklet .bio-formula,.weekly-booklet .bio-example,.weekly-booklet .bio-warning{break-inside:avoid;page-break-inside:avoid}\n .weekly-booklet .bio-print .bio-section{border-color:#c3d0d7}\n .weekly-booklet .hint{color:#435965;font-size:.88em}\n}\n";
 const bkText=v=>v==null?'':Array.isArray(v)?v.map(x=>'<p>'+esc(x)+'</p>').join(''):'<p>'+esc(v)+'</p>';
 const bkList=a=>a?.length?'<ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'';
 function chapterWeek(p,item){
  return p.studyPlan.weeks.find(w=>(w.lessonIds||[]).includes(item.id));
 }
 function chapterBooklet(p,item){
  const w=chapterWeek(p,item);
  return weeklyBooklet(p,w||{lessonIds:[item.id]},item);
 }
 function weeklyBooklet(p,w,chapter=null){
  const lessons=chapter?[chapter]:(w.lessonIds||[]).map(id=>p.lessons.find(x=>x.id===id)).filter(Boolean),practices=(w.practiceIds||[]).map(id=>p.practice.find(x=>x.id===id)).filter(Boolean),cards=weekCards(p,w),weekNo=p.studyPlan.weeks.indexOf(w)+1;
  let answers='',h='<article id="weeklyStudyBooklet" class="weekly-booklet"><div class="bk-meta">IBStudy · '+esc(p.subject)+(chapter?' · Chapter booklet':' · Week '+weekNo+' · '+esc(dateLabel(w.start)))+'</div><h1>'+esc(chapter?(w.focus||chapter.title):w.focus)+'</h1><p class="bk-meta">Supplementary revision · Suggested plan, not a confirmed GIIS syllabus. Follow your school instructions.</p>';
  if(lessons.length){
   h+='<h2>'+ (chapter?'Study material':'Study lessons')+'</h2>';
   for(const lesson of lessons){
    const bio=!!revisionData(lesson.id),ref=(lesson.notes||[]).find(x=>/^(?:Textbook study:|IB .{1,35}· Textbook reading)/i.test(x));
    h+='<h3>'+esc(lesson.title)+'</h3><p class="bk-meta">'+esc(lesson.minutes)+' minutes</p><strong>Learning objectives</strong>'+bkList(lesson.objectives)+(bio?biologyRevisionHTML(lesson,true,'study','<h4>Full study notes</h4>'+studyNotesHTML(p,lesson,false,true))+(ref?'<h3>Textbook reading</h3><p>'+esc(ref.replace(/^Textbook study:\s*/i,''))+'</p>':''):'<strong>Study notes</strong>'+studyNotesHTML(p,lesson));
    if(lesson.exercises?.length){
     h+='<h3>Practice exercises</h3>';
     answers+='<h3>'+esc(lesson.title)+'</h3>';
     lesson.exercises.forEach((x,i)=>{h+='<div class="bk-exercise"><p><strong>'+esc((i+1)+'. '+x.q)+'</strong></p><div class="bk-lines"></div></div>';answers+='<div class="bk-answer"><p><strong>'+esc((i+1)+'. '+x.q)+'</strong></p>'+bkText(x.answer)+'</div>'});
    }
    if(bio){const extra=bioTraining(lesson,true);h+='<div class="bio-print">'+biologyRevisionHTML(lesson,true,'recall')+extra.questions+biologyRevisionHTML(lesson,true,'exam')+bioLearningLinks(lesson,'video',true)+bioLearningLinks(lesson,'papers',true)+'</div>';answers+=extra.answers;
     const qs=bioQuestions().filter(q=>q.lesson===lesson.id);
     if(qs.length){
      h+='<h3>Chapter multiple-choice test</h3><p class="bk-meta">Choose one answer for each question. 1 mark each.</p>'+qs.map((q,i)=>'<div class="bk-exercise"><p><strong>'+esc((i+1)+'. '+q.question)+'</strong></p><ol type="A">'+q.options.map(o=>'<li>'+esc(o)+'</li>').join('')+'</ol></div>').join('');
      answers+='<h3>'+esc(lesson.title)+' — Multiple-choice answers</h3>'+qs.map((q,i)=>'<div class="bk-answer"><strong>'+esc((i+1)+'. '+String.fromCharCode(65+q.correct)+'. '+q.options[q.correct])+'</strong><p>'+esc(q.explanation)+'</p></div>').join('');
     }
    }
   }
  }
  if(cards.length){
   h+='<h2>Vocabulary flashcards and examples</h2>';
   for(const x of cards){h+='<div class="bk-vocab"><strong>'+esc(flashTitle(x))+'</strong>'+vocabularyDetails(x,true)+'</div>'}
   if(p.vocabularyNote)h+='<p class="bk-meta">'+esc(p.vocabularyNote)+'</p>';
  }
  if(w.examTips?.length)h+='<h2>Exam tips</h2>'+bkList(w.examTips);
  if(practices.length){
   h+='<h2>Practice assessments</h2><p class="bk-meta">Write extended responses on separate paper. Use the answer key after attempting each task.</p>';
   for(const x of practices){
    h+='<h3>'+esc(x.title)+'</h3><p class="bk-meta">'+esc(x.minutes)+' minutes'+(x.maxMarks?' · '+esc(x.maxMarks)+' marks':'')+' · Original practice</p>'+bkText(x.instructions);
    if(x.text)h+='<div class="bk-passage">'+esc(x.text)+'</div>';
    if(x.texts)for(const t of x.texts){h+='<h3>'+esc(t.type.replace(/-/g,' '))+'</h3><div class="bk-passage">'+esc(t.text)+'</div>'}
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
  exportBooklet(title,filename,weeklyBooklet(p,w));
 }
 function exportChapterBooklet(p,item){
  if(!item||!p.lessons.includes(item))return;
  const title='IBStudy - '+p.subject+' - '+(chapterWeek(p,item)?.focus||item.title);
  exportBooklet(title,'IBStudy-'+item.id+'-Chapter-Booklet.html',chapterBooklet(p,item));
 }
 function bookletDocument(title,content){
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>'+esc(title)+'</title><style>body{margin:16px auto;padding:0 12px;max-width:850px;font:16px/1.5 Arial,sans-serif;background:#fff;color:#162d33} @media print{body{margin:0;padding:0;max-width:none}}'+bookletStyle+notePrintStyle+".bio-print{margin:1em 0}.bio-print .bio-section{margin:.85em 0;border-top:1px solid #bbb;padding-top:.6em}.bio-print .bio-term{font-weight:700}.bio-print .bio-equation{font-weight:700;padding:.45em;border:1px solid #888;overflow-wrap:anywhere}.bio-print .bio-point{margin:.4em 0}.bio-print .bio-print-table{width:100%;border-collapse:collapse;table-layout:fixed}.bio-print-table th,.bio-print-table td{border:1px solid #aaa;text-align:left;vertical-align:top;padding:5px;overflow-wrap:anywhere}.bio-print .bio-print-visual,.bio-print .bio-formula,.bio-print .bio-example{break-inside:avoid;page-break-inside:avoid}.bio-print .bio-warning{border-left:3px solid #777;padding-left:.6em}.bio-print h4{margin:.6em 0 .3em}"+chapterPrintStyle+'<\/style></head><body>'+content+'</body></html>';
 }
 function exportBooklet(title,filename,content){
  const doc=bookletDocument(title,content);
  const blob=new Blob([doc],{type:'text/html;charset=utf-8'});
  const download=()=>{const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)};
  try{const file=new File([blob],filename,{type:'text/html'});if(navigator.canShare?.({files:[file]})){navigator.share({files:[file],title}).catch(e=>{if(e?.name!=='AbortError')download()});return}}catch(e){}
  download();
 }

 function packScreen(){
  const p=pack();if(!p)return '<div class="card">Study materials are unavailable. Go back and reload study data.</div>';
  const item=packItem(packId);
  if(view==='pack-quiz')return bioQuizPage();
  if(view==='pack-home'||view==='pack-weeks'){
   const n=p.lessons.filter(x=>done(x.id)).length,weeks=p.studyPlan.weeks,week=weeks.slice().reverse().find(w=>w.start<=localDate())||weeks[0],extra=packExtra(p);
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
  if(view==='pack-chapter-print'){
   if(!item||!p.lessons.includes(item))return '<div class="card">Chapter unavailable.</div>';
   return '<div class="card booklet-controls"><h2>Chapter booklet</h2><p class="hint">A4 · Notes, diagrams, formulas, flashcards, exercises, tests and answers. Textbook references and resource links included; external PDFs and videos are not embedded.</p><button class="button full" data-study-action="pack-print-now">Print / save as PDF</button><button class="button secondary full" data-study-action="pack-export-chapter" data-pack-id="'+esc(item.id)+'">Save / share HTML booklet</button></div>'+chapterBooklet(p,item);
  }
  if(view==='pack-week-print'){
   const w=p.studyPlan.weeks.find(x=>x.start===packId);if(!w)return '<div class="card">Study week not available.</div>';
   return '<div class="card booklet-controls"><h2>Weekly study booklet</h2><p class="hint">A4 format · complete study materials and answer key. No personal records included.</p><button class="button full" data-study-action="pack-print-now" data-pack-id="'+esc(w.start)+'">Print / save as PDF</button><button class="button secondary full" data-study-action="pack-export-html" data-pack-id="'+esc(w.start)+'">Save / share HTML booklet</button><p class="hint">PDF is saved through your device’s print options, if supported. The HTML booklet can also be opened and printed in a browser.</p></div>'+weeklyBooklet(p,w);
  }
  if(view==='pack-week-flash'){
   const w=p.studyPlan.weeks.find(x=>x.start===packId),cards=weekCards(p,w);
   if(!cards.length)return '<div class="card">No vocabulary cards for this week yet.</div>';
   return '<div class="card"><p class="hint">'+esc(dateLabel(w.start))+'</p><h2>Vocabulary flashcards</h2>'+flashBtn('pack-flash-start','Start flashcards','full')+cards.map(x=>packRow(flashTitle(x),(x.category?x.category+' · ':'')+(done(x.id)?'Reviewed':'Tap to review'),'pack-flash-one',x.id)).join('')+'</div>';
  }
  if(view==='pack-week-tips'){
   const w=p.studyPlan.weeks.find(x=>x.start===packId);
   if(!w?.examTips?.length)return '<div class="card">No exam tips for this week yet.</div>';
   return '<div class="card"><p class="hint">'+esc(dateLabel(w.start))+'</p><h2>'+esc(w.focus)+'</h2><h3>Exam tips</h3><ul>'+w.examTips.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p class="hint">These are revision strategies, not guaranteed marks.</p></div>';
  }
  if(view==='pack-lessons')return packList(p,'lessons');
  if(view==='pack-practice')return packList(p,'practice');
  if(view==='pack-flash')return flashBtn('pack-flash-start','Start flashcards','full')+packList(p,'flashcards');
  if(view==='pack-progress')return packResults(p);
  if(view==='pack-resources')return '<div class="card"><h3>Official IB assessment</h3><p class="hint">First assessment '+esc(p.assessment.firstAssessment||'')+' · final IB assessment, not school term weighting.</p>'+p.assessment.components.map(c=>'<div class="pack-source"><strong>'+esc(c.title)+' · '+c.weight+'%</strong><p class="hint">'+(c.id==='ia'&&c.minutes===600?'Suggested 10 hours':c.minutes+' minutes')+' · '+c.maxMarks+' marks</p></div>').join('')+(p.assessment.note?'<p class="hint">'+esc(p.assessment.note)+'</p>':'')+'</div><div class="card"><h3>Learning resources</h3>'+sourceList(p.resources)+'</div>';
  if(!item)return '<div class="card">This item is not available.</div>';
  if(view==='pack-lesson')return visualLessonPage(p,item);
  if(view==='pack-practice-one'){
   const c=practiceCriteria(item),prev=packRecord(item.id),graded=!!c;
   let h='<div class="card"><p class="hint">'+item.minutes+' minutes · Original practice'+(graded?' · '+item.maxMarks+' marks':'')+'</p><h2>'+esc(item.title)+'</h2>'+paragraphs([item.instructions,item.markGroups?.length?null:item.question,item.note].filter(Boolean));
   if(item.text)h+='<div class="pack-passage">'+esc(item.text)+'</div>';
   if(item.texts)h+=item.texts.map(x=>'<h3>'+esc(x.type.replace(/-/g,' '))+'</h3><div class="pack-passage">'+esc(x.text)+'</div>').join('');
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
 function semesterTerm(){return selected()}
 function semesterTopics(){
  const keys=new Set(semesterTerm()?.topics?.[subjectId]||[]);
  const topics=list(subjectId).filter(t=>keys.has(t.key));
  return {confirmed:topics.length>0,topics};
 }
 function subjectCard(title,desc,action){
  return '<button class="module-card" data-study-action="'+action+'"><span class="module-icon guide">'+icon('guide')+'</span><span class="module-text"><strong>'+esc(title)+'</strong><span>'+esc(desc)+'</span></span><span class="chevron">›</span></button>';
 }
 function japaneseSelect(){
  return subjectId==='jpn'?'<div class="card"><div class="field"><label for="studyJapanese">Exact Japanese course</label><select id="studyJapanese"><option value="">Not confirmed</option>'+Object.entries(catalog.subjects.jpn.variants).map(([id,v])=>'<option value="'+esc(id)+'" '+(japaneseVariant()===id?'selected':'')+'>'+esc(v.title)+'</option>').join('')+'</select></div><p class="hint">Choose the course confirmed by GIIS.</p></div>':'';
 }
 function subject(){
  if(!subjects().some(s=>s.id===subjectId))return '<div class="module-list">'+subjectCard('Complete syllabus','IB Core coursework & skills','subject-all')+subjectCard('My progress','Coursework and practice progress','subject-progress')+'</div>';
  const ts=allTopics(subjectId);
  return '<div class="module-list">'+subjectCard('Complete syllabus',ts.length?ts.length+' topics · full IB course':'Confirm course syllabus','subject-all')+subjectCard('Textbooks & resources','Digital books, study websites & official IB links','subject-books')+subjectCard('My progress','Study completion, practice and school grades','subject-progress')+'</div>';
 }
 function subjectAll(){
  const def=subjectDef(subjectId),ts=list(subjectId),p=pack();
  let html=japaneseSelect();
  if(!def)return html+'<div class="card">Confirm the exact course first.</div>';
  html+=groupRows(ts);
  if(def.skills?.length){const skillTopics=allTopics(subjectId).filter(t=>!ts.some(x=>x.key===t.key));html+='<div class="section-label">Coursework & skills</div>'+groupRows(skillTopics)}
  if(p&&packExtra(p).length)html+='<div class="card">'+packRow('Extra revision','Optional additional study materials','pack-extra')+'</div>';
  return html;
 }
 function subjectSemester(){
  const term=semesterTerm(),scope=semesterTopics(),def=subjectDef(subjectId);
  let html='<div class="card"><h3>'+esc(term?.label||'No school term selected')+'</h3>';
  if(term&&def)html+='<button class="button secondary full" data-study-action="semester-assign">Select confirmed school topics</button>';
  html+='<p class="hint">'+(scope.confirmed?'These are the selected IB master topics for this school term.':'No confirmed topics yet. Select the actual GIIS examination scope.')+'</p></div>';
  return html+groupRows(scope.topics);
 }
 function assign(){
  const term=formReturn==='subject-semester'?semesterTerm():selected(),def=subjectDef(subjectId);
  if(!term||!def)return '<div class="card">Select a term and subject first.</div>';
  const saved=new Set(term.topics?.[subjectId]||[]);
  return '<div class="card"><h2>Assign term syllabus</h2><p class="hint">'+esc(term.label)+' · '+esc(def.title)+'. Select only topics confirmed by the school. No topic sequence is assumed.</p></div><form id="studyAssignForm">'+(def.units||[]).map((u,i)=>'<details class="card study-details" '+(i===0?'open':'')+'><summary>'+esc(u.title)+'</summary>'+u.topics.map(t=>{let k=topicKey(subjectId,t);return '<label class="study-check"><input type="checkbox" name="topic" value="'+esc(k)+'" '+(saved.has(k)?'checked':'')+'><span><small>'+esc(t.code)+'</small><strong>'+esc(t.title)+'</strong></span></label>'}).join('')+'</details>').join('')+'<button type="submit" class="button full">Save term syllabus</button></form>';
 }
 function validChapterReadings(r,ids,showAll=false){
  const keys=showAll?Object.keys(r?.chapters||{}):[...new Set(ids||[])];
  return keys.map(k=>r?.chapters?.[k]).filter(x=>x&&typeof x.title==='string'&&typeof x.printedPages==='string'&&Number.isInteger(x.pageCount)&&x.pageCount>0&&driveFileURL(x.url));
 }
 function textbookReadingSection(ids,showAll=false,reference=''){
  const r=readings?.subjects?.[subjectId];
  if(!r){if(reference)return '<h3>Textbook reading</h3><p class="hint">'+esc(reference.replace(/^Textbook study:\s*/i,''))+'</p><p class="hint">Chapter PDF links are unavailable. Use the listed pages in your own textbook.</p>';return readingsError&&['bio','chem'].includes(subjectId)?'<div class="pack-source"><p class="hint">Private textbook reading links unavailable. Retry by reopening Study.</p></div>':'';}
  const keys=showAll?Object.keys(r.chapters||{}):[...new Set(ids||[])];
  const valid=validChapterReadings(r,keys);
  if(!valid.length)return reference?'<h3>Textbook reading</h3><p class="hint">'+esc(reference.replace(/^Textbook study:\s*/i,''))+'</p><p class="hint">Chapter PDF links are unavailable. Use the listed pages in your own textbook.</p>':'';
  return '<div class="pack-source"><h3>Textbook reading</h3><p class="hint">'+esc(r.bookTitle)+' · '+esc(r.edition)+' · private Google Drive</p>'+valid.map(x=>'<div class="pack-source"><strong>'+esc(x.title)+'</strong><p class="hint">Printed pages '+esc(x.printedPages)+' · '+x.pageCount+' pages</p><a class="button secondary full" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Open chapter PDF ↗</a></div>').join('')+(reference&&valid.length<keys.length?'<p class="hint">Some chapter links are unavailable. Full reference: '+esc(reference.replace(/^Textbook study:\s*/i,''))+'</p>':'')+'</div>';
 }
 function lessonReading(item,reference=''){const r=readings?.subjects?.[subjectId];return textbookReadingSection(r?.lessons?.[item.id],false,reference);}
 function textbookLinks(){
  const items=books?.subjects?.[subjectId]||[];
  return items.map(x=>'<div class="pack-source"><strong>'+esc(x.title)+'</strong><p class="hint">'+esc(x.access)+' · '+esc(x.description)+'</p>'+x.links.filter(l=>/^https:\/\//i.test(l.url)).map(l=>'<p><a href="'+esc(l.url)+'" target="_blank" rel="noopener noreferrer">'+esc(l.label)+'</a></p>').join('')+'</div>').join('');
 }
 function subjectBooks(){
  const def=subjectDef(subjectId),p=pack();
  return (readings?.subjects?.[subjectId]?'<div class="card">'+textbookReadingSection([],true)+'</div>':'')+'<div class="card"><h3>Textbooks & study resources</h3><p class="hint">Check GIIS access before purchasing. Supplementary books are not school-assigned unless confirmed.</p>'+(booksError?'<p class="notice">'+esc(booksError)+'</p><button class="button secondary full" data-study-action="refresh-books">Retry</button>':textbookLinks()||'<p>No sources catalogued yet.</p>')+'</div>'+(p?'<div class="card">'+packRow('IB assessment & lesson references','Official rules and resources used in the study plan','pack-resources')+'</div>':'')+(def?sourceLinks(def):'');
 }
 function subjectProgress(){const ts=allTopics(subjectId),p=pack();return '<div class="card"><h3>Syllabus progress</h3>'+metricsHTML(ts)+'</div>'+practiceChart(ts)+(p?packResults(p):markChart(subjectId));}
 function topicMaterials(t){
  const p=pack(),linked=(p?.lessons||[]).filter(x=>x.topicIds?.includes(t.id));
  if(!linked.length)return '<div class="card"><h3>Study materials</h3><p class="hint">'+(typeof VisualAids!=='undefined'&&VisualAids.hasTopic(subjectId,t.id)?'A visual revision guide is available above. Full lesson materials are not yet prepared.':'Materials for this syllabus topic have not been prepared yet. Use the subject reference books or GIIS materials.')+'</p><button class="button secondary full" data-study-action="topic-books">Open textbooks & resources</button></div>';
  const ids=new Set(linked.map(x=>x.id)),weeks=p.studyPlan.weeks.filter(w=>(w.lessonIds||[]).some(id=>ids.has(id)));
  const scheduled=new Set(weeks.flatMap(w=>w.lessonIds||[]));
  return '<div class="card"><h3>Study materials</h3>'+weeks.map(w=>packRow(w.focus,'Lesson, practice, flashcards & tips','pack-week',w.start)).join('')+linked.filter(x=>!scheduled.has(x.id)).map(x=>packRow(x.title,done(x.id)?'Completed':x.minutes+' min · Lesson','pack-lesson',x.id)).join('')+'</div>';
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
  const reading=textbookReadingSection([t.id]);
  return (reading?'<div class="card">'+reading+'</div>':'')+(typeof VisualAids!=='undefined'?VisualAids.topic(subjectId,t.id):'')+topicMaterials(t)+'<div class="card"><p class="hint">'+esc(subjectDef(subjectId)?.title)+' · '+esc(t.code)+'</p><h2>'+esc(t.title)+'</h2><p class="muted">'+esc(t.group)+'</p><form id="studyTopicForm"><div class="field"><label for="studyStatus">Study status</label><select id="studyStatus" name="status">'+statuses.map(([k,n])=>'<option value="'+k+'" '+(v.status===k?'selected':'')+'>'+n+'</option>').join('')+'</select></div><div class="divider"></div><h3>Record a practice result (optional)</h3><div class="field"><label>Marks earned</label><input name="score" type="number" min="0" max="10000" step="any" inputmode="decimal" placeholder="e.g. 18"></div><div class="field"><label>Maximum marks</label><input name="max" type="number" min="0.01" max="10000" step="any" inputmode="decimal" placeholder="e.g. 25"></div><div class="field"><label>Practice date</label><input name="date" type="date" value="'+localDate()+'"></div><div class="field"><label>Revision note (optional)</label><textarea name="note" maxlength="2000" rows="3">'+esc(v.note||'')+'</textarea></div><button type="submit" class="button full">Save progress</button></form></div>'+practiceChart([t],recordTerm())+(a.length?'<details class="card study-details"><summary>Practice history ('+a.length+')</summary>'+a.slice(-15).reverse().map(x=>'<div class="subject row"><span>'+esc(dateLabel(x.date))+'</span><strong>'+esc(x.score+'/'+x.max)+' · '+pct(x.score/x.max*100)+'%</strong></div>').join('')+'</details>':'');
 }
 function termForm(link=false){
  const term=selected(),records=sorted().filter(t=>t.kind==='Term'),used=new Set((data.terms||[]).filter(t=>t.id!==termId).map(t=>t.recordId).filter(Boolean));
  return '<div class="card"><h2>'+(link?'Link school marks':'Add school study term')+'</h2><form id="'+(link?'studyLinkForm':'studyTermForm')+'">'+(!link?'<div class="field"><label>Actual school term name</label><input name="label" required maxlength="100" placeholder="Enter a GIIS term name"></div><div class="field"><label>Date (optional)</label><input name="date" type="date"></div>':'<p class="hint">Choose the matching existing Term record. No grade records will be modified.</p>')+'<div class="field"><label>School marks record (optional)</label><select name="recordId"><option value="">Not linked</option>'+records.filter(t=>!used.has(t.id)).map(t=>'<option value="'+esc(t.id)+'" '+(link&&term?.recordId===t.id?'selected':'')+'>'+esc(t.name+' · '+dateLabel(t.date))+'</option>').join('')+'</select></div><button type="submit" class="button full">Save term</button></form></div>';
 }
 function renderPage(){
  if(typeof document!=='undefined'&&document.body&&view!=='pack-week-print'&&view!=='pack-chapter-print')document.body.classList.remove('ibstudy-print-booklet');
  if(loading)return '<div class="card" role="status">Loading syllabus and private study progress…</div>';
  if(error&&!data)return '<div class="card"><h3>Study data unavailable</h3><p class="notice">'+esc(error)+'</p><button class="button full" data-study-action="refresh">Retry</button></div>';
  if(!catalog||!data)return '<div class="card"><p>Study data has not been loaded.</p><button class="button full" data-study-action="refresh">Load study data</button></div>';
  const html=view==='flash-home'?flashHome():view==='flash-subject'?flashSubjectPage():view==='flash-session'?flashSessionPage():view==='ib-home'?ibHome():view==='giis-home'?giisHome():view==='term-home'?termHome():view==='subject-all'?subjectAll():view==='subject-semester'?subjectSemester():view==='subject-books'||view==='linked-books'?subjectBooks():view==='subject-progress'?subjectProgress():view==='planner'?plannerOverview():view==='planner-subject-home'?plannerSubjectHome():view==='planner-by-subject'?plannerSubjectPlan():view==='planner-subject-schedule'?plannerOverview(plannerSubjectId):view==='planner-subject-pdfs'?plannerSubjectPDFs():view==='planner-subject-videos'?plannerSubjectVideos():view==='planner-finish'?plannerFinish():view==='planner-revision'?plannerRevision():view.startsWith('pack-')?packScreen():view==='subject'?subject():view==='assign'?assign():view==='topic'?topic():view==='new-term'?termForm():view==='link-term'?termForm(true):root();
  return '<div class="study-layout" id="studyLayout"><div id="studyMessage" role="status">'+(error?'<p class="notice">'+esc(error)+'</p>':'')+'</div>'+html+plannerStudyAction()+'</div>';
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
   const [c,d,m,b,r]=await Promise.all([fetch('syllabus.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>{if(!r.ok)throw Error('Syllabus download failed ('+r.status+')');return r.json()}),TrackerDB.studyRead(),fetch('materials-pilot.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>{if(!r.ok)throw Error('Materials download failed ('+r.status+')');return r.json()}).then(v=>{if(v?.format!=='ibstudy-materials-pilot-v1'||!v.subjects)throw Error('Invalid materials catalog');return {value:v}}).catch(e=>({error:e.message||'Materials unavailable'})),fetch('textbooks.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>{if(!r.ok)throw Error('Textbook catalogue unavailable');return r.json()}).then(v=>{if(v.schemaVersion!==1||!v.subjects)throw Error('Invalid textbook catalogue');return {value:v}}).catch(e=>({error:e.message})),TrackerDB.textbookReadingsRead().then(value=>({value})).catch(e=>({error:e.message||'Private textbook links unavailable'}))]);
   if(g!==epoch)return;
   catalog=validateCatalog(c);data=d||fresh();materials=m.value||null;materialsError=m.error||'';books=b.value||null;booksError=b.error||'';readings=r.value||null;readingsError=r.error||'';
   if(pendingRecordId!==null){termId=activeTerms().find(t=>t.recordId===pendingRecordId)?.id||termId;pendingRecordId=null;}
   if(!activeTerms().some(t=>t.id===termId))termId=activeTerms()[0]?.id||'';
  }catch(e){if(g===epoch){data=null;error=e.message||'Could not load study data.'}}
  finally{if(g===epoch){loading=false;repaint()}}
 }
 function reset(){flashSession=null;flashReturn=null;flashRevealed=false;flashSubject='';flashCategory='';flashDirection='forward';flashShuffle=false;if(document.body)document.body.classList.remove('ibstudy-print-booklet');bioReset();topicParent='subject-all';formReturn='home';semesterChoice=null;plannerWeek='';plannerRun=null;plannerSubjectId='';epoch++;catalog=null;materials=null;materialsError='';books=null;booksError='';readings=null;readingsError='';termSettingsOpen=false;packId='';packTrail=[];data=null;loading=false;busy=false;error='';view='home';mode='giis';termId='';subjectId='';topicId='';pendingRecordId=null}
 function back(){
  if(busy)return true;
  if(view==='home')return false;
  if(view==='flash-session'){flashLeave();return true}
  if(view==='flash-subject'){view='flash-home';repaint();return true}
  if(view==='flash-home'){view='home';repaint();return true}
  if(view==='pack-quiz')return bioExit();
  if(view==='linked-books'){view=booksReturn;repaint();return true}
  if(view==='planner-finish'&&plannerRun){view=plannerRun.returnView;error='';repaint();return true}
  if(plannerAtTask()&&view!=='topic'){if(plannerRun.index>0){plannerRun.index--;plannerOpenTask()}else plannerLeave();return true}
  if(view==='planner'||view==='planner-subject-home'){view='giis-home';error='';repaint();return true}
  if(['planner-subject-schedule','planner-subject-pdfs','planner-subject-videos'].includes(view)){view='planner-by-subject';error='';repaint();return true}
  if(view==='planner-by-subject'){view='planner-subject-home';error='';repaint();return true}
  if(view.startsWith('pack-')){const last=packTrail.pop();view=last?.view||'subject';packId=last?.id||'';error='';repaint();return true}
  view=view==='topic'?topicParent:(view==='assign'||view==='new-term'||view==='link-term')?formReturn:view==='subject-semester'?'term-home':view==='term-home'?'giis-home':view==='subject'?'ib-home':(['subject-all','subject-books','subject-progress'].includes(view))?'subject':'home';error='';repaint();return true;
 }
 function openTerm(id){if(busy)return;plannerRun=null;mode='giis';pendingRecordId=id;termId='record:'+id;view='term-home';go('study')}
 function status(message){const el=document.getElementById('studyMessage');if(el)el.innerHTML='<p class="notice">'+esc(message)+'</p>'}
 async function commit(next,after,quiet=false){
  if(busy||!data)return;
  busy=true;status('Saving study progress to private GitHub…');
  const controls=[...document.querySelectorAll('#studyLayout button,#studyLayout input,#studyLayout select,#studyLayout textarea')];const disabled=controls.map(x=>x.disabled);controls.forEach(x=>x.disabled=true);
  try{const result=await TrackerDB.studySave(next);data=result;error='';after?.();repaint();const el=document.getElementById('studyMessage');if(el&&!quiet)el.innerHTML='<p class="hint">Saved to private GitHub.</p>'}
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
  if(studyAction?.startsWith('flash-')){flashClick(studyAction,b);return true}
  if(studyAction?.startsWith('bio-quiz-')){bioClick(studyAction,b);return true}
  if(studyAction?.startsWith('planner-')){plannerClick(studyAction,b.dataset.plannerId||'');return true}
  if(studyAction?.startsWith('pack-')){
   const p=pack(),id=b.dataset.packId||'';if(!p)return true;
   if(studyAction==='pack-flash-one'||studyAction==='pack-flash-start'){const cards=studyAction==='pack-flash-start'?(view==='pack-week-flash'?weekCards(p,p.studyPlan.weeks.find(w=>w.start===packId)):p.flashcards):view==='pack-week-flash'?weekCards(p,p.studyPlan.weeks.find(w=>w.start===packId)):view==='pack-extra'?packExtra(p).filter(x=>x.kind==='flashcards').map(x=>x.item):p.flashcards;flashStart(cards.map(card=>({key:packKey(card.id),subject:subjectId,card})),{first:id?packKey(id):'',direction:'forward',shuffle:false});return true}
   if(studyAction==='pack-complete'){const x=packItem(id);if(!x||done(id))return true;const next=copy(data),record=copy(packRecord(id));record.status='understood';record.updatedAt=new Date().toISOString();next.topics[packKey(id)]=record;commit(next);return true}
   if(studyAction==='pack-print-now'){try{document.body.classList.add('ibstudy-print-booklet');window.addEventListener('afterprint',()=>document.body.classList.remove('ibstudy-print-booklet'),{once:true});window.print()}catch(e){status('Printing is unavailable here. Save the HTML booklet and open it in Safari or another browser.')}return true}
   if(studyAction==='pack-export-chapter'){exportChapterBooklet(p,packItem(id));return true}
   if(studyAction==='pack-export-html'){exportWeeklyBooklet(p,p.studyPlan.weeks.find(w=>w.start===id));return true}
   packGo(studyAction,id);return true;
  }
  if(studyMode){plannerRun=null;mode=studyMode;view=mode==='ib'?'ib-home':'giis-home';packTrail=[];repaint()}
  else if(studySubject){plannerRun=null;subjectId=studySubject;view=view==='term-home'?'subject-semester':'subject';packTrail=[];packId='';repaint()}
  else if(studyTopic){topicParent=view;topicId=studyTopic;view='topic';repaint()}
  else if(['ib-home','giis-home','term-home'].includes(studyAction)){plannerRun=null;mode=studyAction==='ib-home'?'ib':'giis';view=studyAction;packTrail=[];repaint()}
  else if(studyAction==='lesson-books'||studyAction==='topic-books'){booksReturn=view;view='linked-books';repaint()}
  else if(studyAction==='refresh-books'){enter()}
  else if(['subject-all','subject-semester','subject-books','subject-progress'].includes(studyAction)){view=studyAction;repaint()}
  else if(studyAction==='semester-assign'){formReturn='subject-semester';view='assign';repaint()}
  else if(studyAction==='semester-new-term'){formReturn='subject-semester';view='new-term';repaint()}
  else if(studyAction==='assign'){formReturn='subject';view='assign';repaint()}
  else if(studyAction==='new-term'){formReturn='term-home';view='new-term';repaint()}
  else if(studyAction==='link-term'){formReturn='term-home';view='link-term';repaint()}
  else if(studyAction==='refresh'){enter()}
  return true;
 }
 function change(x){
  if(page!=='study')return false;
  if(x.id==='flashCategory'){flashCategory=x.value;repaint();return true}
  if(x.id==='flashDirection'){flashDirection=x.value;return true}
  if(x.id==='flashShuffle'){flashShuffle=x.checked;return true}
  if(x.id==='plannerTerm'){termId=x.value;repaint();return true}
  if(x.id==='plannerWeekDate'){plannerWeek=clampWeek(x.value);repaint();return true}
  if(x.id==='semesterTerm'){semesterChoice=x.value;repaint();return true}
  if(x.id==='studyTerm'){termSettingsOpen=true;termId=x.value;view='term-home';repaint();return true}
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
   if(view!=='planner-finish'||!plannerRun)return true;
   const x=plannerSlot(),raw=f.get('minutes'),minutes=Number(raw);if(!x||raw===null||raw===''||!Number.isInteger(minutes)||minutes<0||minutes>720){status('Enter actual minutes from 0 to 720.');return true}
   const subject=x.optional?String(f.get('subject')||''):x.subject;if(subject&&!subjects().some(s=>s.id===subject)){status('Select a valid subject.');return true}
   next.planner=copy(plannerPrefs());next.planner.logs??={};next.planner.logs[x.key]={date:x.date,subject,minutes,note:String(f.get('note')||'').slice(0,1000),updatedAt:new Date().toISOString()};
   // Only explicitly finished tasks are marked; preserve grades and existing completion.
   if(minutes>0&&subject===x.subject)for(const id of plannerRun.finished){const key=subject+':pack:'+id,record=next.topics[key];if(!['understood','practiced','exam-ready'].includes(record?.status)){next.topics[key]={...(record||{attempts:[],note:''}),status:'understood',updatedAt:new Date().toISOString()}}}
   commit(next,()=>{view=plannerRun.origin;plannerRun=null;packTrail=[];packId=''});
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
   commit(next,()=>{termId=t.id;if(!link&&formReturn==='subject-semester'){semesterChoice=t.id;view='subject-semester'}else view='term-home'});
  }
  return true;
 }
 return {renderPage,enter,reset,back,click,change,submit,isBusy:()=>busy,openHome:()=>{bioReset();view='home';packTrail=[];plannerRun=null;},openGIIS:()=>{bioReset();mode='giis';view='giis-home';packTrail=[];plannerRun=null;},openTermHome:()=>{bioReset();mode='giis';view='term-home';packTrail=[];plannerRun=null;},title:()=>view==='flash-home'||view==='flash-session'?'Flashcards':view==='flash-subject'?flashName(flashSubject):view==='ib-home'?'IB':view==='giis-home'?'GIIS':view==='term-home'?'Term examination':view==='subject-books'||view==='linked-books'?'Textbooks & resources':view==='subject-progress'?'My progress':view==='subject-all'?'Complete syllabus':view==='subject-semester'?'Term syllabus':view==='planner'?'Weekly study plan':view==='planner-subject-home'?'Subject study plan':view==='planner-by-subject'?'Subject study plan':view==='planner-subject-schedule'?'Study timetable':view==='planner-subject-pdfs'?'Chapter PDFs':view==='planner-subject-videos'?'Study videos':view==='planner-finish'?'Finish study':view==='planner-revision'?'Optional revision':view.startsWith('pack-')?({'pack-home':'Subject study plan','pack-weeks':'Subject study plan','pack-extra':'Extra revision','pack-week':'Study week','pack-week-print':'Weekly study booklet','pack-chapter-print':'Chapter booklet','pack-week-flash':'Vocabulary flashcards','pack-week-tips':'Exam tips','pack-lessons':'Lessons','pack-lesson':'Study lesson','pack-practice':'Practice assessments','pack-practice-one':'Practice','pack-flash':'Flashcards','pack-flash-one':'Flashcard','pack-progress':'Study progress','pack-resources':'Resources','pack-quiz':subjectId==='chem'?'Chemistry assessment':'Biology assessment'}[view]||'Study plan'):view==='assign'?'Term syllabus':view==='topic'?'Study topic':view==='subject'?((subjectId==='jpn'?subjectDef('jpn')?.title:subjectId==='eng'?'English A SL':subjects().find(s=>s.id===subjectId)?.name)||core().find(s=>s.id===subjectId)?.name||'Subject'):view==='new-term'?'Add school term':view==='link-term'?'Link term marks':'My Study'};
})();

