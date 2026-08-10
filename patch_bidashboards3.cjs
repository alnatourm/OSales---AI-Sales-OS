const fs = require('fs');
let code = fs.readFileSync('src/pages/BiDashboards.tsx', 'utf8');

code = code.replace(/MOCK_WIDGETS/g, "DASHBOARD_WIDGETS");
code = code.replace("{/* Mock Widget Placements */}", "");

fs.writeFileSync('src/pages/BiDashboards.tsx', code);
console.log('Fixed BiDashboards mock vars');
