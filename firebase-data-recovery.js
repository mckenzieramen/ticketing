import {getApps,getApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {getFirestore,doc,getDoc,getDocs,collection} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
const KEY='premiumTicketTracker.v1';
const parse=v=>{try{const x=typeof v==='string'?JSON.parse(v):v;return Array.isArray(x)?x:[]}catch{return[]}};
const mergeTickets=(a,b)=>{const out=[],seen=new Set();for(const t of [...a,...b]){if(!t||typeof t!=='object')continue;const k=String(t.id||t.number||JSON.stringify(t));if(seen.has(k))continue;seen.add(k);out.push(t)}return out};
async function recover(user){
 const app=getApps().length?getApp():null;if(!app)return;
 const db=getFirestore(app),ref=doc(db,'users',user.uid,'data','appState');
 const canonicalSnap=await getDoc(ref),canonical=canonicalSnap.exists()?(canonicalSnap.data()?.values||{}):{};
 const current=parse(canonical[KEY]);
 let legacy={};try{const snap=await getDocs(collection(db,'users',user.uid,'localBackup'));snap.forEach(d=>{const x=d.data();if(x?.key)legacy[x.key]=x.raw})}catch(e){console.warn('Legacy recovery read unavailable',e)}
 const old=parse(legacy[KEY]);
 const deleted=(()=>{try{return new Set(JSON.parse(canonical['premiumTicketTracker.deletedIds.v1']||'[]').map(String))}catch{return new Set()}})();
 const recovered=mergeTickets(current,old).filter(t=>!deleted.has(String(t?.id??'')));
 if(recovered.length>current.length){
   console.warn(`Found ${recovered.length-current.length} tickets in legacy backup not in current records. Automatic overwrite disabled; review before restoring.`);
   window.dispatchEvent(new CustomEvent('ticket-recovery-available',{detail:{count:recovered.length-current.length}}));
 }
}
const auth=()=>{try{return getAuth(getApp())}catch{return null}};
let activeUid=null;const start=()=>{const a=auth();if(!a)return setTimeout(start,200);onAuthStateChanged(a,u=>{if(!u){activeUid=null;return}if(activeUid===u.uid)return;activeUid=u.uid;recover(u).catch(e=>{activeUid=null;console.warn('Firebase recovery deferred until connection is available',e)})})};start();
