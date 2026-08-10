const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');
code = code.replace("import { customers, orders", "import { tenants, customers, orders");
fs.writeFileSync('server.ts', code);
console.log('done');
