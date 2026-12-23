// The Agents page: ten business functions, six roles and what we measure. All figures are sample data.
export const GROUPS = [
  { name: 'Bring money in', agents: [
    { id: 'sales', name: 'Sales', line: 'Knows which deal needs you today.', does: ['Ranks leads by fit and urgency', 'Spots quotes with no reply', 'Drafts quotes from your price list'], asks: 'Discounts and final quotes', measure: 'Time to first reply, win rate' },
    { id: 'marketing', name: 'Marketing', line: 'Reaches the right customer, not everyone.', does: ['Finds customers due for a visit or reorder', 'Drafts campaigns in your voice', 'Shows what brought in real sales'], asks: 'Every send, and any ad spend', measure: 'Cost per new customer' },
    { id: 'orders', name: 'Orders', line: 'Tells you if you can say yes.', does: ['Checks stock, staff and dates together', 'Tracks each order to delivery', 'Flags delays before the customer calls'], asks: 'Large or unusual orders', measure: 'Orders delivered on time' },
  ] },
  { name: 'Keep cash moving', agents: [
    { id: 'invoices', name: 'Invoices', line: 'Finished work gets billed.', does: ['Drafts the invoice when the job is done', 'Catches missing charges', 'Matches it to the quote'], asks: 'Sending, credits and changes', measure: 'Days from job to invoice' },
    { id: 'collections', name: 'Collections', line: 'Follows up, kindly and on time.', does: ['Ranks who to contact first', 'Drafts a note that fits the customer', 'Warns when a good payer slips'], asks: 'Payment plans and write-offs', measure: 'Days to get paid' },
    { id: 'payments', name: 'Payments', line: 'Pays the right bill at the right time.', does: ['Matches bills to orders', 'Flags duplicates and odd amounts', 'Plans dates around your cash'], asks: 'Every payment', measure: 'Duplicates caught, late fees' },
    { id: 'inventory', name: 'Inventory', line: 'Knows what runs out, and when.', does: ['Compares stock with how fast it sells', 'Checks supplier times and prices', 'Drafts the purchase order'], asks: 'Every purchase', measure: 'Days out of stock, rush fees' },
  ] },
  { name: 'Run the day', agents: [
    { id: 'scheduling', name: 'Scheduling', line: 'Puts the right person in the right place.', does: ['Builds the week around demand', 'Fills openings when plans change', 'Checks skills, travel and parts'], asks: 'Changes that affect a customer', measure: 'Unfilled slots' },
    { id: 'staffing', name: 'Staffing', line: 'Sees the gap before you feel it.', does: ['Compares workload with people', 'Flags overtime before it happens', 'Shows when it is time to hire'], asks: 'Overtime and hiring', measure: 'Overtime hours' },
    { id: 'hr', name: 'HR', line: 'Answers the questions people always ask.', does: ['Answers from your own policies', 'Tracks onboarding and time off', 'Reminds people what is due'], asks: 'Anything about pay, discipline or hiring', measure: 'Hours saved, days to onboard' },
  ] },
];
const ALL = GROUPS.flatMap((g) => g.agents.map((a) => a.id));
export const ROLES = [
  { id: 'ceo', name: 'CEO', sees: [...ALL, 'systems'], says: 'Sales are up 6%. Cash is fine through January. One decision needs you: the Harlow order.', approves: 'Any decision. Restricted HR files stay closed unless you’re authorized.' },
  { id: 'cfo', name: 'CFO', sees: ['orders', 'invoices', 'collections', 'payments', 'inventory'], says: '$48,200 billed, $39,700 collected. Two invoices are more than 30 days late.', approves: 'Payments, credits and payment plans.' },
  { id: 'cio', name: 'CIO', sees: ['systems'], says: 'All nine connections are healthy. 412 agent actions, 3 stopped by access rules.', approves: 'New connections and who gets access.' },
  { id: 'manager', name: 'Sales manager', sees: ['sales', 'marketing', 'orders'], says: 'Your team is at 84% of goal. Four quotes have had no reply in a week.', approves: 'Discounts, up to the limit you set.' },
  { id: 'tech', name: 'Technician', sees: ['scheduling', 'inventory'], says: 'You finished 31 jobs. Tomorrow starts at 8 AM with Dana R. The part is ready.', approves: 'Nothing. They can ask for parts and time off.' },
  { id: 'hrlead', name: 'HR lead', sees: ['scheduling', 'staffing', 'hr'], says: 'Two new hires finish onboarding Friday. Three people are off next week.', approves: 'Time off and onboarding steps.' },
];
export const VALUE = [
  ['A lead comes in', 'Ranked, answered, followed up', 'Time to first reply'],
  ['Stock runs low', 'Demand, supplier and cash checked', 'Days out of stock'],
  ['A job is finished', 'Billed, sent, collected', 'Days to get paid'],
  ['A bill arrives', 'Matched, checked, timed', 'Duplicates caught'],
  ['Demand changes', 'People and shifts rebalanced', 'Overtime hours'],
];
