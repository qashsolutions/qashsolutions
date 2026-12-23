// Prepared answers, used only when the live agent cannot be reached. The panel says so when they are in use.
const page = (href, label) => ({ href, label });
const trade = (slug, label) => page(`/industries/${slug}`, `Agents for ${label}`);

const ANSWERS = [
  { match: /\bkeel\b/i, text: 'KEEL is what keeps our agents steady: Knowledge of your business, Execution of the work, Entitlements so it knows who’s asking, and Logging so you see everything.', link: page('/keel', 'Meet KEEL') },
  { match: /\bwhy (do|did|are|should|qash)/i, text: 'You didn’t open a business to retype orders at night. Agents take the typing. You keep the deciding.', link: page('/why', 'Why we do this') },
  { match: /\b(price|pricing|cost|how much|quote|fee|budget|charge)/i, text: 'It depends on which tools we connect and which problem you start with, so we don’t publish a price. Leave your details and a person will answer.', lead: true },
  { match: /\b(contact|call me|call you|text you|phone|reach|talk to (someone|a person|a human)|meet|address|located|location|where are you|email)/i, text: 'Text 682-514-9947, or leave your details here. We’re at 200 N Kimball Ave, Suite 221 #1068, Southlake, TX 76092.', lead: true },
  { match: /\b(safe|secur|priva|data|permission|hack|leak|trust|ssn|compliance|hipaa)/i, text: 'Staff only get answers from files they can already open. Connections are read-only wherever possible, and you approve anything that leaves the business.', link: page('/approach#guard', 'How we keep it safe') },
  { match: /\b(hvac|heating|cooling|air condition|furnace)/i, text: 'For HVAC, agents can answer after-hours calls, check who’s on call and line up the visit for your okay.', link: trade('hvac', 'HVAC') },
  { match: /\b(electric|wiring|panel)/i, text: 'For electricians, agents can spot quotes with no reply and draft the follow-up for your okay.', link: trade('electrical', 'electrical') },
  { match: /\b(plumb|pipe|leak|drain)/i, text: 'For plumbers, agents can pick up every call, put emergencies first and send dispatch the facts.', link: trade('plumbing', 'plumbing') },
  { match: /\b(med ?spa|spa|salon|facial|botox|aesthetic)/i, text: 'For medspas, agents can refill canceled slots from your waitlist. You approve each invite.', link: trade('medspas', 'medspas') },
  { match: /\b(health|dental|dentist|clinic|doctor|medical|patient|vet)/i, text: 'For clinics, agents can take routine calls such as hours, directions and moving a visit. Clinical questions go to your staff.', link: trade('healthcare', 'healthcare') },
  { match: /\b(warehouse|dock|pallet|fulfil|distribution)/i, text: 'For warehouses, agents can check stock, dock and crew together, and warn you what could ship late.', link: trade('warehouses', 'warehouses') },
  { match: /\b(industrial|manufactur|factory|machine shop|fabricat|plant)/i, text: 'For industrial shops, agents can check materials, machine time and margin before you promise a date.', link: trade('industrial', 'industrial') },
  { match: /\b(restaurant|cafe|retail|store|shop|inventory|small business|smb)/i, text: 'Agents can carry an order from email to stock to invoice, so nobody types it twice. You approve what goes out.', link: trade('small-business', 'small business') },
  { match: /\b(result|proof|evidence|really work|case|roi|stat)/i, text: 'These are published results from other companies, not our clients. Each one links to its source.', link: page('/#proof', 'See the results') },
  { match: /\b(long|timeline|start|begin|process|steps|weeks|days|onboard|approach|how do you work)/i, text: 'We call it SAIL. Show it on sample data in a day, adapt it to your rules in a week, measure it live for a month, then launch it with your team over two months. The clock starts once we have access.', link: page('/approach', 'Our approach') },
  { match: /\b(show|demo|see|example|working together|in action)/i, text: 'Here’s a simulated one. A big order comes in, and agents for sales, stock, staffing and finance each check their part. It stops for your approval.', link: page('/#demo', 'See it work') },
  { match: /\b(man friday|manfriday|qash\.solutions|budget app|built|portfolio|github|products)/i, text: 'Two of our own: Man Friday turns a website into short videos, and Qash is a private budgeting app with no AI in it, on purpose.', link: page('/#built', 'What we’ve built') },
  { match: /\b(what (do|can) you|services?|offer|agents?|help)/i, text: 'Agents for each part of a business: sales, marketing, orders, invoices, collections, payments, inventory, scheduling, staffing and HR. They work together, and each person sees only what they’re allowed to.', link: page('/agents', 'Meet the agents') },
];

export const guidedAnswer = (question) => ANSWERS.find((a) => a.match.test(question))
  ?? { text: 'I only know about Qash Solutions and AI agents for business. If that’s what you’re after, leave your question and a person will answer.', lead: true };
