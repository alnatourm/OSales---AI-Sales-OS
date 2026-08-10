const fs = require('fs');
let code = fs.readFileSync('src/pages/CompanyDashboard.tsx', 'utf8');

code = code.replace(/const mockSalesData = \[[\s\S]*?\];/m, '');
code = code.replace(/data=\{mockSalesData\}/g, 'data={kpis?.chartData || []}');

fs.writeFileSync('src/pages/CompanyDashboard.tsx', code);
console.log('Fixed CompanyDashboard');
