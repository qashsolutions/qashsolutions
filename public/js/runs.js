// The three situations on the home page. Simulations with sample data.
// Each step is [agent, what it does, what goes in the log].
export const RUNS = {
  call: {
    lanes: ['Calls', 'Customers', 'Calendar', 'Books', 'You'],
    steps: [
      ['Calls', 'Answers at 9:12 PM. Water heater is leaking.', 'Call answered, 9:12 PM'],
      ['Customers', 'Finds Dana R. Last visit was in March.', 'Customer record read'],
      ['Calendar', 'Holds 8:00 AM with Luis.', 'Slot held, not booked'],
      ['Books', 'Reads the price list. Visit is $89.', 'Price list read'],
      ['You', 'Text Dana: 8:00 AM with Luis, $89?', 'Approved by you'],
      ['Calls', 'Text sent. Dana says yes.', 'Text sent to customer'],
      ['Calendar', 'Job booked. Luis sees it at 7.', 'Job booked'],
    ],
  },
  stock: {
    lanes: ['Inventory', 'Sales', 'Email', 'Books', 'You'],
    steps: [
      ['Inventory', '6 filters left on the shelf.', 'Stock count read'],
      ['Sales', 'Selling 4 a day. Out by Wednesday.', 'Sales history read'],
      ['Email', 'Supplier offers 48 at $7.20.', 'Supplier reply read'],
      ['Books', 'Drafts a $345.60 order. Cash covers it.', 'Purchase order drafted'],
      ['You', 'Order 48 filters for $345.60?', 'Approved by you'],
      ['Email', 'Order sent to the supplier.', 'Order sent'],
      ['Inventory', '48 marked as arriving Tuesday.', 'Stock forecast updated'],
    ],
  },
  invoice: {
    lanes: ['Books', 'Customers', 'Calls', 'Email', 'You'],
    steps: [
      ['Books', 'Invoice 1042, $2,400, is 14 days late.', 'Invoice read'],
      ['Customers', 'Good client. Never late before.', 'Customer history read'],
      ['Calls', 'No open complaint on their last job.', 'Call notes read'],
      ['Email', 'Drafts a gentle note with a pay link.', 'Email drafted'],
      ['You', 'Send the gentle note to Marcus?', 'Approved by you'],
      ['Email', 'Note sent.', 'Email sent'],
      ['Books', 'Paid. Matched to invoice 1042.', 'Payment matched'],
    ],
  },
};
