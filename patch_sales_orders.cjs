const fs = require('fs');
let code = fs.readFileSync('src/pages/SalesOrders.tsx', 'utf8');

code = code.replace("unitPrice: 10 }] // Mock price for UI", "unitPrice: Number(prod.price) || 0 }]");
fs.writeFileSync('src/pages/SalesOrders.tsx', code);
console.log('Fixed SalesOrders');
