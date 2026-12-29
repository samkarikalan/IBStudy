
'use strict';
// Appearance is a device preference only, not part of the private student database.
const THEME_KEY='IBStudy:theme:v1';
const themeMedia=window.matchMedia('(prefers-color-scheme: dark)');
function readTheme(){try{const v=localStorage.getItem(THEME_KEY);if(['light','dark','system'].includes(v))return v}catch(_){}return 'system'}
let themeMode=readTheme();
function applyTheme(){
 const dark=themeMode==='dark'||(themeMode==='system'&&themeMedia.matches);
 document.documentElement.dataset.theme=dark?'dark':'light';
 const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=dark?'#131f23':'#ffffff';
}
function setThemeMode(mode){
 if(!['light','dark','system'].includes(mode))return;
 themeMode=mode;try{localStorage.setItem(THEME_KEY,mode)}catch(_){}
 applyTheme();
}
if(themeMedia.addEventListener)themeMedia.addEventListener('change',()=>{if(themeMode==='system')applyTheme()});
else if(themeMedia.addListener)themeMedia.addListener(()=>{if(themeMode==='system')applyTheme()});
applyTheme();
function appearanceCard(){
 return '<div class="card appearance-card"><h3>Appearance</h3><div class="field"><label for="themeMode">Theme</label><select id="themeMode">'+[['system','System (device setting)'],['light','Light'],['dark','Dark']].map(([v,n])=>'<option value="'+v+'" '+(themeMode===v?'selected':'')+'>'+n+'</option>').join('')+'</select></div></div>';
}

const SUBJECTS=[['bio','Biology','HL',7],['chem','Chemistry','HL',7],['math','Mathematics AA','HL',7],['eng','English','SL',6],['jpn','Japanese','SL',6],['bus','Business Management','SL',6]];
// Public master catalog, fetched independently of the private student database.
let UNIS=[],catalogVersion='',catalogReview='',catalogError='',uniCategory='menu';
const CATEGORIES={direct:['Direct Biology','Biological sciences, biology majors'],applied:['Applied Biology','Biotechnology, food, agriculture and ecology'],related:['Related Sciences','Chemistry, environment and interdisciplinary pathways']};
const CATALOG_LINK='https://github.com/samkarikalan/IBStudy/blob/HEAD/universities.json';
function categoryOf(u){return Object.hasOwn(CATEGORIES,u.category)?u.category:/direct biology/i.test(u.fit||'')?'direct':/applied|agricult|biotech/i.test(u.fit||'')?'applied':'related'}
async function loadCatalog(){
 try{
 const response=await fetch('universities.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
 if(!response.ok)throw Error('Catalog download failed ('+response.status+')');
 const d=await response.json();
 if(d.schemaVersion!==1||!Array.isArray(d.programs)||!d.programs.length||typeof d.catalogVersion!=='string'||typeof d.lastReviewed!=='string')throw Error('Invalid university catalog');
 const ids=new Set();
 const entries=d.programs.map(u=>{if(!u||!(/^[a-z0-9-]+$/.test(u.id))||u.id.startsWith('custom-')||ids.has(u.id)||!Object.hasOwn(CATEGORIES,u.category)||!u.name||!u.program||!safeURL(u.url))throw Error('Invalid or duplicate program record');ids.add(u.id);return {id:u.id,...cleanUniversity(u),category:u.category};});
 UNIS=entries;catalogVersion=d.catalogVersion;catalogReview=d.lastReviewed;catalogError='';
 }catch(e){catalogError=e.message||'Could not load catalog';}
}
function catalogNotice(){return catalogError?'<div class="notice">University catalog unavailable or not refreshed. Personal records are safe. <button class="button secondary" data-action="refresh-catalog">Retry catalog</button></div>':''}
function catalogInfo(){return '<p class="hint">University database: '+esc(catalogVersion||'Not loaded')+' · Last review: '+esc(catalogReview||'Unknown')+' <button class="button text-button" data-action="refresh-catalog">Refresh</button></p>'}
function grouped(rows,draw){return Object.entries(CATEGORIES).map(([k,[label,description]])=>{let items=rows.filter(x=>categoryOf(x.u||x)===k);return items.length?'<section class="category-section"><div class="category-head"><h2>'+label+' <span class="tag neutral">'+items.length+'</span></h2><p class="hint">'+description+'</p></div>'+items.map(draw).join('')+'</section>':''}).join('')}
const TASKS=[['pred','Ask school for predicted grades and their issue date'],['session','Confirm IB examination session and diploma award date'],['school','Confirm school accreditation and eligibility with universities'],['ielts','Book IELTS Academic or TOEFL if required'],['ee','Prepare evidence of biology interest (EE, IA, projects)'],['rec','Request teacher recommendation letters'],['essay','Prepare personal statements / study plans'],['guides','Check official 2028 admission guidelines'],['exam','Practice university biology, chemistry and mathematics oral/written exams'],['docs','Prepare school transcripts and graduation certificate']];
const defaults=()=>({terms:[],target:41,coreTarget:2,prep:{},exams:{ielts:'',sat:'',satMath:'',toefl:''},applications:{},profile:{name:'',session:'Unknown',residency:'Unknown',english:'Unknown'},notes:'',assessmentMode:'latest',universityEdits:{},customUniversities:[]});
let state=defaults(),page='home',editId=null,filter='all',storageOK=true,menuOpen=false,uniEdit=null,uniSearch='',programId=null;
function validGrade(x){return Number.isInteger(x)&&x>=1&&x<=7}
function validCore(x){return Number.isInteger(x)&&x>=0&&x<=3}
function validate(d){if(!d||!Array.isArray(d.terms))throw Error('Not a valid tracker backup.');let n=defaults();n.target=Number.isInteger(d.target)&&d.target>=24&&d.target<=45?d.target:41;n.coreTarget=validCore(d.coreTarget)?d.coreTarget:2;n.terms=d.terms.map(t=>{if(!t||typeof t.id!=='string'||typeof t.name!=='string'||!t.grades||!['Term','Predicted','Final'].includes(t.kind)||!/^\d{4}-\d{2}-\d{2}$/.test(t.date))throw Error('Invalid term in backup');let grades={};for(let [k] of SUBJECTS){let v=t.grades[k];if(v!==null&&v!==undefined&&!validGrade(v))throw Error('Invalid grade in backup');grades[k]=v??null}return{id:t.id,name:t.name.slice(0,100),date:t.date,kind:t.kind,grades,core:validCore(t.core)?t.core:null,notes:typeof t.notes==='string'?t.notes.slice(0,5000):'',archived:!!t.archived}});if(new Set(n.terms.map(t=>t.id)).size!==n.terms.length)throw Error('Duplicate term IDs');for(let k of Object.keys(n.exams))if(d.exams&&typeof d.exams[k]==='string')n.exams[k]=d.exams[k];for(let [k] of TASKS)n.prep[k]=!!d.prep?.[k];n.assessmentMode=['latest','official'].includes(d.assessmentMode)?d.assessmentMode:'latest';n.customUniversities=Array.isArray(d.customUniversities)?d.customUniversities.filter(u=>u&&typeof u.id==='string'&&/^custom-[a-zA-Z0-9-]+$/.test(u.id)).slice(0,100).map(u=>({id:u.id,...cleanUniversity(u)})):[];n.customUniversities=n.customUniversities.filter((u,i,a)=>a.findIndex(v=>v.id===u.id)===i);for(let [id,u] of Object.entries(d.universityEdits||{})){if(/^[a-z0-9-]+$/.test(id)&&u&&typeof u==='object')n.universityEdits[id]=u}for(let [id,v] of Object.entries(d.applications||{})){if(/^[a-zA-Z0-9-]+$/.test(id)&&v&&typeof v==='object')n.applications[id]={status:['Considering','Shortlisted','Applied','Interview','Offer','Not admitted','Not applying'].includes(v.status)?v.status:'Considering',note:String(v.note??'').slice(0,5000),deadline:/^\d{4}-\d{2}-\d{2}$/.test(v.deadline||'')?v.deadline:''}}for(let k of Object.keys(n.profile))if(typeof d.profile?.[k]==='string')n.profile[k]=d.profile[k].slice(0,100);n.notes=typeof d.notes==='string'?d.notes.slice(0,5000):'';return n}
let saveWarningShown=false, pendingSaves=0, unsaved=false, lastSaved='', saveError='', recoveryItems=[], noteTimer=null;
function updateSaveStatus(){
  const el=document.getElementById('save-status');if(!el)return;
  el.innerHTML=unsaved?'<span class="tag danger">Not saved to GitHub</span> <button class="button secondary" data-action="retry-save">Retry save</button> <button class="button secondary" data-action="export">Export backup now</button><p class="hint">'+esc(saveError)+'</p>':pendingSaves?'<span class="tag neutral">Saving to GitHub…</span>':'<span class="tag">GitHub connected'+(lastSaved?' · saved to GitHub '+esc(lastSaved):'')+'</span>';
}
function save(){
  pendingSaves++;updateSaveStatus();
  return TrackerDB.save(state).then(()=>{
    storageOK=true;unsaved=false;saveError='';saveWarningShown=false;lastSaved=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});return true;
  }).catch(e=>{
    storageOK=false;unsaved=true;saveError=e?.message||'Database write failed.';
    if(!saveWarningShown){saveWarningShown=true;alert('Changes are not saved. '+saveError+' Export a backup before closing or reloading.')}
    return false;
  }).finally(()=>{pendingSaves--;updateSaveStatus()});
}
window.addEventListener('beforeunload',e=>{if(pendingSaves||unsaved||noteTimer||Study.isBusy()){e.preventDefault();e.returnValue='';}});
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sorted=()=>state.terms.filter(t=>!t.archived).sort((a,b)=>a.date.localeCompare(b.date));
function latest(){return sorted().at(-1)||null}
function basis(){return state.assessmentMode==='official'?(sorted().filter(t=>t.kind==='Final').at(-1)||sorted().filter(t=>t.kind==='Predicted').at(-1)||latest()):latest()}
function calc(t){let vals=SUBJECTS.map(([k])=>t?.grades[k]);let count=vals.filter(validGrade).length;let total=vals.reduce((a,b)=>a+(validGrade(b)?b:0),0);return{count,total,complete:count===6,full:count===6&&validCore(t?.core)?total+t.core:null}}
const dateLabel=s=>s?new Date(s+'T12:00:00').toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'}):'';
function go(p){if(page==='study'&&Study.isBusy())return;if(p==='studyHub'){Study.openHome();p='study'}if(!PAGES[p])return;if(page==='schoolImport'&&schoolBusy)return;if(page==='schoolImport'&&p!=='schoolImport'){schoolDraft=null;schoolNotice=''}if(p==='universities'&&page!=='program'&&page!=='universities'){uniCategory='menu';uniSearch='';filter='all'}if(p!=='program')programId=null;page=p;editId=null;uniEdit=null;menuOpen=false;render();window.scrollTo(0,0);if(p==='recovery')refreshRecovery();if(p==='study')Study.enter()}
function statTag(txt,type=''){return '<span class="tag '+type+'">'+esc(txt)+'</span>'}
const PAGES={studyHub:'Study',universityHub:'University',study:'My Study',schoolLearning:'Learning',schoolUpdates:'School updates',schoolServices:'School services',schoolArchive:'Saved school archive',schoolDetail:'School records',schoolReport:'School report',school:'MyGIIS',schoolRecords:'School results',schoolSchedule:'Exams & calendar',schoolAttendance:'Attendance',schoolCore:'TOK, EE & CAS',schoolOther:'Assignments & feedback',schoolSync:'Refresh school data',schoolPortal:'School portal',schoolImport:'Import school report',home:'IBStudy',academics:'My Academics',terms:'Term records',dashboard:'Academic progress',universities:'University Finder',program:'University Details',preparation:'Admission Preparation',exams:'Entrance Exams',guide:'Admission Guide',applications:'My Applications',prep:'Preparation Checklist',settings:'Settings',manager:'University Manager',recovery:'Data Protection'};
function screenTitle(){if(page==='study')return Study.title();if(page==='schoolDetail')return SchoolArchive.labels[archiveSelected]||'School records';if(page==='schoolReport')return 'Report card';if(page==='terms'&&editId!==null)return editId==='new'?'Enter marks':'Edit marks';if(page==='universities'&&CATEGORIES[uniCategory])return CATEGORIES[uniCategory][0];if(page==='manager'&&uniEdit!==null)return uniEdit==='new'?'Add program':'Edit program';return PAGES[page]}
function backAction(){if(page==='study'){if(!Study.back())go('home');return}if(page==='schoolDetail'){go(archiveParent);return}if(page==='schoolReport'){go(archiveReportParent);return}if(['schoolLearning','schoolUpdates','schoolServices','schoolArchive'].includes(page)){go('school');return}if(['schoolRecords','schoolSchedule','schoolAttendance','schoolCore','schoolOther','schoolSync'].includes(page)){if(schoolWriteBusy)return;go('school');return}if(['schoolPortal','schoolImport'].includes(page)){if(schoolBusy)return;if(schoolDraft&&!confirm('Discard the unsaved report review?'))return;schoolDraft=null;schoolNotice='';go(page==='schoolImport'?'academics':'school');return}if(page==='program'){go('universities');return}if(page==='universities'&&uniCategory!=='menu'){uniCategory='menu';uniSearch='';filter='all';render();window.scrollTo(0,0);return}if(page==='terms'&&editId!==null){editId=null;render();return}if(page==='manager'&&uniEdit!==null){uniEdit=null;render();return}if(['manager','recovery'].includes(page)){go('settings');return}if(['terms','dashboard'].includes(page)){go('academics');return}if(['prep','exams','guide'].includes(page)){go('preparation');return}if(['school','academics'].includes(page)){go('studyHub');return}if(['universities','preparation','applications'].includes(page)){go('universityHub');return}go('home')}
function render(){
 const editing=page==='schoolImport'||(page==='terms'&&editId!==null)||(page==='manager'&&uniEdit!==null);
 document.body.classList.add('connected');
 const shell=document.getElementById('shell');
 shell.innerHTML='<div class="header-inner">'+(page==='home'?'<span class="brand-mark">'+icon('universities')+'</span>':'<button class="head-button" data-action="app-back" aria-label="Back">'+icon('back')+'</button>')+'<div class="header-title">'+(page==='home'?'<p class="eyebrow">2028 ADMISSION · JAPAN</p>':'')+'<h1>'+esc(screenTitle())+'</h1></div>'+(!editing?'<button class="head-button" data-action="menu" aria-label="Menu" aria-expanded="'+menuOpen+'">'+icon('menu')+'</button>':'')+'</div>'+(menuOpen?'<div class="menu-panel">'+(page!=='home'?'<button data-go="home">'+icon('home')+' Home</button>':'')+'<button data-go="settings">'+icon('settings')+' Settings & profile</button><button data-action="menu">Close menu</button></div>':'');
 document.getElementById('app').innerHTML='<div id="save-status" class="save-status" role="status"></div><div id="app-update-status"></div>'+(!storageOK?'<div class="notice">GitHub save failed. Keep this page open and retry or export an emergency backup.</div>':'')+(['universities','program','manager'].includes(page)?catalogNotice():'')+({study:Study.renderPage,schoolLearning,schoolUpdates,schoolServices,schoolArchive,schoolDetail,schoolReport,school,schoolRecords,schoolSchedule,schoolAttendance,schoolCore,schoolOther,schoolSync,schoolPortal,schoolImport,home,studyHub,universityHub,academics,preparation,dashboard,terms,universities,program:programScreen,exams,guide,applications,prep,settings,manager,recovery}[page]());
 updateSaveStatus();showAppVersionNotice();if(page==='schoolImport')refreshSchoolTotal();if(availableAppVersion)queueMicrotask(()=>applyAppVersion(false));
}
const ICONS={home:'<path d="m3 10 9-7 9 7v10H5V10z"/><path d="M9 20v-7h6v7"/>',back:'<path d="m15 5-7 7 7 7"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',recovery:'<path d="M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7z"/><path d="m8 12 3 3 5-6"/>',terms:'<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 17h14M9 8h6M9 12h6"/>',dashboard:'<path d="M3 3v18h18M6 15l5-5 4 4 6-8"/>',universities:'<path d="m2 10 10-5 10 5-10 5zM6 12v5q6 5 12 0v-5M22 10v6"/>',exams:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10l2 2 4-4M9 16h6"/>',guide:'<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',applications:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 15h2M14 15h2"/>',prep:'<path d="m4 6 2 2 4-4M4 13l2 2 4-4M4 20l2 2 4-4M13 6h8M13 13h8M13 20h8"/>',settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3"/>'};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICONS[k]+'</svg>'}
function moduleCards(items){
 return '<div class="module-list">'+items.map(([k,n,d,meta,i])=>'<button class="module-card" data-go="'+k+'"><span class="module-icon '+i+'">'+icon(i)+'</span><span class="module-text"><strong>'+esc(n)+'</strong><span>'+esc(d)+'</span></span>'+(meta?'<span class="module-meta">'+esc(meta)+'</span>':'')+'<span class="chevron" aria-hidden="true">›</span></button>').join('')+'</div>';
}
function home(){
 return moduleCards([
 ['studyHub','My Study','IB studies, school records & academic progress','','guide'],
 ['universityHub','My University','University search, admission & applications','','universities']
 ]);
}
function studyHub(){
 const c=calc(basis());
 return moduleCards([
 ['study','Study materials','IB units, semester study & master planner','','guide'],
 ['academics','My Academics','Term marks & academic progress',c.complete?(c.full!==null?c.full+'/45':c.total+'/42'):'No complete score','terms'],
 ['school','MyGIIS','School records, exams & updates','','home']
 ]);
}
function universityHub(){
 const all=catalog(),tracked=all.filter(u=>isTracked(u)).length,done=TASKS.filter(([k])=>state.prep[k]).length;
 return moduleCards([
 ['universities','University Finder','English-taught programs',all.length+' programs','universities'],
 ['preparation','Admission Preparation','Exams, documents & checklist',done+'/'+TASKS.length+' done','prep'],
 ['applications','My Applications','Shortlist & deadlines',tracked+' tracked','applications']
 ]);
}
function academics(){
 let t=latest(),c=calc(t);
 return moduleCards([
 ['schoolImport','Import school report','Import a MyGIIS PDF','','terms'],
 ['terms','Term records','Enter or edit your term marks',state.terms.length+' records','terms'],
 ['dashboard','Academic progress','Scores, targets and subject progress',c.complete?(c.full!==null?c.full+'/45':c.total+'/42'):'No complete score','dashboard']
 ]);
}
function preparation(){
 let done=TASKS.filter(([k])=>state.prep[k]).length;
 return moduleCards([
 ['prep','Preparation checklist','Documents and tasks',done+'/'+TASKS.length+' done','prep'],
 ['exams','Entrance exams','IELTS, TOEFL and SAT scores','','exams'],
 ['guide','Admission guide','Your next steps and eligibility guidance','','guide']
 ]);
}
function dashboard(){let t=latest(),c=calc(t),b=basis(),bc=calc(b),goal=state.target,goal42=Math.max(21,Math.min(42,goal-state.coreTarget));let prev=sorted().filter(x=>x.id!==t?.id&&x.date<=t?.date&&calc(x).complete).at(-1);let delta=prev&&c.complete?c.total-calc(prev).total:null;return '<div class="pagehead"><h2>Performance summary</h2><button class="button" data-action="new">+ Add marks</button></div><div class="dashboardgrid"><div><div class="card"><div class="row"><h3>Latest academic score</h3>'+statTag(t?t.kind:'No marks','neutral')+'</div><p class="muted">'+(t?esc(t.name)+' · '+dateLabel(t.date):'Enter your first term or predicted grades')+'</p><div class="big">'+(c.complete?(c.full??c.total):'—')+' <span class="smallscore">/ '+(c.full!==null?'45':'42')+'</span></div><div class="bar"><span style="width:'+(c.complete?(c.full??c.total)/(c.full!==null?45:42)*100:0)+'%"></span></div><div class="metric"><div><span class="muted">Target /45</span><strong>'+goal+'</strong></div><div><span class="muted">Gap to target</span><strong>'+(c.full!==null?Math.max(0,goal-c.full)+' pts':c.complete?Math.max(0,goal42-c.total)+' /42':'—')+'</strong></div></div><p class="hint">'+(c.complete?(delta!==null?'Change vs previous complete record: '+(delta>0?'+':'')+delta+' points. ':'')+(c.full===null?'Core points not entered; showing six subjects only.':''):c.count+' of 6 subject grades entered.')+'</p></div><div class="card"><h3>Score history</h3>'+trend()+'</div></div><div><div class="card"><h3>Subject progress</h3>'+SUBJECTS.map(([k,n,l,g])=>{let v=t?.grades[k];return '<div class="subject"><div class="row"><div><strong>'+n+'</strong> <span class="muted">'+l+'</span></div><div>'+ (validGrade(v)?'<strong>'+v+'/7</strong>': '—')+' <span class="muted"> / target '+g+'</span></div></div><div class="bar"><span style="width:'+(validGrade(v)?v/7*100:0)+'%"></span></div><div class="hint">'+(validGrade(v)?v>=g?'Target met':'Improve by '+(g-v)+' point'+(g-v===1?'':'s'):'No grade entered')+'</div></div>'}).join('')+'</div></div></div><div class="card"><h3>Admission readiness</h3><p class="muted">Compare your chosen academic record against published criteria.</p><button class="button secondary full" data-go="universities">Open University Finder</button></div><div class="card"><h3>Next actions</h3>'+actions().map(a=>'<div class="listline"><span>•</span><span>'+esc(a)+'</span></div>').join('')+'</div>'}
function trend(){let a=sorted().filter(t=>calc(t).complete);if(!a.length)return '<p class="empty">Add a complete term to see your score trend.</p>';let w=340,h=150,pad=24;let pts=a.map((t,i)=>[a.length===1?w/2:pad+i*(w-2*pad)/(a.length-1),h-pad-calc(t).total/42*(h-2*pad)]);let target=Math.max(21,Math.min(42,state.target-state.coreTarget));let ty=h-pad-target/42*(h-2*pad);return '<div class="trend"><svg viewBox="0 0 340 170" role="img" aria-label="Six-subject score trend">'+[0,14,28,42].map(v=>{let y=h-pad-v/42*(h-2*pad);return '<line x1="24" y1="'+y+'" x2="316" y2="'+y+'" stroke="var(--line)"/><text x="3" y="'+(y+4)+'" font-size="10" fill="var(--muted)">'+v+'</text>'}).join('')+'<line x1="24" y1="'+ty+'" x2="316" y2="'+ty+'" stroke="var(--warn)" stroke-dasharray="4 4"/><polyline fill="none" stroke="var(--primary)" stroke-width="3" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'+pts.map((p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="var(--primary)"><title>'+esc(a[i].name)+': '+calc(a[i]).total+'/42</title></circle>'+((i===0||i===pts.length-1||pts.length<=5)?'<text x="'+p[0]+'" y="'+Math.max(12,p[1]-8)+'" text-anchor="middle" font-size="11" fill="var(--ink)">'+calc(a[i]).total+'</text>':'')).join('')+'<text x="24" y="155" fill="var(--muted)" font-size="10">'+esc(a[0].name.slice(0,15))+'</text><text x="316" y="155" text-anchor="end" fill="var(--muted)" font-size="10">'+esc(a.length>1?a.at(-1).name.slice(0,15):'')+'</text></svg></div><p class="hint">Six-subject score /42 · dashed line = personal target '+target+'/42.</p>'}
function actions(){let t=latest(),c=calc(t),a=[];if(!c.complete)a.push('Enter all six grades for a complete score.');else{let gaps=SUBJECTS.filter(([k,n,l,g])=>t.grades[k]<g).sort((a,b)=>(b[3]-t.grades[b[0]])-(a[3]-t.grades[a[0]]));if(gaps.length)a.push('Focus on '+gaps.slice(0,3).map(([k,n,l,g])=>n+' (+'+(g-t.grades[k])+')').join(', ')+'.');else a.push('Maintain your subject targets and prepare for selection interviews.')}if(!state.exams.ielts&&!state.exams.toefl)a.push('Check English test exemption; otherwise prepare IELTS Academic or TOEFL.');if(!state.prep.guides)a.push('Review official 2028 application guides when published.');if(state.profile.session==='Unknown')a.push('Confirm the IB examination session with the school.');return a}
function terms(){if(editId!==null)return termForm();let a=sorted().reverse();return '<div class="pagehead"><h2>Term marks</h2><button class="button" data-action="new">+ Add record</button></div><div class="card"><p>Record school-reported IB grades (1–7). Add predicted or final grades separately; the app never converts percentages into IB grades.</p></div>'+(a.length?a.map(t=>{let c=calc(t);return '<div class="card"><div class="row"><div><h3>'+esc(t.name)+'</h3><p class="muted">'+dateLabel(t.date)+' · '+t.kind+'</p></div><strong style="font-size:22px">'+(c.complete?c.full??c.total:'—')+'<span class="muted">/'+(c.full!==null?45:42)+'</span></strong></div><div class="divider"></div>'+SUBJECTS.map(([k,n,l])=>'<div class="row"><span>'+n+' <span class="muted">'+l+'</span></span><strong>'+(t.grades[k]??'—')+'</strong></div>').join('')+'<div class="row"><span>TOK + EE</span><strong>'+(t.core??'—')+'</strong></div>'+(t.notes?'<p class="muted">'+esc(t.notes)+'</p>':'')+'<div class="controls" style="margin-top:12px">'+(t.kind==='Term'?'<button class="button secondary" data-study-open-term="'+esc(t.id)+'">Study this term</button>':'')+'<button class="button secondary" data-edit="'+esc(t.id)+'">Edit</button><button class="button danger" data-archive="'+esc(t.id)+'">Archive</button></div></div>'}).join(''):'<div class="card empty">No active records yet. Add your marks so far to begin.</div>')+archivedRecords()}
function localDate(){let d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function termForm(){let t=state.terms.find(x=>x.id===editId)||{name:'',date:localDate(),kind:'Term',grades:{},core:null,notes:''};return '<div class="pagehead"><h2>'+(editId==='new'?'Add marks':'Edit marks')+'</h2><button class="button secondary" data-action="cancel">Cancel</button></div><form id="termForm" class="card"><div class="formgrid"><div class="field wide"><label for="termName">Record name</label><input name="name" id="termName" required maxlength="100" placeholder="e.g. DP1 Term 1" value="'+esc(t.name)+'"></div><div class="field"><label>Date</label><input name="date" type="date" required value="'+esc(t.date)+'"></div><div class="field"><label>Record type</label><select name="kind">'+['Term','Predicted','Final'].map(k=>'<option '+(t.kind===k?'selected':'')+'>'+k+'</option>').join('')+'</select></div><div class="wide divider"></div>'+SUBJECTS.map(([k,n,l,g])=>'<div class="field"><label for="g-'+k+'">'+n+' '+l+'</label><select id="g-'+k+'" name="'+k+'"><option value="">Not entered</option>'+[1,2,3,4,5,6,7].map(v=>'<option '+(t.grades[k]===v?'selected':'')+'>'+v+'</option>').join('')+'</select><span class="hint">Target '+g+'/7</span></div>').join('')+'<div class="field wide"><label>TOK + Extended Essay points (optional)</label><select name="core"><option value="">Not available</option>'+[0,1,2,3].map(v=>'<option '+(t.core===v?'selected':'')+'>'+v+'</option>').join('')+'</select></div><div class="field wide"><label>Notes / assessment percentages (optional)</label><textarea name="notes" rows="3" maxlength="5000" placeholder="Exam percentages, teacher comments, improvement plan">'+esc(t.notes)+'</textarea></div></div><div class="notice info" id="formTotal">Enter grades to calculate total.</div><button class="button full" type="submit">Save record</button></form>'}
function safeURL(value){try{let u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:''}catch(_){return ''}}
function cleanUniversity(raw,base={}){
  const n={};for(let k of ['name','city','program','fit','window','intake','official','selection','caution','url','verified','language','cycle','reviewed','satPolicy','english','subjectWarning','applicationFee','annualTuition','seats','scholarships','applicationDeadline'])n[k]=String(raw[k]??base[k]??'').slice(0,4000);
  n.url=safeURL(n.url);
  for(let [k,max] of [['target',42],['hl',7],['ielts',9],['sat',1600]]){let v=k in raw?raw[k]:base[k];if(k in raw&&raw[k]==='')v=null;if(v===null||v===undefined||v===''){n[k]=null;continue}v=Number(v);n[k]=Number.isFinite(v)&&v>0&&v<=max&&(k==='ielts'||Number.isInteger(v))?v:null}
  n.thresholdType=['mandatory','recommended'].includes(raw.thresholdType)?raw.thresholdType:(base.thresholdType||'recommended');
  n.category=categoryOf({...base,...raw});
  const hs=raw.hlSubjects??base.hlSubjects;
  n.hlSubjects=Array.isArray(hs)?[...new Set(hs.filter(k=>['bio','chem','math'].includes(k)))]:['bio','chem','math'];
  if(!n.hlSubjects.length)n.hlSubjects=['bio','chem','math'];
  n.sources=Array.isArray(raw.sources??base.sources)?(raw.sources??base.sources).filter(x=>x&&safeURL(x.url)).map(x=>({label:String(x.label||'Official source').slice(0,200),url:safeURL(x.url)})):[];
  return n;
}
function catalog(){return [...UNIS,...state.customUniversities]}

function isTracked(u){return ['Shortlisted','Applied','Interview','Offer','Not admitted'].includes(state.applications[u.id]?.status)}
function match(u,t){
  let c=calc(t),missing=[],gaps=[],details=[],distance=0,mandatory=u.thresholdType==='mandatory';
  if(u.id==='hokkaido'&&['Japanese permanent resident','Japanese citizen'].includes(state.profile.residency))return{text:'Residency restriction',type:'danger',rank:4,distance:0,details:['Current reference restricts Japanese citizens and permanent residents. Verify the 2028 rules.']};
  if(u.subjectWarning)return{text:'Alternative route to check',type:'warn',rank:3,distance:0,details:[u.subjectWarning]};
  if(u.target){if(!c.complete)missing.push('Complete all six IB subjects');else{let gap=Math.max(0,u.target-c.total);distance+=gap;if(gap)gaps.push('IB: +'+gap+' point'+(gap===1?'':'s')+' to '+u.target+'/42');else details.push('IB '+c.total+'/42 meets '+u.target+'/42')}}
  if(u.hl){for(let k of (u.hlSubjects||['bio','chem','math'])){let name=SUBJECTS.find(s=>s[0]===k)[1],v=t?.grades[k];if(!validGrade(v))missing.push(name+' grade');else if(v<u.hl){let gap=u.hl-v;distance+=gap;gaps.push(name+': +'+gap+' to '+u.hl+'/7')}else details.push(name+' '+v+'/7 meets '+u.hl+'/7')}}
  for(let [k,label] of [['ielts','IELTS'],['sat','SAT']]){if(u[k]){let v=state.exams[k];if(v===''){missing.push(label+' evidence');continue}if(Number(v)<u[k]){let gap=u[k]-Number(v);distance+=k==='sat'?gap/100:gap;gaps.push(label+': +'+Number(gap.toFixed(2))+' to '+u[k])}else details.push(label+' target met')}}
  // Published 2027 STEM subjects already fit the preconfigured HL combination;
  // no numerical threshold is inferred from this subject match.
  if(!u.target&&!u.hl&&!u.ielts&&!u.sat)return{text:'Assessment required',type:'neutral',rank:2,distance:0,details:['No numerical criteria recorded. Review official requirements.']};
  if(gaps.length)return{text:mandatory?'Below recorded minimum':'Improvement needed',type:'warn',rank:mandatory?3:1,distance,details:[...gaps,...missing.map(n=>'Missing: '+n)]};
  if(missing.length)return{text:'More evidence needed',type:'neutral',rank:2,distance:0,details:missing};
  return{text:'Score benchmark met',type:'',rank:0,distance:0,details};
}
function rankedUniversities(t=basis()){return catalog().map(u=>({u,m:match(u,t)})).sort((a,b)=>a.m.rank-b.m.rank||a.m.distance-b.m.distance||a.u.name.localeCompare(b.u.name)||a.u.program.localeCompare(b.u.program))}
function universityURL(u){let url=safeURL(u.url);return url?'<a class="source-link" href="'+esc(url)+'" target="_blank" rel="noopener">Official program website ↗</a>':''}
function universityDetails(u){return '<div class="detail-content"><div><h4>Language and program status</h4><p>'+esc(u.language||'Personal entry; verify English delivery')+' · '+esc(u.cycle||'Unverified')+'</p></div><div><h4>Academic criteria</h4><p>'+esc(u.official||'Not yet recorded')+'</p>'+((u.target||u.hl||u.ielts||u.sat)?'<p class="hint">'+(u.thresholdType==='mandatory'?'Recorded minimum criteria':'Recorded recommended criteria')+': '+[u.target?'IB '+u.target+'/42':'',u.hl?(u.hlSubjects||['bio','chem','math']).map(k=>SUBJECTS.find(s=>s[0]===k)[1]).join(', ')+' HL '+u.hl+'/7':'',u.ielts?'IELTS '+u.ielts:'',u.sat?'SAT '+u.sat:''].filter(Boolean).join(' · ')+'</p>':'')+'</div><div><h4>Selection process</h4><p>'+esc(u.selection||'Not yet recorded')+'</p></div><div><h4>SAT / entrance qualification</h4><p>'+esc(u.satPolicy||'Not recorded')+'</p></div><div><h4>English language evidence</h4><p>'+esc(u.english||'Not recorded')+'</p></div><div><h4>Estimated application window</h4><p>'+esc(u.window||'Not confirmed')+' · '+esc(u.intake||'Intake not confirmed')+(u.applicationDeadline?' · deadline '+esc(u.applicationDeadline):'')+'</p></div><div><h4>Fees, places and funding</h4><p>'+esc([u.applicationFee?'Application fee: '+u.applicationFee:'',u.annualTuition?'Annual tuition: '+u.annualTuition:'',u.seats?'Places: '+u.seats:'',u.scholarships?'Scholarships: '+u.scholarships:''].filter(Boolean).join(' · ')||'Not yet verified for this admission cycle.')+'</p></div>'+(u.caution?'<p class="notice">'+esc(u.caution)+'</p>':'')+'<p class="hint">Criteria source date: '+esc(u.verified||(u.id.startsWith('custom-')?'Not recorded':'2027 cycle (Dec 2026)'))+'. Confirm directly for 2028.</p>'+universityURL(u)+(u.sources||[]).filter(x=>x.url!==u.url).map(x=>'<a class="source-link" href="'+esc(x.url)+'" target="_blank" rel="noopener">'+esc(x.label)+' ↗</a>').join('')+'</div>'}
function universityCard(u,m){
 let a=state.applications[u.id]||{};
 return '<article class="card uni-card"><button class="uni-open" data-program="'+esc(u.id)+'" aria-label="View '+esc(u.name)+' '+esc(u.program)+'"><div class="uni-main"><div class="row wraprow"><span class="muted">'+esc(u.city)+'</span>'+statTag(m.text,m.type)+'</div><h3>'+esc(u.name)+'</h3><p class="program">'+esc(u.program)+'</p></div><span class="chevron">›</span></button><div class="uni-facts"><div><span>IB benchmark</span><strong>'+(u.target?esc(u.target)+'/42':'Not published')+'</strong></div><div><span>Intake</span><strong>'+esc(u.intake||'Verify')+'</strong></div></div><div class="card-actions"><span class="hint">'+esc(m.details[0]||'Review requirements')+'</span>'+(isTracked(u)?'<button class="button secondary" data-go="applications">'+esc(a.status)+'</button>':'<button class="button secondary" data-shortlist="'+esc(u.id)+'">+ Shortlist</button>')+'</div></article>';
}
function programScreen(){
 let u=catalog().find(x=>x.id===programId);if(!u)return '<div class="card empty">Program unavailable. <button class="button secondary" data-go="universities">Back to finder</button></div>';
 let m=match(u,basis()),a=state.applications[u.id]||{};
 return '<div class="card program-hero"><p class="muted">'+esc(u.city)+'</p><h2>'+esc(u.name)+'</h2><p class="program">'+esc(u.program)+'</p>'+statTag(m.text,m.type)+'<div class="match-lines">'+m.details.map(d=>'<div>'+esc(d)+'</div>').join('')+'</div>'+(isTracked(u)?'<button class="button full secondary" data-go="applications">'+esc(a.status)+' · My applications</button>':'<button class="button full" data-shortlist="'+esc(u.id)+'">+ Add to shortlist</button>')+'</div><div class="card"><h3>Admission requirements</h3>'+universityDetails(u)+'</div>';
}
function finderResults(){
 let all=rankedUniversities(basis()),q=uniSearch.toLowerCase().trim();
 let list=all.filter(({u})=>(uniCategory==='all'||uniCategory==='menu'||categoryOf(u)===uniCategory)&&(filter==='all'||(state.applications[u.id]?.status||'Considering')===filter)&&(!q||[u.name,u.program,u.city,u.fit,String(u.name||'').split(/\s+/).filter(w=>!['of','the','and'].includes(w.toLowerCase())).map(w=>w[0]||'').join('')].some(v=>String(v||'').toLowerCase().includes(q))));
 if(uniCategory==='menu'&&!q)return '<div class="module-list finder-categories">'+Object.entries(CATEGORIES).map(([k,[label,description]])=>'<button class="module-card" data-category="'+k+'"><span class="module-icon '+k+'">'+icon('universities')+'</span><span class="module-text"><strong>'+label+'</strong><span>'+description+'</span></span><span class="module-meta">'+all.filter(x=>categoryOf(x.u)===k).length+'<small> programs</small></span><span class="chevron">›</span></button>').join('')+'</div>';
 return '<div class="section-label">'+list.length+' program'+(list.length===1?'':'s')+' · Ranked by score criteria</div>'+(!list.length?'<div class="card empty">No matching programs.</div>':uniCategory==='all'||uniCategory==='menu'?grouped(list,({u,m})=>universityCard(u,m)):list.map(({u,m})=>universityCard(u,m)).join(''));
}
function universities(){
 let t=basis(),c=calc(t),all=rankedUniversities(t);
 return (uniCategory!=='menu'?'<div class="card finder-summary"><div class="row"><div><span class="muted">'+(t?esc(t.kind)+' score':'Assessment score')+'</span><div class="big">'+(c.complete?c.total:'—')+'<span class="smallscore"> /42</span></div></div><div class="hero-target"><span class="muted">Benchmarks met</span><strong>'+all.filter(x=>x.m.rank===0).length+'</strong></div></div><details><summary>Comparison settings</summary><div class="field"><label>Compare using</label><select id="assessmentMode"><option value="latest" '+(state.assessmentMode==='latest'?'selected':'')+'>Latest record (term, predicted or final)</option><option value="official" '+(state.assessmentMode==='official'?'selected':'')+'>Predicted / final if available</option></select></div><p class="hint">A met score benchmark does not guarantee admission. Verify eligibility separately.</p></details></div>':'')+'<div class="finder-tools"><div class="field search-field"><label class="visually-hidden" for="uniSearch">Find university or subject</label><input id="uniSearch" value="'+esc(uniSearch)+'" placeholder="Search universities or subjects" type="search"></div>'+(uniCategory!=='menu'?'<div class="field filter-field"><label class="visually-hidden" for="uniFilter">Application status</label><select id="uniFilter">'+['all','Considering','Shortlisted','Applied','Interview','Offer','Not admitted','Not applying'].map(v=>'<option value="'+v+'" '+(filter===v?'selected':'')+'>'+(v==='all'?'All statuses':v)+'</option>').join('')+'</select></div>':'')+'</div><div id="uniResults">'+finderResults()+'</div><p class="hint catalog-note">Catalog reviewed '+esc(catalogReview||'Not loaded')+' · Verify 2028 rules directly.</p>';
}
function guide(){return '<div class="card"><h3>Your next steps</h3>'+actions().map(a=>'<div class="listline"><span>•</span><span>'+esc(a)+'</span></div>').join('')+'</div>'+moduleCards([['universities','University requirements','Select a category and program','','universities']]);}
function applications(){let entries=catalog();let orphan=Object.keys(state.applications).filter(id=>!entries.some(u=>u.id===id)).map(id=>({id,name:'Saved program · '+id,program:'Catalog record currently unavailable',window:'Not loaded'}));let list=[...entries,...orphan].filter(isTracked).sort((a,b)=>(state.applications[a.id]?.deadline||'9999').localeCompare(state.applications[b.id]?.deadline||'9999'));return '<div class="card"><div class="row"><div><span class="muted">Tracked programs</span><div class="big">'+list.length+'</div></div><button class="button" data-go="universities">Find universities</button></div><p class="hint">Shortlist programs in University Finder. Add confirmed deadlines here.</p></div>'+(!list.length?'<div class="card empty">No university shortlisted yet.</div>':list.map(u=>{let a=state.applications[u.id]||{};return '<article class="card"><h3>'+esc(u.name)+'</h3><p class="muted">'+esc(u.program)+'</p><div class="formgrid"><div class="field wide"><label>Application status</label><select data-uni="'+esc(u.id)+'" data-field="status">'+['Considering','Shortlisted','Applied','Interview','Offer','Not admitted','Not applying'].map(v=>'<option '+((a.status||'Considering')===v?'selected':'')+'>'+v+'</option>').join('')+'</select></div><div class="field wide"><label>Confirmed deadline</label><input type="date" data-uni="'+esc(u.id)+'" data-field="deadline" value="'+esc(a.deadline||'')+'"><span class="hint">Estimated: '+esc(u.window||'Not recorded')+'</span></div><div class="field wide"><label>Application notes</label><textarea rows="3" data-uni="'+esc(u.id)+'" data-field="note">'+esc(a.note||'')+'</textarea></div></div>'+universityURL(u)+'</article>'}).join(''))}
function manager(){if(uniEdit!==null)return universityForm();return '<div class="pagehead"><h2>University database</h2></div><div class="card"><h3>Official university catalog</h3>'+catalogInfo()+'<p>Public university information is stored independently in GitHub. Update the master JSON file as new official criteria are published. Your marks and application records are not touched.</p><a class="source-link" href="'+CATALOG_LINK+'" target="_blank" rel="noopener">Open university database in GitHub ↗</a></div>'+grouped(UNIS,u=>'<article class="card"><h3>'+esc(u.name)+'</h3><p class="program">'+esc(u.program)+'</p><details><summary>Official requirements</summary>'+universityDetails(u)+'</details>'+(state.universityEdits[u.id]?'<details><summary>Previous personal edits (retained, not used for ranking)</summary>'+universityDetails({...u,...cleanUniversity(state.universityEdits[u.id],u)})+'</details>':'')+'</article>')+'<div class="pagehead"><h2>My additional programs</h2><button class="button" data-action="manager-new">+ Add</button></div><p class="hint">Personal additions are separate from the verified master catalog.</p>'+state.customUniversities.map(u=>'<button class="module-card manage-card" data-manage="'+esc(u.id)+'"><span class="module-text"><strong>'+esc(u.name)+'</strong><span>'+esc(u.program)+'</span></span><span class="chevron">›</span></button>').join('')}
function universityForm(){let u=catalog().find(x=>x.id===uniEdit)||{},fields=[['name','University name',true],['city','Location / type',false],['program','Program name',true],['fit','Subject focus',false],['window','Application window',false],['intake','Intake',false],['verified','Source year / date',false],['url','Official program website',false]],nums=[['target','IB total /42',42,1],['hl','Minimum grade for each of Biology, Chemistry, Mathematics HL /7',7,1],['ielts','IELTS /9 (only if applicable)',9,.5],['sat','SAT /1600 (only if applicable)',1600,10]];return '<div class="pagehead"><h2>'+(uniEdit==='new'?'Add university':'Edit criteria')+'</h2><button class="button secondary" data-action="manager-cancel">Cancel</button></div><form class="card" id="universityForm"><div class="formgrid">'+fields.map(([k,n,r])=>'<div class="field wide"><label>'+n+'</label><input name="'+k+'" '+(r?'required':'')+' value="'+esc(u[k]||'')+'" '+(k==='url'?'type="url"':'')+'></div>').join('')+'<div class="field wide"><label>Category</label><select name="category">'+Object.entries(CATEGORIES).map(([k,v])=>'<option value="'+k+'" '+(categoryOf(u)===k?'selected':'')+'>'+v[0]+'</option>').join('')+'</select></div><div class="field wide"><label>Numerical criteria type</label><select name="thresholdType"><option value="recommended" '+(u.thresholdType!=='mandatory'?'selected':'')+'>Recommended benchmark</option><option value="mandatory" '+(u.thresholdType==='mandatory'?'selected':'')+'>Official minimum requirement</option></select><span class="hint">Only select official minimum if the published rules confirm all entered thresholds apply. Do not enter tests that are alternatives or exemptible.</span></div>'+nums.map(([k,n,max,step])=>'<div class="field wide"><label>'+n+'</label><input name="'+k+'" type="number" min="'+step+'" max="'+max+'" step="'+step+'" value="'+esc(u[k]??'')+'" placeholder="Unknown / not applicable"></div>').join('')+[['official','Academic / eligibility requirements'],['selection','Selection and required documents'],['caution','Important conditions / restrictions']].map(([k,n])=>'<div class="field wide"><label>'+n+'</label><textarea name="'+k+'" rows="3">'+esc(u[k]||'')+'</textarea></div>').join('')+'</div><button class="button full" style="margin-top:14px" type="submit">Save university</button></form>'}
function saveUniversity(form){let f=new FormData(form),raw=Object.fromEntries(f.entries());if(!String(raw.name).trim()||!String(raw.program).trim()){alert('University and program names are required.');return}if(raw.url&&!safeURL(raw.url)){alert('Use a valid HTTP or HTTPS program website.');return}let u=cleanUniversity(raw);if(uniEdit==='new'){state.customUniversities.push({id:'custom-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)),...u})}else if(uniEdit.startsWith('custom-')){state.customUniversities=state.customUniversities.map(x=>x.id===uniEdit?{id:x.id,...u}:x)}else{alert('Official criteria are maintained in the separate GitHub catalog.');return}save();uniEdit=null;render();window.scrollTo(0,0)}
function exams(){return '<div class="card"><h3>Exam scores</h3><p class="hint">SAT is optional for Nagoya and usually unnecessary when applying with an eligible full IB Diploma. IELTS and TOEFL are alternatives, not both required.</p><div class="formgrid">'+[['ielts','IELTS Academic /9',0,9,'0.5'],['toefl','TOEFL score (record scale in notes)',0,120,'0.5'],['sat','SAT total /1600',400,1600,'10'],['satMath','SAT Mathematics /800',200,800,'10']].map(([k,n,min,max,step])=>'<div class="field"><label>'+n+'</label><input type="number" min="'+min+'" max="'+max+'" step="'+step+'" data-exam="'+k+'" value="'+esc(state.exams[k])+'" placeholder="Not taken"></div>').join('')+'</div><p class="hint">Personal targets: IELTS 6.5–7.0+, SAT 1400+ if taken. Verify each university’s accepted TOEFL scale and score.</p></div>'}
function prep(){let done=TASKS.filter(([k])=>state.prep[k]).length;return '<div class="card"><div class="row"><h3>Application checklist</h3><strong>'+done+'/'+TASKS.length+'</strong></div><div class="bar"><span style="width:'+done/TASKS.length*100+'%"></span></div>'+TASKS.map(([k,n])=>'<div class="listline"><input type="checkbox" id="task-'+k+'" data-task="'+k+'" '+(state.prep[k]?'checked':'')+'><label for="task-'+k+'">'+n+'</label></div>').join('')+'</div><div class="card"><h3>My preparation notes</h3><textarea id="prepNotes" rows="5" placeholder="Study plans, practice interviews, questions for admissions offices">'+esc(state.notes)+'</textarea></div>'}
function archivedRecords(){
 const a=state.terms.filter(t=>t.archived);
 if(!a.length)return '';
 return '<div class="card"><details><summary>Archived records ('+a.length+')</summary><p class="hint">These records are retained permanently in this database but excluded from current scores.</p>'+a.map(t=>'<div class="subject row"><div><strong>'+esc(t.name)+'</strong><div class="hint">'+dateLabel(t.date)+' · '+esc(t.kind)+' · '+(calc(t).complete?calc(t).total+'/42':'Incomplete')+'</div></div><button class="button secondary" data-unarchive="'+esc(t.id)+'">Restore</button></div>').join('')+'</details></div>'
}
function uniqueID(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}
function gradeSignature(t){return JSON.stringify([t.name.replace(/ \(recovered\)$/,''),t.date,t.kind,SUBJECTS.map(([k])=>t.grades[k]??null),t.core??null,t.notes??''])}
function mergeBackup(incoming,history=[]){
 const n=validate(incoming);
 if(JSON.stringify(state)===JSON.stringify(defaults())){state=n;}
 function add(t,historical){
   const existing=state.terms.find(x=>x.id===t.id);
   if(existing&&gradeSignature(existing)===gradeSignature(t))return;
   if(existing||historical){
     if(state.terms.some(x=>gradeSignature(x)===gradeSignature(t)))return;
     state.terms.push({...t,id:'recovered-'+uniqueID(),name:t.name.endsWith(' (recovered)')?t.name:t.name.slice(0,88)+' (recovered)',archived:true});
   }else state.terms.push({...t});
 }
 for(const t of n.terms)add(t,false);
 // Preserve older grade variants on external backup import, without making
 // them active or overriding current grades.
 for(const item of history){if(!item?.state)continue;let old;try{old=validate(item.state)}catch(_){continue}for(const t of old.terms)add(t,true)}
 for(const [id,entry] of Object.entries(n.applications))if(!state.applications[id])state.applications[id]=entry;
 for(const u of n.customUniversities)if(!state.customUniversities.some(x=>x.id===u.id))state.customUniversities.push(u);
 for(const [k,v] of Object.entries(n.universityEdits))if(!state.universityEdits[k])state.universityEdits[k]=v;
 for(const [k,v] of Object.entries(n.exams))if(!state.exams[k])state.exams[k]=v;
 for(const [k,v] of Object.entries(n.profile))if(!state.profile[k]||state.profile[k]==='Unknown')state.profile[k]=v;
 for(const [k,v] of Object.entries(n.prep))if(v)state.prep[k]=true;
 if(!state.notes)state.notes=n.notes;
}
async function exportBackup(){
 const now=new Date(),backup={format:'ib-tracker-backup-v3',exportedAt:now.toISOString(),state:JSON.parse(JSON.stringify(state))};
 const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}),a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download='IB-Tracker-Backup-'+localDate()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function recovery(){
 return '<div class="card"><h3>GitHub data protection</h3><p>Each successful save creates a GitHub commit. The private repository retains historical versions independent of app updates.</p><p><a target="_blank" rel="noopener noreferrer" href="https://github.com/samkarikalan/IBStudy-Data">Open private repository</a></p></div><div class="card"><div class="row"><h3>Recent save history</h3><button class="button secondary" data-action="refresh-recovery">Refresh</button></div><p class="hint">Last 30 saves. Recover marks without replacing current records; changed copies are archived.</p>'+(recoveryItems.length?recoveryItems.map(x=>'<div class="subject row"><div><strong>'+esc(new Date(x.createdAt).toLocaleString())+'</strong><div class="hint">'+esc(x.reason)+'</div></div><button class="button secondary" data-recover="'+esc(x.revision)+'">Recover</button></div>').join(''):'<p class="muted">No history loaded yet.</p>')+'</div>'+archivedRecords()
}
async function refreshRecovery(){try{recoveryItems=await TrackerDB.history();if(page==='recovery')render()}catch(e){if(page==='recovery')alert('GitHub history could not be read: '+e.message)}}
async function recoverGitHub(ref){if(!confirm('Recover marks from this version? Existing marks will not be overwritten.'))return;try{const old=validate(await TrackerDB.recover(ref));mergeBackup(old);if(await save()){alert('Recovery saved to GitHub. Conflicting copies are archived.');refreshRecovery()}}catch(e){alert('Recovery failed: '+e.message)}}
function settings(){return '<div class="card"><h3>App version</h3><p>IBStudy v'+APP_VERSION+'</p><button class="button secondary full" data-action="check-app-version">Check for updates</button></div>'+appearanceCard()+'<div class="card"><div class="row"><h3>GitHub connection</h3><span class="tag">Connected</span></div><p class="hint">'+(rememberedToken()?'This device remembers your access token.':'Token is not saved on this device.')+' Your marks remain in GitHub.</p><button class="button secondary full" data-action="disconnect">Disconnect & forget token</button></div><button class="module-card" data-go="manager"><span class="module-icon settings">'+icon('universities')+'</span><span class="module-text"><strong>University Manager</strong><span>View and maintain university database</span></span><span class="chevron">›</span></button><div class="card"><h3>My profile & targets</h3><div class="formgrid profile-fields"><div class="field wide"><label>Student name (optional)</label><input data-profile="name" value="'+esc(state.profile.name)+'"></div><div class="field"><label>IB exam session</label><select data-profile="session">'+['Unknown','November 2027','May 2028','Other'].map(s=>'<option '+(state.profile.session===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div><div class="field"><label>Residency / citizenship</label><select data-profile="residency">'+['Unknown','Japanese citizen','Japanese permanent resident','Other'].map(s=>'<option '+(state.profile.residency===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div><div class="field wide"><label>English-medium secondary education</label><select data-profile="english">'+['Unknown','3 or more consecutive years','Less than 3 years'].map(s=>'<option '+(state.profile.english===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div><div class="field"><label>Personal IB total target /45</label><input id="target" type="number" min="24" max="45" step="1" value="'+state.target+'"></div><div class="field"><label>Personal core target /3</label><select id="coreTarget">'+[0,1,2,3].map(v=>'<option '+(v===state.coreTarget?'selected':'')+'>'+v+'</option>').join('')+'</select></div></div><p class="hint">Subject targets are set to HL 7 and SL 6. Changing the overall target affects the dashboard but does not change official criteria.</p></div><div class="card"><h3>Data protection</h3><p class="muted">All saved data lives in the private GitHub repository, with commit history. No browser database or offline storage. Optional backup export is available for emergencies.</p><div class="controls"><button class="button" data-action="export">Export backup</button><button class="button secondary" data-action="import">Merge backup</button><input id="importFile" type="file" accept=".json,application/json" class="hidden"></div><div class="divider"></div><button class="button secondary full" data-go="recovery">GitHub commit history & recovery</button></div><div class="card"><h3>Sources & limitations</h3><p>The separate university catalog documents source dates and admission cycles. Review updates against official sources. 2028 dates may be estimates. Refresh downloads the current GitHub catalog; it does not scrape websites. No admission probability or percentage-to-IB conversion.</p><p><a href="https://admissions.g30.nagoya-u.ac.jp/undergraduate/statistics/" target="_blank" rel="noopener">Nagoya historical admission statistics</a></p><p><a href="https://admissions.g30.nagoya-u.ac.jp/faqs/" target="_blank" rel="noopener">Nagoya SAT / EJU FAQ</a></p><p><a href="https://www.ibo.org/results/" target="_blank" rel="noopener">IB examination and results information</a></p></div>'}
const SCHOOL_BASE='https://www.mygiis.org/modules/gparentdashboard#/';
let schoolDraft=null,schoolBusy=false,schoolNotice='';
const SCHOOL_LINKS=[
 ['home','School dashboard','Notices, exams and other school services','home'],
 ['results','Exam results','Official report cards','terms'],
 ['academics','Academics','Syllabus, resources and timetable','guide'],
 ['attendance','Attendance','School attendance records','dashboard'],
 ['calendar','School calendar','Exams, events and holidays','applications'],
 ['exams/marks-target-mis','Marks targets','School targets and scores','prep'],
 ['iframe/HLI','Assignments','School homework and assessments','exams']
];
function schoolLinks(){return '<div class="module-list">'+SCHOOL_LINKS.map(([route,title,desc,i])=>'<a class="module-card school-link" href="'+SCHOOL_BASE+route+'" target="_blank" rel="noopener noreferrer"><span class="module-icon '+i+'">'+icon(i)+'</span><span class="module-text"><strong>'+title+'</strong><span>'+desc+'</span></span><span class="chevron" aria-hidden="true">↗</span></a>').join('')+'</div>'}
let schoolStore=null,schoolLoadError='',schoolLoadBusy=false,schoolLastLoaded=0,schoolWriteBusy=false;
const SCHOOL_SUBJECTS=Object.fromEntries(SUBJECTS.map(([k,n,l])=>[k,n+' '+l]));
const SCHOOL_PAGES=['school','schoolRecords','schoolSchedule','schoolAttendance','schoolCore','schoolOther','schoolSync'];
function latestSchool(){return (schoolStore?.snapshots||[]).slice().sort((a,b)=>String(b.observedAt).localeCompare(String(a.observedAt)))[0]||null}
function schoolSection(key){return (schoolStore?.snapshots||[]).slice().sort((a,b)=>String(b.observedAt).localeCompare(String(a.observedAt))).find(x=>Object.hasOwn(x,key))||null}
function snapshotStatus(){
 const s=latestSchool();return '<div class="card school-status"><h3>School records</h3>'+(!s?'<p>No school snapshot imported yet.</p>':'<p>Last school observation: '+esc(s.observedAt)+'</p>')+'<p class="hint">'+(schoolLoadBusy?'Checking private GitHub…':schoolLoadError?'GitHub refresh failed: '+esc(schoolLoadError):schoolLastLoaded?'Private GitHub checked '+esc(new Date(schoolLastLoaded).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})):'Waiting for GitHub')+'. Live MyGIIS synchronization is not enabled.</p><button class="button secondary full" data-action="school-refresh" '+(schoolLoadBusy||schoolWriteBusy?'disabled':'')+'>Refresh from GitHub</button></div>';
}
async function refreshSchoolData(force=false){
 refreshArchive(force);
 if(schoolLoadBusy||schoolWriteBusy||!document.body.classList.contains('connected')||(!force&&Date.now()-schoolLastLoaded<30000))return;
 schoolLoadBusy=true;schoolLoadError='';
 try{schoolStore=await TrackerDB.schoolRead();schoolLastLoaded=Date.now()}
 catch(e){schoolLoadError=e.message}
 finally{schoolLoadBusy=false;if(SCHOOL_PAGES.includes(page))render()}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshSchoolData()});
function school(){
 const a=archiveData(),n=SchoolArchive.schedule(a).length;
 return moduleCards([
 ['schoolRecords','Results & reports','Official school reports and grades',a?a.documents.length+' PDFs':'','terms'],
 ['schoolSchedule','Exams & calendar','Exam dates, events and timetable',n?n+' exams':'','applications'],
 ['schoolAttendance','Attendance','School attendance and report summaries','','dashboard'],
 ['schoolLearning','Learning','Assignments, resources, syllabus and teachers','','guide'],
 ['schoolUpdates','School updates','Announcements and parent-teacher feedback','','prep'],
 ['schoolServices','School services','Fees and transport','','home'],
 ['schoolSync','Refresh school data','Reload saved school records from GitHub','','exams']
 ])+archiveStateCard()
}
function schoolEmpty(){return '<div class="card"><p>No verified data has been imported for this section.</p><button class="button secondary full" data-go="schoolSync">Update school data</button></div>'}
function legacySchoolRecords(){
 const s=schoolSection('report');if(!s)return schoolEmpty();
 const r=s.report,grades=r.grades||{},total=SUBJECTS.reduce((sum,[k])=>sum+(validGrade(grades[k])?grades[k]:0),0);
 return '<div class="card"><h3>'+esc(r.name)+'</h3><p class="hint">Observed '+esc(s.observedAt)+' · School consolidated grades, not predictions.</p><div class="big">'+total+' <span class="smallscore">/ 42</span></div>'+SUBJECTS.map(([k,n,l,g])=>{const d=r.details?.[k]||{};return '<div class="subject"><div class="row"><strong>'+esc(n+' '+l)+'</strong><strong>'+esc(grades[k]??'—')+'/7</strong></div><div class="bar"><span style="width:'+((grades[k]||0)/7*100)+'%"></span></div><div class="hint">Target '+g+(d.fa!=null?' · FA I '+esc(d.fa):'')+(d.ct!=null?' · CT I '+esc(d.ct):'')+(d.exam!=null?' · Exam '+esc(d.exam):'')+(d.percent!=null?' · Consolidated '+esc(d.percent)+'%':'')+'</div></div>'}).join('')+'<button class="button full" data-action="school-use-report">Use report in academic tracker</button><p class="hint">Review the date and grades before adding a new term. Existing marks will not be replaced.</p></div>'+moduleCards([['dashboard','Academic progress','Admission targets and comparisons','','dashboard']])
}
function legacySchoolSchedule(){const s=schoolSection('exams');if(!s)return schoolEmpty();return '<div class="card"><h3>'+esc(s.examTitle||'School exam schedule')+'</h3><p class="hint">Observed '+esc(s.observedAt)+' · Verify dates with school before examinations.</p>'+s.exams.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(x=>'<div class="subject"><strong>'+esc(x.subject)+'</strong><div class="muted">'+esc(dateLabel(x.date))+'</div></div>').join('')+'</div>'}
function legacySchoolAttendance(){const s=schoolSection('attendance');if(!s)return schoolEmpty();return '<div class="card"><h3>'+esc(s.attendance.label||'School attendance')+'</h3><div class="big">'+esc(s.attendance.percent)+'%</div><div class="bar"><span style="width:'+s.attendance.percent+'%"></span></div><p class="hint">Observed '+esc(s.observedAt)+' · Reported by school. Not live daily attendance.</p></div>'}
function legacySchoolCore(){const s=schoolSection('report'),r=s?.report?.extra;if(!r)return schoolEmpty();return '<div class="card"><h3>'+esc(s.report.name)+'</h3>'+[['tok','Theory of Knowledge'],['ee','Extended Essay'],['cas','CAS (as reported)']].map(([k,n])=>'<div class="subject row"><strong>'+n+'</strong><strong>'+esc(r[k]??'—')+'</strong></div>').join('')+'<p class="hint">No official IB core points are inferred.</p></div>'}
function schoolOther(){const s=schoolSection('feedback'),a=schoolSection('assignments');return '<div class="card"><h3>Teacher feedback</h3>'+(s&&s.feedback?'<p>'+esc(s.feedback)+'</p><p class="hint">Observed '+esc(s.observedAt)+'</p>':'<p class="muted">No feedback imported.</p>')+'</div><div class="card"><h3>Assignments</h3>'+(a&&a.assignments?.length?a.assignments.map(x=>'<div class="subject"><strong>'+esc(x.title)+'</strong><p class="hint">'+esc(x.date||'')+'</p></div>').join(''):'<p class="muted">No verified assignment records imported.</p>')+'</div>'}
function schoolRecords(){
 return '<div class="section-label">Archived report cards</div>'+archiveReportRows()+moduleCards([['schoolCore','TOK, EE & CAS','Core subjects and school report values','','guide']])+ (schoolSection('report')?legacySchoolRecords():'')+archiveRows(['results','marks-targets'])
}
function schoolSchedule(){
 const items=SchoolArchive.schedule(archiveData()),s=SchoolArchive.section(archiveData(),'home');
 const title=s?.rawText?.match(/UPCOMING EXAM\s*\n+([^\n]+)/i)?.[1]?.trim()||'Upcoming exam schedule';
 return (items.length?'<div class="card"><h3>'+esc(title)+'</h3><p class="hint">Saved '+esc(archiveDate(s.observedAt))+'. Dates inferred from the displayed weekday and capture date. Verify against MyGIIS.</p>'+items.map(x=>'<div class="subject"><strong>'+esc(x.subject)+'</strong><div class="muted">'+esc(dateLabel(x.date))+'</div></div>').join('')+'</div>':schoolSection('exams')?legacySchoolSchedule():'<div class="card"><p>No confirmed examination rows in the saved archive.</p></div>')+archiveRows(['calendar','timetable','home'])
}
function schoolAttendance(){
 const s=SchoolArchive.section(archiveData(),'attendance'),a=s?SchoolArchive.attendance(s):null;
 const history=(archiveData()?.documents||[]).map(d=>{
  const p=archivePDFs.get(d.path)?.parsed?.extra?.attendance;
  return p!=null&&p!==''&&Number.isFinite(Number(p))&&Number(p)>=0&&Number(p)<=100?'<div class="attendance-line"><span>'+esc(d.title)+'</span><strong>'+esc(p)+'%</strong></div>':'';
 }).filter(Boolean);
 let html='';
 if(a){
  html+='<div class="card"><h3>Semester attendance</h3><div class="attendance-main">'+(a.hasCounts&&a.semester!==null?esc(a.semester)+'%':'Not available')+'</div><p class="hint">'+(a.hasCounts?'School portal summary.':a.semester===0?'The portal returned 0% without attendance counts. This is not a confirmed absence rate.':'The school portal did not provide attendance counts.')+'</p><p class="hint">School data as of '+esc(archiveDate(s.observedAt))+'</p></div>';
  html+='<div class="card"><h3>Current month</h3>'+a.metrics.map(m=>'<div class="attendance-line"><span>'+esc(m.label)+'</span><strong'+(m.value===null?' class="muted"':'')+'>'+esc(m.value===null?'—':m.value+(m.key==='overall'?'%':''))+'</strong></div>').join('')+(a.metrics.some(m=>m.value===null)?'<p class="hint">— Not provided by the school.</p>':'')+'</div>';
 }
 if(history.length)html+='<div class="card"><h3>Attendance in report cards</h3>'+history.join('')+'<p class="hint">Historical attendance printed in official school reports.</p></div>';
 if(schoolSection('attendance'))html+=legacySchoolAttendance();
 if(a?.calendar){
  html+='<div class="card"><h3>'+esc(a.calendar.label)+'</h3><div class="attendance-calendar" role="group" aria-label="'+esc(a.calendar.label)+' calendar">'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>'<div class="attendance-weekday">'+d+'</div>').join('')+a.calendar.days.map(d=>d===null?'<span class="attendance-day empty" aria-hidden="true"></span>':'<span class="attendance-day" aria-label="'+esc(a.calendar.label+' day '+d+', attendance not confirmed')+'">'+d+'</span>').join('')+'</div><p class="hint">Dates only. Individual daily attendance was not verified in the saved school view.</p></div>';
 }
 if(!a&&!history.length&&!schoolSection('attendance'))html+=schoolEmpty();
 return html;
}

function schoolCore(){
 const cards=(archiveData()?.documents||[]).map(d=>{const r=archivePDFs.get(d.path)?.parsed;const rows=archiveExtras({extra:{tok:r?.extra?.tok,ee:r?.extra?.ee,cas:r?.extra?.cas}});return rows?'<div class="card"><h3>'+esc(d.title)+'</h3>'+rows+'<p class="hint">Reported school values, not official IB core points.</p></div>':''}).join('');
 return cards+(schoolSection('report')?legacySchoolCore():'')+(!cards&&!schoolSection('report')?'<div class="card">No verified TOK, EE or CAS values extracted yet.</div>':'')
}
let shortcutNotice='',shortcutBusy=false,shortcutPreview=null,shortcutScriptText='',shortcutScriptLoading=false;
function preloadShortcutScript(){if(shortcutScriptText||shortcutScriptLoading)return;shortcutScriptLoading=true;fetch('mygiis-shortcut.js?v=4.9',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Not found');return r.text()}).then(s=>shortcutScriptText=s).catch(()=>{}).finally(()=>shortcutScriptLoading=false)}
async function acceptSchoolTransfer(text){
 if(typeof text!=='string'||!text.trim())throw Error('Nothing was received. Run School Sync on the visible MyGIIS exam page, then use Receive or Import sync file.');
 if(text.length>12*1024*1024)throw Error('Transfer is too large. Import the original report PDF instead.');
 let raw;try{raw=JSON.parse(text.trim().replace(/^\uFEFF/,''))}catch(_){throw Error('This is not a School Sync file. Select the file produced by the IBStudy School Sync shortcut.')}
 // Shortcuts may serialize a text result as a JSON string.
 if(typeof raw==='string'){try{raw=JSON.parse(raw)}catch(_){throw Error('Invalid School Sync data.')}}
 if(!raw||typeof raw!=='object')throw Error('Invalid School Sync data.');
 if(raw.format==='ibstudy-shortcut-error-v1')throw Error(String(raw.message||'Shortcut could not read the school page.'));
 if(raw.format==='ibstudy-school-pdf-v1'){
  if(typeof raw.pdf!=='string'||raw.pdf.length>12*1024*1024)throw Error('Invalid report transfer.');
  const bytes=Uint8Array.from(atob(raw.pdf),c=>c.charCodeAt(0));
  if(bytes.length>8*1024*1024)throw Error('Report is too large; use PDF import.');
  shortcutBusy=false;go('schoolImport');
  await importSchoolPDF(new File([bytes],'MyGIIS-report.pdf',{type:'application/pdf'}));return;
 }
 shortcutPreview=cleanSchoolSnapshot(raw);
 shortcutNotice='School data received. Review before saving.';
}
async function receiveSchoolShortcut(file=null){
 if(shortcutBusy||schoolWriteBusy)return;
 shortcutBusy=true;shortcutNotice='';shortcutPreview=null;
 try{
  if(file){if(file.size>12*1024*1024)throw Error('File is too large. Import the original report PDF instead.');await acceptSchoolTransfer(await file.text())}
  else{
   if(!navigator.clipboard?.readText)throw Error('Clipboard unavailable. Use Import sync file below.');
   let text;try{text=await navigator.clipboard.readText()}catch(_){throw Error('iPhone did not allow clipboard access. Use Import sync file or the Paste fallback below.')}
   await acceptSchoolTransfer(text);
  }
 }catch(e){shortcutNotice=e.message||'Cannot receive school data.'}
 finally{shortcutBusy=false;if(page==='schoolSync')render()}
}
async function receiveSchoolPaste(text){
 if(shortcutBusy||schoolWriteBusy)return;
 shortcutBusy=true;shortcutNotice='';shortcutPreview=null;
 try{await acceptSchoolTransfer(text)}catch(e){shortcutNotice=e.message||'Cannot receive school data.'}
 finally{shortcutBusy=false;if(page==='schoolSync')render()}
}
async function saveShortcutPreview(){
 if(!shortcutPreview||schoolWriteBusy||schoolLoadBusy)return;
 schoolWriteBusy=true;
 try{await storeSchoolSnapshot(shortcutPreview);shortcutPreview=null;shortcutNotice='';go('school')}
 catch(e){shortcutNotice='Not saved: '+e.message}
 finally{schoolWriteBusy=false;if(page==='schoolSync'||page==='school')render()}
}
function shortcutPreviewHTML(){
 if(!shortcutPreview)return '';
 const s=shortcutPreview;
 return '<div class="card"><h3>Review school update</h3><p class="hint">Observed '+esc(s.observedAt)+'</p>'+(s.exams?'<h4>'+esc(s.examTitle||'Upcoming exams')+'</h4>'+s.exams.map(x=>'<div class="subject"><strong>'+esc(x.subject)+'</strong><div class="hint">'+esc(dateLabel(x.date))+'</div></div>').join(''):'')+(s.report?'<p>School report: '+esc(s.report.name)+'</p>':'')+'<button class="button full" data-action="school-shortcut-save" '+(schoolWriteBusy?'disabled':'')+'>Save to private GitHub</button><button class="button secondary full" data-action="school-shortcut-cancel" '+(schoolWriteBusy?'disabled':'')+'>Cancel</button></div>';
}
function shortcutSyncCard(){
 preloadShortcutScript();
 return '<div class="card"><h3>Sync MyGIIS</h3><p>Open MyGIIS in Safari and run IBStudy School Sync from the Share menu.</p><a class="button full school-action" href="'+SCHOOL_BASE+'home" target="_blank" rel="noopener noreferrer">Open MyGIIS ↗</a><button class="button secondary full" data-action="school-shortcut-receive" '+(shortcutBusy?'disabled':'')+'>Receive school update</button><button class="button secondary full" data-action="school-shortcut-file" '+(shortcutBusy?'disabled':'')+'>Import sync file</button><input hidden id="schoolSyncFile" type="file" accept=".json,.txt,application/json,text/plain" '+(shortcutBusy?'disabled':'')+'>'+(shortcutNotice?'<p class="notice" role="status">'+esc(shortcutNotice)+'</p>':'')+'<details><summary>Paste fallback</summary><form id="schoolPasteForm"><div class="field"><label for="schoolPasteText">School Sync result</label><textarea id="schoolPasteText" name="schoolPaste" rows="3" required autocapitalize="off" spellcheck="false" placeholder="Tap and hold here, then Paste"></textarea></div><button class="button secondary full" type="submit">Review update</button></form></details><details><summary>Shortcut setup</summary><p>Use Run JavaScript on Web Page with Safari webpage input. The last action can be Save File (JavaScript Result) instead of Copy to Clipboard. Save to On My iPhone, then select Import sync file above. This avoids clipboard permissions.</p><button class="button secondary full" data-action="school-shortcut-script">Copy updated shortcut script</button><p class="hint">Reads the upcoming exam list or an already-open semester PDF. No school credentials are collected.</p></details></div>'+shortcutPreviewHTML();
}
async function copyShortcutScript(){
 try{if(!shortcutScriptText){preloadShortcutScript();throw Error('Script not loaded yet.');}await navigator.clipboard.writeText(shortcutScriptText);alert('Shortcut script copied. Paste into Run JavaScript on Web Page.')}
 catch(e){alert('Could not copy the script. Open mygiis-shortcut.js in the uploaded files.')}
}

function schoolSync(){return archiveStateCard()+moduleCards([['schoolArchive','Saved school archive','Inspect all captured school sections','','guide']])+'<div class="card"><p class="hint">Opening the app automatically reads the private GitHub archive. Refresh reloads that archive; it does not sign in to or collect new records from MyGIIS.</p></div>'}
function cleanSchoolSnapshot(raw){
 if(!raw||raw.format!=='ibstudy-school-snapshot-v1'||!/^\d{4}-\d{2}-\d{2}$/.test(raw.observedAt||''))throw Error('Invalid school snapshot format or observation date.');
 const bounded=(x,n=300)=>String(x??'').slice(0,n),out={observedAt:raw.observedAt,source:'MyGIIS'};
 if(raw.report){const r=raw.report,g={},d={},extra={};for(const [k] of SUBJECTS){if(!validGrade(r.grades?.[k]))throw Error('Invalid report grade: '+k);g[k]=r.grades[k];const x=r.details?.[k];if(x){d[k]={grade:g[k]};for(const key of ['fa','ct','high','exam','percent'])if(Number.isFinite(x[key])&&x[key]>=0&&x[key]<=(key==='percent'?100:7))d[k][key]=x[key]}}
 for(const k of ['tok','ee','cas','attendance'])if(r.extra?.[k]!=null)extra[k]=bounded(r.extra[k],20);
 out.report={name:bounded(r.name,100),grades:g,details:d,extra,...(/^\d{4}-\d{2}-\d{2}$/.test(r.assessmentDate||'')?{assessmentDate:r.assessmentDate}:{})};}
 if(raw.exams){if(!Array.isArray(raw.exams)||raw.exams.length>100)throw Error('Invalid exam list.');out.examTitle=bounded(raw.examTitle,100);out.exams=raw.exams.map(x=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(x.date||'')||!x.subject)throw Error('Invalid examination entry.');return {date:x.date,subject:bounded(x.subject,120)}})}
 if(raw.attendance){if(!Number.isFinite(raw.attendance.percent)||raw.attendance.percent<0||raw.attendance.percent>100)throw Error('Invalid attendance.');out.attendance={label:bounded(raw.attendance.label,100),percent:raw.attendance.percent}}
 if(typeof raw.feedback==='string')out.feedback=bounded(raw.feedback,2000);
 if(Array.isArray(raw.assignments))out.assignments=raw.assignments.slice(0,100).map(x=>({title:bounded(x.title,200),date:bounded(x.date,20)}));
 if(!['report','exams','attendance','feedback','assignments'].some(k=>Object.hasOwn(out,k)))throw Error('No school records found.');
 return out;
}
async function storeSchoolSnapshot(s){
 await TrackerDB.schoolRead();
 const bytes=new TextEncoder().encode(JSON.stringify(s));const digest=await crypto.subtle.digest('SHA-256',bytes);
 s.id=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
 schoolStore=await TrackerDB.schoolAppend(s);schoolLastLoaded=Date.now();schoolLoadError='';
}
async function saveSchoolSnapshot(form){
 if(schoolWriteBusy||schoolLoadBusy)return;
 let s;try{s=cleanSchoolSnapshot(JSON.parse(new FormData(form).get('snapshot')))}catch(e){alert(e.message);return}
 if(!confirm('Save this MyGIIS observation ('+s.observedAt+') to the private GitHub school database? Existing data and term marks will be kept.'))return;
 schoolWriteBusy=true;const button=form.querySelector('button[type=submit]');button.disabled=true;
 try{await storeSchoolSnapshot(s);go('school')}
 catch(e){alert('School snapshot not saved: '+e.message);button.disabled=false}
 finally{schoolWriteBusy=false;if(page==='school')render()}
}
function useSchoolReport(){const r=schoolSection('report')?.report;if(!r)return;schoolDraft=JSON.parse(JSON.stringify(r));schoolDraft.date=r.assessmentDate||'';schoolDraft.fromSnapshot=true;schoolDraft.warnings=[];go('schoolImport')}
function schoolPortal(){return schoolLinks()+'<p class="hint">Other school services, including announcements, fees, messages and parent-teacher meetings, remain available in the official school dashboard. Your school login is not stored by IBStudy.</p>'}
function schoolImport(){
 if(schoolDraft)return schoolReview();
 return '<div class="card"><h3>Import MyGIIS report</h3><p>Open Exam results in MyGIIS, download the semester PDF, then select it here.</p><a class="button secondary full school-action" target="_blank" rel="noopener noreferrer" href="'+SCHOOL_BASE+'results">Open school results ↗</a><div class="field school-file"><label for="schoolPDF">Report card (PDF)</label><input id="schoolPDF" type="file" accept=".pdf,application/pdf" '+(schoolBusy?'disabled':'')+'></div>'+(schoolBusy?'<p role="status">Reading PDF on this device…</p>':'')+(schoolNotice?'<p class="notice" role="status">'+esc(schoolNotice)+'</p>':'')+'<button class="button secondary full" data-action="school-manual" '+(schoolBusy?'disabled':'')+'>Enter report manually</button><p class="hint">The PDF stays on this device. Only the reviewed grades and selected academic details are saved to your private GitHub database. School results are not official IB predicted or final grades.</p></div>';
}
function schoolReview(){
 const d=schoolDraft;
 const grades=SUBJECTS.map(([k,n,l])=>'<div class="field school-grade"><label for="school-'+k+'">'+n+' '+l+'</label><select id="school-'+k+'" name="'+k+'" required><option value="">Select grade</option>'+[1,2,3,4,5,6,7].map(v=>'<option '+(d.grades[k]===v?'selected':'')+' value="'+v+'">'+v+'</option>').join('')+'</select>'+(d.details[k]?'<p class="hint">'+['FA I: '+d.details[k].fa,'CT I: '+d.details[k].ct,'Exam: '+d.details[k].exam,'Consolidated: '+d.details[k].percent+'%'].join(' · ')+'</p>':'')+'</div>').join('');
 const fields=[['tok','TOK grade'],['ee','Extended Essay grade'],['cas','CAS value (as reported)'],['attendance','Attendance (%)']].map(([k,n])=>'<div class="field"><label for="school-'+k+'">'+n+' (optional)</label><input id="school-'+k+'" name="'+k+'" value="'+esc(d.extra[k]||'')+'" maxlength="20"></div>').join('');
 return '<div class="card"><h3>Review school report</h3><p class="hint">Check every value against the original PDF. Only consolidated grades go into the admission tracker. Core points are left unassigned.</p>'+(d.warnings?.length?'<p class="notice">Some grades could not be extracted reliably. Select the correct grades from the report.</p>':'')+'<form id="schoolReportForm"><div class="field"><label for="schoolName">Record name</label><input id="schoolName" name="reportName" required maxlength="100" value="'+esc(d.name)+'"></div><div class="field"><label for="schoolDate">Assessment date</label><input type="date" id="schoolDate" name="reportDate" required value="'+esc(d.date||'')+'"></div>'+grades+'<div class="divider"></div>'+fields+'<p class="hint">School grade total: <strong id="schoolTotal">—</strong></p><button class="button full" type="submit">Save reviewed school report</button><button class="button secondary full" type="button" data-action="school-cancel">Cancel</button></form></div>';
}
function refreshSchoolTotal(){const f=document.getElementById('schoolReportForm'),el=document.getElementById('schoolTotal');if(!f||!el)return;const data=new FormData(f),v=SUBJECTS.map(([k])=>Number(data.get(k)));el.textContent=v.every(validGrade)?v.reduce((a,b)=>a+b,0)+'/42':'Enter six grades'}
async function importSchoolPDF(file){
 if(!file||schoolBusy)return;schoolBusy=true;schoolNotice='';render();
 try{const result=await SchoolReport.read(file);schoolDraft=result;schoolDraft.date=''}
 catch(e){schoolNotice='PDF could not be read. You can enter the report manually. '+e.message}
 finally{schoolBusy=false;if(page==='schoolImport'){render();refreshSchoolTotal()}}
}
async function saveSchoolReport(form){
 if(schoolBusy||!schoolDraft)return;
 const f=new FormData(form),name=String(f.get('reportName')).trim(),date=String(f.get('reportDate')),grades={};
 for(const [k] of SUBJECTS)grades[k]=Number(f.get(k));
 if(!name||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Object.values(grades).every(validGrade)){alert('Check the record name, date and all six grades.');return}
 const draft=schoolDraft,notes=['Source: MyGIIS school report (reviewed by user). School grades only.'];
 for(const [k,n] of SUBJECTS){const x=draft.details[k];if(x){notes.push(n+': FA I '+x.fa+', CT I '+x.ct+', highest '+x.high+', semester individual '+x.exam+', consolidated '+x.percent+'%. PDF grade '+x.grade+'.')}}
 for(const [k,n] of [['tok','TOK'],['ee','Extended Essay'],['cas','CAS (reported)'],['attendance','Attendance (%)']]){const val=String(f.get(k)||'').trim();if(val)notes.push(n+': '+val)}
 // Never replace any existing record, even when the report date matches.
 const duplicate=state.terms.find(t=>t.date===date&&t.kind==='Term'&&SUBJECTS.every(([k])=>t.grades[k]===grades[k]));
 if(duplicate){alert('A term with the same date and six grades already exists. No duplicate was added.');return}
 if(state.terms.some(t=>t.date===date&&t.kind==='Term')&&!confirm('Another term record has this date. Add this report as a separate record without replacing it?'))return;
 const entry={id:uniqueID(),name,date,kind:'Term',grades,core:null,notes:notes.join('\n'),archived:false};
 schoolBusy=true;const submit=form.querySelector('[type="submit"]');submit.disabled=true;
 state.terms.push(entry);
 const ok=await save();
 if(ok&&!draft.fromSnapshot){
  const extra={};for(const k of ['tok','ee','cas','attendance']){const v=String(f.get(k)||'').trim();if(v)extra[k]=v}
  try{await storeSchoolSnapshot(cleanSchoolSnapshot({format:'ibstudy-school-snapshot-v1',observedAt:localDate(),report:{name,assessmentDate:date,grades,details:draft.details,extra}}))}
  catch(e){alert('The term was saved to GitHub, but the school snapshot was not saved: '+e.message+'. Your term record is preserved.')}
 }
 schoolBusy=false;schoolDraft=null;
 if(ok){schoolNotice='';go('terms')}else{schoolNotice='The new term is in memory, but GitHub did not confirm the save. Use Retry save above. Do not re-import.';go('schoolImport')}
}

function formTotal(){let f=document.getElementById('termForm');if(!f)return;let data=new FormData(f),grades={};for(let [k] of SUBJECTS)grades[k]=data.get(k)===''?null:Number(data.get(k));let c=calc({grades,core:data.get('core')===''?null:Number(data.get('core'))});document.getElementById('formTotal').textContent=c.complete?'Six subjects: '+c.total+'/42'+(c.full!==null?' · Overall: '+c.full+'/45':' · Core points not entered'):'Entered '+c.count+'/6 subjects · partial sum '+c.total+' (not an IB total)'}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.action==='check-app-version'){checkAppVersion(true);return}if(b.dataset.action==='apply-app-update'){applyAppVersion(true);return}if(Study.click(b))return;if(page==='study'&&Study.isBusy())return;if(b.dataset.schoolView){archiveSelected=b.dataset.schoolView;archiveParent=page;return go('schoolDetail')}if(b.dataset.schoolReport!==undefined){archiveSelected=b.dataset.schoolReport;archiveReportParent=page;return go('schoolReport')}if(b.dataset.page)return go(b.dataset.page);if(b.dataset.go)return go(b.dataset.go);if(b.dataset.program){programId=b.dataset.program;page='program';menuOpen=false;render();window.scrollTo(0,0);return}if(b.dataset.category){uniCategory=b.dataset.category;uniSearch='';filter='all';render();window.scrollTo(0,0);return}if(b.dataset.manage){uniEdit=b.dataset.manage;render();window.scrollTo(0,0);return}if(b.dataset.shortlist){let id=b.dataset.shortlist;state.applications[id]??={status:'Considering',note:'',deadline:''};state.applications[id].status='Shortlisted';save();render();return}if(b.dataset.edit){page='terms';editId=b.dataset.edit;render();formTotal();window.scrollTo(0,0);return}if(b.dataset.archive){if(confirm('Archive this record? It will be kept in the database but excluded from active progress.')){const t=state.terms.find(x=>x.id===b.dataset.archive);if(t){t.archived=true;save();render()}}return}if(b.dataset.unarchive){const t=state.terms.find(x=>x.id===b.dataset.unarchive);if(t){t.archived=false;save();render()}return}if(b.dataset.recover){recoverGitHub(b.dataset.recover);return}switch(b.dataset.action){case'school-shortcut-receive':receiveSchoolShortcut();break;case'school-shortcut-file':document.getElementById('schoolSyncFile')?.click();break;case'school-shortcut-save':saveShortcutPreview();break;case'school-shortcut-cancel':shortcutPreview=null;shortcutNotice='';render();break;case'school-shortcut-script':copyShortcutScript();break;case'school-refresh':refreshSchoolData(true);break;case'archive-use-report':archiveUseReport();break;case'school-use-report':useSchoolReport();break;case'school-manual':schoolDraft={name:'MyGIIS school report',grades:{},details:{},extra:{},warnings:[],date:''};render();refreshSchoolTotal();break;case'school-cancel':schoolDraft=null;schoolNotice='';render();break;case'refresh-catalog':loadCatalog().then(render);break;case'disconnect':disconnectDevice();break;case'app-back':backAction();break;case'menu':menuOpen=!menuOpen;render();break;case'manager-new':uniEdit='new';render();window.scrollTo(0,0);break;case'manager-cancel':uniEdit=null;render();break;case'new':page='terms';editId='new';render();formTotal();window.scrollTo(0,0);break;case'cancel':editId=null;render();break;case'export':exportBackup();break;case'import':document.getElementById('importFile').click();break;case'retry-save':save();break;case'refresh-recovery':refreshRecovery();break}});
document.addEventListener('submit',async e=>{if(Study.submit(e))return;if(e.target.id==='schoolPasteForm'){e.preventDefault();await receiveSchoolPaste(new FormData(e.target).get('schoolPaste'));return}if(e.target.id==='schoolSnapshotForm'){e.preventDefault();await saveSchoolSnapshot(e.target);return}if(e.target.id==='schoolReportForm'){e.preventDefault();await saveSchoolReport(e.target);return}if(e.target.id==='universityForm'){e.preventDefault();saveUniversity(e.target);return}if(e.target.id!=='termForm')return;e.preventDefault();let f=new FormData(e.target),grades={};for(let[k]of SUBJECTS)grades[k]=f.get(k)===''?null:Number(f.get(k));if(!String(f.get('name')).trim()){alert('Please enter a record name.');return}let t={id:editId==='new'?(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36)):editId,name:String(f.get('name')).trim(),date:f.get('date'),kind:f.get('kind'),grades,core:f.get('core')===''?null:Number(f.get('core')),notes:f.get('notes'),archived:!!state.terms.find(x=>x.id===editId)?.archived};const submit=e.target.querySelector('button[type=submit]');if(submit)submit.disabled=true;state.terms=state.terms.filter(x=>x.id!==t.id);state.terms.push(t);editId=t.id;const ok=await save();if(ok){editId=null;render();window.scrollTo(0,0)}else if(submit)submit.disabled=false});
document.addEventListener('change',async e=>{let x=e.target;if(Study.change(x))return;if(x.id==='schoolSyncFile'){if(x.files?.[0])await receiveSchoolShortcut(x.files[0]);return}if(x.id==='schoolPDF'){await importSchoolPDF(x.files?.[0]);return}if(x.closest('#schoolReportForm')){refreshSchoolTotal();return}if(x.id==='themeMode'){setThemeMode(x.value);return}if(x.closest('#termForm'))formTotal();if(x.id==='assessmentMode'){state.assessmentMode=x.value;save();render();return}if(x.id==='uniFilter'){filter=x.value;render();return}if(x.id==='uniSearch'){uniSearch=x.value;document.getElementById('uniResults').innerHTML=finderResults();return}if(x.dataset.uni){let id=x.dataset.uni;state.applications[id]??={status:'Considering',note:'',deadline:''};state.applications[id][x.dataset.field]=x.value;save();if(x.dataset.field==='status')render();return}if(x.dataset.exam){if(!x.checkValidity()){alert('Enter a valid score.');x.value=state.exams[x.dataset.exam];return}state.exams[x.dataset.exam]=x.value;save();return}if(x.dataset.task){state.prep[x.dataset.task]=x.checked;save();render();return}if(x.dataset.profile){state.profile[x.dataset.profile]=x.value;save();return}if(x.id==='prepNotes'){state.notes=x.value;save();return}if(x.id==='target'){let n=Number(x.value);if(!Number.isInteger(n)||n<24||n>45){alert('Target must be 24–45');x.value=state.target;return}state.target=n;save();return}if(x.id==='coreTarget'){state.coreTarget=Number(x.value);save();return}if(x.id==='importFile'&&x.files[0]){try{let data=JSON.parse(await x.files[0].text());let incoming=validate(data.state??data);if(confirm('Merge backup? Current marks are retained. Changed copies are kept in archived records.')){mergeBackup(incoming,Array.isArray(data.recovery)?data.recovery:[]);if(await save())go('home')}}catch(err){alert('Import failed: '+err.message)}x.value=''}});
document.addEventListener('input',e=>{let x=e.target;if(x.closest('#termForm'))formTotal();if(x.id==='uniSearch'){uniSearch=x.value;document.getElementById('uniResults').innerHTML=finderResults();return}if(x.id==='prepNotes'||(x.tagName==='TEXTAREA'&&x.dataset.uni)){if(x.id==='prepNotes')state.notes=x.value;else{state.applications[x.dataset.uni]??={status:'Considering',note:'',deadline:''};state.applications[x.dataset.uni].note=x.value}unsaved=true;clearTimeout(noteTimer);noteTimer=setTimeout(()=>{noteTimer=null;save()},900);updateSaveStatus()}});
// Only a scoped credential is saved on a trusted device; no student data.
const TOKEN_KEY='IBStudy:github-access-token:v1';
function rememberedToken(){try{const t=localStorage.getItem(TOKEN_KEY);return t&&t.startsWith('github_pat_')?t:''}catch(_){return ''}}
function clearRememberedToken(){try{localStorage.removeItem(TOKEN_KEY);return localStorage.getItem(TOKEN_KEY)===null}catch(_){return false}}
function rememberToken(token,remember){
 if(!remember)return clearRememberedToken();
 try{localStorage.setItem(TOKEN_KEY,token);return localStorage.getItem(TOKEN_KEY)===token}catch(_){return false}
}
function setupHeader(){
 document.body.classList.remove('connected');
 document.getElementById('shell').innerHTML='<div class="header-inner"><div><p class="eyebrow">JAPAN · 2028 ADMISSION</p><h1>IBStudy</h1></div><span class="version">v5.14</span></div>';
}
function setup(message=''){
 setupHeader();
 const remembered=!!rememberedToken();
 document.getElementById('app').innerHTML='<div id="app-update-status"></div><div class="card"><h2>Connect personal GitHub database</h2><p class="muted">All marks and application records are saved directly to your private repository. No local database.</p>'+(message?'<p role="alert" class="notice">'+esc(message)+'</p>':'')+(remembered?'<button class="button full" id="retryRemembered">Retry remembered connection</button><button class="button secondary full" id="forgetRemembered">Forget saved token</button><div class="divider"></div>':'')+'<form id="connectForm"><div class="field"><label for="ghToken">GitHub access token</label><input id="ghToken" type="password" autocomplete="off" spellcheck="false" autocapitalize="off" required></div><label class="remember-device"><input id="rememberDevice" type="checkbox" checked><span><strong>Remember this device</strong><small>Automatically connect next time. Use only on your own trusted device.</small></span></label><button class="button full" type="submit">Connect to GitHub</button></form><p class="hint">Only the token is stored in this browser if you enable Remember this device. It is not encrypted by the app; other scripts on this website origin may access it. No marks are stored here.</p></div><div class="card"><h3>First-time setup</h3><p>1. Create a <strong>private</strong> repository named <strong>IBStudy-Data</strong> in your GitHub account. Initialize it with a README.</p><p><a href="https://github.com/new" target="_blank" rel="noopener noreferrer">Create repository</a></p><p>2. Create a fine-grained token restricted to IBStudy-Data, with Contents: Read and write.</p><p><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">Create access token</a></p><p>3. Paste it above. Existing database records will be loaded automatically; initialization is explicit.</p></div>';
 showAppVersionNotice();document.getElementById('connectForm').addEventListener('submit',e=>{e.preventDefault();const field=document.getElementById('ghToken'),token=field.value.trim(),remember=document.getElementById('rememberDevice').checked;field.value='';connectDevice(token,remember)});
 if(remembered){document.getElementById('retryRemembered').onclick=()=>connectDevice(rememberedToken(),true);document.getElementById('forgetRemembered').onclick=()=>{if(clearRememberedToken())setup('Saved token removed from this device.');else setup('Cannot remove the saved token. Clear the browser site data or revoke it in GitHub.')}};
}
let connecting=false;
async function connectDevice(token,remember){
 if(connecting)return;
 if(!token){setup('Enter your GitHub access token.');return}
 connecting=true;setupHeader();
 document.getElementById('app').innerHTML='<div class="card" role="status"><h2>Connecting to GitHub…</h2><p class="muted">Loading your private database. No data is changed during connection.</p></div>';
 try{
  await loadCatalog();
  const result=await TrackerDB.connect(token);
  // Never save a token before verifying access to the expected private repository.
  if(!rememberToken(token,remember)){
   alert(remember?'This browser could not remember the access token. You can continue for this session.':'The previous saved token could not be removed. Use Settings to forget it or revoke it on GitHub.');
  }
  if(result.missing){
   document.getElementById('app').innerHTML='<div class="card"><h2>Private repository connected</h2><p>No tracker.json exists. Initialize the database only if this is your first setup.</p><button id="initGitHub" class="button full">Create new GitHub database</button><button id="disconnectSetup" class="button secondary full">Disconnect & forget token</button><p class="hint">If you saved marks using an older version, export a backup from that version and merge it after initialization.</p></div>';
   document.getElementById('disconnectSetup').onclick=disconnectDevice;
   document.getElementById('initGitHub').onclick=async function(){this.disabled=true;document.getElementById('disconnectSetup').disabled=true;connecting=true;try{state=validate(await TrackerDB.initialize(defaults()));render();refreshSchoolData(true)}catch(err){TrackerDB.disconnect();setup(err.message)}finally{connecting=false}};
   return;
  }
  state=validate(result.data);page='home';render();refreshSchoolData(true);
 }catch(err){
  TrackerDB.disconnect();
  // Expired/revoked tokens must be replaced. Do not forget on network failure.
  if(err.status===401&&rememberedToken()===token)clearRememberedToken();
  setup(err.message||'GitHub connection failed. Please retry.');
 }finally{connecting=false}
}
function disconnectDevice(){
 if(connecting||pendingSaves||unsaved||noteTimer||schoolWriteBusy||schoolBusy||Study.isBusy()){alert('Wait for your marks to finish saving to GitHub before disconnecting. If necessary, retry the save.');return}
 if(!clearRememberedToken()){alert('The browser could not remove the saved token. Clear site data or revoke the token in GitHub.');return}
 TrackerDB.disconnect();Study.reset();archiveClear();shortcutPreview=null;shortcutNotice='';schoolStore=null;schoolLastLoaded=0;schoolLoadError='';schoolDraft=null;state=defaults();recoveryItems=[];page='home';editId=null;uniEdit=null;menuOpen=false;lastSaved='';saveError='';storageOK=true;saveWarningShown=false;setup('Disconnected. Your records are unchanged in GitHub.');
}

// Public app-version metadata only. The private GitHub database and credentials are never sent to this endpoint.
const APP_VERSION='5.14';
let availableAppVersion='',appVersionChecking=false,appVersionMessage='',appVersionApplying=false;
function isNewerAppVersion(next,current=APP_VERSION){
 if(typeof next!=='string'||!/^\d{1,4}(?:\.\d{1,4}){1,2}$/.test(next))return false;
 const n=next.split('.').map(Number),c=current.split('.').map(Number);
 for(let i=0;i<Math.max(n.length,c.length);i++){const d=(n[i]||0)-(c[i]||0);if(d)return d>0}
 return false;
}
function safeAppUpdate(manual=false){
 if(connecting||pendingSaves||unsaved||noteTimer||schoolWriteBusy||schoolBusy||schoolDraft||Study.isBusy()||editId!==null||uniEdit!==null)return false;
 if(document.visibilityState!=='visible')return false;
 if(document.activeElement?.matches?.('input,textarea,select,[contenteditable]'))return false;
 const connected=document.body.classList.contains('connected');
 if(!connected)return !!document.getElementById('connectForm')&&!document.getElementById('ghToken')?.value;
 if(!['home','studyHub','universityHub'].includes(page)&&!(manual&&page==='settings'))return false;
 return manual||!!rememberedToken();
}
function showAppVersionNotice(){
 const el=document.getElementById('app-update-status');if(!el)return;
 if(availableAppVersion){
  el.innerHTML='<div class="notice" role="status">IBStudy v'+esc(availableAppVersion)+' is available. '+(safeAppUpdate(true)?'<button class="button secondary full" data-action="apply-app-update">Update now</button>':'Save your work and return to Home to update.')+'</div>';
 }else if(appVersionMessage)el.innerHTML='<p class="hint" role="status">'+esc(appVersionMessage)+'</p>';
 else el.innerHTML='';
}
function applyAppVersion(manual=false){
 if(appVersionApplying||!isNewerAppVersion(availableAppVersion)||!safeAppUpdate(manual))return false;
 const url=new URL('./',window.location.href);
 if(!manual&&new URL(window.location.href).searchParams.get('appVersion')===availableAppVersion)return false;
 if(manual&&document.body.classList.contains('connected')&&!rememberedToken()&&!confirm('Your GitHub database is saved. You may need to reconnect after updating because this device does not remember your token. Continue?'))return false;
 url.searchParams.set('appVersion',availableAppVersion);
 if(manual)url.searchParams.set('reload',String(Date.now()));
 appVersionApplying=true;window.location.replace(url.href);return true;
}
async function checkAppVersion(manual=false){
 if(appVersionChecking||appVersionApplying||document.visibilityState!=='visible')return;
 appVersionChecking=true;
 if(manual){appVersionMessage='Checking for updates…';showAppVersionNotice()}
 try{
  const url=new URL('version.json',window.location.href);url.searchParams.set('check',String(Date.now()));
  const r=await fetch(url.href,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
  if(!r.ok)throw Error('Version check unavailable');
  const latest=await r.json();if(typeof latest.version!=='string'||!/^\d{1,4}(?:\.\d{1,4}){1,2}$/.test(latest.version))throw Error('Invalid release version');
  availableAppVersion=isNewerAppVersion(latest.version)?latest.version:'';
  appVersionMessage=manual&&!availableAppVersion?'IBStudy v'+APP_VERSION+' is up to date.':'';
  if(availableAppVersion&&!manual)applyAppVersion(false);
 }catch(_){if(manual)appVersionMessage='Could not check for updates. Try again when connected.'}
 finally{appVersionChecking=false;showAppVersionNotice()}
}
function checkAppUpdateOnReturn(){
 if(document.visibilityState!=='visible')return;
 if(availableAppVersion&&!applyAppVersion(false))showAppVersionNotice();
 checkAppVersion();
}
document.addEventListener('visibilitychange',checkAppUpdateOnReturn);
window.addEventListener('pageshow',checkAppUpdateOnReturn);
window.addEventListener('focus',checkAppUpdateOnReturn);
setInterval(checkAppUpdateOnReturn,60000);

(()=>{const token=rememberedToken();if(token)connectDevice(token,true);else setup()})();
checkAppVersion();
