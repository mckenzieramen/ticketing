import { parseOwlTicket } from '../../lib/owl-ticket-parser.js';
const headers = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
const reply = (body,status=200)=>new Response(JSON.stringify(body),{status,headers});

async function timedFetch(url,options,ms){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),ms);
  try{return await fetch(url,{...options,signal:controller.signal});}finally{clearTimeout(timer);}
}
async function addGptReview(data, request, env) {
  if(data.callType==='Outbound Call')return {...data,aiStatus:'not-applicable'};
  // The deterministic timestamp result is always authoritative. The model
  // receives only a duration and the target, never identifiers or call data.
  if (!env.OPENAI_API_KEY || !env.OPENAI_ALLOWED_UID) return {...data,aiStatus:'not-configured'};
  const bearer=request.headers.get('Authorization')||'';
  if (!/^Bearer [A-Za-z0-9_.-]{20,4096}$/.test(bearer)) return {...data,aiStatus:'sign-in-required'};
  try {
    const auth=await timedFetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+encodeURIComponent(env.FIREBASE_WEB_API_KEY||"AIzaSyBYxjcIbOpjx-gaVnbrkI6n22-FahZL3AM"),{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:bearer.slice(7)}),
    },5000);
    if(!auth.ok) return {...data,aiStatus:'auth-unavailable'};
    const account=(await auth.json()).users?.[0];
    if(!account || account.disabled || account.localId!==env.OPENAI_ALLOWED_UID) return {...data,aiStatus:'not-authorized'};
    const r=await timedFetch('https://api.openai.com/v1/responses',{
      method:'POST',headers:{'Authorization':'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({model:env.OPENAI_MODEL||'gpt-6-luna',...(!env.OPENAI_MODEL?{reasoning:{effort:'none'}}:{}),store:false,max_output_tokens:120,instructions:'Review an agent pickup metric in one short English sentence. Agent pickup is the difference between assignment and answer; 20 seconds or less passes. State whether it is within the target. Do not mention customer or ticket data. The provided computed result is authoritative.',input:JSON.stringify({pickupSeconds:data.pickupSeconds,targetSeconds:20,passed:data.pickupSeconds<=20})}),
      
    },8000);
    if(!r.ok) return {...data,aiStatus:'unavailable'};
    const j=await r.json();const summary=(j.output||[]).flatMap(item=>item.content||[]).filter(c=>c.type==='output_text').map(c=>c.text).join(' ').trim().slice(0,300);
    return summary?{...data,aiStatus:'reviewed',aiSummary:summary}:{...data,aiStatus:'unavailable'};
  }catch{return {...data,aiStatus:'unavailable'};}
}

export async function onRequestPost({request,env}) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply({error:'Use the ticket tracker to import.'},403);
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply({error:'Invalid request.'},415);
  let raw;
  try { raw = await request.text(); } catch { return reply({error:'Invalid request.'},400); }
  if (raw.length > 4096) return reply({error:'Invalid link.'},400);
  let token;
  try { token = JSON.parse(raw).token; } catch { return reply({error:'Invalid link.'},400); }
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{10,2000}\.[A-Za-z0-9_-]{20,200}$/.test(token)) return reply({error:'Invalid OWL share token.'},400);
  const upstream = 'https://owl-api.xtool.com/xpilot-ai/v1/xpilot/share/ticket?token='+encodeURIComponent(token);
  let response;
  try{
    response=await timedFetch(upstream,{redirect:'manual',headers:{Accept:'application/json'},cache:'no-store'},12000);
  }catch{
    return reply({error:'Could not reach OWL from the server. Retry or open the original OWL link.',code:'OWL_NETWORK'},502);
  }
  if(response.status>=300&&response.status<400)return reply({error:'OWL redirected the request. Open the original link to check its status.',code:'OWL_REDIRECT'},502);
  if(response.status===401||response.status===403||response.status===404||response.status===410)return reply({error:'OWL rejected the link. Check whether it is expired or requires access.',code:'OWL_ACCESS'},422);
  if(response.status===429)return reply({error:'OWL is rate-limiting requests. Try again later.',code:'OWL_RATE_LIMIT'},429);
  if(!response.ok)return reply({error:'OWL could not provide the ticket (HTTP '+response.status+'). Try again later.',code:'OWL_UPSTREAM'},502);
  let data;
  try{data=await response.json()}catch{return reply({error:'OWL did not return ticket data. Open the original link to verify it.',code:'OWL_RESPONSE'},502)}
  try{return reply(await addGptReview(parseOwlTicket(data),request,env));}catch(e){return reply({error:e.message,code:'OWL_INVALID'},422)}
}
