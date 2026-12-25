import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, setPersistence, browserLocalPersistence, browserSessionPersistence, inMemoryPersistence } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { initializeFirestore, doc, setDoc, getDocFromServer, getDocsFromServer, collection, onSnapshot, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const firebaseConfig={apiKey:'AIzaSyBYxjcIbOpjx-gaVnbrkI6n22-FahZL3AM',authDomain:'ticket-tracking-system-6b6d5.firebaseapp.com',projectId:'ticket-tracking-system-6b6d5',storageBucket:'ticket-tracking-system-6b6d5.firebasestorage.app',messagingSenderId:'803970589691',appId:'1:803970589691:web:8d4a7ea0bafd1d301c615e'};
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=initializeFirestore(app,{experimentalForceLongPolling:true});

const style=document.createElement('style');
style.textContent=`.tts-login{position:fixed;inset:0;z-index:2147483647!important;background:#164b79;display:flex;align-items:center;justify-content:center;padding:24px;font-family:Inter,sans-serif}.tts-login.hidden{display:none}.tts-login.tts-checking .tts-card{opacity:1}.tts-login [hidden]{display:none!important}.tts-auth-message{font-size:12px;color:#50645a;line-height:1.6;margin:14px 0}.tts-auth-actions{display:flex;gap:8px;flex-wrap:wrap}.tts-auth-actions button{border:1px solid #d6dfd2;border-radius:8px;background:white;color:#35573b;padding:9px 12px;font-weight:650;cursor:pointer}.tts-submit:disabled{opacity:.65;cursor:wait}.tts-card{width:min(420px,100%);background:#fff;border-radius:18px;padding:34px;box-shadow:0 24px 70px #0004}.tts-brand{display:flex;gap:11px;align-items:center;margin-bottom:25px}.tts-logo{width:40px;height:40px;border-radius:11px;background:#1477e8;color:white;display:grid;place-items:center;font-weight:800;font-size:20px}.tts-brand strong{display:block;color:#123b62;font-size:17px}.tts-brand small{color:#718096}.tts-card h2{margin:0 0 5px;color:#172b4d}.tts-sub{margin:0 0 20px;color:#718096;font-size:12px}.tts-field{display:block;margin:13px 0;font-size:12px;font-weight:700;color:#40546b}.tts-field input{width:100%;box-sizing:border-box;margin-top:7px;padding:12px;border:1px solid #d5dee9;border-radius:8px;outline:none}.tts-field input:focus{border-color:#1477e8;box-shadow:0 0 0 3px #1477e819}.tts-remember{display:flex;align-items:center;gap:8px;margin:4px 0 15px;color:#52677d;font-size:12px;font-weight:650;cursor:pointer;user-select:none}.tts-remember input{width:15px;height:15px;accent-color:#1477e8}.tts-submit{width:100%;padding:12px;border:0;border-radius:8px;background:#1477e8;color:white;font-weight:800;cursor:pointer}.tts-error{display:none;background:#fff1f2;color:#be123c;padding:9px;border-radius:8px;font-size:12px;margin-top:10px}.tts-note{text-align:center;color:#8996a8;font-size:10px;margin:14px 0 0}.tts-logout{border:1px solid #ffffff55;background:#ffffff16;color:white;border-radius:8px;padding:7px 10px;font-weight:700;cursor:pointer;margin-left:8px}.tts-sync{font-size:10px;color:#d9ecff;margin-left:7px;white-space:nowrap}@media(max-width:800px){.tts-sync{display:none}}`;
style.textContent += `
.tts-login.tts-checking{background:#faf8f0!important}
.tts-login.tts-checking .tts-card{background:transparent;box-shadow:none;text-align:center;padding:24px}
.tts-login.tts-checking .tts-brand{justify-content:center;margin-bottom:20px}
.tts-login.tts-checking .tts-brand>div:not(.tts-logo),.tts-login.tts-checking h2,.tts-login.tts-checking .tts-sub,.tts-login.tts-checking .tts-note{display:none!important}
.tts-login.tts-checking:not(.tts-connection-slow) .tts-auth-message{font-size:0;margin:0 auto;width:24px;height:24px;border:2px solid #dedfd4;border-top-color:#315b43;border-radius:50%;animation:ttsSessionSpin .75s linear infinite}
@keyframes ttsSessionSpin{to{transform:rotate(360deg)}}
`;
document.head.appendChild(style);

document.body.insertAdjacentHTML('afterbegin',`<div id="ttsLogin" class="tts-login tts-checking"><div class="tts-card"><div class="tts-brand"><div class="tts-logo">T</div><div><strong>Ticket Tracking System</strong><small>Record · Monitor · Track · Analyze</small></div></div><h2 id="ttsAuthTitle">Welcome back</h2><p class="tts-sub" id="ttsAuthSubtitle">Sign in to access your own Firebase ticket dashboard.</p><div id="ttsAuthProgress" class="tts-auth-message" role="status" aria-live="polite">Restoring your session…</div><div class="tts-auth-actions" id="ttsAuthActions" hidden><button id="ttsAuthRetry" type="button">Retry connection</button><button id="ttsAuthSwitch" type="button">Use a different account</button></div><form id="ttsLoginForm" hidden><label class="tts-field">Email<input id="ttsEmail" type="email" autocomplete="username" required placeholder="Enter your email"></label><label class="tts-field">Password<input id="ttsPassword" type="password" autocomplete="current-password" required placeholder="Enter your password"></label><label class="tts-remember"><input id="ttsRemember" type="checkbox" checked> Remember me on this browser</label><button class="tts-submit" type="submit">Sign In</button><div id="ttsError" class="tts-error" role="alert"></div></form><p class="tts-note">Remember Me keeps only your Firebase session. Your password is never saved by this app.</p></div></div>`);

const headerRight=document.querySelector('.header-right');
if(headerRight){
 const wrap=document.createElement('div');wrap.style.display='flex';wrap.style.alignItems='center';
 wrap.innerHTML='<span id="ttsSync" class="tts-sync"></span><button id="ttsLogout" class="tts-logout" type="button" hidden>Log Out</button>';
 headerRight.appendChild(wrap)
}

const gate=document.getElementById('ttsLogin'),form=document.getElementById('ttsLoginForm'),email=document.getElementById('ttsEmail'),password=document.getElementById('ttsPassword'),remember=document.getElementById('ttsRemember'),errorBox=document.getElementById('ttsError'),logout=document.getElementById('ttsLogout'),sync=document.getElementById('ttsSync');

document.getElementById('ttsAuthBoot')?.remove();
const title=document.getElementById('ttsAuthTitle'),subtitle=document.getElementById('ttsAuthSubtitle'),progress=document.getElementById('ttsAuthProgress'),authActions=document.getElementById('ttsAuthActions'),authRetry=document.getElementById('ttsAuthRetry'),authSwitch=document.getElementById('ttsAuthSwitch');
const rememberKey='tts.rememberSession.v1';
try{remember.checked=localStorage.getItem(rememberKey)!=='0'}catch{}
let gateMode='checking',signingIn=false,loginStalled=false,restoreWatch=0;
const lockedNodes=new Set();
function lockBackground(){document.documentElement.classList.add('tts-auth-locked');for(const dialog of document.querySelectorAll('dialog[open]')){try{dialog.close()}catch{}}for(const node of document.body.children){if(node===gate||node.tagName==='SCRIPT'||node.tagName==='STYLE'||node.inert)continue;node.inert=true;lockedNodes.add(node)}}
function unlockBackground(){document.documentElement.classList.remove('tts-auth-locked');for(const node of lockedNodes)node.inert=false;lockedNodes.clear()}
new MutationObserver(()=>{if(gateMode!=='ready')lockBackground()}).observe(document.body,{childList:true});
function showGate(mode,message=''){
 const previous=gateMode;gateMode=mode;
 if(mode==='ready'){gate.classList.add('hidden');unlockBackground();if(previous!=='ready')window.dispatchEvent(new CustomEvent('ticket-auth-ready'));return}
 lockBackground();gate.classList.remove('hidden','tts-checking');gate.classList.toggle('tts-checking',mode==='checking'||mode==='connecting');
 form.hidden=mode!=='login';progress.hidden=mode==='login';authActions.hidden=true;
 title.textContent=mode==='login'?'Welcome back':mode==='checking'?'Restoring session':'Welcome back';
 subtitle.textContent=mode==='login'?'Sign in to access your ticket dashboard.':mode==='checking'?'Checking your secure session.':'You are signed in. Connecting your ticket workspace.';
 progress.textContent=message||(mode==='checking'?'Checking Firebase…':'Loading your tickets…');
}
showGate('checking');
function scheduleRestoreRecovery(){
 clearTimeout(restoreWatch);
 restoreWatch=setTimeout(()=>{
  if(gateMode!=='checking')return;
  progress.textContent='Still checking your secure session…';
  gate.classList.add('tts-connection-slow');
  authActions.hidden=false;authRetry.textContent='Retry session';authSwitch.hidden=true;
 },30000);
}
scheduleRestoreRecovery();
function authError(e){
 switch(e?.code){
  case 'auth/invalid-credential':case 'auth/wrong-password':case 'auth/user-not-found':return 'Email or password is incorrect. Please try again.';
  case 'auth/invalid-email':return 'Enter a valid email address.';
  case 'auth/too-many-requests':return 'Too many sign-in attempts. Please wait before trying again.';
  case 'auth/network-request-failed':return 'Firebase sign-in request could not connect. Try again, or test in an Incognito window if the error continues.';
  case 'auth/user-disabled':return 'This account is disabled. Contact your administrator.';
  case 'auth/operation-not-allowed':return 'Email/password sign-in is not enabled for this Firebase project.';
  case 'auth/session-storage-unavailable':return 'Browser session storage is unavailable. Allow site storage and try again.';
  case 'auth/unauthorized-domain':return 'This website is not authorized in Firebase Authentication.';
  default:return 'Sign-in failed'+(typeof e?.code==='string'?' ('+e.code+')':'')+'. Please try again.';
 }
}
async function selectPersistence(keep){
 const modes=keep?[browserLocalPersistence,browserSessionPersistence,inMemoryPersistence]:[browserSessionPersistence,inMemoryPersistence];
 for(const mode of modes){try{await setPersistence(auth,mode);return}catch(e){console.warn('Session storage unavailable; trying supported fallback',e?.code)}}
 throw Object.assign(new Error('Session storage unavailable'),{code:'auth/session-storage-unavailable'});
}
const TICKET_KEY='premiumTicketTracker.v1';
const DELETED_KEY='premiumTicketTracker.deletedIds.v1';
const KEYS=[TICKET_KEY,'premiumTicketTracker.attendance.v1','premiumTicketTracker.monthlyArchives.v1','premiumTicketTracker.activeMonth.v1','premiumTicketTracker.periodStart.v1','premiumTicketTracker.kpiEntries.v1',DELETED_KEY];
const OWNER_KEY='premiumTicketTracker.ownerUid.v1',OWNER_EMAIL_KEY='premiumTicketTracker.ownerEmail.v1',PRIMARY_EMAIL='itsclffjnd@gmail.com';
const RECOVERY_KEY='tts.lastVerifiedState.v1';
let accountReady=false, accountUid=null;
function retainVerifiedState(user,state){try{localStorage.setItem(RECOVERY_KEY,JSON.stringify({uid:user.uid,values:sanitizeState(state),savedAt:new Date().toISOString()}))}catch(e){console.warn('Unable to retain verified fallback snapshot',e)}}
function cachedVerifiedState(user){try{const x=JSON.parse(localStorage.getItem(RECOVERY_KEY)||'null');return x?.uid===user.uid&&x.values?sanitizeState(x.values):null}catch{return null}}
function explainFirebaseError(e){return e?.code==='resource-exhausted'?'Firebase quota reached — retrying later':e?.code==='permission-denied'?'Firebase access denied':e?.code==='unavailable'||/offline|unavailable|deadline/i.test(String(e?.message||''))?'Firebase offline — retry when connected':'Firebase connection error'}

function error(msg){errorBox.textContent=msg;errorBox.style.display='block'}
function emptyValue(key){if(key==='premiumTicketTracker.activeMonth.v1'||key==='premiumTicketTracker.periodStart.v1')return '';if(key===DELETED_KEY)return '[]';return key.includes('monthlyArchives')?'{}':'[]'}
function meaningfulRaw(key,raw){if(raw==null)return false;try{const v=JSON.parse(raw);if(Array.isArray(v))return v.length>0;if(v&&typeof v==='object')return Object.keys(v).length>0;return Boolean(v)}catch{return key==='premiumTicketTracker.activeMonth.v1'?false:String(raw).trim()!==''}}
function parseArray(raw){try{const v=JSON.parse(raw||'[]');return Array.isArray(v)?v:[]}catch{return[]}}
function deletedSet(state){return new Set(parseArray(state?.[DELETED_KEY]??localStorage.getItem(DELETED_KEY)).map(String))}
function sanitizeState(state){
 const out={};
 for(const k of KEYS)out[k]=state?.[k]??emptyValue(k);
 const deleted=deletedSet(out);
 const tickets=parseArray(out[TICKET_KEY]).filter(t=>!deleted.has(String(t?.id??'')));
 out[TICKET_KEY]=JSON.stringify(tickets);
 out[DELETED_KEY]=JSON.stringify([...deleted]);
 return out
}
function localState(){const out={};for(const k of KEYS)out[k]=localStorage.getItem(k)??emptyValue(k);return sanitizeState(out)}
function hasStateData(state){return KEYS.some(k=>k!==DELETED_KEY&&meaningfulRaw(k,state?.[k]))}
function notifyDashboard(user,reason='firebase-sync'){window.dispatchEvent(new CustomEvent('ticket-live-sync',{detail:{reason}}));try{sessionStorage.setItem('tts.firebaseHydrated.'+user.uid,'1')}catch{}}
const stateRef=user=>doc(db,'users',user.uid,'data','appState');

let hydrating=false,saving=false,unsubscribe=null,lastSerialized='',pendingState=null,saveAgain=false,saveTimer=0,writeRetryTimer=0,writeRetryDelay=3000;
function serialize(state){const clean=sanitizeState(state);return JSON.stringify(KEYS.map(k=>[k,clean[k]??emptyValue(k)]))}
function applyCache(user,state){
 const localDeleted=localStorage.getItem(OWNER_KEY)===user.uid?deletedSet(localState()):new Set();
 const cloudDeleted=deletedSet(state);
 const mergedDeleted=new Set([...localDeleted,...cloudDeleted]);
 const merged={...state,[DELETED_KEY]:JSON.stringify([...mergedDeleted])};
 const clean=sanitizeState(merged);
 const serialized=serialize(clean);
 if(serialized===lastSerialized&&localStorage.getItem(OWNER_KEY)===user.uid)return;
 hydrating=true;
 try{
  for(const k of KEYS){const next=clean[k]??emptyValue(k);if(localStorage.getItem(k)!==next)localStorage.setItem(k,next)}
  localStorage.setItem(OWNER_KEY,user.uid);
  localStorage.setItem(OWNER_EMAIL_KEY,(user.email||'').toLowerCase());
  lastSerialized=serialized
 }finally{hydrating=false}
 retainVerifiedState(user,clean)
 notifyDashboard(user,'firebase-hydrate')
}
async function legacyCloudState(user){const snap=await getDocsFromServer(collection(db,'users',user.uid,'localBackup')),out={};snap.forEach(d=>{const x=d.data();if(x?.key)out[x.key]=x.raw});return out}
function reportSave(phase,state){
 let archivedAt='';
 try{archivedAt=Object.values(JSON.parse(state['premiumTicketTracker.monthlyArchives.v1']||'{}')).map(archive=>archive?.archivedAt||'').sort().at(-1)||''}catch{}
 window.dispatchEvent(new CustomEvent('ticket-cloud-save',{detail:{phase,tickets:parseArray(state[TICKET_KEY]),archivedAt}}));
}
async function saveState(user,state=localState()){
 if(!user||hydrating||!accountReady||accountUid!==user.uid)return false;
 const clean=sanitizeState(state),serialized=serialize(clean);
 if(serialized===lastSerialized){if(sync)sync.textContent='Firebase saved ✓';reportSave('saved',clean);return true}
 saving=true;if(sync)sync.textContent='Saving…';reportSave('saving',clean);
 try{
  await setDoc(stateRef(user),{values:clean,ownerUid:user.uid,ownerEmail:user.email||null,updatedAt:serverTimestamp(),schemaVersion:13},{merge:false});
  lastSerialized=serialized;if(sync)sync.textContent='Firebase saved ✓';
  retainVerifiedState(user,clean);reportSave('saved',clean);window.dispatchEvent(new CustomEvent('firebase-data-saved'));return true
 }catch(error){reportSave('error',clean);throw error}finally{saving=false}
}
function scheduleWriteRetry(user,error){
 clearTimeout(writeRetryTimer);
 if(error?.code==='permission-denied'||auth.currentUser?.uid!==user.uid)return;
 writeRetryTimer=setTimeout(()=>{writeRetryTimer=0;if(auth.currentUser?.uid===user.uid&&accountReady)void flushSave(user)},writeRetryDelay);
 writeRetryDelay=Math.min(writeRetryDelay*2,120000);
}
async function flushSave(user){
 if(!user||hydrating||!accountReady||accountUid!==user.uid)return false;
 pendingState=localState();if(saving){saveAgain=true;return false}
 clearTimeout(writeRetryTimer);writeRetryTimer=0;
 do{
  saveAgain=false;const state=pendingState;pendingState=null;
  try{if(!await saveState(user,state))return false;writeRetryDelay=3000}
  catch(e){if(auth.currentUser?.uid!==user.uid)return false;pendingState=localState();if(sync)sync.textContent=explainFirebaseError(e);scheduleWriteRetry(user,e);return false}
  if(pendingState)saveAgain=true;
 }while(saveAgain&&auth.currentUser?.uid===user.uid);
 return true;
}
function queueSave(user){if(!user||!accountReady||accountUid!==user.uid)return;clearTimeout(saveTimer);saveTimer=setTimeout(()=>{saveTimer=0;if(!auth.currentUser||auth.currentUser.uid!==user.uid||!accountReady)return;pendingState=localState();void flushSave(user)},120)}
async function migrateIfNeeded(user){
 const canonical=await getDocFromServer(stateRef(user));
 if(canonical.exists()){
  const state=canonical.data()?.values||{};
  if(auth.currentUser?.uid!==user.uid)throw Error('Account changed');
  applyCache(user,state);
  const clean=localState();
  lastSerialized=serialize(clean);
  return clean
 }
 const legacy=await legacyCloudState(user);const mail=(user.email||'').toLowerCase();let seed=legacy;
 if(!hasStateData(seed)){const verified=cachedVerifiedState(user);if(verified&&hasStateData(verified))seed=verified}
 if(!hasStateData(seed)&&mail===PRIMARY_EMAIL&&localStorage.getItem(OWNER_KEY)===user.uid){const local=localState();if(hasStateData(local))seed=local}
 if(!hasStateData(seed)){
  // Do not create an empty cloud record during transient disconnections or account checks.
  // A brand-new account can still initialize an empty state after successful cloud reads.
  seed=Object.fromEntries(KEYS.map(k=>[k,emptyValue(k)]));
 }
 seed=sanitizeState(seed);
 if(auth.currentUser?.uid!==user.uid)throw Error('Account changed');
 await setDoc(stateRef(user),{values:seed,ownerUid:user.uid,ownerEmail:user.email||null,updatedAt:serverTimestamp(),schemaVersion:13},{merge:false});
 await setDoc(doc(db,'users',user.uid),{email:user.email||null,lastSyncAt:serverTimestamp(),migrationVersion:13,storageMode:'firestore-direct'},{merge:true});
 if(auth.currentUser?.uid!==user.uid)throw Error('Account changed');
 applyCache(user,seed);return seed
}
async function loadAccount(user){
 if(auth.currentUser?.uid!==user.uid)return;
 accountReady=false;
 if(gateMode!=='ready')window.TicketRecordsLoading?.start();
 if(sync)sync.textContent='Loading Firebase…';
 await migrateIfNeeded(user);
 if(auth.currentUser?.uid!==user.uid)return;
 accountUid=user.uid;accountReady=true;
 if(unsubscribe)unsubscribe();
 unsubscribe=onSnapshot(stateRef(user),snap=>{
  if(snap.metadata.fromCache||!snap.exists()||!auth.currentUser||auth.currentUser.uid!==user.uid)return;
  const state=snap.data()?.values||{};
  const cloudDeleted=deletedSet(state),localDeleted=deletedSet(localState());
  const mergedDeleted=new Set([...cloudDeleted,...localDeleted]);
  const clean=sanitizeState({...state,[DELETED_KEY]:JSON.stringify([...mergedDeleted])});
  const serialized=serialize(clean);
  // A snapshot from before the debounced/in-flight edit must not replace it.
  if(saveTimer||saving||pendingState||saveAgain)return;
  if(serialized===lastSerialized)return;
  applyCache(user,clean);
  if(sync)sync.textContent='Firebase live ✓'
 },e=>{console.error('Firebase realtime sync failed',e);if(sync)sync.textContent=explainFirebaseError(e)});
 if(sync)sync.textContent='Firebase live ✓';
 window.TicketRecordsLoading?.ready();
 showGate('ready');
 window.dispatchEvent(new CustomEvent('kpi-persistence-ready'));
}

async function permanentlyDeleteTicket(id){
 const user=auth.currentUser;if(!user||!id||!accountReady||accountUid!==user.uid)return false;
 id=String(id);
 const state=localState();
 const deleted=deletedSet(state);deleted.add(id);
 state[DELETED_KEY]=JSON.stringify([...deleted]);
 state[TICKET_KEY]=JSON.stringify(parseArray(state[TICKET_KEY]).filter(t=>String(t?.id??'')!==id));
 const clean=sanitizeState(state);
 hydrating=true;
 try{for(const k of [TICKET_KEY,DELETED_KEY])localStorage.setItem(k,clean[k])}finally{hydrating=false}
 lastSerialized='';
 try{await saveState(user,clean)}catch(e){console.warn('Deletion not yet synced; retained local state for retry',e);throw e}
 notifyDashboard(user,'firebase-ticket-delete');
 return true
}
window.FirebaseTicketPersistence={retrySave:()=>flushSave(auth.currentUser),deleteTicket:permanentlyDeleteTicket,deletedIds:()=>[...deletedSet(localState())],isReady:()=>accountReady&&accountUid===auth.currentUser?.uid,accountId:()=>auth.currentUser?.uid||null,getIdToken:()=>auth.currentUser?.getIdToken()||Promise.resolve(null)};

const original=Storage.prototype.setItem;
Storage.prototype.setItem=function(k,v){
 let next=v;
 if(this===localStorage&&String(k)===TICKET_KEY){
  const d=deletedSet(localState());
  next=JSON.stringify(parseArray(v).filter(t=>!d.has(String(t?.id??''))))
 }
 original.call(this,k,next);
 if(hydrating||this!==localStorage||!KEYS.includes(String(k))||!auth.currentUser||localStorage.getItem(OWNER_KEY)!==auth.currentUser.uid)return;
 queueSave(auth.currentUser)
};

window.addEventListener('ticket-record-deleted',e=>{
 const id=String(e.detail?.id??'');if(!id||!auth.currentUser)return;
 void permanentlyDeleteTicket(id).catch(err=>{console.error('Permanent ticket deletion failed',err);if(sync)sync.textContent='Delete sync retry needed'})
});

form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(loginStalled){location.reload();return}
 if(signingIn||gateMode!=='login')return;
 errorBox.style.display='none';const btn=form.querySelector('button');
 const address=email.value.trim(),secret=password.value,keep=remember.checked;
 signingIn=true;btn.disabled=true;btn.textContent='Preparing session…';
 // Firebase owns the request; don't launch a competing sign-in while it is unresolved.
 const watchdog=setTimeout(()=>{if(signingIn&&gateMode==='login'){
  loginStalled=true;btn.disabled=false;btn.textContent='Reload & retry';error('Firebase is taking too long to respond. Reload to retry securely.');
 }},25000);
 try{
  await selectPersistence(keep);
  try{localStorage.setItem(rememberKey,keep?'1':'0')}catch{}
  if(loginStalled)throw Object.assign(new Error('Session preparation timed out'),{code:'auth/network-request-failed'});
  btn.textContent='Signing in…';
  try{await signInWithEmailAndPassword(auth,address,secret)}
  catch(e){
   if(e?.code!=='auth/network-request-failed'||auth.currentUser||loginStalled||!navigator.onLine)throw e;
   btn.textContent='Reconnecting…';await new Promise(resolve=>setTimeout(resolve,1200));
   if(loginStalled)throw e;
   await signInWithEmailAndPassword(auth,address,secret);
  }
  password.value='';email.value='';errorBox.style.display='none';
 }catch(e){console.warn('Firebase sign-in failed',e?.code);if(gateMode==='login')error(authError(e))}
 finally{clearTimeout(watchdog);signingIn=false;loginStalled=false;btn.disabled=false;btn.textContent='Sign In'}
});
async function requestLogout(){
 clearTimeout(saveTimer);
 try{if(accountReady&&auth.currentUser)await flushSave(auth.currentUser)}catch(e){console.warn('Could not finish sync before sign-out',e)}
 try{await signOut(auth)}catch(e){if(gateMode==='connecting')progress.textContent='Could not sign out. Try again.';else if(sync)sync.textContent='Sign-out failed — try again.'}
}
logout?.addEventListener('click',requestLogout);
authSwitch.addEventListener('click',requestLogout);
let retryTimer=0,loadingAccount=false,retryDelay=2000;
function retryAccount(user){
 if(!user||auth.currentUser?.uid!==user.uid||loadingAccount||accountReady)return;
 clearTimeout(retryTimer);loadingAccount=true;
 authSwitch.hidden=false;authRetry.textContent='Retry connection';
 const loadWatch=setTimeout(()=>{if(loadingAccount&&gateMode==='connecting'&&auth.currentUser?.uid===user.uid){progress.textContent='Still connecting securely to your workspace…';authActions.hidden=false;authRetry.textContent='Reload workspace'}},15000);
 const verified=cachedVerifiedState(user);
 if(verified && localStorage.getItem(OWNER_KEY)===user.uid){
  applyCache(user,verified);
  showGate('ready');
  if(sync)sync.textContent='Syncing Firebase…';
 }else if(gateMode!=='ready'){
 const verified=cachedVerifiedState(user);
 if(verified&&localStorage.getItem(OWNER_KEY)===user.uid){
  // Only reveal data belonging to the authenticated account. Keep cloud writes disabled until hydration succeeds.
  applyCache(user,verified);
  showGate('ready');
  window.TicketRecordsLoading?.ready();
  if(sync)sync.textContent='Connecting to Firebase…';
 }else showGate('connecting','Loading your tickets…');
}
 loadAccount(user).then(()=>{retryDelay=2000}).catch(e=>{
  if(auth.currentUser?.uid!==user.uid)return;
  if(gateMode!=='ready')window.TicketRecordsLoading?.fail();console.error('Firebase account load failed',e);const reason=explainFirebaseError(e);
  if(sync)sync.textContent=reason;
  if(gateMode!=='ready')if(gateMode!=='ready')showGate('connecting',reason+'. Retrying automatically…');
  retryTimer=setTimeout(()=>retryAccount(user),retryDelay);retryDelay=Math.min(retryDelay*2,30000);
 }).finally(()=>{clearTimeout(loadWatch);loadingAccount=false;authRetry.textContent='Retry connection';if(auth.currentUser&&auth.currentUser.uid!==user.uid)retryAccount(auth.currentUser)})
}
authRetry.addEventListener('click',()=>{if(gateMode==='checking'||loadingAccount){location.reload();return}retryAccount(auth.currentUser)});
window.addEventListener('online',()=>{if(accountReady&&auth.currentUser&&pendingState)void flushSave(auth.currentUser);else retryAccount(auth.currentUser)});
onAuthStateChanged(auth,user=>{
 clearTimeout(restoreWatch);authSwitch.hidden=false;authRetry.textContent='Retry connection';
 const next=user?.uid||null;
 if(!user||accountUid!==next){clearTimeout(writeRetryTimer);writeRetryTimer=0;writeRetryDelay=3000;clearTimeout(saveTimer);pendingState=null;saveAgain=false;accountReady=false;accountUid=null;lastSerialized='';if(unsubscribe){unsubscribe();unsubscribe=null}}
 window.dispatchEvent(new CustomEvent('owl-account-changed'));
 clearTimeout(retryTimer);retryDelay=2000;
 if(!user){accountReady=false;accountUid=null;if(logout)logout.hidden=true;if(sync)sync.textContent='';showGate('login');return}
 if(logout)logout.hidden=false;
 const profile=document.querySelector('.profile strong');if(profile)profile.textContent=user.email||'User';
 if(accountReady&&accountUid===user.uid){showGate('ready');return}
 retryAccount(user);
},e=>{clearTimeout(restoreWatch);console.warn('Authentication session restore failed',e?.code);showGate('login');error(authError(e))});
