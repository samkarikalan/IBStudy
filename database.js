/* GitHub is the ONLY persistent store. No browser database for student data.
   Contents API writes use the last retrieved blob SHA, never force overwrite. */
'use strict';
const TrackerDB=(()=>{
  const REPO='samkarikalan/IBStudy-Data', API='https://api.github.com/repos/'+REPO, PATH='tracker.json';
  let token='', branch='', sha=null, current=null, ready=false, queue=Promise.resolve();
  let generation=0;
  const clone=d=>JSON.parse(JSON.stringify(d));
  const encode=d=>{const bytes=new TextEncoder().encode(JSON.stringify(d,null,2)+'\n');let str='';for(const b of bytes)str+=String.fromCharCode(b);return btoa(str)};
  function decode(file){if(file?.type!=='file'||file.encoding!=='base64'||!file.sha||typeof file.content!=='string')throw Error('Invalid GitHub database file. No changes made.');const bytes=Uint8Array.from(atob(file.content.replace(/\s/g,'')),c=>c.charCodeAt(0));const data=JSON.parse(new TextDecoder().decode(bytes));check(data);return data}
  function check(d){if(!d||!Array.isArray(d.terms)||d.terms.some(t=>!t||typeof t.id!=='string')||new Set(d.terms.map(t=>t.id)).size!==d.terms.length)throw Error('Invalid database structure. No changes made.')}
  async function api(suffix='',opts={}){
    if(!token)throw Error('Connect to GitHub first.');
    const response=await fetch(API+suffix,{method:opts.method||'GET',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28',...(opts.body?{'Content-Type':'application/json'}:{})},...(opts.body?{body:JSON.stringify(opts.body)}:{}),cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
    if(!response.ok){const e=Error(({401:'GitHub token expired or invalid.',403:'GitHub denied access or rate limit reached.',404:'Private repository or file not found, or access denied.',409:'GitHub conflict. Another device may have updated the data.',422:'GitHub rejected the write. Data was not overwritten.'})[response.status]||'GitHub request failed ('+response.status+').');e.status=response.status;throw e;}
    return response.json();
  }
  async function verifyPrivate(){const repo=await api();if(repo.private!==true||repo.full_name.toLowerCase()!==REPO.toLowerCase())throw Error('Data repository must be private. No data sent.');if(!repo.default_branch)throw Error('Initialize the private repository with a README first.');if(branch&&branch!==repo.default_branch)throw Error('Repository branch changed. Reconnect before saving.');branch=repo.default_branch;}
  const filePath=ref=>'/contents/'+PATH+'?ref='+encodeURIComponent(ref||branch);
  async function connect(value){ready=false;token=String(value).trim();branch='';sha=null;current=null;generation++;try{if(!token.startsWith('github_pat_'))throw Error('Use a fine-grained GitHub personal access token.');await verifyPrivate();let file;try{file=await api(filePath())}catch(e){if(e.status!==404)throw e;const root=await api('/contents?ref='+encodeURIComponent(branch));if(!Array.isArray(root)||root.some(f=>f.name===PATH))throw Error('Database cannot be read. No changes made.');return {missing:true}}current=decode(file);sha=file.sha;ready=true;return {data:clone(current)}}catch(e){token='';throw e}}
  async function initialize(data){if(!token||ready||sha)throw Error('Database cannot be initialized.');check(data);await verifyPrivate();const result=await api('/contents/'+PATH,{method:'PUT',body:{message:'Initialize personal IB tracker',content:encode(data),branch}});if(!result.content?.sha)throw Error('GitHub did not confirm initialization. Reconnect.');sha=result.content.sha;current=clone(data);ready=true;return clone(current)}
  function save(data){const snapshot=clone(data),g=generation;const job=queue.catch(()=>{}).then(async()=>{
    if(!ready||!sha||g!==generation)throw Error('GitHub database not connected.');check(snapshot);if(current.terms.some(t=>!snapshot.terms.some(n=>n.id===t.id)))throw Error('Save blocked: it would remove an existing marks record.');
    if(JSON.stringify(snapshot)===JSON.stringify(current))return {sha};
    await verifyPrivate();
    const result=await api('/contents/'+PATH,{method:'PUT',body:{message:'Save IB tracker data',content:encode(snapshot),sha,branch}});
    if(!result.content?.sha)throw Error('GitHub did not confirm the save. Reconnect without discarding unsaved edits.');
    sha=result.content.sha;current=snapshot;return {sha};
  });queue=job;return job}
  async function history(){if(!ready)throw Error('Connect before reading history.');await queue.catch(()=>{});const entries=await api('/commits?path='+encodeURIComponent(PATH)+'&sha='+encodeURIComponent(branch)+'&per_page=30');return entries.map(c=>({revision:c.sha,createdAt:c.commit.committer.date,reason:c.commit.message}))}
  async function recover(ref){if(!ready||!/^([0-9a-f]{40})$/.test(ref))throw Error('Invalid recovery reference.');return decode(await api(filePath(ref)))}
  // Separate school snapshot: never modifies tracker.json.
  const SCHOOL_PATH='school.json';
  let schoolSHA=null,schoolReadOK=false,schoolCurrent=null,schoolQueue=Promise.resolve();
  function decodeSchool(file){if(file?.type!=='file'||file.encoding!=='base64'||!file.sha||typeof file.content!=='string')throw Error('Invalid school data file.');return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(file.content.replace(/\s/g,'')),c=>c.charCodeAt(0))))}
  async function schoolRead(){
    if(!ready)throw Error('Connect to GitHub first.');
    await schoolQueue.catch(()=>{});await verifyPrivate();
    let f;try{f=await api('/contents/'+SCHOOL_PATH+'?ref='+encodeURIComponent(branch))}catch(e){
      if(e.status!==404)throw e;
      const root=await api('/contents?ref='+encodeURIComponent(branch));
      if(!Array.isArray(root)||root.some(x=>x.name===SCHOOL_PATH))throw Error('School data could not be read.');
      schoolSHA=null;schoolCurrent=null;schoolReadOK=true;return null;
    }
    const snapshot=decodeSchool(f);
    if(snapshot?.format!=='ibstudy-school-v1'||!Array.isArray(snapshot.snapshots))throw Error('Unknown school data format. Nothing overwritten.');
    schoolSHA=f.sha;schoolCurrent=clone(snapshot);schoolReadOK=true;return clone(snapshot);
  }
  function schoolAppend(snapshot){
    const g=generation,job=schoolQueue.catch(()=>{}).then(async()=>{
      if(!ready||g!==generation||!schoolReadOK)throw Error('Refresh school data first.');
      if(!snapshot||typeof snapshot.id!=='string')throw Error('Invalid school snapshot.');
      if(schoolCurrent?.snapshots.some(x=>x.id===snapshot.id))return clone(schoolCurrent);
      const next={format:'ibstudy-school-v1',snapshots:[...(schoolCurrent?.snapshots||[]),clone(snapshot)]};
      await verifyPrivate();
      const body={message:'Add school academic snapshot',content:encode(next),branch,...(schoolSHA?{sha:schoolSHA}:{})};
      const result=await api('/contents/'+SCHOOL_PATH,{method:'PUT',body});
      if(!result.content?.sha)throw Error('GitHub did not confirm the school save.');
      schoolSHA=result.content.sha;schoolCurrent=clone(next);return clone(next);
    });schoolQueue=job;return job;
  }
  // The raw archive and report files are read-only, separate from tracker.json and school.json.
  async function schoolArchiveRead(){
    if(!ready)throw Error('Connect to GitHub first.');
    const g=generation;await verifyPrivate();
    let f;try{f=await api('/contents/mygiis-raw.json?ref='+encodeURIComponent(branch))}catch(e){
      if(e.status!==404)throw e;
      const root=await api('/contents?ref='+encodeURIComponent(branch));
      if(!Array.isArray(root)||root.some(x=>x.name==='mygiis-raw.json'))throw Error('Archive cannot be read.');
      if(g!==generation||!ready)throw Error('Disconnected.');return null;
    }
    if(g!==generation||!ready)throw Error('Disconnected.');
    const data=decodeSchool(f);
    if(data?.format!=='ibstudy-mygiis-raw-v1'||!Array.isArray(data.sections)||!Array.isArray(data.documents)||!Number.isFinite(Date.parse(data.capturedAt)))throw Error('Unknown school archive format.');
    return {sha:f.sha,data};
  }
  async function schoolReportRead(doc){
    if(!ready)throw Error('Connect to GitHub first.');
    const g=generation;
    if(!doc||!/^reports\/mygiis\/[a-zA-Z0-9._-]+\.pdf$/.test(doc.path)||!/^([a-f0-9]{40})$/.test(doc.gitBlobSha)||!/^([a-f0-9]{64})$/.test(doc.sha256)||!Number.isSafeInteger(doc.bytes)||doc.bytes<5||doc.bytes>20*1024*1024)throw Error('Invalid archived PDF metadata.');
    const f=await api('/git/blobs/'+doc.gitBlobSha);
    if(g!==generation||!ready)throw Error('Disconnected.');
    if(f.sha!==doc.gitBlobSha||f.encoding!=='base64'||typeof f.content!=='string')throw Error('Invalid PDF response.');
    const bytes=Uint8Array.from(atob(f.content.replace(/\s/g,'')),c=>c.charCodeAt(0));
    if(bytes.length!==doc.bytes||new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw Error('Archived PDF size or type mismatch.');
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
    if(digest!==doc.sha256)throw Error('Archived PDF checksum mismatch.');
    if(g!==generation||!ready)throw Error('Disconnected.');
    return new Blob([bytes],{type:'application/pdf'});
  }
  // Study progress lives in a distinct private file. Never modify any marks or school archive.
  const STUDY_PATH='study.json';
  let studySHA=null,studyReadOK=false,studyCurrent=null,studyQueue=Promise.resolve();
  function checkStudy(d){
    const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x), date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);
    const key=x=>typeof x==='string'&&/^[a-z0-9:_-]{1,180}$/i.test(x);
    if(!obj(d)||d.format!=='ibstudy-study-v1'||!Array.isArray(d.terms)||!obj(d.topics)||!(d.japaneseVariant===null||['language-b','ab-initio','language-a-langlit','language-a-lit'].includes(d.japaneseVariant)))throw Error('Unknown study data format. Nothing overwritten.');
    if(d.terms.some(t=>!obj(t)||typeof t.id!=='string'||!t.id||typeof t.label!=='string'||!t.label||!(t.recordId===null||typeof t.recordId==='string')||!(t.date===''||date(t.date))||!obj(t.topics)||Object.values(t.topics).some(a=>!Array.isArray(a)||a.some(k=>!key(k))))||new Set(d.terms.map(t=>t.id)).size!==d.terms.length)throw Error('Invalid study term data. Nothing overwritten.');
    if(d.planner!==undefined){
      const p=d.planner,ids=['bio','chem','math','eng','jpn','bus'];
      if(!obj(p)||typeof p.start!=='string'||!/^((0[6-9]|1[0-7]):[0-5][0-9]|18:00)$/.test(p.start)||!obj(p.logs))throw Error('Invalid study timetable. Nothing overwritten.');
      for(const [k,l] of Object.entries(p.logs)){
        if(!obj(l)||!date(l.date)||!Number.isFinite(Date.parse(l.date+'T00:00:00Z'))||!(k===l.date+':flex'||(ids.includes(l.subject)&&k===l.date+':'+l.subject))||!(l.subject===''||ids.includes(l.subject))||!Number.isInteger(l.minutes)||l.minutes<0||l.minutes>720||typeof l.note!=='string'||l.note.length>1000||typeof l.updatedAt!=='string'||!Number.isFinite(Date.parse(l.updatedAt)))throw Error('Invalid study time record. Nothing overwritten.');
      }
    }
    // Optional flashcard metadata is backward compatible with existing study files.
    const timestamp=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
    const count=x=>Number.isSafeInteger(x)&&x>=0;
    if(d.flashSession!=null){
      const f=d.flashSession;
      if(!obj(f)||!Array.isArray(f.queue)||!f.queue.length||f.queue.some(k=>!key(k)||!k.includes(':pack:'))||new Set(f.queue).size!==f.queue.length||!['forward','reverse'].includes(f.direction)||!['total','finished','again','hard','easy'].every(k=>count(f[k]))||f.queue.length+f.finished!==f.total||f.hard+f.easy!==f.finished)throw Error('Invalid flashcard session. Nothing overwritten.');
    }
    for(const [k,t] of Object.entries(d.topics)){
      if(t?.flashReview!==undefined){
        const f=t.flashReview;
        if(!obj(f)||!['again','hard','easy'].includes(f.rating)||!count(f.interval)||f.interval>90||!count(f.successes)||!count(f.reviews)||f.successes>f.reviews||!timestamp(f.reviewedAt)||!timestamp(f.dueAt)||Date.parse(f.dueAt)<Date.parse(f.reviewedAt))throw Error('Invalid flashcard review data. Nothing overwritten.');
      }
      if(!key(k)||!obj(t)||!['not-started','studying','understood','practiced','exam-ready'].includes(t.status)||!Array.isArray(t.attempts)||typeof t.note!=='string'||
      t.attempts.some(a=>!obj(a)||typeof a.id!=='string'||!date(a.date)||typeof a.recordedAt!=='string'||!Number.isFinite(Date.parse(a.recordedAt))||!Number.isFinite(a.score)||!Number.isFinite(a.max)||a.score<0||a.max<=0||a.score>a.max||!(a.termId===null||typeof a.termId==='string'))||new Set(t.attempts.map(a=>a.id)).size!==t.attempts.length)throw Error('Invalid topic progress. Nothing overwritten.');
    }
  }
  async function studyRead(){
    if(!ready)throw Error('Connect to GitHub first.');
    const g=generation;await studyQueue.catch(()=>{});studyReadOK=false;await verifyPrivate();
    let f;try{f=await api('/contents/'+STUDY_PATH+'?ref='+encodeURIComponent(branch))}catch(e){
      if(e.status!==404)throw e;
      const root=await api('/contents?ref='+encodeURIComponent(branch));
      if(!Array.isArray(root)||root.some(x=>x.name===STUDY_PATH))throw Error('Study data could not be read. No changes made.');
      if(g!==generation||!ready)throw Error('Disconnected.');
      studySHA=null;studyCurrent=null;studyReadOK=true;return null;
    }
    if(g!==generation||!ready)throw Error('Disconnected.');
    const d=decodeSchool(f);checkStudy(d);studySHA=f.sha;studyCurrent=clone(d);studyReadOK=true;return clone(d);
  }
  function studySave(value){
    const snapshot=clone(value),g=generation;
    const job=studyQueue.catch(()=>{}).then(async()=>{
      if(!ready||g!==generation||!studyReadOK)throw Error('Reload study data first.');
      checkStudy(snapshot);
      if(studyCurrent&&(studyCurrent.terms.some(t=>!snapshot.terms.some(n=>n.id===t.id))||Object.entries(studyCurrent.topics).some(([k,t])=>!snapshot.topics[k]||t.attempts.some(a=>!snapshot.topics[k].attempts.some(n=>n.id===a.id)))))throw Error('Save blocked: would remove existing study progress.');
      if(studyCurrent?.planner&&(!snapshot.planner||Object.keys(studyCurrent.planner.logs).some(k=>!Object.hasOwn(snapshot.planner.logs,k))))throw Error('Save blocked: would remove recorded study time.');
      if(studyCurrent&&JSON.stringify(studyCurrent)===JSON.stringify(snapshot))return clone(studyCurrent);
      await verifyPrivate();if(g!==generation||!ready)throw Error('Disconnected.');
      const result=await api('/contents/'+STUDY_PATH,{method:'PUT',body:{message:'Save IB study progress',content:encode(snapshot),branch,...(studySHA?{sha:studySHA}:{})}});
      if(!result.content?.sha)throw Error('GitHub did not confirm study save. Reload before continuing.');
      if(g!==generation||!ready)throw Error('Disconnected.');
      studySHA=result.content.sha;studyCurrent=snapshot;return clone(snapshot);
    });studyQueue=job;return job;
  }
  // Read-only personal textbook links. Never writes to the student database.
  async function textbookReadingsRead(){
    if(!ready)throw Error('Connect to GitHub first.');
    const g=generation;await verifyPrivate();let file;
    try{file=await api('/contents/textbook-readings.json?ref='+encodeURIComponent(branch))}catch(e){if(e.status===404)return null;throw e}
    if(g!==generation||!ready)throw Error('Disconnected.');
    const d=decodeSchool(file);
    if(d?.format!=='ibstudy-textbook-readings-v1'||!d.subjects||typeof d.subjects!=='object')throw Error('Invalid textbook reading index.');
    return d;
  }
  function disconnect(){generation++;ready=false;token="";branch="";sha=null;current=null;queue=Promise.resolve();schoolSHA=null;schoolReadOK=false;schoolCurrent=null;schoolQueue=Promise.resolve();studySHA=null;studyReadOK=false;studyCurrent=null;studyQueue=Promise.resolve()}
  return {connect,initialize,save,history,recover,disconnect,schoolRead,schoolAppend,schoolArchiveRead,schoolReportRead,studyRead,studySave,textbookReadingsRead,repo:REPO};
})();


