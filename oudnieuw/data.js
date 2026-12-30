// Gedeeld: verbinding met Firebase, en opslag van eigen vragen + media in deze browser
import*as F from './fb.js';
export*from './fb.js';
const lokaal=location.hostname==='localhost';
export const db=()=>F.getDatabase(F.initializeApp({databaseURL:lokaal?'http://127.0.0.1:9000?ns=demo-default-rtdb':'https://malta-quiz-ed353-default-rtdb.europe-west1.firebasedatabase.app'}));
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('oudnieuwquiz',1);r.onupgradeneeded=()=>{r.result.createObjectStore('kv');r.result.createObjectStore('media')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
let D;const doe=async(st,m,f)=>{D=D||await open();return new Promise((ok,no)=>{const t=D.transaction(st,m),r=f(t.objectStore(st));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})};
export const mediaGet=id=>doe('media','readonly',s=>s.get(id)),mediaZet=(id,b)=>doe('media','readwrite',s=>s.put(b,id)),mediaWeg=id=>doe('media','readwrite',s=>s.delete(id)),mediaLijst=()=>doe('media','readonly',s=>s.getAllKeys());
export const bewaar=v=>doe('kv','readwrite',s=>s.put(v,'vragen'));
export const standaard=()=>fetch('vragen.json').then(r=>r.json());
export async function laad(){return await doe('kv','readonly',s=>s.get('vragen'))||standaard()}
export const mist=v=>!String(v.vraag||'').trim()?'de vraag is nog leeg':v.opties.some(o=>!String(o).trim())?'niet alle antwoorden zijn ingevuld':'';
export const nieuwId=()=>crypto.randomUUID().replace(/-/g,'').slice(0,16);
