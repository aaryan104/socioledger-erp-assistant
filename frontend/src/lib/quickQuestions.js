export const OWNER_QUICK_QUESTIONS = [
  {
    category: 'Business Overview',
    items: [
      "Give me today's business summary.",
      'How many orders are currently pending?',
      'What is the total outstanding payment amount?',
      'Give me an overview of the current business performance.',
      'How many orders were completed this month?',
      'Show me this month\'s sales summary.',
    ],
  },
  {
    category: 'Inventory & Stock',
    items: [
      'How much 22K gold stock is currently available?',
      'How much 18K gold stock do we have?',
      'Show me the available gold stock by purity.',
      'What is the total silver stock available?',
      'How much gold stock is reserved for pending orders?',
      'Show me the inventory available at each branch.',
      'Which products have low stock?',
      '22K sona kitna bacha hai?',
    ],
  },
  {
    category: 'Orders & Karigar',
    items: [
      'Show me all pending customer orders.',
      'Which orders are overdue?',
      'How many of them are delayed?',
      'Show me their customer names.',
      'Which orders are ready for delivery?',
      'Show me all orders currently assigned to karigars.',
      'Which orders have pending customer approvals?',
      'Show me the order history of Riya Shah.',
    ],
  },
  {
    category: 'Payments & Finance',
    items: [
      'Which customers have overdue payments?',
      'Show me all pending payment amounts.',
      'What is the total outstanding amount from customers?',
      'Which customers have the highest outstanding balances?',
      'Which invoices are still unpaid?',
      'How much payment was collected through cash, UPI and bank transfer?',
    ],
  },
];

export function getClientQuickQuestions(firstOrderCode = 'SL-26041') {
  return [
    {
      category: 'Order Status',
      items: [
        'What is the current status of my order?',
        'Can you show me all my active orders?',
        `What is the expected delivery date of order ${firstOrderCode}?`,
        'Which manufacturing stage has my order reached?',
        'Is my jewellery ready for delivery?',
        'Why is my order delayed?',
        'Can you show me my previous orders?',
        'What is the order number for my latest purchase?',
      ],
    },
    {
      category: 'Jewellery Details',
      items: [
        'What jewellery item did I order?',
        'What is the purity of the gold used in my order?',
        'Is my jewellery made of 22K or 18K gold?',
        'What is the total weight of my jewellery?',
        'Does my order include any gemstones or diamonds?',
        'Can I see the estimated making charges?',
      ],
    },
    {
      category: 'Payments & Billing',
      items: [
        'What is the total amount of my order?',
        'How much have I already paid?',
        'What is my remaining payment balance?',
        'Is there any pending payment on my account?',
        'Can I download my invoice?',
        'Can you show me my payment history?',
      ],
    },
    {
      category: 'Change Requests',
      items: [
        'Can I change the gold colour of my jewellery from yellow gold to rose gold?',
        'Can I increase or decrease the ring size?',
        'Can I request a change in the gold purity?',
        'What is the status of my modification request?',
        'Has my change request been approved?',
        'Why was my modification request rejected?',
      ],
    },
  ];
}
