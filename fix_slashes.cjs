const fs = require('fs');

const files = [
  'src/pages/SalesTeam.tsx',
  'src/pages/Orders.tsx',
  'src/pages/Visits.tsx',
  'src/pages/Reports.tsx',
  'src/pages/ProductCategories.tsx',
  'src/pages/Timeline.tsx'
];

for (const file of files) {
  if (fs.existsSync(file)) {
    let code = fs.readFileSync(file, 'utf8');
    code = code.replace(/\\\`/g, '`');
    code = code.replace(/\\\$/g, '$');
    fs.writeFileSync(file, code);
  }
}
console.log('Fixed slashes');
