/* Study Centre. Public syllabus + private GitHub study.json; no browser data store. */
'use strict';
const Study=(()=>{
 let catalog=null,data=null,mode='giis',termId='',subjectId='',topicId='',view='home',loading=false,busy=false,error='',epoch=0,pendingRecordId=null;
 const statuses=[['not-started','Not started'],['studying','Studying'],['understood','Understood'],['practiced','Practiced'],['exam-ready','Exam ready']];
 const fresh=()=>({format:'ibstudy-study-v1',terms:[],topics:{},japaneseVariant:null});
 const copy=d=>JSON.parse(JSON.stringify(d));
 const subjects=()=>SUBJECTS.map(([id,name,level,target])=>({id,name,level,target}));
 const core=()=>Object.entries(catalog?.core||{}).map(([id,s])=>({id,name:s.title,level:'',target:null}));
 const subjectDef=id=>id==='jpn'?(catalog?.subjects.jpn?.variants?.[data?.japaneseVariant]||null):(catalog?.subjects[id]||catalog?.core[id]||null);
 const topicKey=(id,t)=>id+':'+(id==='jpn'?data.japaneseVariant+':':'')+t.id;
 const list=id=>(subjectDef(id)?.units||[]).flatMap(u=>u.topics.map(t=>({...t,key:topicKey(id,t),group:u.title})));
 const allTopics=id=>[...list(id),...(subjectDef(id)?.skills||[]).flatMap(u=>u.topics.map(t=>({...t,key:topicKey(id,t),group:u.title})) )];
 const labelStatus=x=>statuses.find(([k])=>k===x)?.[1]||'Not started';
 const progress=t=>data?.topics[t.key]||{status:'not-started',attempts:[]};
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
 function attempts(ts,termOnly=false){
  return ts.flatMap(t=>(progress(t).attempts||[]).filter(a=>!termOnly||a.termId===termId).map(a=>({...a,topic:t.title}))).sort((a,b)=>a.date.localeCompare(b.date)||a.recordedAt.localeCompare(b.recordedAt));
 }
 function practiceChart(ts){
  const a=attempts(ts,mode==='giis'),p=a.slice(-12).map(t=>({label:dateLabel(t.date),value:pct(t.score/t.max*100)}));
  return '<div class="card"><h3>Practice test trend</h3>'+plot(p,100,null,'Practice percentages')+'<p class="hint">'+(mode==='giis'?'Practice attempts recorded in this selected term.':'All recorded practice attempts for these topics.')+' Percentages are not IB grades.</p></div>';
 }
 function cardButton(key,title,desc,meta='',ico='guide',m=null){
  return '<button class="module-card" data-study-subject="'+esc(key)+'"><span class="module-icon '+ico+'">'+icon(ico)+'</span><span class="module-text"><strong>'+esc(title)+'</strong><span>'+esc(desc)+'</span>'+(m&&m.total?'<span class="study-mini" aria-label="Syllabus studied '+m.coverage+' percent"><span class="bar study-cover"><span style="width:'+m.coverage+'%"></span></span><small>'+m.coverage+'% studied</small></span>'+(m.mastery!==null?'<span class="study-mini" aria-label="Practice mastery '+m.mastery+' percent"><span class="bar study-mastery"><span style="width:'+m.mastery+'%"></span></span><small>'+m.mastery+'% practice</small></span>':''):'')+'</span>'+(meta?'<span class="study-card-meta">'+esc(meta)+'</span>':'')+'<span class="chevron" aria-hidden="true">›</span></button>';
 }
 function root(){
  const term=selected(),isIB=mode==='ib',r=!isIB?actualRecord(term?.recordId):null;
  const choices=activeTerms(),all=subjects().flatMap(s=>scoped(s.id)),m=metrics(all);
  let html='<div class="card study-mode-card"><div class="study-switch" role="group" aria-label="Study view"><button class="button '+(isIB?'secondary':'')+'" data-study-mode="giis" aria-pressed="'+!isIB+'">GIIS terms</button><button class="button '+(isIB?'':'secondary')+'" data-study-mode="ib" aria-pressed="'+isIB+'">IB syllabus</button></div>';
  if(!isIB){
   html+='<div class="field"><label for="studyTerm">School term</label><select id="studyTerm">'+(!choices.length?'<option value="">No school term recorded</option>':'')+choices.map(t=>'<option value="'+esc(t.id)+'" '+(t.id===termId?'selected':'')+'>'+esc(t.label)+(t.date?' · '+esc(dateLabel(t.date)):'')+'</option>').join('')+'</select></div><button class="button secondary full" data-study-action="new-term">Add study term</button>';
   if(term)html+='<p class="hint">Assign topics using the actual GIIS term or exam syllabus. Scope is not inferred from the full IB curriculum.</p>';
   else html+='<p class="hint">Select an existing Term record or add a named school term before assigning topics.</p>';
  }else html+='<p class="hint">Full published 2028 topic index. School-selected content and Japanese course require confirmation.</p>';
  html+='</div>';
  if(term&&!isIB){
   html+='<div class="card"><h3>'+esc(term.label)+'</h3><div class="study-mark"><span class="big">'+esc(formatScore(r))+'</span><span class="hint">Personal target '+state.target+'/45</span></div>'+(r?'':'<p class="hint">No associated marks record yet.</p>')+'<div class="row"><button class="button secondary" data-study-action="link-term">Link term marks</button><button class="button secondary" data-go="terms">Term records</button></div></div>';
  }
  if(isIB||term)html+='<div class="card"><h3>'+(isIB?'Syllabus progress':'Term study progress')+'</h3>'+metricsHTML(all)+(!isIB?'<p class="hint">'+subjects().filter(s=>scoped(s.id).length).length+' / 6 subjects have assigned numbered topics.</p>':'<p class="hint">Coverage uses indexed topics only. Unconfirmed Japanese and school-selected content are not counted as covered.</p>')+'</div>';
  html+=markChart();
  if(!isIB){const exams=(SchoolArchive.schedule(archiveData())||[]).filter(x=>x.date>=localDate()).sort((a,b)=>a.date.localeCompare(b.date));if(exams.length)html+='<div class="card"><h3>Next school examination</h3><p><strong>'+esc(exams[0].subject)+'</strong></p><p class="hint">'+esc(dateLabel(exams[0].date))+' · School-wide schedule; verify in MyGIIS.</p><button class="button secondary full" data-go="schoolSchedule">All school exams</button></div>';}
  html+='<div class="module-list">'+subjects().map(s=>{
    const def=subjectDef(s.id),ts=scoped(s.id),v=metrics(ts),grade=r?.grades?.[s.id];
    let desc=!def?'Confirm exact Japanese course':(!isIB&&!term?'Select a term':!isIB&&!ts.length?'Assign term syllabus':v.studied+'/'+v.total+' topics studied'+(v.mastery===null?'':' · practice '+v.mastery+'%'));
    let meta=validGrade(grade)?grade+'/7':'';
    return cardButton(s.id,s.name+' '+s.level,desc,meta,'guide',v);
  }).join('')+'</div>';
  if(isIB)html+='<div class="section-label">IB Core</div><div class="module-list">'+core().map(s=>cardButton(s.id,s.name,'Coursework & progress')).join('')+'</div>';
  if(!isIB)html+='<button class="button secondary full" data-go="schoolLearning">View saved GIIS learning records</button>';
  html+='<button class="button secondary full" data-study-action="refresh">Reload study data</button><p class="hint">Syllabus '+esc(catalog.catalogVersion)+' · private progress is saved to GitHub only.</p>';
  return html;
 }
 function sourceLinks(def){
  const a=(def.sources||[]).filter(x=>typeof x.url==='string'&&/^https:\/\//.test(x.url));
  return a.length?'<details class="card study-details"><summary>Official syllabus & assessment</summary>'+a.map(x=>'<p><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.label)+'</a></p>').join('')+(def.assessment||[]).map(a=>'<div class="subject row"><span>'+esc(a.label)+'</span><strong>'+esc(a.weight==null?'':a.weight+'%')+'</strong></div>').join('')+'</details>':'';
 }
 function groupRows(ts){
  const groups=new Map();for(const t of ts){if(!groups.has(t.group))groups.set(t.group,[]);groups.get(t.group).push(t)}
  return [...groups].map(([name,topics],i)=>'<details class="card study-details" '+(i===0?'open':'')+'><summary>'+esc(name)+' <span class="hint">'+topics.filter(t=>progress(t).status!=='not-started').length+'/'+topics.length+'</span></summary>'+topics.map(t=>'<button class="study-topic-row" data-study-topic="'+esc(t.key)+'"><span><small>'+esc(t.code)+(t.scope==='hl-only'?' · HL':'')+'</small><strong>'+esc(t.title)+'</strong><small>'+esc(labelStatus(progress(t).status))+'</small></span><span class="chevron">›</span></button>').join('')+'</details>').join('');
 }
 function subject(){
  const def=subjectDef(subjectId),s=subjects().find(x=>x.id===subjectId)||core().find(x=>x.id===subjectId),term=selected(),ts=scoped(subjectId);
  let html='<div class="card"><h2>'+esc(s.name+(s.level?' '+s.level:''))+'</h2><p class="hint">'+esc(mode==='giis'?(term?.label||'Select a school term'):'Complete IB syllabus')+'</p>';
  if(subjectId==='jpn'){
   html+='<div class="field"><label for="studyJapanese">Exact Japanese course</label><select id="studyJapanese"><option value="">Not confirmed</option>'+Object.entries(catalog.subjects.jpn.variants).map(([id,v])=>'<option value="'+esc(id)+'" '+(data.japaneseVariant===id?'selected':'')+'>'+esc(v.title)+'</option>').join('')+'</select></div><p class="hint">Choose the course confirmed by GIIS. Other variants remain separate.</p>';
  }
  if(!def)return html+'</div>';
  if(mode==='giis'&&!term)return html+'<p>Select or add a school term first.</p></div>';
  let r=mode==='giis'?actualRecord(term?.recordId):sorted().filter(t=>t.kind==='Term').at(-1);
  if(s.target!==null)html+='<div class="row"><span>School grade</span><strong>'+esc(validGrade(r?.grades?.[s.id])?r.grades[s.id]+'/7':'Not entered')+'</strong></div><div class="row"><span>Subject target</span><strong>'+s.target+'/7</strong></div>';
  html+=metricsHTML(ts);
  if(mode==='giis')html+='<button class="button secondary full" data-study-action="assign">Assign term topics</button>';
  html+='</div>';
  if(ts.length){
    const weak=ts.map(t=>({t,a:latestPractice(t)})).filter(x=>x.a&&x.a.score/x.a.max<0.7).sort((a,b)=>a.a.score/a.a.max-b.a.score/b.a.max);
    const next=weak[0]?.t||ts.find(t=>progress(t).status==='not-started')||ts.find(t=>progress(t).status!=='exam-ready');
    if(next)html+='<div class="card"><h3>'+ (weak.length?'Review next':'Study next')+'</h3><button class="study-topic-row" data-study-topic="'+esc(next.key)+'"><span><strong>'+esc(next.title)+'</strong><small>'+(weak.length?'Latest practice below 70% (study planning threshold only)':esc(labelStatus(progress(next).status)))+'</small></span><span class="chevron">›</span></button></div>';
    html+=practiceChart(ts)+markChart(s.id)+groupRows(ts);
  }else html+='<div class="card"><p class="muted">'+(mode==='giis'?'No term topics assigned yet.':'No verified numbered topics for this course variant yet.')+'</p></div>';
  if(mode==='ib'&&(def.skills||[]).length){const skillTopics=allTopics(subjectId).filter(t=>!ts.some(s=>s.key===t.key));html+='<div class="section-label">Coursework & skills</div>'+groupRows(skillTopics)}
  return html+sourceLinks(def);
 }
 function assign(){
  const term=selected(),def=subjectDef(subjectId);
  if(!term||!def)return '<div class="card">Select a term and subject first.</div>';
  const saved=new Set(term.topics?.[subjectId]||[]);
  return '<div class="card"><h2>Assign term syllabus</h2><p class="hint">'+esc(term.label)+' · '+esc(def.title)+'. Select only topics confirmed by the school. No topic sequence is assumed.</p></div><form id="studyAssignForm">'+(def.units||[]).map((u,i)=>'<details class="card study-details" '+(i===0?'open':'')+'><summary>'+esc(u.title)+'</summary>'+u.topics.map(t=>{let k=topicKey(subjectId,t);return '<label class="study-check"><input type="checkbox" name="topic" value="'+esc(k)+'" '+(saved.has(k)?'checked':'')+'><span><small>'+esc(t.code)+'</small><strong>'+esc(t.title)+'</strong></span></label>'}).join('')+'</details>').join('')+'<button type="submit" class="button full">Save term syllabus</button></form>';
 }
 function topic(){
  const t=allTopics(subjectId).find(t=>t.key===topicId);if(!t)return '<div class="card">This topic is not available in the current syllabus.</div>';
  const v=progress(t),a=(v.attempts||[]).slice().sort((x,y)=>x.date.localeCompare(y.date)||x.recordedAt.localeCompare(y.recordedAt));
  return '<div class="card"><p class="hint">'+esc(subjectDef(subjectId)?.title)+' · '+esc(t.code)+'</p><h2>'+esc(t.title)+'</h2><p class="muted">'+esc(t.group)+'</p><form id="studyTopicForm"><div class="field"><label for="studyStatus">Study status</label><select id="studyStatus" name="status">'+statuses.map(([k,n])=>'<option value="'+k+'" '+(v.status===k?'selected':'')+'>'+n+'</option>').join('')+'</select></div><div class="divider"></div><h3>Record a practice result (optional)</h3><div class="field"><label>Marks earned</label><input name="score" type="number" min="0" max="10000" step="any" inputmode="decimal" placeholder="e.g. 18"></div><div class="field"><label>Maximum marks</label><input name="max" type="number" min="0.01" max="10000" step="any" inputmode="decimal" placeholder="e.g. 25"></div><div class="field"><label>Practice date</label><input name="date" type="date" value="'+localDate()+'"></div><div class="field"><label>Revision note (optional)</label><textarea name="note" maxlength="2000" rows="3">'+esc(v.note||'')+'</textarea></div><button type="submit" class="button full">Save progress</button></form></div>'+practiceChart([t])+(a.length?'<details class="card study-details"><summary>Practice history ('+a.length+')</summary>'+a.slice(-15).reverse().map(x=>'<div class="subject row"><span>'+esc(dateLabel(x.date))+'</span><strong>'+esc(x.score+'/'+x.max)+' · '+pct(x.score/x.max*100)+'%</strong></div>').join('')+'</details>':'')+'<div class="card"><h3>Study materials</h3><p class="hint">Topic-specific materials and practice questions will be added separately. Use your school materials for now.</p></div>';
 }
 function termForm(link=false){
  const term=selected(),records=sorted().filter(t=>t.kind==='Term'),used=new Set((data.terms||[]).filter(t=>t.id!==termId).map(t=>t.recordId).filter(Boolean));
  return '<div class="card"><h2>'+(link?'Link school marks':'Add school study term')+'</h2><form id="'+(link?'studyLinkForm':'studyTermForm')+'">'+(!link?'<div class="field"><label>Actual school term name</label><input name="label" required maxlength="100" placeholder="Enter a GIIS term name"></div><div class="field"><label>Date (optional)</label><input name="date" type="date"></div>':'<p class="hint">Choose the matching existing Term record. No grade records will be modified.</p>')+'<div class="field"><label>School marks record (optional)</label><select name="recordId"><option value="">Not linked</option>'+records.filter(t=>!used.has(t.id)).map(t=>'<option value="'+esc(t.id)+'" '+(link&&term?.recordId===t.id?'selected':'')+'>'+esc(t.name+' · '+dateLabel(t.date))+'</option>').join('')+'</select></div><button type="submit" class="button full">Save term</button></form></div>';
 }
 function renderPage(){
  if(loading)return '<div class="card" role="status">Loading syllabus and private study progress…</div>';
  if(error&&!data)return '<div class="card"><h3>Study data unavailable</h3><p class="notice">'+esc(error)+'</p><button class="button full" data-study-action="refresh">Retry</button></div>';
  if(!catalog||!data)return '<div class="card"><p>Study data has not been loaded.</p><button class="button full" data-study-action="refresh">Load study data</button></div>';
  const html=view==='subject'?subject():view==='assign'?assign():view==='topic'?topic():view==='new-term'?termForm():view==='link-term'?termForm(true):root();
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
   const [c,d]=await Promise.all([fetch('syllabus.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>{if(!r.ok)throw Error('Syllabus download failed ('+r.status+')');return r.json()}),TrackerDB.studyRead()]);
   if(g!==epoch)return;
   catalog=validateCatalog(c);data=d||fresh();
   if(pendingRecordId!==null){termId=activeTerms().find(t=>t.recordId===pendingRecordId)?.id||termId;pendingRecordId=null;}
   if(!activeTerms().some(t=>t.id===termId))termId=activeTerms()[0]?.id||'';
  }catch(e){if(g===epoch){data=null;error=e.message||'Could not load study data.'}}
  finally{if(g===epoch){loading=false;repaint()}}
 }
 function reset(){epoch++;catalog=null;data=null;loading=false;busy=false;error='';view='home';mode='giis';termId='';subjectId='';topicId='';pendingRecordId=null}
 function back(){
  if(busy)return true;
  if(view==='home')return false;
  view=(view==='topic'||view==='assign')?'subject':'home';error='';repaint();return true;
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
  if(studyMode){mode=studyMode;view='home';repaint()}
  else if(studySubject){subjectId=studySubject;view='subject';repaint()}
  else if(studyTopic){topicId=studyTopic;view='topic';repaint()}
  else if(studyAction==='assign'){view='assign';repaint()}
  else if(studyAction==='new-term'){view='new-term';repaint()}
  else if(studyAction==='link-term'){view='link-term';repaint()}
  else if(studyAction==='refresh'){view='home';enter()}
  return true;
 }
 function change(x){
  if(page!=='study')return false;
  if(x.id==='studyTerm'){termId=x.value;view='home';repaint();return true}
  if(x.id==='studyJapanese'){
   if(busy||!data)return true;const next=copy(data);next.japaneseVariant=x.value||null;commit(next);return true;
  }
  return false;
 }
 function submit(e){
  if(page!=='study'||!['studyAssignForm','studyTopicForm','studyTermForm','studyLinkForm'].includes(e.target.id))return false;
  e.preventDefault();if(busy||!data)return true;
  const f=new FormData(e.target),next=copy(data);
  if(e.target.id==='studyAssignForm'){
   const t=copy(selected());if(!t)return true;
   const valid=new Set(list(subjectId).map(x=>x.key)),old=t.topics[subjectId]||[];
   t.topics[subjectId]=[...new Set([...old.filter(x=>!valid.has(x)),...f.getAll('topic').filter(x=>valid.has(x))])];
   storeTerm(next,t);commit(next,()=>{view='subject'});
  }else if(e.target.id==='studyTopicForm'){
   const t=allTopics(subjectId).find(t=>t.key===topicId);if(!t)return true;
   const current=copy(progress(t)),score=f.get('score'),max=f.get('max');
   if(score!==''||max!==''){
    const n=Number(score),m=Number(max),date=String(f.get('date')||'');
    if(score===''||max===''||!Number.isFinite(n)||!Number.isFinite(m)||n<0||m<=0||n>m||!/^\d{4}-\d{2}-\d{2}$/.test(date)){status('Enter both valid marks earned and maximum marks, with a date.');return true}
    current.attempts.push({id:uniqueID(),date,recordedAt:new Date().toISOString(),score:n,max:m,termId:mode==='giis'?termId:null});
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
   commit(next,()=>{termId=t.id;view='home'});
  }
  return true;
 }
 return {renderPage,enter,reset,back,click,change,submit,isBusy:()=>busy,title:()=>view==='assign'?'Term syllabus':view==='topic'?'Study topic':view==='subject'?(subjects().find(s=>s.id===subjectId)?.name||core().find(s=>s.id===subjectId)?.name||'Subject'):view==='new-term'?'Add school term':view==='link-term'?'Link term marks':'My Study'};
})();
