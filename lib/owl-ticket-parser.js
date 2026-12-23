export function parseOwlTicket(payload) {
  const d=payload?.data;
  if(payload?.code!==0||!d||!/^\d{1,20}$/.test(String(d.id)))throw Error('Invalid or expired OWL ticket link.');
  const unix=v=>Number.isSafeInteger(v)&&v>0&&v<4102444800?v*1000:null;
  const created=unix(d.sourceCreatedAt);
  if(!created)throw Error('Missing or invalid ticket creation time.');
  const ticketNumber=String(d.id),createdAt=new Date(created).toISOString();
  const voices=Array.isArray(d.messages)?d.messages.filter(m=>m.messageType==='voice'):[];
  const inbound=voices.filter(m=>/^\s*Direction:\s*inbound\b/im.test(String(m.body)));
  const outbound=voices.filter(m=>/^\s*Direction:\s*outbound\b/im.test(String(m.body)));
  // OWL source type 12 is outbound, 11 inbound. Do not confuse outbound
  // connection time with a customer's inbound agent pickup time.
  if(Number(d.sourceType)===12||(!inbound.length&&outbound.length&&Number(d.sourceType)!==11)){
    return {ticketNumber,createdAt,callType:'Outbound Call',assignedAt:null,answeredAt:null,pickupSeconds:null};
  }
  const assigned=unix(d.assignedToAgentAt);
  if(!created||!assigned||assigned<created)throw Error('Missing or invalid agent assignment time.');
  if(d.rawAssignedToAgentAt&&d.rawAssignedToAgentAt!==d.assignedToAgentAt)throw Error('Multiple assignment times — review ticket manually.');
  const answers=inbound.flatMap(m=>{
    const body=String(m.body);
    const match=body.match(/^\s*Started at:\s*(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) UTC\s*$/m);
    const agent=body.match(/^\s*Answered by:\s*([^\r\n]+)$/m)?.[1]?.trim();
    if(!match||!agent||/^(?:none|unknown|n\/a|unanswered|not answered|—|-|\*+)$/i.test(agent))return [];
    const answer=Date.parse(match[1]+'T'+match[2]+'Z');
    return Number.isFinite(answer)&&answer>=assigned&&answer>=created?[answer]:[];
  });
  if(!answers.length)throw Error(inbound.length?'No verified inbound answer timestamp.':'No inbound call found in this ticket.');
  const answer=Math.min(...answers);
  return {ticketNumber,createdAt,callType:'Inbound Call',assignedAt:new Date(assigned).toISOString(),answeredAt:new Date(answer).toISOString(),pickupSeconds:(answer-assigned)/1000};
}
