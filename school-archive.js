'use strict';
// Read-only presentation of saved MyGIIS records. No school credentials, writes or local database.
const SchoolArchive=(()=>{
 const labels={home:'School dashboard',calendar:'School calendar',attendance:'Attendance',results:'Exam results',academics:'Academic overview',resources:'Learning resources',syllabus:'Syllabus',teachers:'Teachers','marks-targets':'Marks targets',announcements:'Announcements',assignments:'Assignments',worksheets:'Worksheets','ptm-feedback':'Parent-teacher feedback','bus-details':'Transport', 'fees-summary':'School fees',timetable:'Timetable'};
 const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
 const source=s=>String(s?.visibleFrameView||s?.rawText||'');
 const section=(a,k)=>a?.sections?.find(s=>s.key===k)||null;
 function status(a,k){
  const s=section(a,k),t=source(s);
  if(!s)return {label:'Not captured',note:a?.coverage?.unavailable?.find(x=>x.key===k)?.reason||'No saved view is available.'};
  if(s.reviewStatus||(k==='ptm-feedback'&&/show all worksheets|list of worksheets/i.test(t)))return {label:'Needs review',note:'The captured view does not reliably match this section. No records have been inferred.'};
  if(k==='attendance')return {label:'Limited data',note:'The saved portal view does not establish daily attendance counts.'};
  if(['resources','academics','syllabus','marks-targets','assignments','worksheets','bus-details'].includes(k)&&/no data found/i.test(t))return {label:'No records shown',note:'The portal displayed no records in the saved view. This does not establish that no records exist.'};
  return {label:'Saved view',note:'Information shown in the archived portal view.'};
 }
 function schedule(a){
  const s=section(a,'home'),base=new Date(s?.observedAt||a?.capturedAt||'');
  if(!s||isNaN(base))return [];
  const start=new Date(Date.UTC(base.getUTCFullYear(),base.getUTCMonth(),base.getUTCDate())),end=new Date(start);end.setUTCFullYear(end.getUTCFullYear()+1);
  const found=new Map();
  for(const list of s.lists||[])if(Array.isArray(list))for(const line of list){
   const m=String(line).trim().match(/^([A-Za-z]{3})\s+(\d{1,2})\s*\n\s*([A-Za-z]+)\s*\n\s*([^\n]+)$/);
   if(!m)continue;
   const month=months.findIndex(x=>x.toLowerCase()===m[1].toLowerCase()),day=Number(m[2]),weekday=days.findIndex(x=>x.toLowerCase()===m[3].toLowerCase());
   const candidates=[start.getUTCFullYear(),start.getUTCFullYear()+1].map(y=>new Date(Date.UTC(y,month,day))).filter(d=>month>=0&&d.getUTCMonth()===month&&d.getUTCDate()===day&&d.getUTCDay()===weekday&&d>=start&&d<=end);
   if(candidates.length!==1)continue;
   const date=candidates[0].toISOString().slice(0,10),subject=m[4].trim();found.set(date+'|'+subject,{date,subject});
  }
  return [...found.values()].sort((x,y)=>x.date.localeCompare(y.date));
 }
 function fees(s){
  const t=source(s),total=t.match(/Outstanding Amount\s*Yen\s*([\d,]+)/i)?.[1]||'',items=[];
  const re=/^\s*([A-Za-z]+\s+'?\d{2,4})\s+Yen\s+([\d,]+)\s*\n\s*Pay by\s+([^\n]+)/gm;
  for(const m of t.matchAll(re))items.push({name:m[1],amount:m[2],due:m[3]});
  return {total,items};
 }
 function notices(s){
  const rows=[],seen=new Set(),t=source(s),lines=t.split(/\r?\n/);
  const dateRE=/^(?:\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}|\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4}|[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4}|\d{4}-\d{2}-\d{2})$/;
  function add(cells){
   if(cells.length!==3)return;
   const [sender,subject,date]=cells.map(x=>String(x||'').trim());
   if(!sender||!subject||!dateRE.test(date))return;
   const key=JSON.stringify([sender,subject,date]);if(seen.has(key))return;
   seen.add(key);rows.push({sender,subject,date});
  }
  for(const table of s?.tables||[]){
   if(!Array.isArray(table))continue;
   const header=table.findIndex(r=>Array.isArray(r)&&r.length===3&&r.map(x=>String(x).trim().toLowerCase()).join('|')==='from|subject|posted date');
   if(header>=0)for(const row of table.slice(header+1))if(Array.isArray(row))add(row);
  }
  for(let i=0;i<lines.length;i++){
   const row=lines[i].match(/^(\s*)- row(?:\s|:|$)/);if(!row)continue;
   const depth=row[1].length,cells=[];
   for(let j=i+1;j<lines.length;j++){
    const line=lines[j],indent=line.match(/^\s*/)[0].length;if(line.trim()&&indent<=depth)break;
    const m=line.match(/^\s*- cell "((?:[^"\\]|\\.)*)":?\s*$/);
    if(m&&indent===depth+2){let value=m[1];try{value=JSON.parse('"'+value+'"')}catch(_){}cells.push(value);}
   }
   add(cells);
  }
  return rows;
 }

 function attendance(s){
  const t=source(s),semesterMatch=t.match(/Semester Attendance[\s\S]{0,40}?(\d+(?:\.\d+)?)\s*%/i);
  const percent=x=>x!=null&&x!==''&&Number.isFinite(Number(x))&&Number(x)>=0&&Number(x)<=100?Number(x):null;
  const block=t.match(/CURRENT MONTH ATTENDANCE([\s\S]*?)(?:MONTH AT A GLANCE|$)/i)?.[1]||'';
  const lines=block.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const metrics=[['working','Working days'],['holidays','Holidays'],['present','Days present'],['absent','Days absent'],['overall','Overall attendance till date %']].map(([key,label])=>{
   const pattern=label.replace(/\s+/g,'\\s+'),exact=new RegExp('^'+pattern+'$','i');
   const same=new RegExp('^'+pattern+'\\s*:?\\s*(\\d+(?:\\.\\d+)?)(?:\\s*%)?$','i');
   const before=new RegExp('^(\\d+(?:\\.\\d+)?)(?:\\s*%)?\\s+'+pattern+'$','i');
   let value=null;
   for(let i=0;i<lines.length;i++){
    const m=lines[i].match(same)||lines[i].match(before);
    const next=exact.test(lines[i])?lines[i+1]?.match(/^(\d+(?:\.\d+)?)\s*%?$/):null;
    if(m||next){const n=Number((m||next)[1]);if(key==='overall'?percent(n)!=null:Number.isInteger(n)&&n>=0&&n<=31){value=n;break}}
   }
   return {key,label:key==='overall'?'Overall attendance':label,value};
  });
  const monthMatch=t.match(/MONTH AT A GLANCE\s+([A-Za-z]+)\s+(\d{4})/i);
  let calendar=null;
  if(monthMatch){
   const short=monthMatch[1].slice(0,3).toLowerCase(),month=months.findIndex(x=>x.toLowerCase()===short),year=Number(monthMatch[2]);
   if(month>=0&&year>=1900&&year<=2200){
    const first=new Date(Date.UTC(year,month,1)).getUTCDay(),last=new Date(Date.UTC(year,month+1,0)).getUTCDate();
    const size=Math.ceil((first+last)/7)*7;
    calendar={label:new Date(Date.UTC(year,month,1)).toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'}),days:Array.from({length:size},(_,i)=>i-first>=0&&i-first<last?i-first+1:null)};
   }
  }
  const semester=percent(semesterMatch?.[1]),hasCounts=metrics.some(x=>['working','present','absent'].includes(x.key)&&x.value!==null);
  return {semester,metrics,calendar,hasCounts};
 }

 function raw(s){return [s?.rawText,s?.visibleFrameView].filter(Boolean).join('\n\n');}
 return {labels,section,status,schedule,fees,notices,raw,attendance};
})();

// Archive-facing screens share the existing navigation, theme and card styles.
let archiveRecord=null,archiveError='',archiveBusy=false,archiveChecked=0,archiveVersion=0;
let archivePDFs=new Map(),archiveSelected='',archiveParent='school',archiveReportParent='schoolRecords';
const archiveScreens=['school','schoolRecords','schoolSchedule','schoolAttendance','schoolCore','schoolOther','schoolSync','schoolLearning','schoolUpdates','schoolServices','schoolArchive','schoolDetail','schoolReport'];
function archiveData(){return archiveRecord?.data}
function archiveDate(s){const d=new Date(s);return isNaN(d)?'Unknown date':d.toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})}
function archiveClear(){archiveVersion++;for(const r of archivePDFs.values())if(r.url)URL.revokeObjectURL(r.url);archivePDFs.clear();archiveRecord=null;archiveError='';archiveBusy=false;archiveChecked=0}
function archiveRender(){if(document.body.classList.contains('connected')&&archiveScreens.includes(page))render()}
async function refreshArchive(force=false){
 if(archiveBusy||!document.body.classList.contains('connected')||(!force&&Date.now()-archiveChecked<30000))return;
 const version=archiveVersion;archiveBusy=true;archiveError='';
 try{
  const result=await TrackerDB.schoolArchiveRead();
  if(version!==archiveVersion)return;
  if(result?.sha!==archiveRecord?.sha){
   for(const r of archivePDFs.values())if(r.url)URL.revokeObjectURL(r.url);
   archivePDFs.clear();archiveRecord=result;
  }
  archiveChecked=Date.now();archiveRender();
  for(const doc of result?.data?.documents||[]){
   if(version!==archiveVersion)return;
   if(archivePDFs.has(doc.path)&&!archivePDFs.get(doc.path).error)continue;
   const entry={loading:true};archivePDFs.set(doc.path,entry);
   try{
    const blob=await TrackerDB.schoolReportRead(doc);
    if(version!==archiveVersion)return;
    entry.url=URL.createObjectURL(blob);entry.blob=blob;
    try{entry.parsed=await SchoolReport.read(blob)}catch(e){entry.parseError='Automatic grade extraction was unavailable. Open the original report.'}
   }catch(e){entry.error=e.message}
   finally{entry.loading=false}
   if(version!==archiveVersion)return;
   if(['schoolRecords','schoolReport','schoolCore','schoolAttendance'].includes(page))archiveRender();
  }
 }catch(e){if(version===archiveVersion)archiveError=e.message}
 finally{if(version===archiveVersion){archiveBusy=false;archiveRender()}}
}
function archiveStateCard(){
 const a=archiveData();
 const line=a?'Saved '+archiveDate(a.capturedAt):archiveBusy?'Loading saved school data…':'No school archive available.';
 return '<div class="card school-status"><h3>School data</h3><p>'+esc(line)+'</p>'+(a?'<p class="hint">'+a.sections.length+' saved sections · '+a.documents.length+' report PDFs. '+(a.coverage?.status==='partial'?'Some school pages were unavailable.':'')+'</p>':'')+
 (archiveError?'<p class="notice">'+esc(archiveError)+'</p>':'')+'<p class="hint">'+(archiveBusy?'Refreshing from private GitHub…':archiveChecked?'Private GitHub checked '+esc(new Date(archiveChecked).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}))+'.':'Waiting for GitHub.')+' This is saved school data, not a live MyGIIS connection.</p><button class="button secondary full" data-action="school-refresh" '+(archiveBusy||schoolLoadBusy||schoolWriteBusy?'disabled':'')+'>Refresh from GitHub</button></div>';
}
function archiveRow(k,meta=''){
 const label=SchoolArchive.labels[k]||k,st=SchoolArchive.status(archiveData(),k);
 return '<button class="module-card" data-school-view="'+esc(k)+'"><span class="module-icon guide">'+icon('guide')+'</span><span class="module-text"><strong>'+esc(label)+'</strong><span>'+esc(meta||st.label)+'</span></span><span class="chevron">›</span></button>';
}
function archiveRows(keys){return '<div class="module-list">'+keys.map(k=>archiveRow(k)).join('')+'</div>'}
function archiveNotice(k){const s=SchoolArchive.section(archiveData(),k),v=SchoolArchive.status(archiveData(),k);return '<p class="hint">'+esc(v.label)+' · '+esc(v.note)+(s?' Observed '+esc(archiveDate(s.observedAt))+'.':'')+'</p>'}
function archiveRaw(s,expanded=false){
 if(!s)return '';
 const raw=SchoolArchive.raw(s);
 // Keep the original captured text inspectable even when structured extraction is unavailable.
 return '<details class="archive-raw" '+(expanded?'open':'')+'><summary>Saved school view</summary><div class="archive-text">'+esc(raw||'No readable text was captured.')+'</div>'+((s.lists?.length||s.tables?.length)?'<details><summary>Original lists and tables</summary><div class="archive-text">'+esc(JSON.stringify({lists:s.lists||[],tables:s.tables||[]},null,2))+'</div></details>':'')+'</details>';
}
function schoolLearning(){return archiveRows(['assignments','worksheets','syllabus','resources','teachers','marks-targets','academics'])}
function schoolUpdates(){return archiveRows(['announcements','ptm-feedback'])}
function schoolServices(){return archiveRows(['fees-summary','bus-details'])}
function schoolArchive(){const keys=[...new Set([...(archiveData()?.sections||[]).map(s=>s.key),...(archiveData()?.coverage?.unavailable||[]).map(s=>s.key)])];return archiveStateCard()+archiveRows(keys)}
function schoolDetail(){
 const k=archiveSelected,s=SchoolArchive.section(archiveData(),k),st=SchoolArchive.status(archiveData(),k),diagnostic=archiveParent==='schoolArchive';
 const raw=diagnostic&&s?'<div class="card">'+archiveRaw(s,false)+'</div>':'';
 const stamp=s?'<p class="hint">Updated from saved school data: '+esc(archiveDate(s.observedAt))+'</p>':'';
 const empty=(message)=>'<div class="card"><p>'+esc(message)+'</p>'+stamp+'</div>';
 if(k==='attendance')return schoolAttendance()+raw;
 if(!s)return empty(st.note);
 if(st.label==='Needs review')return empty('School data could not be verified for this section.')+raw;
 if(k==='announcements'){
  const notices=SchoolArchive.notices(s);
  return (notices.length?notices.map(n=>'<article class="card school-announcement"><p class="hint announcement-date">'+esc(n.date)+'</p><h3>'+esc(n.subject)+'</h3><p class="announcement-sender"><span class="muted">From</span> '+esc(n.sender)+'</p><p class="hint announcement-body-note">Full announcement text was not included in the saved data.</p></article>').join(''):empty('No announcements could be read from the saved school data.'))+'<div class="school-source-note">'+stamp+'</div>'+raw;
 }
 if(k==='fees-summary'){
  const f=SchoolArchive.fees(s),yen=x=>'¥'+Number(x.replace(/,/g,'')).toLocaleString('en-US');
  return (f.total?'<div class="card"><p class="hint">Outstanding amount when saved</p><div class="big">'+esc(yen(f.total))+'</div></div>':'')+
  f.items.map(i=>'<div class="card"><div class="row"><strong>'+esc(i.name)+'</strong><strong>'+esc(yen(i.amount))+'</strong></div><p class="hint">Pay by '+esc(i.due)+'</p></div>').join('')+
  (f.total||f.items.length?'<div class="school-source-note"><p class="hint">Archived amounts only. Confirm the current balance with MyGIIS before payment.</p>'+stamp+'</div>':empty('No fee amounts were captured.'))+raw;
 }
 if(k==='calendar'){
  const items=(s.lists?.[0]||[]).map(x=>String(x).trim().split(/\n+/).map(y=>y.trim()).filter(Boolean)).filter(x=>x.length>=2);
  return (items.length?items.map(x=>'<div class="card"><p class="hint">'+esc(x[0])+'</p><h3>'+esc(x[1])+'</h3>'+x.slice(2).map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>').join('')+'<div class="school-source-note">'+stamp+'</div>':empty('No upcoming calendar events were captured.'))+raw;
 }
 if(k==='results')return archiveReportRows()+raw;
 if(k==='home'){
  const t=SchoolArchive.raw(s),reminder=t.match(/REMINDERS\s*\n([^\n]+)\s*\n+([^\n]+)/i),exams=SchoolArchive.schedule(archiveData()),resources=s.lists?.[1]||[];
  return (reminder?'<div class="card"><h3>'+esc(reminder[1])+'</h3><p>'+esc(reminder[2])+'</p></div>':'')+
   (exams.length?'<div class="card"><h3>Upcoming exams</h3>'+exams.map(x=>'<div class="subject"><strong>'+esc(x.subject)+'</strong><p class="hint">'+esc(dateLabel(x.date))+'</p></div>').join('')+'</div>':'')+
   (resources.length?'<div class="card"><h3>School resources</h3>'+resources.map(x=>'<div class="subject">'+esc(x)+'</div>').join('')+'<p class="hint">Resource names only; files were not captured here.</p></div>':'')+'<div class="school-source-note">'+stamp+'</div>'+raw;
 }
 if(st.label==='No records shown')return empty('No '+(k==='academics'?'academic records':SchoolArchive.labels[k].toLowerCase())+' were displayed by the school when the data was saved.')+raw;
 return empty('No structured school records are available to display for this section.')+raw;
}

function archiveReportRows(){
 const docs=archiveData()?.documents||[];
 return docs.length?'<div class="module-list">'+docs.map((d,i)=>{
  const r=archivePDFs.get(d.path),gradeCount=SUBJECTS.filter(([k])=>validGrade(r?.parsed?.grades?.[k])).length;
  return '<button class="module-card" data-school-report="'+i+'"><span class="module-icon terms">'+icon('terms')+'</span><span class="module-text"><strong>'+esc(d.title)+'</strong><span>'+esc(r?.error?'PDF unavailable':gradeCount===6?'Six school grades extracted':r?.loading||!r?'Loading report…':'Original report PDF')+'</span></span><span class="chevron">›</span></button>';
 }).join('')+'</div>':'<div class="card"><p>No original report PDFs found in the archive.</p></div>';
}
function archiveGrades(r){
 const grades=r?.grades||{},count=SUBJECTS.filter(([k])=>validGrade(grades[k])).length;
 if(!count)return '<p class="hint">No reliable six-subject IB consolidated table could be extracted. The original report remains available.</p>';
 const total=SUBJECTS.reduce((n,[k])=>n+(validGrade(grades[k])?grades[k]:0),0);
 return (count===6?'<div class="big">'+total+' <span class="smallscore">/42</span></div>':'<p class="hint">'+count+' of 6 grades recognized.</p>')+
 SUBJECTS.map(([k,n,l])=>{const d=r.details?.[k];return '<div class="subject"><div class="row"><strong>'+esc(n+' '+l)+'</strong><strong>'+esc(grades[k]??'—')+'/7</strong></div>'+(validGrade(grades[k])?'<div class="bar"><span style="width:'+grades[k]/7*100+'%"></span></div>':'')+(d?'<p class="hint">FA I '+esc(d.fa)+' · CT I '+esc(d.ct)+' · Exam '+esc(d.exam)+' · Consolidated '+esc(d.percent)+'%</p>':'')+'</div>'}).join('');
}
function archiveExtras(r){
 const ex=r?.extra||{};
 return [['tok','Theory of Knowledge'],['ee','Extended Essay'],['cas','CAS (reported)'],['attendance','Attendance (%)']].filter(([k])=>ex[k]!=null).map(([k,n])=>'<div class="subject row"><strong>'+n+'</strong><strong>'+esc(ex[k])+'</strong></div>').join('');
}
function schoolReport(){
 const d=archiveData()?.documents?.[Number(archiveSelected)],r=d&&archivePDFs.get(d.path);
 if(!d)return '<div class="card">Report not available.</div>';
 return '<div class="card"><h3>'+esc(d.title)+'</h3><p class="hint">Original archived school report · '+esc(archiveDate(archiveData().capturedAt))+'</p>'+
 (r?.url?'<a class="button full school-action" href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">Open original PDF ↗</a><a class="button secondary full school-action" href="'+esc(r.url)+'" download="'+esc(d.path.split('/').at(-1))+'">Save original PDF</a>':'<p class="hint">'+esc(r?.error||'Loading PDF from private GitHub…')+'</p>')+
 (r?.parsed?archiveGrades(r.parsed)+archiveExtras(r.parsed):r?.parseError?'<p class="hint">'+esc(r.parseError)+'</p>':'')+
 (r?.parsed&&SUBJECTS.every(([k])=>validGrade(r.parsed.grades?.[k]))?'<button class="button secondary full" data-action="archive-use-report">Review grades for academic tracker</button><p class="hint">School grades are not predicted or final IB results. Your saved marks are never replaced automatically.</p>':'')+'</div>';
}
function archiveUseReport(){
 const d=archiveData()?.documents?.[Number(archiveSelected)],r=d&&archivePDFs.get(d.path)?.parsed;
 if(!r||!SUBJECTS.every(([k])=>validGrade(r.grades?.[k])))return;
 // Enter the existing explicit review workflow. No writes occur until the user confirms.
 schoolDraft=JSON.parse(JSON.stringify(r));schoolDraft.name=d.title;schoolDraft.date='';schoolNotice='';go('schoolImport');
}
