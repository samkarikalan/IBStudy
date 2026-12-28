/*
  Run JavaScript on Web Page (Apple Shortcuts).
  Runs only on the official MyGIIS portal. No credentials are read.
  Returns a school snapshot or the already-open PDF to Shortcuts.
*/
(async () => {
  const send = v => completion(JSON.stringify(v));
  const fail = message => send({format:"ibstudy-shortcut-error-v1",message});
  try {
    if (!["https://www.mygiis.org","https://mygiis.org"].includes(location.origin)) {
      return fail("Open the logged-in MyGIIS parent portal in Safari first.");
    }
    const now = new Date();
    const pad = n => String(n).padStart(2,"0");
    const date = d => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
    // Use only a report already open in the official report viewer.
    const frames = Array.from(document.querySelectorAll("iframe[src],embed[src],object[data]"));
    const urls = frames.map(x => {
      try { return new URL(x.getAttribute("src") || x.getAttribute("data"),location.href); }
      catch (_) { return null; }
    }).filter(x => x && x.origin === location.origin &&
      /^\/modules\/GExam\/ExamResult\/GetResultPDF\//i.test(x.pathname));
    if (urls.length === 1) {
      const response = await fetch(urls[0].href,{credentials:"same-origin",cache:"no-store",redirect:"error"});
      if (!response.ok) return fail("The report could not be downloaded. Open it again after signing in.");
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.length > 8*1024*1024) return fail("Report exceeds 8 MB. Use IBStudy's PDF import instead.");
      if (String.fromCharCode(...bytes.slice(0,5)) !== "%PDF-") return fail("No readable PDF was returned; use the school report download button.");
      let text = "";
      for (let i=0;i<bytes.length;i+=16384) text += String.fromCharCode(...bytes.subarray(i,i+16384));
      return send({format:"ibstudy-school-pdf-v1",pdf:btoa(text)});
    }
    // MyGIIS home uses ul.exam-list > li with three direct span cells.
    // Read only that visible school exam block, never the whole dashboard.
    const clean=x=>String(x||"").replace(/[\u200B-\u200D\uFEFF]/g,"").replace(/\s+/g," ").trim();
    const mon=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
    const days=["sun","mon","tue","wed","thu","fri","sat"];
    const subjects=[
      [/^English.*\bSL$/i,"English SL"],
      [/^Mathematics\s*AA\s*[-–—]?\s*HL$/i,"Mathematics AA HL"],
      [/^Chemistry\s*HL$/i,"Chemistry HL"],
      [/^Biology\s*HL$/i,"Biology HL"],
      [/^Japanese.*\bSL$/i,"Japanese SL"],
      [/^Business\s*Management\s*SL$/i,"Business Management SL"]
    ];
    const found=[];
    const block=document.querySelector(".exam-block");
    if(!block)return fail("Open the MyGIIS home page with Upcoming Exam visible.");
    const title=clean(block.querySelector(".common-content h4")?.innerText);
    for(const row of block.querySelectorAll(".exam-list > li")){
      if(row.classList.contains("heading")||!row.getClientRects().length)continue;
      const cells=Array.from(row.children).filter(e=>e.tagName==="SPAN").map(e=>clean(e.innerText||e.textContent));
      if(cells.length!==3)continue;
      const m=/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})(?:\s*,?\s*(20\d{2}))?$/i.exec(cells[0]);
      const wd=days.indexOf(cells[1].slice(0,3).toLowerCase());
      const subject=subjects.find(([r])=>r.test(cells[2]));
      if(!m||wd<0||!subject)continue;
      const mo=mon.indexOf(m[1].toLowerCase()),day=Number(m[2]);
      const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
      const limit=new Date(now.getFullYear()+1,now.getMonth(),now.getDate(),23,59,59);
      const years=m[3]?[Number(m[3])]:[now.getFullYear(),now.getFullYear()+1];
      const candidates=years.map(y=>new Date(y,mo,day,12)).filter(d=>d.getMonth()===mo&&d.getDate()===day&&d.getDay()===wd&&d>=today&&d<=limit);
      if(candidates.length===1)found.push({date:date(candidates[0]),subject:subject[1]});
    }
    const exams=[...new Map(found.map(x=>[x.date+"|"+x.subject,x])).values()].sort((a,b)=>a.date.localeCompare(b.date));
    if(!exams.length)return fail("MyGIIS schedule not recognized. Check that the exam table is visible and fully loaded.");
    return send({format:"ibstudy-school-snapshot-v1",observedAt:date(now),examTitle:title||"Upcoming school exams",exams});
  } catch (_) {
    return fail("Unable to read the current school page. Reopen the page and try again, or use PDF import.");
  }
})();
