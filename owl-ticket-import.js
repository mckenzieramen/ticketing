(()=>{'use strict';
const $=id=>document.getElementById(id), key='premiumTicketTracker.v1';
const panel=document.querySelector('.stamp-panel .panel-body'); if(!panel)return;
const section=document.createElement('section');
section.className='owl-smart';
const css=document.createElement('style');css.textContent=`
.owl-smart{border:1px solid #dce4da;border-radius:12px;background:#fff;padding:12px;margin-bottom:10px;color:#24392e;min-width:0}
.owl-smart [hidden]{display:none!important}.owl-smart .owl-row,.owl-smart .owl-result-head,.owl-smart .owl-bottom{display:flex;align-items:center;gap:8px}.owl-smart .owl-result-head,.owl-smart .owl-bottom{justify-content:space-between}
.owl-smart #owlShareLink{flex:1;min-width:0;width:100%;height:39px;margin:0;border:1px solid #d5ddd4;background:white;border-radius:8px;padding:0 10px;font-size:12px;color:#24392e}.owl-smart #owlShareLink:focus{outline:none;border-color:#649776;box-shadow:0 0 0 3px #49895d20}.owl-smart #owlImportButton{height:39px;flex:none;border:0;border-radius:8px;color:white;background:#245b41;font-size:12px;font-weight:700;padding:0 13px;white-space:nowrap}.owl-smart #owlImportButton:disabled{opacity:.6;cursor:wait}
.owl-smart .owl-detail{margin-top:10px;padding:10px;border-radius:9px;background:#f5f8f4;border:1px solid #e3eae0}.owl-smart .owl-ticket{font-size:12px;font-weight:750}.owl-smart .owl-outcome{font-size:10px;font-weight:700;color:#245b41}.owl-smart .owl-outcome[data-tone=bad],.owl-smart .owl-seconds[data-tone=bad],.owl-smart .owl-score[data-tone=bad]{color:#a83535}.owl-smart .owl-outcome[data-tone=neutral]{color:#677c88}.owl-smart .owl-score[data-tone=warn]{color:#916b28}
.owl-smart .owl-metrics{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:9px}.owl-smart .owl-metrics>div+div{border-left:1px solid #dce4da;padding-left:12px}.owl-smart .owl-metrics small{display:block;font-size:10px;color:#62756b;margin-bottom:3px}.owl-smart .owl-seconds,.owl-smart .owl-score{font-size:23px;line-height:1;color:#255b43;letter-spacing:-.5px;font-variant-numeric:tabular-nums}
.owl-smart .owl-bottom{margin-top:9px;align-items:flex-start}.owl-smart #owlImportResult{font-size:11px;font-weight:650;line-height:1.5;flex:1;overflow-wrap:anywhere;color:#315e43}.owl-smart #owlImportResult[data-tone=error]{color:#a83535}.owl-smart #owlImportResult[data-tone=duplicate],.owl-smart #owlImportResult[data-tone=pending]{color:#866325}.owl-smart #owlImportResult[data-tone=saved]{color:#255b43}.owl-smart #owlImportResult[data-tone=saved]::before{content:'✓ ';font-weight:800}.owl-smart .owl-clear{background:none;border:0;color:#607569;font-size:11px;text-decoration:underline;cursor:pointer;padding:0 2px}.owl-smart #owlRetry{border:1px solid #cddad0;background:#fff;color:#255b43;border-radius:6px;font-size:11px;padding:4px 7px;cursor:pointer}
.owl-manual-options{border-top:1px solid #e5e8df;padding-top:8px;margin-top:4px}.owl-manual-options>summary{cursor:pointer;color:#647369;font-size:11px;font-weight:600;width:fit-content}.owl-manual-options[open]>summary{margin-bottom:12px}
.owl-smart #owlRecovery{margin-top:9px;padding:9px;border:1px solid #e8e0cb;background:#fffdf6;border-radius:8px;font-size:11px;color:#6d5b2d}.owl-smart #owlRecovery button{font-size:11px;border:1px solid #d8ddce;color:#2e5b43;background:#fff;padding:6px 9px;border-radius:6px;cursor:pointer}.owl-smart #owlRecovery details{margin-top:8px}.owl-smart #owlRecovery summary{cursor:pointer}.owl-smart #owlRecovery p{line-height:1.5;margin:7px 0}.owl-smart #owlRawData{width:100%;box-sizing:border-box;resize:vertical;display:block;border:1px solid #d8ddce;border-radius:6px;padding:7px;margin-bottom:7px;font:inherit;background:#fff;color:#24392e}
`;document.head.append(css);
section.innerHTML=`<div class="owl-row"><input id="owlShareLink" autocomplete="off" spellcheck="false" type="text" autocapitalize="off" placeholder="Paste OWL share link" aria-label="OWL ticket link"><button id="owlImportButton" type="button">Analyze</button></div><div class="owl-detail" hidden><div class="owl-result-head"><strong class="owl-ticket"></strong><span class="owl-outcome"></span></div><div class="owl-metrics"><div><small>Pickup time</small><strong class="owl-seconds"></strong></div><div><small>Pickup rate</small><strong class="owl-score"></strong></div></div></div><div id="owlRecovery" hidden><button type="button" id="owlOpenSource">Open OWL link ↗</button><details><summary>Import copied OWL data</summary><textarea id="owlRawData" rows="3" autocomplete="off" spellcheck="false" placeholder="Paste OWL ticket JSON"></textarea><button type="button" id="owlRawImport">Analyze copied data</button></details></div><div class="owl-bottom" hidden><div id="owlImportResult" role="status" aria-live="polite"></div><button id="owlRetry" type="button" hidden>Retry</button><button class="owl-clear" type="button">Clear</button></div>`;
panel.prepend(section);
// Preserve the existing manual save controls for auto-save, without showing
// the entire form unless the user explicitly opens manual entry.
const manual=document.createElement('details');manual.className='owl-manual-options';
const manualTitle=document.createElement('summary');manualTitle.textContent='Manual entry';manual.append(manualTitle);
for(const node of Array.from(panel.children)){if(node!==section)manual.append(node)}
panel.append(manual);
const input=$('owlShareLink'),button=$('owlImportButton'),result=$('owlImportResult'),detail=section.querySelector('.owl-detail'),footer=section.querySelector('.owl-bottom'),clear=section.querySelector('.owl-clear'),retry=$('owlRetry');
function duplicateResult(d,archived){forgetQueue();set(archived?'Already archived · No duplicate added':'Already exists · No duplicate added',false,'duplicate')}
function outboundResult(d){pending=null;set('Use Add / Update Ticket for outbound.',false,'pending')}
function savedResult(d){forgetQueue();set('Auto-saved to Firebase',false,'saved')}
function renderResult(d){const outbound=d.callType==='Outbound Call';$('owlRecovery').hidden=true;$('owlRawData').value='';const ok=d.pickupSeconds<=20,tone=ok?'good':'bad';section.querySelector('.owl-ticket').textContent='Ticket #'+d.ticketNumber;const out=section.querySelector('.owl-outcome');out.dataset.tone=outbound?'neutral':tone;out.textContent=outbound?'Outbound call':ok?'Within target':'Over target';section.querySelector('.owl-metrics').hidden=outbound;const seconds=section.querySelector('.owl-seconds');seconds.dataset.tone=tone;seconds.textContent=outbound?'':d.pickupSeconds+'s';const score=d.pickupSeconds<=1?100:Math.max(0,100-d.pickupSeconds/2);const rate=section.querySelector('.owl-score');rate.textContent=outbound?'':score.toLocaleString('en-US',{maximumFractionDigits:2})+'%';rate.dataset.tone=score>=90?'good':score>=75?'warn':'bad';detail.hidden=false;}
const ph=iso=>{const d=new Date(Date.parse(iso)+8*3600000);return d.toISOString().slice(0,19).replace('T',' ')};
const utc=iso=>new Date(iso).toISOString().slice(0,19).replace('T',' ')+' UTC';
const read=()=>{const v=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(v))throw Error('Ticket storage unavailable.');return v};
const sameTicket=(t,n)=>String(t?.number??'').trim().replace(/^#\s*/,'')===String(n);
function duplicateLocation(n){if(read().some(t=>sameTicket(t,n)))return 'current';const archives=JSON.parse(localStorage.getItem('premiumTicketTracker.monthlyArchives.v1')||'{}');if(archives&&Object.values(archives).some(a=>Array.isArray(a?.tickets)&&a.tickets.some(t=>sameTicket(t,n))))return 'archive';return null;}
const set=(msg,error=false,tone='normal')=>{result.textContent=msg;result.dataset.tone=error?'error':tone;footer.hidden=!msg;retry.hidden=!((tone==='pending'||error)&&(pending||awaitingCloud));};
let busy=false, pending=null, saving=false, awaitingCloud=null, saveBlocked=false;
const queueKey='owl.pendingInbound.v1';
function rememberQueue(p){if(!p?.owner)return;const {ticketNumber,createdAt,assignedAt,answeredAt,pickupSeconds,callType,queueWaitingSeconds,agentPickupSeconds}=p.data;try{sessionStorage.setItem(queueKey,JSON.stringify({owner:p.owner,data:{ticketNumber,createdAt,assignedAt,answeredAt,pickupSeconds,callType,queueWaitingSeconds,agentPickupSeconds}}))}catch{}}
function forgetQueue(){try{sessionStorage.removeItem(queueKey)}catch{}}
function restoreQueue(){if(pending||awaitingCloud||busy||saving||!account())return;try{const p=JSON.parse(sessionStorage.getItem(queueKey)||'null');if(!p)return;if(p.owner!==account()){forgetQueue();return}const d=validated(p.data);if(d.callType==='Outbound Call'){forgetQueue();return}pending={owner:p.owner,data:d};saveBlocked=false;renderResult(d);void savePending()}catch{forgetQueue()}}
function linkToken(value){let u;try{u=new URL(value.trim())}catch{throw Error('Paste a valid OWL share link.')}if(u.origin!=='https://owl-api.xtool.com'||u.pathname!=='/xpilot-ai/v1/xpilot/share/ticket'||u.username||u.password)throw Error('Only official OWL ticket share links are accepted.');let t=u.searchParams.get('token');if(!t)throw Error('Link is missing its share token.');return t;}
function validated(data){
 const {ticketNumber,createdAt,assignedAt,answeredAt,pickupSeconds}=data;
 if(data.callType==='Outbound Call'){if(!/^\d{1,20}$/.test(ticketNumber)||!Number.isFinite(Date.parse(createdAt))||pickupSeconds!==null)throw Error('Invalid outbound ticket data.');return data;}
 if(!/^\d{1,20}$/.test(ticketNumber)||!Number.isInteger(pickupSeconds)||pickupSeconds<0||!Number.isFinite(Date.parse(createdAt))||!Number.isFinite(Date.parse(assignedAt))||!Number.isFinite(Date.parse(answeredAt))||Date.parse(answeredAt)-Date.parse(assignedAt)!==(pickupSeconds-(data.queueWaitingSeconds||0))*1000)throw Error('Invalid import result.');
 return data;
}
const recovery=$('owlRecovery');
$('owlOpenSource').addEventListener('click',()=>{try{linkToken(input.value);window.open(input.value.trim(),'_blank','noopener,noreferrer')}catch(e){set(e.message,true)}});
async function parseLocal(payload,source){const {parseOwlTicket}=await import('/lib/owl-ticket-parser.js?v=20261223-direction-v7');return validated({...parseOwlTicket(payload),aiStatus:source})}
async function directOwl(token){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);try{const r=await fetch('https://owl-api.xtool.com/xpilot-ai/v1/xpilot/share/ticket?token='+encodeURIComponent(token),{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('OWL could not return ticket data.');return await parseLocal(await r.json(),'browser-source')}finally{clearTimeout(timer)}}
const account=()=>window.FirebaseTicketPersistence?.accountId?.()||null;
async function savePending(){
 if(!pending||saving)return;
 const p=pending,d=p.data;saveBlocked=false;
 if(d.callType==='Outbound Call'){outboundResult(d);return;}
 if(!p.owner){
  set('Sign in, then select Analyze to save.',false,'pending');return;
 }
 if(account()!==p.owner){pending=null;forgetQueue();set('Account changed; import again.',true);return}
 if(!window.FirebaseTicketPersistence?.isReady?.()){set('Queued · Auto-save when connected',false,'pending');return}
 saving=true;button.disabled=true;
 try{
  const duplicate=duplicateLocation(d.ticketNumber);if(duplicate){pending=null;duplicateResult(d,duplicate==='archive');return}
  const fields=['pickupCalcMode','stampTicket','stampStatus','stampedTime','answerTime','manualPickupMinutes','manualPickupSeconds','saveStampBtn'];if(fields.some(id=>!$(id)))throw Error('Ticket form is not ready.');
  $('pickupCalcMode').value='manual';$('pickupCalcMode').dispatchEvent(new Event('change',{bubbles:true}));
  $('stampTicket').value=d.ticketNumber;$('stampStatus').value='Open';$('stampedTime').value=ph(d.createdAt);$('answerTime').value=utc(d.answeredAt);
  $('manualPickupMinutes').value=String(Math.floor(d.pickupSeconds/60));$('manualPickupSeconds').value=String(d.pickupSeconds%60);window.calculatePickup?.();
  $('saveStampBtn').click();
  const saved=read().find(t=>String(t.number)===d.ticketNumber);
  if(!saved||saved.pickupSeconds!==d.pickupSeconds||saved.creation!==ph(d.createdAt)||saved.callType!==(d.callType||'Inbound Call'))throw Error('Ticket was not saved. Review the populated form and retry.');
  pending=null;awaitingCloud={number:d.ticketNumber,owner:p.owner,callType:d.callType,data:d};set('Syncing to Firebase…',false,'pending');
  try{const synced=await window.FirebaseTicketPersistence?.retrySave?.();if(synced&&account()===p.owner&&awaitingCloud){awaitingCloud=null;savedResult(d);}else if(awaitingCloud)set('Saved locally · Sync pending',false,'pending');}catch{if(awaitingCloud)set('Saved locally · Sync pending',false,'pending');}
 }catch(e){saveBlocked=true;set(String(e?.message||'Save failed.'),true)}
 finally{saving=false;button.disabled=false}
}
async function confirmPerformance(d){
 const dialog=document.createElement('dialog');dialog.style.cssText='width:min(420px,90vw);border:1px solid #dce4da;border-radius:18px;padding:24px;color:#24392e;box-shadow:0 20px 80px #0003';
 dialog.className='owl-confirm-premium';
 dialog.innerHTML='<form method="dialog"><header><h2>Confirm call performance</h2><p>Review the call before saving.</p></header><div class="oc-metrics"><div><small>Pre-assignment</small><strong id="owlPre"></strong></div><div><small>Agent pickup</small><strong id="owlPick"></strong></div></div><fieldset><legend>Did the customer wait in the queue?</legend><label class="oc-option"><input type="radio" name="mode" value="pickup" checked><span><b>Pickup rate only</b><small>No additional waiting time.</small></span></label><label class="oc-option"><input type="radio" name="mode" value="waiting"><span><b>Include actual waiting time</b><small>Add confirmed queue waiting.</small></span></label></fieldset><label id="owlWaitLabel" hidden>Actual queue waiting (seconds)<input type="number" min="0" step="1" id="owlWait" disabled></label><div class="oc-total"><small>Total pickup time</small><strong id="owlTotal" aria-live="polite"></strong></div><p class="oc-note">Waiting defaults to pre-assignment. Adjust if it includes IVR or menu selection.</p><footer><button value="cancel" type="submit" formnovalidate>Cancel</button><button value="ok" type="submit">OK</button></footer></form>';
 const modalStyle=document.createElement('style');modalStyle.textContent=`
 dialog.owl-confirm-premium{box-sizing:border-box!important;width:min(440px,calc(100vw - 32px))!important;max-height:90vh;overflow:auto;background:#fff!important;padding:24px!important;border-radius:18px!important;color:#24392e!important;font:14px Inter,system-ui,sans-serif!important}
 .owl-confirm-premium::backdrop{background:#172c2355;backdrop-filter:blur(3px)}
 .owl-confirm-premium form{display:grid!important;gap:16px!important;margin:0!important;padding:0!important}
 .owl-confirm-premium h2{font-size:19px;margin:0 0 5px}.owl-confirm-premium p{margin:0;color:#68796f;font-size:12px}
 .owl-confirm-premium .oc-metrics{display:grid;grid-template-columns:1fr 1fr;gap:12px}.owl-confirm-premium .oc-metrics>div{border:1px solid #e3e9e3;border-radius:10px;padding:12px}
 .owl-confirm-premium small{display:block;color:#65776c;font-size:12px}.owl-confirm-premium .oc-metrics strong{display:block;font-size:24px;margin-top:5px}
 .owl-confirm-premium fieldset{border:0;padding:0;margin:0;display:grid;gap:8px;min-width:0}.owl-confirm-premium legend{font-weight:650;margin-bottom:10px}
 .owl-confirm-premium label.oc-option{display:flex!important;align-items:center!important;gap:12px!important;padding:12px!important;border:1px solid #dce5de;border-radius:10px;margin:0!important;cursor:pointer;text-align:left!important}
 .owl-confirm-premium label.oc-option:has(input:checked){border-color:#397458;background:#f2f8f3}
 .owl-confirm-premium input[type=radio]{appearance:auto!important;width:17px!important;height:17px!important;min-width:17px!important;max-width:17px!important;padding:0!important;margin:0!important;box-shadow:none!important;flex:0 0 17px!important;accent-color:#245b41}
 .owl-confirm-premium .oc-option span{display:block!important;flex:1}.owl-confirm-premium .oc-option small{margin-top:4px}
 .owl-confirm-premium [hidden]{display:none!important}.owl-confirm-premium #owlWait{display:block;width:100%;box-sizing:border-box;margin-top:6px}
 .owl-confirm-premium .oc-total{background:#f1f6f1;border-radius:10px;padding:13px;display:flex;align-items:center;justify-content:space-between}.owl-confirm-premium .oc-total strong{font-size:25px;color:#245b41}
 .owl-confirm-premium footer{display:flex;gap:10px}.owl-confirm-premium footer button{flex:1;border:1px solid #dce5de;border-radius:9px;padding:11px;background:white;color:#24392e;font-weight:650;cursor:pointer}.owl-confirm-premium footer button[value=ok]{background:#245b41;color:white;border-color:#245b41}
 
 dialog.owl-confirm-premium{width:min(614px,calc(100vw - 32px))!important;padding:16px 13px 42px!important;border:1px solid #e4e4e4!important;border-radius:16px!important;background:#fff!important;box-shadow:0 16px 60px #0002!important}
 .owl-confirm-premium form{gap:12px!important}.owl-confirm-premium h2{font-size:15px!important;color:#171717!important}.owl-confirm-premium p,.owl-confirm-premium small{color:#666!important;font-size:12px!important}
 .owl-confirm-premium .oc-metrics{gap:10px}.owl-confirm-premium .oc-metrics>div{border-color:#e3e3e3;padding:10px;border-radius:8px}.owl-confirm-premium .oc-metrics strong{font-size:19px;color:#171717}
 .owl-confirm-premium label.oc-option{min-height:58px;box-sizing:border-box;border-radius:7px;padding:10px!important;background:white!important;border-color:#e3e3e3}.owl-confirm-premium label.oc-option:has(input:checked){border-color:#397458!important}
 .owl-confirm-premium input[type=radio]{width:14px!important;height:14px!important;min-width:14px!important;max-width:14px!important;flex:0 0 14px!important}
 .owl-confirm-premium .oc-total{margin-top:28px;background:#fafafa;padding:12px 10px}.owl-confirm-premium .oc-total small{font-weight:650;color:#171717!important}.owl-confirm-premium .oc-total strong{font-size:19px}
 .owl-confirm-premium footer{gap:5px}.owl-confirm-premium footer button{border-radius:999px!important;padding:7px 12px!important;min-height:30px!important;font-size:12px!important}.owl-confirm-premium footer button[value=ok]{background:#111!important;border-color:#111!important;color:white!important}
 `;dialog.append(modalStyle);
 document.body.append(dialog);const q=x=>dialog.querySelector(x), wait=q('#owlWait'),form=q('form');
 q('#owlPre').textContent=(Date.parse(d.assignedAt)-Date.parse(d.createdAt))/1000+'s';
 q('#owlPick').textContent=d.pickupSeconds+'s';
 const update=()=>{const include=form.elements.mode.value==='waiting';wait.disabled=!include;wait.required=include;q('#owlWaitLabel').hidden=!include;q('#owlTotal').textContent=(d.pickupSeconds+(include&&wait.value!==''&&wait.validity.valid?Number(wait.value):0))+'s';};
 wait.value=String(Math.max(0,(Date.parse(d.assignedAt)-Date.parse(d.createdAt))/1000));form.addEventListener('input',update);update();dialog.showModal();
 return await new Promise(resolve=>dialog.addEventListener('close',()=>{const include=form.elements.mode.value==='waiting';const seconds=include?Number(wait.value):0;const accepted=dialog.returnValue==='ok'&&(!include||(wait.value!==''&&wait.validity.valid));dialog.remove();resolve(accepted?{...d,agentPickupSeconds:d.pickupSeconds,queueWaitingSeconds:seconds,pickupSeconds:d.pickupSeconds+seconds}:null)},{once:true}));
}

async function run(){
 if(busy||saving)return;
 if(!input.value.trim()){
  if(awaitingCloud){retry.click();return}
  if(pending&&!pending.owner&&account()){pending.owner=account();rememberQueue(pending)}
  await savePending();return;
 }
 if(pending||awaitingCloud){set('Previous ticket is still syncing.',false,'pending');return}
 busy=true;button.disabled=true;input.disabled=true;recovery.hidden=true;detail.hidden=true;awaitingCloud=null;button.textContent='Analyzing…';set('Analyzing…',false,'pending');
 const originalOwner=account();
 try{
  const token=linkToken(input.value);
  const requestHeaders={'Content-Type':'application/json'};try{const idToken=await window.FirebaseTicketPersistence?.getIdToken?.();if(idToken&&account()===originalOwner)requestHeaders.Authorization='Bearer '+idToken}catch{};const response=await fetch('/api/owl-ticket-import',{method:'POST',credentials:'same-origin',headers:requestHeaders,body:JSON.stringify({token}),cache:'no-store',signal:AbortSignal.timeout(30000)});
  let data;try{data=await response.json()}catch{throw Error('OWL import service is not available yet.')}
  if(!response.ok){
    recovery.hidden=false;
    if(data.code==='OWL_NETWORK'){set('Server connection failed. Checking OWL directly…',false,'pending');try{data=await directOwl(token)}catch{throw Error('OWL connection unavailable. Open the original link or import its copied data.')}}
    else throw Error(data.error||'Could not import ticket.');
  }
  data=validated(data);if(originalOwner&&account()!==originalOwner)throw Error('Account changed. Import again to continue.');input.value='';renderResult(data);
  if(data.callType==='Outbound Call'){outboundResult(data);return;}
  data=await confirmPerformance(data);if(!data){set('Import cancelled');return}renderResult(data);pending={data,owner:originalOwner};saveBlocked=false;rememberQueue(pending);
  set('Auto-saving…',false,'pending');
  await savePending();
 }catch(e){if(detail.hidden){try{linkToken(input.value);recovery.hidden=false}catch{}}set(e?.name==='TimeoutError'?'OWL request timed out. Try again.':String(e?.message||'Import failed.'),true)}
 finally{busy=false;button.disabled=saving;input.disabled=false;button.textContent='Analyze'}
}
$('owlRawImport').addEventListener('click',async()=>{
 if(busy||saving||pending||awaitingCloud)return;
 const raw=$('owlRawData'),owner=account();
 busy=true;button.disabled=true;input.disabled=true;
 try{if(raw.value.length>2000000)throw Error('Copied data is too large.');let data=await parseLocal(JSON.parse(raw.value),'copied-source');if(owner!==account())throw Error('Account changed. Import again.');raw.value='';input.value='';renderResult(data);if(data.callType==='Outbound Call'){outboundResult(data);return;}data=await confirmPerformance(data);if(!data){set('Import cancelled');return}renderResult(data);pending={data,owner};saveBlocked=false;rememberQueue(pending);await savePending();}
 catch(e){set(e instanceof SyntaxError?'Paste the complete JSON response from the OWL share link.':String(e.message||'Could not read copied data.'),true)}
 finally{busy=false;button.disabled=saving;input.disabled=false}
});
function resume(){restoreQueue();if(pending&&!saveBlocked&&account()===pending.owner&&window.FirebaseTicketPersistence?.isReady?.())void savePending();}
window.addEventListener('kpi-persistence-ready',resume);
window.addEventListener('online',resume);
// Readiness is local state only; no repeated Firestore reads.
setInterval(resume,2000);
retry.addEventListener('click',()=>{if(busy||saving)return;if(pending){if(!pending.owner&&account()){pending.owner=account();rememberQueue(pending)}void savePending()}else if(awaitingCloud&&account()===awaitingCloud.owner){set('Syncing to Firebase…',false,'pending');void window.FirebaseTicketPersistence?.retrySave?.().catch(()=>set('Saved locally · Sync pending',false,'pending'))}});

window.addEventListener('ticket-cloud-save',e=>{if(awaitingCloud&&account()===awaitingCloud.owner&&e.detail?.phase==='saved'&&e.detail.tickets?.some(t=>String(t.number)===awaitingCloud.number&&t.callType==='Inbound Call'&&t.pickupSeconds===awaitingCloud.data.pickupSeconds&&t.creation===ph(awaitingCloud.data.createdAt))){const d={ticketNumber:awaitingCloud.number,callType:awaitingCloud.callType};awaitingCloud=null;savedResult(d)}});
window.addEventListener('owl-account-changed',()=>{if((pending?.owner&&account()!==pending.owner)||(awaitingCloud&&account()!==awaitingCloud.owner)){pending=null;awaitingCloud=null;forgetQueue();detail.hidden=true;set('Account changed; import again.',true)}});
clear.addEventListener('click',()=>{if(busy||saving)return;if(awaitingCloud){set('Saved locally · Sync pending',false,'pending');return}pending=null;saveBlocked=false;forgetQueue();input.value='';detail.hidden=true;recovery.hidden=true;$('owlRawData').value='';set('')});
button.addEventListener('click',run);input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run()}});
input.addEventListener('paste',()=>setTimeout(run,0));
resume();
})();