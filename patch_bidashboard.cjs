const fs = require('fs');
let code = fs.readFileSync('src/pages/BiDashboards.tsx', 'utf8');

const search = `const MOCK_WIDGETS = [
  { id: '1', title: 'Total products', value: '211', trend: '+100%', trendUp: true, type: 'metric' },
  { id: '2', title: 'Average Visit Duration', value: '00:21:44', trend: '', type: 'metric' },
  { id: '3', title: 'Total Forms', value: '0', trend: '0%', trendUp: true, type: 'metric' },
  { id: '4', title: 'Total Warehouses', value: '0', trend: '0%', trendUp: true, type: 'metric' },
  { id: '5', title: 'Total Visits', value: '18', trend: '+100%', trendUp: true, type: 'metric' },
];`;

const replace = `
`;

code = code.replace(search, replace);

const search2 = `export function BiDashboards() {
  const { companyId } = useParams();`;

const replace2 = `export function BiDashboards() {
  const { companyId } = useParams();
  const [kpis, setKpis] = useState<any>(null);

  useEffect(() => {
    fetch(\`/api/tenants/\${companyId}/dashboard/kpis\`, {
      headers: { 'Authorization': \`Bearer \${localStorage.getItem('token') || ''}\` }
    })
      .then(res => res.json())
      .then(res => setKpis(res.kpis))
      .catch(console.error);
  }, [companyId]);

  const MOCK_WIDGETS = kpis ? [
    { id: '1', title: 'Total Orders', value: kpis.totalOrders?.toString() || '0', trend: '', trendUp: true, type: 'metric' },
    { id: '2', title: 'Total Visits', value: kpis.totalVisits?.toString() || '0', trend: '', type: 'metric' },
    { id: '3', title: 'Total Revenue', value: \`\${kpis.totalRevenue?.toFixed(2) || '0.00'} JOD\`, trend: '', trendUp: true, type: 'metric' },
    { id: '4', title: 'Total Collections', value: \`\${kpis.totalCollections?.toFixed(2) || '0.00'} JOD\`, trend: '', trendUp: true, type: 'metric' }
  ] : [];
`;

code = code.replace(search2, replace2);

const importSearch = `import { useParams } from 'react-router-dom';`;
const importReplace = `import { useParams } from 'react-router-dom';\nimport { useState, useEffect } from 'react';`;

if (!code.includes('import { useState')) {
   code = code.replace(importSearch, importReplace);
}

fs.writeFileSync('src/pages/BiDashboards.tsx', code);
console.log('Fixed BI Dashboards');
