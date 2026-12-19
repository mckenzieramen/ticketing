(()=>{'use strict';
const KEY='premiumTicketTracker.v1';
const btn=document.getElementById('saveStampBtn');if(!btn)return;
const pad=n=>String(n).padStart(2,'0');
const fmt=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
const clean=v=>String(v||'').trim().replace(/\s*UTC\s*$/i,'').replace('T',' ').replace(/\s+/g,' ');
const phToUTC=v=>{let s=clean(v).replace(/^2026-\s*/,'');const m=s.match(/^(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})$/);if(!m)return'';const d=new Date(Date.UTC(2026,+m[1]-1,+m[2],+m[3]-8,+m[4],+m[5]));return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`};
const parseUTC=v=>{const m=clean(v).match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/);return m?Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6]):null};
const calcPickup=(callUTC,answerUTC)=>{const a=parseUTC(callUTC),b=parseUTC(answerUTC);if(a==null||b==null)return null;return Math.max(0,Math.round((b-a)/1000)-120)};
const read=()=>{try{const x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x:[]}catch{return[]}};
const write=t=>{localStorage.setItem(KEY,JSON.stringify(t));window.dispatchEvent(new CustomEvent('ticket-record-saved',{detail:{tickets:t,source:'inbound-flex-save'}}))};
const toast=msg=>{const el=document.getElementById('toast');if(!el)return;el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1800)};
function life(t,status,now){if(status==='Solved'&&t?.status!=='Solved'){const d=new Date(Date.now()+86400000);return{solvedTime:now,expectedClose:fmt(d),closedTime:'',closeReason:''}}if(status==='Merged')return{solvedTime:t?.solvedTime||'',expectedClose:'',closedTime:now,closeReason:'Merged'};if(status==='Closed')return{solvedTime:t?.solvedTime||'',expectedClose:'',closedTime:t?.closedTime||now,closeReason:t?.closeReason||'Closed manually'};if(!['Solved','Merged'].includes(status))return{solvedTime:'',expectedClose:'',closedTime:'',closeReason:''};return{solvedTime:t?.solvedTime||'',expectedClose:t?.expectedClose||'',closedTime:t?.closedTime||'',closeReason:t?.closeReason||''}}
function clear(){['stampTicket','answerTime'].forEach(id=>{const el=document.getElementById(id);if(el)el.value=''});const call=document.getElementById('stampedTime');if(call){call.value='2026-';call.dataset.utc=''}const s=document.getElementById('stampStatus');if(s)s.value='Open';const box=document.getElementById('pickupResult');if(box){box.className='pickup-result empty';box.innerHTML='<div><span class="bolt">ϟ</span><div><small>Adjusted Pickup Time</small><strong>Waiting for timestamps</strong><em>Enter PH Time of call and UTC Started at.</em></div></div>'}}
btn.addEventListener('click',async e=>{
 const number=(document.getElementById('stampTicket')?.value||'').trim();
 const callInput=(document.getElementById('stampedTime')?.value||'').trim();
 const normalizedCall=clean(callInput);
 const timeOfCallPH=normalizedCall==='2026-'?'':(/^\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(normalizedCall)?'2026-'+normalizedCall:normalizedCall);
 const answerRaw=(document.getElementById('answerTime')?.value||'').trim();
 const selection=document.getElementById('stampStatus')?.value||'Open',status=TicketReview.base(selection);
 if(!number&&!timeOfCallPH&&!answerRaw&&status==='Open')return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!number){toast('Enter Ticket Number to save the inbound information.');return}
 let tickets=read();let t=tickets.find(x=>String(x.number||'').toLowerCase()===number.toLowerCase());
 if(t&&t.callType!=='Inbound Call'){toast('This ticket already exists as an Outbound Call.');return}
 const now=fmt(new Date()),answerUTC=answerRaw?clean(answerRaw):'',timeOfCallUTC=timeOfCallPH?phToUTC(timeOfCallPH):'';
 if(timeOfCallPH&&!timeOfCallUTC){toast('Use a valid PH Time of call: 2026-MM-DD HH:mm:ss');return}
 const manual=document.getElementById('pickupCalcMode')?.value==='manual';
 let pickup=null;
 if(manual){const m=document.getElementById('manualPickupMinutes')?.value,s=document.getElementById('manualPickupSeconds')?.value;if(m===''||s===''||!Number.isInteger(+m)||!Number.isInteger(+s)||+m<0||+s<0||+s>59){toast('Enter valid minutes and seconds (0–59).');return}pickup=+m*60+ +s;}

 // If timestamps are entered separately, combine the newly entered value with its existing counterpart.
 if(!manual&&(timeOfCallUTC||answerUTC)){
  const effectiveCall=timeOfCallUTC||t?.timeOfCallUTC||'';
  const effectiveAnswer=answerUTC||t?.answerTime||'';
  if(effectiveCall&&effectiveAnswer)pickup=calcPickup(effectiveCall,effectiveAnswer);
 }
 if(TicketReview.needsConfirmation(t,selection)){const snapshot=JSON.stringify(t||null);if(!await TicketReview.confirmChange(t,selection))return;tickets=read();t=tickets.find(x=>String(x.number||'').toLowerCase()===number.toLowerCase());if(JSON.stringify(t||null)!==snapshot){toast('This ticket changed while you were confirming. Please try again.');return}}const reviewFields=TicketReview.fields(t,selection),lifecycle=life(t,status,now);
 // Store PH call time as Ticket Creation; UTC is only used for pickup calculation.
 const ticketCreation=timeOfCallUTC?timeOfCallPH:(t?.ticketCreation||t?.creation||now);
 if(!t){t={id:crypto.randomUUID(),addedAt:new Date().toISOString(),number,callType:'Inbound Call',creation:ticketCreation,ticketCreation,status,...reviewFields,...lifecycle,pickupSeconds:pickup,pickupMode:manual?'manual':'automatic',timeOfCallPH:clean(timeOfCallPH),timeOfCallUTC,answerTime:answerUTC,stampOnly:false};tickets.unshift(t)}
 else{Object.assign(t,{number,callType:'Inbound Call',status,...reviewFields,...lifecycle,ticketCreation,creation:ticketCreation,timeOfCallPH:timeOfCallPH?clean(timeOfCallPH):(t.timeOfCallPH||''),timeOfCallUTC:timeOfCallUTC||(t.timeOfCallUTC||''),answerTime:answerUTC||t.answerTime||'',pickupSeconds:pickup??t.pickupSeconds??null,pickupMode:pickup!==null?(manual?'manual':'automatic'):t.pickupMode,stampOnly:false})}
 write(tickets);clear();if(manual){document.getElementById('manualPickupMinutes').value='';document.getElementById('manualPickupSeconds').value='';window.calculatePickup?.();}
 if(pickup!==null)toast(`Inbound saved. Adjusted Pickup Time: ${pickup} seconds.`);
 else if(timeOfCallPH)toast('Inbound saved. Ticket Creation set to PH Time of call.');
 else toast('Inbound information saved.');
},true);
})();