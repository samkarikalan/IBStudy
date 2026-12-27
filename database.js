/* Personal IB Tracker database. The browser creates and updates this database
   automatically. No server, API token, or personal data in the Git repository. */
'use strict';
const TrackerDB = (() => {
  const DB_NAME = 'ib-admission-tracker-japan-2028';
  const DB_VERSION = 1;
  const STORE = 'personal';
  const RECORD = 'tracker';
  const LEGACY_KEY = 'ib-admissions-japan-2028-v1';
  let pendingOpen;
  let writeQueue = Promise.resolve();
  function open() {
    if (pendingOpen) return pendingOpen;
    pendingOpen = new Promise((resolve, reject) => {
      if (!globalThis.indexedDB) return reject(Error('IndexedDB is unavailable'));
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {db.close();pendingOpen=undefined;};
        resolve(db);
      };
      request.onerror = () => reject(request.error || Error('Database open failed'));
      request.onblocked = () => reject(Error('Database open blocked by another tab'));
    }).catch(error => {pendingOpen=undefined;throw error;});
    return pendingOpen;
  }
  async function load() {
    const db = await open();
    const value = await new Promise((resolve,reject) => {
      const tx=db.transaction(STORE,'readonly');
      const req=tx.objectStore(STORE).get(RECORD);
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error || Error('Database read failed'));
      tx.onabort=()=>reject(tx.error || Error('Read aborted'));
    });
    if(value!==undefined)return value;
    // Migrate standalone edition only when served from the same browser origin.
    // Otherwise the JSON backup/restore feature can move data between editions.
    let old=null;
    try {old=localStorage.getItem(LEGACY_KEY);} catch (_) {}
    if(old) return JSON.parse(old);
    return null;
  }
  function save(data) {
    // Snapshot immediately so asynchronous writes preserve the intended order.
    const snapshot = JSON.parse(JSON.stringify(data));
    const task = writeQueue.catch(()=>{}).then(async()=>{
      const db=await open();
      await new Promise((resolve,reject)=>{
        const tx=db.transaction(STORE,'readwrite');
        tx.objectStore(STORE).put(snapshot,RECORD);
        tx.oncomplete=()=>resolve();
        tx.onerror=()=>reject(tx.error || Error('Database write failed'));
        tx.onabort=()=>reject(tx.error || Error('Database write aborted'));
      });
    });
    writeQueue=task;
    return task;
  }
  return {load,save};
})();
