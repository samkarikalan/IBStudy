/*
  Run JavaScript on Web Page (Apple Shortcuts).
  Runs only on the official MyGIIS portal. No credentials are read.
  Returns a school snapshot or the already-open PDF to Shortcuts.
*/
(async () => {
  const send = v => completion(JSON.stringify(v));
  const fail = message => send({format:"ibstudy-shortcut-error-v1",message});
  try {
    if (location.origin !== "https://www.mygiis.org") {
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
    // Read only the visible upcoming-examination section of the signed-in home page.
    const text = (document.body.innerText || "").replace(/\u00a0/g," ");
    const begin = text.search(/\bUPCOMING\s+EXAM(?:INATION)?S?\b/i);
    if (begin < 0) return fail("Open the MyGIIS Home dashboard or a semester PDF result first.");
    let block = text.slice(begin).replace(/^.*?\bUPCOMING\s+EXAM(?:INATION)?S?\b/i,"");
    block = block.split(/\b(?:RESOURCES|DOCUMENTS?|GALLERY|FEES DUE|UPCOMING HOLIDAYS)\b/i)[0].replace(/\s+/g," ").trim();
    const month = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
    const weekday = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
    const subjects = [
      [/^English\s+A\s+Language\s*&\s*Literature\s+SL\b/i,"English SL"],
      [/^English\s+SL\b/i,"English SL"],
      [/^Mathematics\s+AA\s*[-–]?\s*HL\b/i,"Mathematics AA HL"],
      [/^Chemistry\s+HL\b/i,"Chemistry HL"],
      [/^Biology\s+HL\b/i,"Biology HL"],
      [/^Japanese\s+SL\b/i,"Japanese SL"],
      [/^Business\s+Management\s+SL\b/i,"Business Management SL"]
    ];
    const row = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})\s+(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\s+/gi;
    let m, exams = [];
    while ((m=row.exec(block))) {
      const rest=block.slice(row.lastIndex), subject=subjects.find(([r])=>r.test(rest));
      if (!subject) continue;
      const mo=month.indexOf(m[1].toLowerCase()),day=Number(m[2]),w=weekday.indexOf(m[3].toLowerCase());
      const candidates=[now.getFullYear(),now.getFullYear()+1].map(y=>new Date(y,mo,day,12)).filter(d=>d.getMonth()===mo&&d.getDate()===day&&d.getDay()===w&&d>=new Date(now.getFullYear(),now.getMonth(),now.getDate())&&d<=new Date(now.getFullYear()+1,now.getMonth(),now.getDate(),23,59,59));
      if (candidates.length!==1) continue;
      exams.push({date:date(candidates[0]),subject:subject[1]});
    }
    exams=[...new Map(exams.map(x=>[x.date+"|"+x.subject,x])).values()].sort((a,b)=>a.date.localeCompare(b.date));
    if (!exams.length) return fail("No recognized upcoming IB examination rows. Open the school home page with the schedule visible.");
    const title=block.match(/(?:Cyclic\s+Test\s+[IVX\d]+|Semester\s+[IVX\d]+|Mock\s+Examination\s*[IVX\d]*)/i)?.[0] || "Upcoming school exams";
    return send({format:"ibstudy-school-snapshot-v1",observedAt:date(now),examTitle:title,exams});
  } catch (_) {
    return fail("Unable to read the current school page. Reopen the page and try again, or use PDF import.");
  }
})();
