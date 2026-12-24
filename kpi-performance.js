(()=>{
'use strict';
const KEY='premiumTicketTracker.kpiEntries.v1',TICKETS='premiumTicketTracker.v1',ATT='premiumTicketTracker.attendance.v1',ARCH='premiumTicketTracker.monthlyArchives.v1';
const root=document.getElementById('kpiPerformancePanel');if(!root)return;
const $=id=>root.querySelector('#'+id);
const datefmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'});
const today=()=>{const p=Object.fromEntries(datefmt.formatToParts(new Date()).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day};
const day=v=>{const s=String(v??'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:''};
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??f}catch{return f}};
const list=v=>Array.isArray(v)?v:[];
const getEntries=()=>list(read(KEY,[]));
const month=(d)=>{const [y,m,n]=d.split('-').map(Number);return new Date(Date.UTC(y,m-1+(n>=25?1:0),1)).toISOString().slice(0,7)};
const shift=(m,n)=>{const [y,v]=m.split('-').map(Number);return new Date(Date.UTC(y,v-1+n,1)).toISOString().slice(0,7)};
const range=m=>({start:shift(m,-1)+'-25',end:m+'-24'});
const label=d=>new Date(d+'T12:00:00+08:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'Asia/Manila'});
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const pct=n=>n==null?'—':n.toFixed(2)+'%';
const num=(n,suffix='')=>n==null?'—':n.toFixed(2)+suffix;
const rate=(n,d)=>d?n/d*100:null;
const qaPass=s=>Number.isFinite(s)&&s>=80&&s<=100;
const scorePickup=n=>n==null?null:n<=1?100:Math.max(0,Math.min(100,100-n/2));
const scoreClose=n=>n==null?null:n<=1.5?100:n>=3?75:100-(n-1.5)/1.5*25;
const parse=v=>{const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);return m?Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6]):NaN};
const duration=t=>{const a=parse(t.creation||t.ticketCreation),b=parse(t.closedTime||t.actualClosedTime);return Number.isFinite(a)&&Number.isFinite(b)&&b>=a?(b-a)/86400000:null};
const attempts=t=>Math.max(1,Number(t.callAttempts)||0,list(t.callAttemptHistory).length);
const attendanceDays=entries=>(Array.isArray(entries)?entries:Object.entries(entries||{}).filter(([,x])=>x).map(([key,x])=>typeof x==='object'?{key,...x}:key)).map(x=>day(typeof x==='string'?x:x?.date||x?.day||x?.key||x?.timestamp||x?.time)).filter(Boolean);
function metrics(m){
 const {start,end}=range(m),within=d=>d&&d>=start&&d<=end;
 const archives=Object.values(read(ARCH,{})).filter(x=>x&&typeof x==='object');
 const all=[...archives.flatMap(x=>list(x.tickets)),...list(read(TICKETS,[]))];
 const dedup=new Map();for(const t of all.filter(Boolean)){const id=t.id||String(t.number||'').trim();if(id)dedup.set(id,t)}
 const active=m===month(today()),periodStart=day(localStorage.getItem('premiumTicketTracker.periodStart.v1'));
 const eligible=t=>['closed','merged','good review','bad review'].includes(String(t.status||'').trim().toLowerCase());
 const currentRows=window.ticketDashboardDataset?.();
 const rows=(active&&periodStart?(Array.isArray(currentRows)?currentRows:list(read(TICKETS,[]))):[...dedup.values()]).filter(t=>eligible(t)&&((active&&periodStart)||within(day(t.carriedIntoPeriod||t.creation||t.ticketCreation||t.stampedTime))));
 const attendance=new Set((active&&periodStart?attendanceDays(read(ATT,[])):[...archives.flatMap(x=>attendanceDays(x.attendance)),...attendanceDays(read(ATT,[]))]).filter(d=>within(d)&&(!(active&&periodStart)||d>=periodStart))).size;
 const inbound=rows.filter(t=>['Inbound','Inbound Call'].includes(t.callType));
 const pickups=inbound.filter(t=>t.pickupSeconds!=null&&String(t.pickupSeconds).trim()!=='').map(t=>Number(t.pickupSeconds)).filter(v=>Number.isFinite(v)&&v>=0);
 const avgPickup=pickups.length&&inbound.length?pickups.reduce((a,b)=>a+b,0)/inbound.length:null;
 const passed=pickups.filter(n=>n<=20).length;
 const closed=rows.filter(t=>['closed','merged'].includes(String(t.status).toLowerCase())&&duration(t)!=null);
 const merged=closed.filter(t=>String(t.status).toLowerCase()==='merged');
 const regular=closed.filter(t=>String(t.status).toLowerCase()!=='merged');
 const entries=getEntries().filter(e=>within(e.date));
 const qa=entries.filter(e=>e.type==='qa'&&Number.isFinite(e.score)&&e.score>=0&&e.score<=100);
 const qpass=qa.filter(e=>qaPass(e.score)).length;
 const ticketReviews=[...dedup.values()].filter(t=>t.status==='Closed'&&TicketReview.isReview(t.reviewStatus)&&within(day(t.reviewDate))).map(t=>({id:'ticket-review:'+t.id,date:day(t.reviewDate),createdAt:t.lastEditedAt||'',type:'ticket-review',good:t.reviewStatus==='Good Review'?1:0,bad:t.reviewStatus==='Bad Review'?1:0,number:t.number}));
 const reviews=[...entries.filter(e=>e.type==='review'),...ticketReviews];
 const good=reviews.reduce((s,e)=>s+(Number(e.good)||0),0),bad=reviews.reduce((s,e)=>s+(Number(e.bad)||0),0);
 return {rows,attendance,calls:rows.reduce((s,t)=>s+attempts(t),0),inbound,pickups,avgPickup,passed,closed,merged,regular,qa,qpass,good,bad,entries:[...entries,...ticketReviews]};
}
function text(id,v){$(id).textContent=v}
let selected=month(today()),editing=null;
const ready=()=>window.FirebaseTicketPersistence?.isReady?.()===true;
function toneFor(value,pass,strong){return value==null||!Number.isFinite(value)?'neutral':value<pass?'bad':value<strong?'warn':'good'}
function setStatus(id,tone,cardSelector,labels={}){const el=$(id);el.textContent=labels[tone]??({neutral:'No data',bad:'Below target',warn:'Passing range',good:'Target achieved'})[tone];el.dataset.tone=tone;root.querySelector(cardSelector).dataset.tone=tone;return tone}
// Match the existing dashboard score bands (75% passing, 90% strong).
const performanceTone=value=>toneFor(value,75,90);
const closingTimeTone=days=>days==null?'neutral':days<=1.5?'good':days<=2.1?'warn':'bad';
// No invented secondary percentage thresholds for reviews or QA.
const reviewScore=(good,bad)=>good+bad?Math.max(0,(good-bad)/(good+bad)*100):null;
const reviewTone=(good,bad)=>!good&&!bad?'neutral':good>=39*bad?'good':3*good>=37*bad?'warn':'bad';
const qaEntryTone=score=>!qaPass(score)?'bad':score===80?'warn':'good';
const qaSummaryTone=(passed,total)=>!total?'neutral':passed===total?'good':5*passed<4*total?'bad':'warn';
const reviewsNeeded=(good,bad)=>Math.max(0,39*bad-good);
// Estimated weights from the supplied Voice KPI rubric. Existing detail calculations are unchanged.
const rubricPoints=(value,minimum,target,weight)=>value==null?null:value<minimum?0:value>=target?weight:value/target*weight;
const closingRubric=days=>days==null?null:days<=1.5?15:days>=3?0:15*(3-days)/1.5;

const metricLabels={review:'Customer review',calls:'UPPD · Calls / attendance',pickup:'20-second pickup rate',closing:'Closing time',qa:'Quality assurance'};
let activeMetric=null,historyFilter='all',historySearch='',metricBreakdown={};
const historyMatches=(e,filter,query)=>{
 if(filter!=='all'&&(filter==='reviews'?e.type==='qa':e.type!==filter))return false;
 const result=e.type==='qa'?e.score+'% '+(qaPass(e.score)?'passed':'failed'):(e.good||0)+' good '+(e.bad||0)+' bad '+(e.number||'')+(e.type==='ticket-review'?' ticket review':' manual customer review');
 const hay=[e.date,label(e.date),e.type,result].join(' ').toLowerCase();return !query||hay.includes(query);
};
function updateDrill(){
 const view=$('kpiDetailsView');view.hidden=!activeMetric;view.dataset.mode=activeMetric==='all'?'all':'single';
 root.querySelectorAll('[data-detail-metric]').forEach(card=>card.hidden=!!activeMetric&&activeMetric!=='all'&&card.dataset.detailMetric!==activeMetric);
 root.querySelectorAll('.kpi-score-table tr[data-metric]').forEach(row=>{const isActive=activeMetric===row.dataset.metric;row.classList.toggle('is-selected',isActive);row.querySelector('button').setAttribute('aria-expanded',String(isActive||activeMetric==='all'))});
 $('kpiShowAll').setAttribute('aria-expanded',String(activeMetric==='all'));$('kpiShowAll').textContent=activeMetric==='all'?'Hide metric details':'All metric details';
 if(!activeMetric)return;
 const info=metricBreakdown[activeMetric];
 text('kpiSelectedTitle',activeMetric==='all'?'All metric details':metricLabels[activeMetric]);
 text('kpiDrillFormula',activeMetric==='all'?'Review the recorded metrics and their supporting counts.':info?.formula||'No recorded data for this cutoff.');
 text('kpiDrillPoints',info?.points==null?'':info.points.toFixed(2)+' / '+info.weight+' pts');$('kpiDrillPoints').hidden=activeMetric==='all'||info?.points==null;
}
function chooseMetric(key){activeMetric=activeMetric===key?null:key;updateDrill()}

const simKeys=['review','calls','pickup','closing','qa'];
const simWeights=[25,20,20,15,20];
let toolSnapshot=null,simCutoff=null,simDirty=false,simActual=[];
const simPoints=(key,value)=>key==='review'?rubricPoints(value,85,95,25):key==='calls'?rubricPoints(value,15,25,20):key==='pickup'?rubricPoints(value,75,90,20):key==='closing'?closingRubric(value):rubricPoints(value,80,100,20);
function toolNumber(id,min,max=Infinity){const field=$(id),v=Number(field.value);return field.value!==''&&Number.isFinite(v)&&v>=min&&v<=max?v:null}
function scoreScenario(values){let sum=0,weight=0;const points=values.map((v,i)=>simPoints(simKeys[i],v));points.forEach((v,i)=>{if(v!=null){sum+=v;weight+=simWeights[i]}});return {sum,weight,points}}
const scenarioLabel=s=>s.weight?s.sum.toFixed(2)+' / '+s.weight+' pts':'—';
function syncRange(key,value){const slider=$('kpiRange-'+key);if(value!=null&&value>Number(slider.max))slider.max=Math.ceil(value);slider.value=value??0}
function setScenario(values){simKeys.forEach((key,i)=>{const value=values[i];$('kpiSim-'+key).value=value==null?'':String(value);syncRange(key,value)});renderScenario()}
function renderScenario(){
 const values=simKeys.map(key=>toolNumber('kpiSim-'+key,0,['review','pickup','qa'].includes(key)?100:Infinity));
 const s=scoreScenario(values),a=scoreScenario(simActual);
 text('kpiSimTotal',scenarioLabel(s));text('kpiSimActual',scenarioLabel(a));
 const comparable=s.weight>0&&s.points.every((v,i)=>(v==null)===(a.points[i]==null));
 const delta=s.sum-a.sum;
 text('kpiSimDelta',comparable?(Math.abs(delta)<.005?'No change':(delta>0?'+':'')+delta.toFixed(2)+' pts vs actual'):'Compare matching metrics');
 $('kpiSimDelta').dataset.tone=comparable?(delta>.005?'good':delta<-.005?'bad':'neutral'):'neutral';
 text('kpiSimCoverage',s.weight&&s.weight<100?'Partial score · '+s.points.filter(v=>v!=null).length+' of 5 metrics':s.weight===100?'All five metrics included':'Enter a metric to simulate');
 simKeys.forEach((key,i)=>{const p=s.points[i],el=$('kpiSimPoints-'+key);el.textContent=p==null?'—':p.toFixed(2)+' / '+simWeights[i];el.dataset.tone=p==null?'neutral':p===simWeights[i]?'good':p===0?'bad':'warn'});
}
const ceilNeed=x=>Math.max(0,Math.ceil(x-1e-9));
const qaNeeded=(pass,total,target)=>ceilNeed((target*total-pass)/(1-target));
function planRow(key,result,detail,tone){text('kpiPlanResult-'+key,result);text('kpiPlanDetail-'+key,detail);$('kpiPlanResult-'+key).dataset.tone=tone}
function renderPlanner(){
 if(!toolSnapshot)return;
 const {m,closing}=toolSnapshot;const extra=toolNumber('kpiPlanDays',0,31),future=toolNumber('kpiPlanClosing',0,1.49);
 const g=m.good+m.bad?reviewsNeeded(m.good,m.bad):1;
 planRow('review',g?g+' good review'+(g===1?'':'s')+' needed':'Target achieved',m.good+' good · '+m.bad+' bad · 95% target',g?'warn':'good');
 if(extra==null||!Number.isInteger(extra))planRow('calls','Enter valid workdays','Use an integer from 0 to 31.','neutral');
 else if(!m.attendance&&!extra)planRow('calls','Add workdays','Attendance is required to calculate UPPD.','neutral');
 else{const n=ceilNeed(25*(m.attendance+extra)-m.calls);planRow('calls',n?n+' call attempts needed':'Target achieved',m.calls+' attempts · '+(m.attendance+extra)+' planned total workdays · 25/day target',n?'warn':'good')}
 const p=m.inbound.length?Math.max(m.pickups.length?0:1,9*m.inbound.length-10*m.passed):1;
 planRow('pickup',p?p+' fast pickup'+(p===1?'':'s')+' needed':'Target achieved',m.passed+' within 20s of '+m.inbound.length+' inbound · assumes all new calls answered within 20s',p?'warn':'good');
 if(future==null)planRow('closing','Enter valid average','Use a future average of 0–1.49 days.','neutral');
 else{const n=closing==null?1:ceilNeed((closing-1.5)*m.closed.length/(1.5-future));planRow('closing',n?n+' closed ticket'+(n===1?'':'s')+' needed':'Target achieved',m.closed.length+' closed / merged · '+num(closing,' days')+' current average · future '+future+' d average',n?'warn':'good')}
 const total=m.qa.length,pass=m.qpass;
 if(!total)planRow('qa','1 passing QA needed','An individual score of 80% or above is a pass.','warn');
 else if(pass===total)planRow('qa','Target achieved',pass+' of '+total+' passed · 100% target','good');
 else {const n80=qaNeeded(pass,total,.8),n90=qaNeeded(pass,total,.9);planRow('qa',n80?n80+' passes to reach 80%':n90?n90+' passes to reach 90%':'90% milestone achieved',pass+' of '+total+' passed · 100% cannot be reached by adding passes alone'+(n80||n90?' · '+n90+' passes to 90%':''),'warn')}
}
function refreshTools(m,closing,qrate,review,calls,pickup){
 toolSnapshot={m,closing};simActual=[review,calls,pickup,closing,qrate];
 if(simCutoff!==selected){simCutoff=selected;simDirty=false;$('kpiPlanDays').value='0';$('kpiPlanClosing').value='0.5'}
 if(!simDirty)setScenario(simActual);else renderScenario();renderPlanner();
}
function bindToolToggle(name){const button=$('kpi'+name+'Toggle'),panel=$('kpi'+name+'Panel');button.onclick=()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden))}}
bindToolToggle('Simulator');bindToolToggle('Planner');
$('kpiSimulatorReset').onclick=()=>{simDirty=false;setScenario(simActual)};
simKeys.forEach(key=>{$('kpiSim-'+key).addEventListener('input',()=>{simDirty=true;syncRange(key,toolNumber('kpiSim-'+key,0,['review','pickup','qa'].includes(key)?100:Infinity));renderScenario()});$('kpiRange-'+key).addEventListener('input',e=>{simDirty=true;$('kpiSim-'+key).value=e.target.value;renderScenario()})});
$('kpiPlanDays').addEventListener('input',renderPlanner);$('kpiPlanClosing').addEventListener('input',renderPlanner);

function renderWeighted(m,closing,qrate,review){
 const calls=m.attendance?m.calls/m.attendance:null,pickup=m.pickups.length&&m.inbound.length?rate(m.passed,m.inbound.length):null;
 const rows=[['kpiWeightedReview',review,pct(review),rubricPoints(review,85,95,25),25],['kpiWeightedCalls',calls,num(calls),rubricPoints(calls,15,25,20),20],['kpiWeightedPickup',pickup,pct(pickup),rubricPoints(pickup,75,90,20),20],['kpiWeightedClose',closing,num(closing,' d'),closingRubric(closing),15],['kpiWeightedQA',qrate,pct(qrate),rubricPoints(qrate,80,100,20),20]];
 let sum=0,available=0,known=0;
 for(const [id,value,actual,points,weight] of rows){const row=$(id);row.querySelector('[data-field=actual]').textContent=actual;row.querySelector('[data-field=point-label]').textContent=points==null?'—':points.toFixed(2)+' / '+weight;row.style.setProperty('--point-fill',(points==null?0:100*points/weight)+'%');row.dataset.tone=points==null?'neutral':points===weight?'good':points===0?'bad':'warn';if(points!=null){sum+=points;available+=weight;known++}}
 
 const formulas={
 review:review==null?'No reviews recorded.':'('+m.good+' good − '+m.bad+' bad) ÷ '+(m.good+m.bad)+' total × 100 = '+pct(review)+' · '+(review>=95?'Full 25 points':reviewsNeeded(m.good,m.bad)+' more good reviews to reach 95%'),
 calls:calls==null?'Record attendance to calculate UPPD.':m.calls+' attempts ÷ '+m.attendance+' attendance days = '+num(calls)+' · '+(calls>=25?'Full 20 points':Math.max(0,Math.ceil(25*m.attendance-m.calls))+' additional attempts to reach 25/day at current attendance'),
 pickup:pickup==null?'No measured inbound pickup times.':m.passed+' within 20s ÷ '+m.inbound.length+' inbound calls = '+pct(pickup)+' · '+(m.inbound.length-m.pickups.length)+' missing pickup time(s) included in denominator',
 closing:closing==null?'No verified closed or merged tickets.':m.closed.length+' closed / merged tickets · '+num(closing,' days')+' average · '+(closing<=1.5?'Full 15 points':closing>=3?'No weighted points':'15 × (3 − average days) ÷ 1.5'),
 qa:qrate==null?'No QA evaluations recorded.':m.qpass+' passed ÷ '+m.qa.length+' evaluations × 100 = '+pct(qrate)+' · '+(qrate===100?'Full 20 points':'80% or higher per evaluation counts as passed')
 };
 for(const [id,value,actual,points,weight] of rows){const key=$(id).dataset.metric;metricBreakdown[key]={formula:formulas[key],points,weight}}
 updateDrill();
 refreshTools(m,closing,qrate,review,calls,pickup);

 text('kpiWeightedTotal',known?sum.toFixed(2):'—');text('kpiWeightedDenominator','/ '+(available||100)+' pts');text('kpiScoreCoverage',known===5?'Estimated base score · bonuses excluded':known?known+' of 5 metrics available · partial score':'No performance data for this cutoff');
}
function render(){
 const m=metrics(selected),r=range(selected),closing=mean(m.closed.map(duration)),qrate=rate(m.qpass,m.qa.length),review=reviewScore(m.good,m.bad),prate=rate(m.passed,m.pickups.length);
 renderWeighted(m,closing,qrate,review);
 text('kpiPeriod',label(r.start)+' – '+label(r.end));$('kpiNext').disabled=selected>=month(today());
 text('kpiClose',num(closing,' days'));text('kpiCloseScore',pct(scoreClose(closing)));setStatus('kpiCloseStatus',closingTimeTone(closing),'.kpi-closing-card',{bad:'Over 2.1 days',warn:'Within 2.1 days',good:'Within 1.5 days'});$('kpiCloseScore').closest('.kpi-feature').dataset.tone=performanceTone(scoreClose(closing));text('kpiRegular',num(mean(m.regular.map(duration)),'d')+' · '+m.regular.length+' tickets');text('kpiMerged',num(mean(m.merged.map(duration)),'d')+' · '+m.merged.length+' tickets');
 text('kpiCalls',num(m.attendance?m.calls/m.attendance:null));text('kpiAttempts',m.calls);text('kpiAttendance',m.attendance+' days');root.querySelector('.kpi-calls-card').dataset.tone='neutral';
 text('kpiReview',pct(review));text('kpiGood',m.good);text('kpiBad',m.bad);text('kpiReviewTotal',m.good+m.bad);text('kpiGoodRate',pct(rate(m.good,m.good+m.bad)));text('kpiBadRate',pct(rate(m.bad,m.good+m.bad)));text('kpiReviewFormula',m.good+m.bad?'('+m.good+' good − '+m.bad+' bad) ÷ '+(m.good+m.bad)+' total × 100':'No reviews yet · (Good − bad) ÷ total × 100');$('kpiReviewBar').style.width=(review??0)+'%';$('kpiReviewBar').parentElement.classList.toggle('has-reviews',m.good+m.bad>0);setStatus('kpiReviewStatus',reviewTone(m.good,m.bad),'.kpi-review-card',{bad:'Below 85% · Failed',warn:'85%+ · Below target',good:'95%+ · Passed'});const needed=reviewsNeeded(m.good,m.bad);text('kpiRecoveryCount',review==null?'—':needed);text('kpiRecoveryTitle',review==null?'Good reviews needed':needed?'Good reviews needed':'95% target achieved');text('kpiRecoveryNote',review==null?'39 good reviews per bad review':needed?'Additional good reviews to reach 95%':'39 good reviews offset each bad review');$('kpiRecovery').dataset.tone=reviewTone(m.good,m.bad);
 text('kpiPickup',pct(scorePickup(m.avgPickup)));setStatus('kpiPickupStatus',performanceTone(scorePickup(m.avgPickup)),'.kpi-pickup-card',{bad:'Below 75% · Failed',warn:'75%+ · Passed',good:'90%+ · Target met'});$('kpiPickupBar').style.width=(scorePickup(m.avgPickup)??0)+'%';text('kpiPassRate',pct(prate));text('kpiPickupAvg',num(m.avgPickup,'s'));text('kpiPickupCount',m.passed+' passed · '+(m.pickups.length-m.passed)+' failed · '+(m.inbound.length-m.pickups.length)+' missing');
 text('kpiQA',pct(qrate));setStatus('kpiQAStatus',qaSummaryTone(m.qpass,m.qa.length),'.kpi-qa',{bad:'Below 80% · Failed',warn:'80%+ · Passed',good:'100% · All passed'});$('kpiQABar').style.width=(qrate??0)+'%';text('kpiQATotal',m.qa.length);text('kpiQAPass',m.qpass);text('kpiQAFail',m.qa.length-m.qpass);text('kpiQAFormula',m.qa.length?m.qpass+' passed ÷ '+m.qa.length+' evaluations × 100':'Passed evaluations ÷ total evaluations × 100');
 const tbody=$('kpiHistory');tbody.replaceChildren();
 const entries=m.entries.filter(e=>historyMatches(e,historyFilter,historySearch)).sort((a,b)=>b.date.localeCompare(a.date)||String(b.createdAt).localeCompare(String(a.createdAt)));
 text('kpiHistoryCount',historyFilter==='all'&&!historySearch?entries.length+' '+(entries.length===1?'entry':'entries'):entries.length+' of '+m.entries.length+' entries');
 if(!entries.length){const row=tbody.insertRow();const td=row.insertCell();td.colSpan=5;td.textContent=historyFilter==='all'&&!historySearch?'No QA or review entries for this cutoff.':'No entries match your filters.';td.className='kpi-empty'}
 for(const e of entries){
  const tr=tbody.insertRow();
  const values=[label(e.date),e.type==='qa'?'Quality Assurance':e.type==='ticket-review'?'Ticket review':'Manual customer review',e.type==='qa'?e.score+'% · '+(qaPass(e.score)?'Passed':'Failed'):e.type==='ticket-review'?(e.good?'Good Review':'Bad Review')+' · '+(e.number||'Ticket'):e.good+' good · '+e.bad+' bad',e.type==='qa'?(qaPass(e.score)?'100%':'0%'):'—'];values.forEach((v,i)=>{const td=tr.insertCell();if(i===2&&e.type==='qa'){const badge=document.createElement('span');badge.className='kpi-result-badge';badge.dataset.tone=qaEntryTone(e.score);badge.textContent=v;td.appendChild(badge)}else td.textContent=v})
  const action=tr.insertCell();if(e.type==='ticket-review'){action.textContent='Change ticket status';continue}for(const [name,fn] of [['Edit',()=>open(e.type,e)],['Delete',async()=>{if(!ready())return;if(!await TicketDialogs.confirm({title:'Delete KPI entry?',message:'This evaluation or manual review will be removed from your KPI calculation.',detail:label(e.date),tone:'danger',confirmLabel:'Delete entry'}))return;if(!ready())return;save(getEntries().filter(x=>x.id!==e.id))}]]){
   const b=document.createElement('button');b.type='button';b.className='kpi-link';b.textContent=name;b.disabled=!ready();b.addEventListener('click',fn);action.appendChild(b)}
 }
 $('kpiAddQA').disabled=!ready();for(const id of ['kpiAddReview','kpiAddGood','kpiAddBad'])$(id).disabled=!ready();
 text('kpiSyncHint',ready()?'':'Connect to Firebase to add or edit evaluations.');
}
function save(entries){
 if(!ready())return false;
 localStorage.setItem(KEY,JSON.stringify(entries));render();return true
}
const dialog=$('kpiDialog'),form=$('kpiForm');
function preview(){
 const v=$('kpiScore').value,score=Number(v);text('kpiScoreResult',v!==''&&Number.isFinite(score)&&score>=0&&score<=100?(qaPass(score)?'Passed · Counts as 100%':'Failed · Counts as 0%'):'Enter a score from 0 to 100');$('kpiScoreResult').dataset.tone=v!==''&&score>=0&&score<=100?qaEntryTone(score):'neutral';
}
function open(type,e=null,preset=null){
 if(!ready())return;editing=e;form.reset();$('kpiEntryType').value=type;
 const r=range(selected);$('kpiDate').value=e?.date||(today()>=r.start&&today()<=r.end?today():r.end);
 $('kpiDate').max=today();$('kpiQAFIELDS').hidden=type!=='qa';$('kpiReviewFields').hidden=type!=='review';
 $('kpiScore').required=type==='qa';$('kpiGoodInput').required=type==='review';$('kpiBadInput').required=type==='review';
 $('kpiScore').disabled=type!=='qa';$('kpiGoodInput').disabled=type!=='review';$('kpiBadInput').disabled=type!=='review';
 $('kpiScore').value=e?.score??'';$('kpiGoodInput').value=e?.good??(preset==='good'?1:0);$('kpiBadInput').value=e?.bad??(preset==='bad'?1:0);
 text('kpiDialogTitle',(e?'Edit ':'Add ')+(type==='qa'?'QA evaluation':'customer review'));text('kpiFormError','');preview();dialog.showModal();
}
$('kpiScore').addEventListener('input',preview);
$('kpiCloseDialog').onclick=() => dialog.close();$('kpiCancel').onclick=()=>dialog.close();
form.addEventListener('submit',e=>{
 e.preventDefault();if(!ready()){text('kpiFormError','Wait for Firebase to connect.');return}
 const type=$('kpiEntryType').value,date=$('kpiDate').value;
 if(!day(date)||date>today()){text('kpiFormError','Select a valid evaluation date.');return}
 let entry={id:editing?.id||crypto.randomUUID(),createdAt:editing?.createdAt||new Date().toISOString(),type,date};
 if(type==='qa'){
  const score=Number($('kpiScore').value);
  if($('kpiScore').value===''||!Number.isFinite(score)||score<0||score>100){text('kpiFormError','Enter a score from 0–100.');return}
  Object.assign(entry,{score});if(editing&&Object.prototype.hasOwnProperty.call(editing,'markdowns'))entry.markdowns=editing.markdowns;
 }else{
  const good=Number($('kpiGoodInput').value),bad=Number($('kpiBadInput').value);
  if(!Number.isInteger(good)||!Number.isInteger(bad)||good<0||bad<0||good+bad===0){text('kpiFormError','Enter at least one good or bad review.');return}
  Object.assign(entry,{good,bad});
 }
 selected=month(date);if(save([...getEntries().filter(x=>x.id!==entry.id),entry]))dialog.close();
});
root.querySelectorAll('.kpi-score-table tr[data-metric]').forEach(row=>row.addEventListener('click',e=>{if(e.target.closest('a,input,select'))return;chooseMetric(row.dataset.metric)}));
$('kpiShowAll').onclick=()=>chooseMetric('all');$('kpiHideDetails').onclick=()=>{const key=activeMetric;activeMetric=null;updateDrill();const trigger=key==='all'?$('kpiShowAll'):root.querySelector('.kpi-metric-trigger[data-metric="'+key+'"]');trigger?.focus()};
$('kpiHistoryFilter').onchange=e=>{historyFilter=e.target.value;render()};$('kpiHistorySearch').oninput=e=>{historySearch=e.target.value.trim().toLowerCase();render()};
$('kpiAddQA').onclick=()=>open('qa');$('kpiAddReview').onclick=()=>open('review');$('kpiAddGood').onclick=()=>open('review',null,'good');$('kpiAddBad').onclick=()=>open('review',null,'bad');
$('kpiPrevious').onclick=()=>{selected=shift(selected,-1);render()};$('kpiNext').onclick=()=>{if(selected<month(today())){selected=shift(selected,1);render()}};$('kpiCurrent').onclick=()=>{selected=month(today());render()};
let queued=false;function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(document.documentElement.dataset.trackerView==='kpi')render()})}
for(const event of ['tracker-view-changed','firebase-memory-write','ticket-live-sync','ticket-data-updated','ticket-record-saved','attendance-updated','call-attempt-updated','ticket-period-data-updated','ticket-cloud-save','kpi-persistence-ready','storage'])window.addEventListener(event,schedule);
window.addEventListener('load',schedule);render();
})();