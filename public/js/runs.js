// The three situations on the home page. Simulations with sample data.
// Each step is [agent, what it does, what goes in the log].
export const RUNS = {
  order: {
    lanes: ['Sales', 'Inventory', 'Staffing', 'Finance', 'You'],
    steps: [
      ['Sales', 'Harlow Hotels wants 500 units by the 20th. $9,000.', 'Order request read'],
      ['Inventory', '320 on hand. Supplier has 180 by the 16th, $1,440.', 'Stock and supplier checked'],
      ['Staffing', 'Two extra shifts. Ana and Luis are free. $360.', 'Shifts checked'],
      ['Finance', 'Cash covers $1,800. Profit is about $4,640.', 'Cash and margin checked'],
      ['You', 'Take the order, buy 180, add two shifts?', 'Approved by you'],
      ['Inventory', 'Purchase order sent.', 'Purchase order sent'],
      ['Sales', 'Harlow has your yes, and the date.', 'Order confirmed'],
    ],
  },
  stock: {
    lanes: ['Sales', 'Inventory', 'Purchasing', 'Finance', 'You'],
    steps: [
      ['Sales', 'Best seller moves 40 a week, $12 margin each.', 'Sales history read'],
      ['Inventory', '60 left. Out in about 10 days.', 'Stock count read'],
      ['Purchasing', 'Regular takes 3 weeks. Rush 100 in one, $1,980.', 'Supplier times read'],
      ['Finance', 'After payroll and this order, $520 is left.', 'Cash checked'],
      ['You', 'Rush 100 for $1,980?', 'Approved by you'],
      ['Purchasing', 'Rush order sent.', 'Order sent'],
      ['Inventory', '100 marked as arriving next week.', 'Stock forecast updated'],
    ],
  },
  cash: {
    lanes: ['Finance', 'Invoices', 'Collections', 'Payments', 'You'],
    steps: [
      ['Finance', '$4,100 in the bank. Payroll Friday is $6,500.', 'Cash forecast read'],
      ['Invoices', 'Three finished jobs were never billed. $2,150.', 'Unbilled work found'],
      ['Collections', 'Marcus owes $3,200, 14 days late. He always pays.', 'Late invoice found'],
      ['Payments', 'The $1,200 supplier bill can wait until the 5th.', 'Bills checked'],
      ['You', 'Send three invoices and one kind note?', 'Approved by you'],
      ['Collections', 'Marcus paid $3,200.', 'Payment matched'],
      ['Finance', 'Payroll is covered, with $800 left.', 'Forecast updated'],
    ],
  },
};
