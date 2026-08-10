const fs = require('fs');
let code = fs.readFileSync('src/db/schema.ts', 'utf8');

const visitTableSearch = `  outcome: text("outcome"), // Order Created, Payment Collected, No Order, Follow-up Required, etc.
  visitId: uuid("visit_id").references(() => visits.id),
  notes: text("notes"),`;

const visitTableReplace = `  outcome: text("outcome"), // Order Created, Payment Collected, No Order, Follow-up Required, etc.
  notes: text("notes"),`;

code = code.replace(visitTableSearch, visitTableReplace);
fs.writeFileSync('src/db/schema.ts', code);
console.log('fixed schema');
