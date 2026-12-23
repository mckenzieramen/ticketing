(()=>{'use strict';
const $=id=>document.getElementById(id), key='premiumTicketTracker.v1';
const panel=document.querySelector('.stamp-panel .panel-body'); if(!panel)return;
const section=document.createElement('section');
section.style.cssText='padding:12px;border:1px solid #dbe5ee;border-radius:12px;margin-bottom:14px;background:#f8fafc';
section.innerHTML='<label style="display:block;font-weight:700;margin-bottom:6px" for="owlShareLink">OWL ticket link</label><div style="display:flex;gap:8px;align-items:center"><input id="owlShareLink" autocomplete="off" spellcheck="false" type="password" placeholder="Paste OWL share link" style="flex:1;min-width:0"><button id="owlImportButton" class="primary" type="button" style="white-space:nowrap">Analyze</button></div><p class="helper" style="margin:8px 0 0">Analyzes official OWL timestamps and requests ChatGPT review when configured. Auto-saves when Firebase is ready. Target ≤20s.</p><div id="owlImportResult" role="status" aria-live="polite" style="font-size:13px;margin-top:8px;overflow-wrap:anywhere"></div>';
panel.prepend(section);const review=document.createElement('div');review.style.cssText='font-size:12px;color:#526477;margin-top:6px';section.append(review);
const input=$('owlShareLink'),button=$('owlImportButton'),result=$('owlImportResult');
const ph=iso=>{const d=new Date(Date.parse(iso)+8*3600000);return d.toISOString().slice(0,19).replace('T',' ')};
const utc=iso=>new Date(iso).toISOString().slice(0,19).replace('T',' ')+' UTC';
const read=()=>{const v=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(v))throw Error('Ticket storage unavailable.');return v};
const set=(msg,error=false)=>{result.textContent=msg;result.style.color=error?'#b91c1c':'#155e45'};
let busy=false, pending=null, saving=false;
function linkToken(value){let u;try{u=new URL(value.trim())}catch{throw Error('Paste a valid OWL share link.')}if(u.origin!=='https://owl-api.xtool.com'||u.pathname!=='/xpilot-ai/v1/xpilot/share/ticket'||u.username||u.password)throw Error('Only official OWL ticket share links are accepted.');let t=u.searchParams.get('token');if(!t)throw Error('Link is missing its share token.');return t;}
function validated(data){
 const {ticketNumber,createdAt,assignedAt,answeredAt,pickupSeconds}=data;
 if(!/^\d{1,20}$/.test(ticketNumber)||!Number.isInteger(pickupSeconds)||pickupSeconds<0||!Number.isFinite(Date.parse(createdAt))||!Number.isFinite(Date.parse(assignedAt))||!Number.isFinite(Date.parse(answeredAt))||Date.parse(answeredAt)-Date.parse(assignedAt)!==pickupSeconds*1000)throw Error('Invalid import result.');
 return data;
}
const account=()=>window.FirebaseTicketPersistence?.accountId?.()||null;
const summary=d=>'Ticket #'+d.ticketNumber+' · '+ph(d.createdAt)+' PH · '+d.pickupSeconds+' sec · '+(d.pickupSeconds<=20?'Passed':'Failed')+(d.aiStatus==='reviewed'?' · ChatGPT reviewed':d.aiStatus==='not-configured'?' · Timestamp analysis (ChatGPT not configured)':' · Timestamp analysis');
async function savePending(){
 if(!pending||saving)return;
 const p=pending,d=p.data;
 if(!p.owner){
  set(summary(d)+' · Sign in, then click Analyze to confirm saving to this account.');return;
 }
 if(account()!==p.owner){pending=null;set(summary(d)+' · Account changed; import again to save.',true);return}
 if(!window.FirebaseTicketPersistence?.isReady?.()){set(summary(d)+' · Analyzed. Waiting for Firebase to reconnect; will auto-save.');return}
 saving=true;button.disabled=true;
 try{
  if(read().some(t=>String(t.number)===d.ticketNumber)){pending=null;set(summary(d)+' · Already exists. No duplicate added.');return}
  const fields=['pickupCalcMode','stampTicket','stampStatus','stampedTime','answerTime','manualPickupMinutes','manualPickupSeconds','saveStampBtn'];if(fields.some(id=>!$(id)))throw Error('Ticket form is not ready.');
  $('pickupCalcMode').value='manual';$('pickupCalcMode').dispatchEvent(new Event('change',{bubbles:true}));
  $('stampTicket').value=d.ticketNumber;$('stampStatus').value='Open';$('stampedTime').value=ph(d.createdAt);$('answerTime').value=utc(d.answeredAt);
  $('manualPickupMinutes').value=String(Math.floor(d.pickupSeconds/60));$('manualPickupSeconds').value=String(d.pickupSeconds%60);window.calculatePickup?.();
  $('saveStampBtn').click();
  const saved=read().find(t=>String(t.number)===d.ticketNumber);
  if(!saved||saved.pickupSeconds!==d.pickupSeconds||saved.creation!==ph(d.createdAt))throw Error('Ticket was not saved. Review the populated form and retry.');
  pending=null;set(summary(d)+' · Saved in tracker. Syncing to Firebase…');
  try{const synced=await window.FirebaseTicketPersistence?.retrySave?.();if(synced)set(summary(d)+' · Firebase saved.');else set(summary(d)+' · Saved locally; Firebase sync pending.');}catch{set(summary(d)+' · Saved locally; Firebase sync pending.');}
 }catch(e){set(summary(d)+' · '+String(e?.message||'Save failed.'),true)}
 finally{saving=false;button.disabled=false}
}
async function run(){
 if(busy||saving)return;
 if(!input.value.trim()){
  if(pending&&!pending.owner&&account())pending.owner=account();
  await savePending();return;
 }
 if(pending){set('An analyzed ticket is waiting to be saved. Wait for Firebase or clear it before importing another.',true);return}
 busy=true;button.disabled=true;input.disabled=true;set('Analyzing OWL ticket…');
 const originalOwner=account();
 try{
  const token=linkToken(input.value);
  const requestHeaders={'Content-Type':'application/json'};try{const idToken=await window.FirebaseTicketPersistence?.getIdToken?.();if(idToken&&account()===originalOwner)requestHeaders.Authorization='Bearer '+idToken}catch{};const response=await fetch('/api/owl-ticket-import',{method:'POST',credentials:'same-origin',headers:requestHeaders,body:JSON.stringify({token}),cache:'no-store',signal:AbortSignal.timeout(30000)});
  let data;try{data=await response.json()}catch{throw Error('OWL import service is not available yet. Try manual entry.')}
  if(!response.ok)throw Error(data.error||'Could not import ticket.');
  data=validated(data);input.value='';review.textContent=data.aiStatus==='reviewed'&&typeof data.aiSummary==='string'?data.aiSummary:'';
  pending={data,owner:originalOwner};
  set(summary(data)+' · Analysis complete.');
  await savePending();
 }catch(e){set(e?.name==='TimeoutError'?'OWL request timed out. Try again.':String(e?.message||'Import failed.'),true)}
 finally{busy=false;button.disabled=saving;input.disabled=false}
}
window.addEventListener('kpi-persistence-ready',()=>void savePending());
window.addEventListener('online',()=>void savePending());
window.addEventListener('owl-account-changed',()=>{if(pending?.owner&&account()!==pending.owner){pending=null;set('Pending import cleared because account changed.',true)}});
const clear=document.createElement('button');clear.type='button';clear.textContent='Clear';clear.className='secondary';clear.style.cssText='font-size:11px;margin-top:6px';section.append(clear);
clear.addEventListener('click',()=>{if(busy||saving)return;pending=null;input.value='';review.textContent='';set('')});
button.addEventListener('click',run);input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run()}});
input.addEventListener('paste',()=>setTimeout(run,0));
})();