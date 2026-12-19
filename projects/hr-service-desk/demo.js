// HR Service Desk | Jenniffer Balasa
// Run with Node.js or paste into Google Apps Script and run runDemo.
// Synthetic data only. Roles represent actions in a simulation, not authentication.
const transitions = [
  ['New', 'prepare', 'staff', 'Draft'],
  ['Returned', 'prepare', 'staff', 'Draft'],
  ['Draft', 'submit', 'staff', 'Manager review'],
  ['Manager review', 'return', 'manager', 'Returned'],
  ['Manager review', 'reject', 'manager', 'Rejected'],
  ['Manager review', 'approve', 'manager', 'Approved'],
  ['Approved', 'recordSigned', 'manager', 'Signed'],
  ['Signed', 'release', 'staff', 'Released']
];

function advance(ticket, role, action, revision, evidence = '') {
  const rule = transitions.find(([from, event, actor]) =>
    ticket.status === from && event === action && actor === role);
  if (!rule) throw Error('Action unavailable');
  if (revision !== ticket.revision) throw Error('Stale revision');
  if (['recordSigned', 'release', 'return', 'reject'].includes(action) && !evidence.trim())
    throw Error('Evidence or reason required');
  const next = { ...ticket, status: rule[3] };
  if (action === 'prepare') next.revision++;
  if (action === 'recordSigned') next.signedCopy = evidence;
  if (action === 'release' && !ticket.signedCopy) throw Error('Signed copy missing');
  next.history = ticket.history.concat({
    role, action, status: next.status, revision: next.revision, evidence
  });
  return next;
}

function runDemo() {
  let ticket = { reference: 'DEMO-001', type: 'Salary certificate',
    status: 'New', revision: 0, history: [] };
  function step(role, action, evidence) {
    ticket = advance(ticket, role, action, ticket.revision, evidence);
  }
  function mustFail(fn, expected) {
    try { fn(); } catch (err) {
      if (err.message === expected) return;
      throw err;
    }
    throw Error('Expected block: ' + expected);
  }
  step('staff', 'prepare');
  step('staff', 'submit');
  mustFail(() => step('staff', 'approve'), 'Action unavailable');
  step('manager', 'return', 'Confirm recipient location');
  step('staff', 'prepare');
  step('staff', 'submit');
  mustFail(() => advance(ticket, 'manager', 'approve', 1), 'Stale revision');
  step('manager', 'approve');
  mustFail(() => step('staff', 'release', 'Receipt'), 'Action unavailable');
  mustFail(() => step('manager', 'recordSigned', ''), 'Evidence or reason required');
  step('manager', 'recordSigned', 'demo-signed-r2.pdf');
  step('staff', 'release', 'DEMO-RECEIPT-001');
  mustFail(() => step('staff', 'release', 'Receipt'), 'Action unavailable');
  if (ticket.status !== 'Released' || ticket.revision !== 2 || ticket.history.length !== 8)
    throw Error('Unexpected result');
  console.log(JSON.stringify(ticket, null, 2));
  console.log('PASS: 8 transitions and 5 blocked actions');
  return ticket;
}

if (typeof module !== 'undefined' && typeof require !== 'undefined' && require.main === module)
  runDemo();
