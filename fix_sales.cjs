const fs = require('fs');
let code = fs.readFileSync('src/pages/SalesOrders.tsx', 'utf8');
code = code.replace(/<\/table>[\s\S]*?\{showAddModal && \(/, "</table></div></div>{showAddModal && (");
fs.writeFileSync('src/pages/SalesOrders.tsx', code);
console.log('done');
