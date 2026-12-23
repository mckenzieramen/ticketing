(()=>{'use strict';
const $=id=>document.getElementById(id), key='premiumTicketTracker.v1';
const panel=document.querySelector('.stamp-panel .panel-body'); if(!panel)return;
const section=document.createElement('section');
section.style.cssText='padding:12px;border:1px solid #dbe5ee;border-radius:12px;margin-bottom:14px;background:#f8fafc';
section.innerHTML='<label style="display:block;font-weight:700;margin-bottom:6px" for="owlShareLink">OWL ticket link</label><div style="display:flex;gap:8px;align-items:center"><input id="owlShareLink" autocomplete="off" spellcheck="false" type="password" placeholder="Paste OWL share link" style="flex:1;min-width:0"><button id="owlImportButton" class="primary" type="button" style="white-space:nowrap">Import</button></div><p class="helper" style="margin:8px 0 0">Auto-saves ticket number, original PH creation time and agent pickup (target ≤20s). Existing tickets are not overwritten.</p><div id="owlImportResult" role="status" aria-live="polite" style="font-size:13px;margin-top:8px;overflow-wrap:anywhere"></div>';
panel.prepend(section);
const input=$('owlShareLink'),button=$('owlImportButton'),result=$('owlImportResult');
const ph=iso=>{const d=new Date(Date.parse(iso)+8*3600000);return d.toISOString().slice(0,19).replace('T',' ')};
const utc=iso=>new Date(iso).toISOString().slice(0,19).replace('T',' ')+' UTC';
const read=()=>{const v=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(v))throw Error('Ticket storage unavailable.');return v};
const set=(msg,error=false)=>{result.textContent=msg;result.style.color=error?'#b91c1c':'#155e45'};
let busy=false;
function linkToken(value){let u;try{u=new URL(value.trim())}catch{throw Error('Paste a valid OWL share link.')}if(u.origin!=='https://owl-api.xtool.com'||u.pathname!=='/xpilot-ai/v1/xpilot/share/ticket'||u.username||u.password)throw Error('Only official OWL ticket share links are accepted.');let t=u.searchParams.get('token');if(!t)throw Error('Link is missing its share token.');return t;}
async function run(){
 if(busy||!input.value.trim())return;
 busy=true;button.disabled=true;input.disabled=true;set('Checking OWL ticket…');
 try{
  if(!window.FirebaseTicketPersistence?.isReady?.())throw Error('Wait for your signed-in ticket workspace to finish loading, then retry.');
  const token=linkToken(input.value);input.value='';
  const response=await fetch('/api/owl-ticket-import',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),cache:'no-store',signal:AbortSignal.timeout(18000)});
  let data;try{data=await response.json()}catch{throw Error('OWL import service is not available yet. Try manual entry.')}
  if(!response.ok)throw Error(data.error||'Could not import ticket.');
  const {ticketNumber,createdAt,assignedAt,answeredAt,pickupSeconds}=data;
  if(!/^\d{1,20}$/.test(ticketNumber)||!Number.isInteger(pickupSeconds)||pickupSeconds<0||!Number.isFinite(Date.parse(createdAt))||!Number.isFinite(Date.parse(assignedAt))||!Number.isFinite(Date.parse(answeredAt))||Date.parse(answeredAt)-Date.parse(assignedAt)!==pickupSeconds*1000)throw Error('Invalid import result.');
  if(!window.FirebaseTicketPersistence?.isReady?.())throw Error('Workspace connection changed. Please retry.');
  if(read().some(t=>String(t.number)===ticketNumber)){set('Ticket #'+ticketNumber+' already exists. No duplicate added.',true);return}
  const fields=['pickupCalcMode','stampTicket','stampStatus','stampedTime','answerTime','manualPickupMinutes','manualPickupSeconds','saveStampBtn'];if(fields.some(id=>!$(id)))throw Error('Ticket form is not ready.');
  $('pickupCalcMode').value='manual';$('pickupCalcMode').dispatchEvent(new Event('change',{bubbles:true}));
  $('stampTicket').value=ticketNumber;$('stampStatus').value='Open';$('stampedTime').value=ph(createdAt);$('answerTime').value=utc(answeredAt);
  $('manualPickupMinutes').value=String(Math.floor(pickupSeconds/60));$('manualPickupSeconds').value=String(pickupSeconds%60);window.calculatePickup?.();
  $('saveStampBtn').click();
  const saved=read().find(t=>String(t.number)===ticketNumber);
  if(!saved||saved.pickupSeconds!==pickupSeconds||saved.creation!==ph(createdAt))throw Error('Ticket was not saved. Review the populated form before retrying.');
  set('Ticket #'+ticketNumber+' · '+ph(createdAt)+' PH · '+pickupSeconds+' sec · '+(pickupSeconds<=20?'Passed':'Failed')+' · Saved in tracker (cloud sync follows).');
 }catch(e){set(e?.name==='TimeoutError'?'OWL request timed out. Try again.':String(e?.message||'Import failed.'),true)}
 finally{busy=false;button.disabled=false;input.disabled=false}
}
button.addEventListener('click',run);input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run()}});
input.addEventListener('paste',()=>setTimeout(run,0));
})();