// Prepared answers, used only when the live model cannot be reached. The panel says so when they are in use.
const ANSWERS = [
  { match: /\b(price|pricing|cost|how much|quote|fee|budget|charge)/i, text: 'We don’t publish a price, because it depends on which tools we connect and which two workflows you pick. I’ve drafted a text you can send us.', draft: 'Hi, I’d like to talk about AI agents for my business. What would it cost to start with two workflows?' },
  { match: /\b(contact|call you|text you|phone|reach|talk to (someone|a person|a human)|meet|address|located|location|where are you)/i, text: 'We’re in Southlake, Texas. Call or text 682-514-9947. Here’s a draft you can edit and send.', draft: 'Hi, I found your site and would like to talk about AI agents for my business.' },
  { match: /\b(safe|secur|priva|data|permission|hack|leak|trust|ssn|compliance)/i, text: 'Staff only get answers from files their role can already open. Personal details are masked, connections are read-only wherever possible, and you approve anything that leaves the business.', section: 'control' },
  { match: /\b(show|demo|see|example|working together|in action)/i, text: 'Here’s a simulated one. A customer calls at 9:12 PM and five agents hand the job along. It stops for your approval.', section: 'demo' },
  { match: /\b(result|proof|evidence|really work|case|roi|stat)/i, text: 'These are published results from other companies, not our clients. Each one links to its source.', section: 'proof' },
  { match: /\b(long|timeline|start|begin|process|steps|weeks|days|onboard)/i, text: 'Weeks 1 and 2, agents only answer. Weeks 3 and 4, they draft and you approve. They act alone only after accuracy passes 95%.', section: 'method' },
  { match: /\b(man friday|manfriday|qash\.solutions|budget app|built|portfolio|github|products)/i, text: 'Two of our own: Man Friday turns a website into short videos, and Qash is a private budgeting app with no AI in it, on purpose.', section: 'built' },
  { match: /\b(dental|dentist|clinic|doctor|medical|salon|spa|vet)/i, text: 'For an appointment business, agents could answer after-hours calls, fill canceled slots from a waitlist, and draft reminders. You’d approve what goes out.', section: 'demo' },
  { match: /\b(restaurant|cafe|retail|store|shop|inventory|warehouse)/i, text: 'Agents could watch stock against what is selling, draft the reorder, and answer routine customer questions. You’d approve the order.', section: 'demo' },
  { match: /\b(plumb|hvac|contractor|roof|electric|landscap|construction|repair)/i, text: 'Agents could answer calls while you’re on a job, book the visit against your real calendar, and draft the invoice. You’d approve each one.', section: 'demo' },
  { match: /\b(what (do|can) you|services?|offer|agents?|brain|hands|analyst|help)/i, text: 'We build AI agents that sit between your tools and your people. They answer from your documents, draft the work, and read your numbers.', section: 'skills' },
];

export function guidedAnswer(question) {
  return ANSWERS.find((a) => a.match.test(question)) ?? {
    text: 'I don’t know that one. Our team will, and I’ve drafted a text you can send them.',
    draft: `Hi, a question from your website: ${question.slice(0, 200)}`,
  };
}
