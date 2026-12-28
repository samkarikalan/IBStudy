/* Local PDF extraction. The original report and school credentials are never uploaded. */
'use strict';
const SchoolReport=(()=>{
 const keys=[['bio',/\bbiology\s*hl\b/i],['chem',/\bchemistry\s*hl\b/i],['math',/\bmathematics\s*aa\s*[-–]?\s*hl\b/i],['eng',/\benglish\b.*\bsl\b/i],['jpn',/\bjapanese\b.*\bsl\b/i],['bus',/\bbusiness\s+management\s*sl\b/i]];
 function rowsFromPage(items){
  const rows=[];
  for(const x of items){
   if(!x.str?.trim()||!x.transform)continue;
   const y=x.transform[5], left=x.transform[4];
   let r=rows.find(a=>Math.abs(a.y-y)<2.2);
   if(!r){r={y,items:[]};rows.push(r)}
   r.items.push({left,text:x.str.trim()});
  }
  return rows.sort((a,b)=>b.y-a.y).map(r=>r.items.sort((a,b)=>a.left-b.left).map(a=>a.text).join(' ').replace(/\s+/g,' ').trim());
 }
 function parse(lines){
  const result={name:'',grades:{},details:{},extra:{},warnings:[]};
  const all=lines.join('\n');
  const year=all.match(/(?:ACADEMIC YEAR|SESSION)\s*:?\s*(20\d{2}\s*[-–]\s*20\d{2})/i);
  const sem=all.match(/\bSEM(?:ESTER)?[.\s-]*(II|I|2|1)\b(?:\s|$)/i);
  result.name='MyGIIS '+(sem?'Semester '+(/^(II|2)$/i.test(sem[1])?'II':'I'):'school report')+(year?' · '+year[1].replace(/\s/g,''):'');
  // Recognize the six grade/percentage columns only on a consolidated report table.
  // Refuse ambiguous rows instead of guessing where the grade is located.
  const isTable=/\bConsl\.?\s*%/i.test(all)&&/\bConsl\.?/i.test(all)&&/\bGrade\b/i.test(all)&&/\bFA\s*I\b/i.test(all)&&/\bCT\s*I\b/i.test(all);
  for(const [key,re] of keys){
   const matches=[];
   for(const line of lines){
    const m=line.match(re);if(!m)continue;
    const numbers=line.slice(m.index+m[0].length).trim().match(/\d+(?:\.\d+)?/g)?.map(Number)||[];
    if(isTable&&numbers.length===6&&numbers.slice(0,5).every(v=>Number.isInteger(v)&&v>=1&&v<=7)&&numbers[5]>=0&&numbers[5]<=100){
     const [fa,ct,high,exam,grade,percent]=numbers;
     matches.push({fa,ct,high,exam,grade,percent});
    }
   }
   if(matches.length===1){result.details[key]=matches[0];result.grades[key]=matches[0].grade}
   else result.warnings.push(key);
  }
  for(const [k,re] of [['tok',/Theory of Knowledge\s*:?\s*([A-E])\b/i],['ee',/Extended Essay\s*:?\s*([A-E])\b/i],['cas',/\bCAS\s*:\s*(\d{1,4})\b/i],['attendance',/Attendance\s*\(%\)\s*:?\s*(\d{1,3}(?:\.\d+)?)\b/i]]){const m=all.match(re);if(m)result.extra[k]=m[1]}
  return result;
 }
 async function read(file){
  if(!file||file.size>20*1024*1024)throw Error('Choose a PDF smaller than 20 MB.');
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw Error('Choose a valid PDF report card.');
  const pdfjs=await import('./pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.mjs',location.href).href;
  const task=pdfjs.getDocument({data:bytes,isEvalSupported:false,useWasm:false,disableFontFace:true,stopAtErrors:true});
  try{
   const doc=await task.promise;if(doc.numPages>30)throw Error('Choose a school report of 30 pages or fewer.');
   const lines=[];
   for(let i=1;i<=doc.numPages;i++){const p=await doc.getPage(i);lines.push(...rowsFromPage((await p.getTextContent()).items))}
   return parse(lines);
  }finally{await task.destroy()}
 }
 return {read,parse,rowsFromPage};
})();
