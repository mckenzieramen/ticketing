import { parseOwlTicket } from '../../lib/owl-ticket-parser.js';
const headers = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
const reply = (body,status=200)=>new Response(JSON.stringify(body),{status,headers});
export async function onRequestPost({request}) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply({error:'Use the ticket tracker to import.'},403);
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply({error:'Invalid request.'},415);
  let raw;
  try { raw = await request.text(); } catch { return reply({error:'Invalid request.'},400); }
  if (raw.length > 4096) return reply({error:'Invalid link.'},400);
  let token;
  try { token = JSON.parse(raw).token; } catch { return reply({error:'Invalid link.'},400); }
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{10,2000}\.[A-Za-z0-9_-]{20,200}$/.test(token)) return reply({error:'Invalid OWL share token.'},400);
  const upstream = 'https://owl-api.xtool.com/xpilot-ai/v1/xpilot/share/ticket?token='+encodeURIComponent(token);
  try {
    const response = await fetch(upstream,{redirect:'error',headers:{Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(12000)});
    if (!response.ok) return reply({error:'OWL could not open this link. Check whether it expired.'},422);
    const data=await response.json();
    try { return reply(parseOwlTicket(data)); } catch(e) { return reply({error:e.message},422); }
  } catch { return reply({error:'OWL connection unavailable. Try again or use manual entry.'},502); }
}
