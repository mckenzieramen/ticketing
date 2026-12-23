(()=>{'use strict';
const $=id=>document.getElementById(id), key='premiumTicketTracker.v1';
const panel=document.querySelector('.stamp-panel .panel-body'); if(!panel)return;
const section=document.createElement('section');
section.className='owl-smart';
const css=document.createElement('style');css.textContent=`
.owl-smart{border:1px solid #d9e4da;border-radius:15px;background:linear-gradient(145deg,#fff,#f5f8f3);box-shadow:0 4px 16px #284d3210;padding:15px;margin-bottom:15px;color:#24392e;min-width:0}
.owl-smart [hidden]{display:none!important}.owl-smart .owl-head,.owl-smart .owl-title,.owl-smart .owl-row,.owl-smart .owl-result-head,.owl-smart .owl-bottom{display:flex;gap:9px;align-items:center}.owl-smart .owl-head,.owl-smart .owl-result-head,.owl-smart .owl-bottom{justify-content:space-between}.owl-smart .owl-head{margin-bottom:15px;align-items:flex-start}.owl-smart .owl-icon{display:grid;place-items:center;width:36px;height:36px;flex:0 0 36px;background:#e5efe6;color:#285e42;border-radius:10px;font-size:22px}.owl-smart h3{margin:0;font-size:14px;font-weight:750;color:#24392e;line-height:1.3}.owl-smart .owl-sub{display:block;color:#68786d;font-size:11px;line-height:1.5;margin-top:3px}.owl-smart .owl-target{flex:none;padding:5px 7px;border:1px solid #d6e2d6;border-radius:6px;background:#fff;font-size:10px;font-weight:750;color:#386449;white-space:nowrap}.owl-smart label{font-size:11px;font-weight:700;display:block;margin:0 0 6px}.owl-smart #owlShareLink{flex:1;min-width:0;width:100%;height:40px;margin:0;border:1px solid #d5ddd4;background:white;border-radius:9px;padding:0 10px;font-size:12px;color:#24392e;transition:box-shadow .18s,border-color .18s}.owl-smart #owlShareLink:focus{outline:none;border-color:#649776;box-shadow:0 0 0 3px #49895d20}.owl-smart #owlImportButton{height:40px;flex:none;border:0;border-radius:9px;color:#fff;background:#245b41;font-size:12px;font-weight:700;padding:0 13px;white-space:nowrap;transition:background .18s,transform .18s}.owl-smart #owlImportButton:hover:not(:disabled){background:#194831;transform:translateY(-1px)}.owl-smart #owlImportButton:disabled{opacity:.6;cursor:wait}.owl-smart .owl-hint{font-size:11px;color:#68786d;margin:8px 0 0;line-height:1.5}.owl-smart .owl-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:12px;padding-top:12px;border-top:1px solid #e4eae2}.owl-smart .owl-step{display:flex;align-items:center;gap:5px;font-size:10px;font-weight:650;color:#738076;min-width:0}.owl-smart .owl-dot{font-size:10px;display:grid;place-items:center;width:16px;height:16px;flex:0 0 16px;background:white;border:1px solid #d5dfd5;border-radius:50%}.owl-smart .owl-step[data-state=active]{color:#255b43}.owl-smart .owl-step[data-state=active] .owl-dot{background:#e2eee3;border-color:#83a88b}.owl-smart .owl-step[data-state=done]{color:#255b43}.owl-smart .owl-step[data-state=done] .owl-dot{background:#255b43;border-color:#255b43;color:white}.owl-smart .owl-detail,.owl-smart .owl-skeleton{margin-top:12px;border:1px solid #dce5da;border-radius:11px;background:white;padding:11px;animation:owl-reveal .22s ease-out}.owl-smart .owl-ticket{font-size:12px;font-weight:750}.owl-smart .owl-outcome{font-size:10px;font-weight:700;color:#245b41;background:#e8f2e6;border-radius:6px;padding:4px 7px}.owl-smart .owl-outcome[data-tone=bad]{background:#fce9e6;color:#ab3636}.owl-smart .owl-metrics{display:grid;grid-template-columns:minmax(70px,.7fr) minmax(0,1.3fr);gap:8px;margin-top:10px}.owl-smart .owl-metrics>div{padding:9px;border:1px solid #edf0eb;background:#f7f9f5;border-radius:8px;min-width:0}.owl-smart .owl-metrics small{display:block;font-size:10px;font-weight:650;color:#67776b;margin-bottom:5px}.owl-smart .owl-seconds{font-size:25px;line-height:1;color:#255b43;letter-spacing:-.8px;font-variant-numeric:tabular-nums}.owl-smart .owl-seconds[data-tone=bad]{color:#a83535}.owl-smart .owl-date{font-size:12px;display:block;line-height:1.5;overflow-wrap:anywhere}.owl-smart .owl-review{padding:9px 10px;background:#f2f5f0;margin-top:9px;border-radius:8px;font-size:11px;line-height:1.5;color:#50645a}.owl-smart .owl-review strong{display:block;margin-bottom:3px;color:#325d45}.owl-smart .owl-bottom{margin-top:10px;align-items:flex-start}.owl-smart #owlImportResult{font-size:11px;font-weight:600;line-height:1.5;overflow-wrap:anywhere;flex:1;color:#315e43}.owl-smart #owlImportResult[data-tone=error]{color:#a83535}.owl-smart #owlImportResult[data-tone=pending]{color:#866325}.owl-smart .owl-clear{margin-left:auto;background:none;border:0;color:#607569;font-size:11px;text-decoration:underline;cursor:pointer;padding:0 2px}.owl-smart .owl-skeleton i{display:block;height:10px;border-radius:5px;background:linear-gradient(100deg,#e7ede6 30%,#fafcf9 50%,#e7ede6 70%);background-size:220% 100%;animation:owl-shimmer 1.2s ease-in-out infinite;margin-bottom:8px}.owl-smart .owl-skeleton i:last-child{margin-bottom:0}@keyframes owl-shimmer{to{background-position:-220% 0}}@keyframes owl-reveal{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}@media(max-width:480px){.owl-smart{padding:12px}.owl-smart .owl-row{flex-wrap:wrap}.owl-smart #owlShareLink,.owl-smart #owlImportButton{flex:1 1 100%}}@media(prefers-reduced-motion:reduce){.owl-smart *{animation:none!important;transition:none!important}}
`;document.head.append(css);
section.innerHTML=`<div class="owl-head"><div class="owl-title"><span class="owl-icon" aria-hidden="true">✦</span><div><h3>Smart ticket import</h3><span class="owl-sub">OWL · ChatGPT review</span></div></div><span class="owl-target">Target ≤20s</span></div><label for="owlShareLink">OWL ticket link</label><div class="owl-row"><input id="owlShareLink" autocomplete="off" spellcheck="false" type="password" placeholder="Paste secure share link" aria-describedby="owlHint"><button id="owlImportButton" type="button">Analyze</button></div><p class="owl-hint" id="owlHint">Paste a link to analyze and save automatically.</p><div class="owl-steps" aria-label="Import progress"><div class="owl-step" data-step="1"><span class="owl-dot" aria-hidden="true">1</span>Read OWL</div><div class="owl-step" data-step="2"><span class="owl-dot" aria-hidden="true">2</span>Analyze</div><div class="owl-step" data-step="3"><span class="owl-dot" aria-hidden="true">3</span>Auto-save</div></div><div class="owl-skeleton" hidden aria-hidden="true"><i style="width:45%"></i><i style="width:85%"></i><i style="width:66%"></i></div><div class="owl-detail" hidden><div class="owl-result-head"><strong class="owl-ticket"></strong><span class="owl-outcome"></span></div><div class="owl-metrics"><div><small>Agent pickup</small><strong class="owl-seconds"></strong></div><div><small>Created · PH time</small><strong class="owl-date"></strong></div></div><div class="owl-review"><strong id="owlReviewTitle"></strong><span id="owlReviewText"></span></div></div><div class="owl-bottom" hidden><div id="owlImportResult" role="status" aria-live="polite"></div><button class="owl-clear" type="button">Clear</button></div>`;
panel.prepend(section);
const input=$('owlShareLink'),button=$('owlImportButton'),result=$('owlImportResult'),review=$('owlReviewText'),detail=section.querySelector('.owl-detail'),skeleton=section.querySelector('.owl-skeleton'),footer=section.querySelector('.owl-bottom'),clear=section.querySelector('.owl-clear');
function step(active,done){section.querySelectorAll('.owl-step').forEach(el=>{const n=Number(el.dataset.step);el.dataset.state=n<=done?'done':n===active?'active':'idle';el.querySelector('.owl-dot').textContent=n<=done?'✓':String(n)})}
function renderResult(d){const ok=d.pickupSeconds<=20,tone=ok?'good':'bad';section.querySelector('.owl-ticket').textContent='Ticket #'+d.ticketNumber;const out=section.querySelector('.owl-outcome');out.dataset.tone=tone;out.textContent=ok?'✓ Within target':'Over target';const seconds=section.querySelector('.owl-seconds');seconds.dataset.tone=tone;seconds.textContent=d.pickupSeconds+'s';section.querySelector('.owl-date').textContent=ph(d.createdAt);$('owlReviewTitle').textContent=d.aiStatus==='reviewed'?'✦ ChatGPT reviewed':'Verified timestamp analysis';const msgs={'not-configured':'ChatGPT is not configured yet.', 'sign-in-required':'Sign in to enable ChatGPT review.', 'not-authorized':'ChatGPT review is unavailable for this account.', 'auth-unavailable':'ChatGPT authentication unavailable.', 'unavailable':'ChatGPT review unavailable. Pickup time remains verified.'};review.textContent=d.aiStatus==='reviewed'&&typeof d.aiSummary==='string'?d.aiSummary:msgs[d.aiStatus]||'Measured from assignment to agent answer.';detail.hidden=false;skeleton.hidden=true;step(3,2)}
const ph=iso=>{const d=new Date(Date.parse(iso)+8*3600000);return d.toISOString().slice(0,19).replace('T',' ')};
const utc=iso=>new Date(iso).toISOString().slice(0,19).replace('T',' ')+' UTC';
const read=()=>{const v=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(v))throw Error('Ticket storage unavailable.');return v};
const set=(msg,error=false,tone='normal')=>{result.textContent=msg;result.dataset.tone=error?'error':tone;footer.hidden=!msg;};
let busy=false, pending=null, saving=false, awaitingCloud=null;
function linkToken(value){let u;try{u=new URL(value.trim())}catch{throw Error('Paste a valid OWL share link.')}if(u.origin!=='https://owl-api.xtool.com'||u.pathname!=='/xpilot-ai/v1/xpilot/share/ticket'||u.username||u.password)throw Error('Only official OWL ticket share links are accepted.');let t=u.searchParams.get('token');if(!t)throw Error('Link is missing its share token.');return t;}
function validated(data){
 const {ticketNumber,createdAt,assignedAt,answeredAt,pickupSeconds}=data;
 if(!/^\d{1,20}$/.test(ticketNumber)||!Number.isInteger(pickupSeconds)||pickupSeconds<0||!Number.isFinite(Date.parse(createdAt))||!Number.isFinite(Date.parse(assignedAt))||!Number.isFinite(Date.parse(answeredAt))||Date.parse(answeredAt)-Date.parse(assignedAt)!==pickupSeconds*1000)throw Error('Invalid import result.');
 return data;
}
const account=()=>window.FirebaseTicketPersistence?.accountId?.()||null;
async function savePending(){
 if(!pending||saving)return;
 const p=pending,d=p.data;
 if(!p.owner){
  set('Sign in, then click Analyze to confirm saving to this account.');return;
 }
 if(account()!==p.owner){pending=null;set('Account changed; import again to save.',true);return}
 if(!window.FirebaseTicketPersistence?.isReady?.()){set('Waiting for Firebase. Auto-save will resume when connected.',false,'pending');return}
 saving=true;button.disabled=true;
 try{
  if(read().some(t=>String(t.number)===d.ticketNumber)){pending=null;step(0,3);set('Ticket already exists. No duplicate added.');return}
  const fields=['pickupCalcMode','stampTicket','stampStatus','stampedTime','answerTime','manualPickupMinutes','manualPickupSeconds','saveStampBtn'];if(fields.some(id=>!$(id)))throw Error('Ticket form is not ready.');
  $('pickupCalcMode').value='manual';$('pickupCalcMode').dispatchEvent(new Event('change',{bubbles:true}));
  $('stampTicket').value=d.ticketNumber;$('stampStatus').value='Open';$('stampedTime').value=ph(d.createdAt);$('answerTime').value=utc(d.answeredAt);
  $('manualPickupMinutes').value=String(Math.floor(d.pickupSeconds/60));$('manualPickupSeconds').value=String(d.pickupSeconds%60);window.calculatePickup?.();
  $('saveStampBtn').click();
  const saved=read().find(t=>String(t.number)===d.ticketNumber);
  if(!saved||saved.pickupSeconds!==d.pickupSeconds||saved.creation!==ph(d.createdAt))throw Error('Ticket was not saved. Review the populated form and retry.');
  pending=null;awaitingCloud={number:d.ticketNumber,owner:p.owner};set('Saved in tracker. Syncing to Firebase…',false,'pending');
  try{const synced=await window.FirebaseTicketPersistence?.retrySave?.();if(synced){awaitingCloud=null;step(0,3);set('Saved to Firebase.');}else if(awaitingCloud)set('Saved locally. Firebase sync pending.',false,'pending');}catch{if(awaitingCloud)set('Saved locally. Firebase sync pending.',false,'pending');}
 }catch(e){set(String(e?.message||'Save failed.'),true)}
 finally{saving=false;button.disabled=false}
}
async function run(){
 if(busy||saving)return;
 if(!input.value.trim()){
  if(pending&&!pending.owner&&account())pending.owner=account();
  await savePending();return;
 }
 if(pending){set('An analyzed ticket is waiting to be saved. Wait for Firebase or clear it before importing another.',true);return}
 busy=true;button.disabled=true;input.disabled=true;detail.hidden=true;skeleton.hidden=false;awaitingCloud=null;step(1,0);button.textContent='Analyzing…';set('Reading verified OWL timestamps…',false,'pending');
 const originalOwner=account();
 try{
  const token=linkToken(input.value);
  const requestHeaders={'Content-Type':'application/json'};try{const idToken=await window.FirebaseTicketPersistence?.getIdToken?.();if(idToken&&account()===originalOwner)requestHeaders.Authorization='Bearer '+idToken}catch{};const response=await fetch('/api/owl-ticket-import',{method:'POST',credentials:'same-origin',headers:requestHeaders,body:JSON.stringify({token}),cache:'no-store',signal:AbortSignal.timeout(30000)});
  let data;try{data=await response.json()}catch{throw Error('OWL import service is not available yet. Try manual entry.')}
  if(!response.ok)throw Error(data.error||'Could not import ticket.');
  data=validated(data);if(originalOwner&&account()!==originalOwner)throw Error('Account changed. Import again to continue.');input.value='';renderResult(data);
  pending={data,owner:originalOwner};
  set('Analysis complete. Preparing auto-save…',false,'pending');
  await savePending();
 }catch(e){if(detail.hidden)step(0,0);set(e?.name==='TimeoutError'?'OWL request timed out. Try again.':String(e?.message||'Import failed.'),true)}
 finally{busy=false;button.disabled=saving;input.disabled=false;skeleton.hidden=true;button.textContent='Analyze'}
}
window.addEventListener('kpi-persistence-ready',()=>void savePending());
window.addEventListener('online',()=>void savePending());
window.addEventListener('ticket-cloud-save',e=>{if(awaitingCloud&&account()===awaitingCloud.owner&&e.detail?.phase==='saved'&&e.detail.tickets?.some(t=>String(t.number)===awaitingCloud.number)){awaitingCloud=null;step(0,3);set('Saved to Firebase.')}});
window.addEventListener('owl-account-changed',()=>{if((pending?.owner&&account()!==pending.owner)||(awaitingCloud&&account()!==awaitingCloud.owner)){pending=null;awaitingCloud=null;detail.hidden=true;step(0,0);set('Pending import cleared because account changed.',true)}});
clear.addEventListener('click',()=>{if(busy||saving)return;pending=null;awaitingCloud=null;input.value='';review.textContent='';detail.hidden=true;skeleton.hidden=true;step(0,0);set('')});
button.addEventListener('click',run);input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run()}});
input.addEventListener('paste',()=>setTimeout(run,0));
})();