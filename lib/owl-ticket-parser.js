
export function parseOwlTicket(payload) {
  const d = payload?.data;
  if (payload?.code !== 0 || !d || !/^\d{1,20}$/.test(String(d.id))) throw new Error('Invalid or expired OWL ticket link.');
  const unix = value => Number.isSafeInteger(value) && value > 0 && value < 4102444800 ? value * 1000 : null;
  const created = unix(d.sourceCreatedAt), assigned = unix(d.assignedToAgentAt);
  if (!created || !assigned || assigned < created) throw new Error('Missing or invalid agent assignment time.');
  if (d.rawAssignedToAgentAt && d.rawAssignedToAgentAt !== d.assignedToAgentAt) throw new Error('Multiple assignment times — review ticket manually.');
  const voices = Array.isArray(d.messages) ? d.messages.filter(m => m.messageType === 'voice' && /^Direction:\s*inbound\b/im.test(String(m.body))) : [];
  if (voices.length !== 1) throw new Error('Expected one completed inbound call; review ticket manually.');
  const body = String(voices[0].body);
  const match = body.match(/^Started at:\s*(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) UTC\s*$/m);
  if (!match || !/^Answered by:\s*\S/im.test(body)) throw new Error('No verified call answer timestamp.');
  const answer = Date.parse(match[1] + 'T' + match[2] + 'Z');
  if (!Number.isFinite(answer) || answer < assigned || answer < created) throw new Error('Call timestamps are inconsistent.');
  const pickupSeconds = (answer-assigned)/1000;
  return { ticketNumber:String(d.id), createdAt:new Date(created).toISOString(), assignedAt:new Date(assigned).toISOString(), answeredAt:new Date(answer).toISOString(), pickupSeconds };
}
