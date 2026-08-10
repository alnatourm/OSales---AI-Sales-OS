const fs = require('fs');
let code = fs.readFileSync('src/pages/ActiveVisit.tsx', 'utf8');
code = code.replace(/\\\`/g, '`').replace(/\\\$/g, '$');
fs.writeFileSync('src/pages/ActiveVisit.tsx', code);
console.log('fixed');
