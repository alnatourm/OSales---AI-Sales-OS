const fs = require('fs');
let code = fs.readFileSync('seed4_visit_test.ts', 'utf8');

const invoiceSearch = `  const newInvoice = await db.insert(invoices).values({
    tenantId, customerId, orderId: newOrder[0].id, invoiceNumber: \`INV-TEST-\${Date.now()}\`,
    total: total.toString(), remaining: total.toString(), status: 'Issued', date: new Date()
  }).returning();`;

const invoiceReplace = `  const newInvoice = await db.insert(invoices).values({
    tenantId, customerId, orderId: newOrder[0].id, invoiceNumber: \`INV-TEST-\${Date.now()}\`,
    subtotal: subtotal.toString(), tax: tax.toString(), discount: '0',
    total: total.toString(), remaining: total.toString(), status: 'Issued', date: new Date()
  }).returning();`;

code = code.replace(invoiceSearch, invoiceReplace);
fs.writeFileSync('seed4_visit_test.ts', code);
console.log('fixed test 2');
