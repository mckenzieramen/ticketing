(()=>{'use strict';
if(window.ticketRecordsLoaderReady)return;window.ticketRecordsLoaderReady=true;
const panel=document.querySelector('.records-panel'),state=document.getElementById('recordsLoading');
if(!panel||!state)return;
let generation=0;
const css=document.createElement('style');
css.textContent=`
.records-panel.records-loading .records-loading-state{display:block!important;text-align:left;min-height:0;padding:10px 0 0;background:transparent;color:inherit}
.records-panel.records-loading .records-loading-state>strong,.records-panel.records-loading .records-loading-state>small{display:none}
.tts-sk-summary{border:1px solid #e4e0d5;border-radius:12px;padding:14px;margin-bottom:12px}
.tts-sk-grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px;margin-top:12px}
.tts-sk-card{border:1px solid #e4e0d5;border-radius:8px;padding:10px;min-height:86px;display:grid;gap:9px}
.tts-sk-line{display:block;height:10px;border-radius:5px;background:linear-gradient(100deg,#e9e6db 25%,#faf8f1 50%,#e9e6db 75%);background-size:220% 100%;animation:ttsSkShimmer 1.4s ease-in-out infinite}
.tts-sk-table{display:grid;border:1px solid #e4e0d5;border-radius:8px;overflow:hidden}
.tts-sk-row{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:0;padding:12px 0;border-bottom:1px solid #e4e0d5}
.tts-sk-row>.tts-sk-line{margin:0 9px;min-width:0}.tts-sk-row:first-child{background:#eeece2}
.records-panel.tts-records-reveal .table-scroll{animation:ttsSkReveal .22s ease-out}
@keyframes ttsSkShimmer{to{background-position:-220% 0}}
@keyframes ttsSkReveal{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
@media(max-width:800px){.tts-sk-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.tts-sk-line,.records-panel.tts-records-reveal .table-scroll{animation:none}}
`;
document.head.appendChild(css);
function alignSkeleton(){
 const table=panel.querySelector('.table-scroll table');
 const headers=table?.querySelectorAll('thead th');
 if(headers?.length){
 const widths=Array.from(headers,h=>h.getBoundingClientRect().width);
 if(widths.every(w=>w>0))state.querySelectorAll('.tts-sk-row').forEach(row=>row.style.gridTemplateColumns=widths.map(w=>w+'fr').join(' '));
 }
}
function start(){document.documentElement.classList.add('metrics-pending');generation++;const widths=Array.from(panel.querySelectorAll('.table-scroll thead th'),h=>h.getBoundingClientRect().width);panel.classList.remove('tts-records-reveal','records-load-error');panel.classList.add('records-loading');panel.setAttribute('aria-busy','true');state.innerHTML='<span class="tts-sk-line" style="position:absolute;width:1px;height:1px;overflow:hidden" aria-label="Loading ticket records"></span><div aria-hidden="true"><div class="tts-sk-summary"><span class="tts-sk-line" style="width:110px"></span><div class="tts-sk-grid">'+Array.from({length:8},()=>'<div class="tts-sk-card"><span class="tts-sk-line"></span><span class="tts-sk-line" style="width:55%;height:17px"></span><span class="tts-sk-line" style="width:80%"></span></div>').join('')+'</div></div><div class="tts-sk-table">'+Array.from({length:7},()=>'<div class="tts-sk-row">'+Array.from({length:12},()=>'<span class="tts-sk-line"></span>').join('')+'</div>').join('')+'</div></div>';if(widths.length===12&&widths.every(w=>w>0))state.querySelectorAll('.tts-sk-row').forEach(row=>row.style.gridTemplateColumns=widths.map(w=>w+'fr').join(' '));else alignSkeleton()}
function ready(){const current=generation;requestAnimationFrame(()=>{if(current!==generation)return;try{const list=JSON.parse(localStorage.getItem('premiumTicketTracker.v1')||'[]');window.instantRenderTicketRecords?.(list);requestAnimationFrame(()=>{if(current!==generation)return;panel.classList.remove('records-loading','records-load-error');panel.classList.add('tts-records-reveal');panel.setAttribute('aria-busy','false');window.dispatchEvent(new CustomEvent('ticket-records-ready'))})}catch{fail()}})}
function fail(){generation++;panel.classList.remove('records-loading');panel.classList.add('records-load-error');panel.setAttribute('aria-busy','false');state.innerHTML='<strong>Unable to load records</strong><small>Please check your connection and try again.</small><button type="button">Try again</button>';state.querySelector('button').onclick=()=>location.reload()}
window.TicketRecordsLoading={start,ready,fail};
})();
