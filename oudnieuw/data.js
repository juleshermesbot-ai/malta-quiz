// Gedeeld: verbinding met Firebase, en opslag van eigen vragen + media in deze browser
import*as F from './fb.js';
export*from './fb.js';
const lokaal=location.hostname==='localhost',BASIS=lokaal?'http://127.0.0.1:9000':'https://malta-quiz-ed353-default-rtdb.europe-west1.firebasedatabase.app',NS=lokaal?'?ns=demo-default-rtdb':'';
let DB;export const db=()=>DB=DB||F.getDatabase(F.initializeApp({databaseURL:BASIS+NS}));
export const letters=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>'ABCDEFGHJKLMNPRSTUVWXYZ'[x%23]).join('');
// De quizcode (10 letters) is de geheime sleutel van een vragenlijst: vragen, foto's en video's staan online onder quizzen/<code>
export const poets=c=>String(c||'').toUpperCase().replace(/[^A-Z]/g,'');
export const mooi=c=>c.slice(0,5)+' '+c.slice(5);
export function mijnCode(zet){try{if(zet)localStorage.quizcode=zet;const h=poets(location.hash);if(h.length===10){localStorage.quizcode=h;history.replaceState(null,'',location.pathname)}return localStorage.quizcode||''}catch(e){return zet||''}}
export const Q=(c,p)=>F.ref(db(),'quizzen/'+c+(p?'/'+p:''));
export const bestaat=async c=>(await F.get(Q(c,'aan'))).exists();
export const vragenLijst=o=>Object.entries(o||{}).filter(([,v])=>v&&Array.isArray(v.opties)).map(([id,v])=>({ronde:'',uitleg:'',foto:'',emoji:'',...v,vraag:String(v.vraag??''),goed:v.goed|0,tijd:Math.min(120,Math.max(5,+v.tijd||20)),id})).sort((a,b)=>a.ord-b.ord||(a.id<b.id?-1:1));
export const vraagZet=({id,...v})=>[id,JSON.parse(JSON.stringify(v))];
export async function maakQuiz(vragen){const c=letters(10);await F.set(Q(c),{aan:true,vragen:Object.fromEntries(vragen.map((v,i)=>[nieuwId(),{...v,ord:i+1}]))});return c}
// Foto's en video's gaan in stukken van 1 MB de database in (de gratis versie van Firebase heeft geen losse bestandsopslag)
const MB=1048576,wacht=ms=>new Promise(r=>setTimeout(r,ms)),url=(c,p)=>`${BASIS}/quizzen/${c}/${p}.json${NS}`;
async function rij(n,tegelijk,f){let i=0;await Promise.all(Array.from({length:tegelijk},async()=>{while(i<n){const k=i++;for(let t=0;;t++){try{await f(k);break}catch(e){if(t>3||e.stop)throw e;await wacht(700*2**t)}}}}))}
const naar64=b=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=no;r.readAsDataURL(b)});
export async function uploaden(c,blob,type,voort){const id=nieuwId(),n=Math.ceil(blob.size/MB);let k=0;
  await rij(n,3,async i=>{const r=await fetch(url(c,`stuk/${id}/${i}`),{method:'PUT',body:JSON.stringify(await naar64(blob.slice(i*MB,(i+1)*MB)))});if(!r.ok)throw Object.assign(Error('upload '+r.status),{stop:r.status===401});voort(++k/n)});
  await F.set(Q(c,'media/'+id),{type,mime:blob.type||'video/mp4',n,size:blob.size});await mediaZet(id,blob).catch(()=>{});return id}
export async function ophalen(c,id,voort=()=>{}){const b=await mediaGet(id).catch(()=>null);if(b)return b;const m=(await F.get(Q(c,'media/'+id))).val();if(!m)throw Error('weg');const d=[];let k=0;
  await rij(m.n,4,async i=>{const r=await fetch(url(c,`stuk/${id}/${i}`));if(!r.ok)throw Error('ophalen');const t=atob(await r.json()),u=new Uint8Array(t.length);for(let j=0;j<t.length;j++)u[j]=t.charCodeAt(j);d[i]=u;voort(++k/m.n)});
  const uit=new Blob(d,{type:/^(image|video)\//.test(m.mime)?m.mime:'video/mp4'});if(uit.size!==m.size)throw Error('onvolledig');await mediaZet(id,uit).catch(()=>{});return uit}
export const weggooien=(c,id)=>Promise.all([F.remove(Q(c,'media/'+id)),F.remove(Q(c,'stuk/'+id)),mediaWeg(id).catch(()=>{})]);
export const speelt=u=>new Promise(ok=>{const t=document.createElement('video');t.preload='auto';t.muted=true;const k=setTimeout(()=>ok(false),15000),z=w=>{clearTimeout(k);ok(w)};t.onloadeddata=()=>z(t.videoWidth>0);t.onerror=()=>z(false);t.src=u});
export const standaard=()=>fetch('vragen.json').then(r=>r.json());

export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('oudnieuwquiz',1);r.onupgradeneeded=()=>{r.result.createObjectStore('kv');r.result.createObjectStore('media')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
let D;const doe=async(st,m,f)=>{D=D||await open();return new Promise((ok,no)=>{const t=D.transaction(st,m),r=f(t.objectStore(st));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})};
export const mediaGet=id=>doe('media','readonly',s=>s.get(id)),mediaZet=(id,b)=>doe('media','readwrite',s=>s.put(b,id)),mediaWeg=id=>doe('media','readwrite',s=>s.delete(id));
// soort 'getal': spelers typen zelf een getal. antwoord = het goede getal, eenheid = bijvoorbeeld km
export const isGetal=v=>!!v&&v.soort==='getal';
export const metEenheid=(n,v)=>Number(n).toLocaleString('nl-NL')+(v.eenheid?' '+v.eenheid:'');
export const mist=v=>!String(v.vraag||'').trim()?'de vraag is nog leeg':isGetal(v)?(Number.isInteger(v.antwoord)?'':'het goede getal is nog leeg'):v.opties.some(o=>!String(o).trim())?'niet alle antwoorden zijn ingevuld':'';
export const nieuwId=()=>crypto.randomUUID().replace(/-/g,'').slice(0,16);
