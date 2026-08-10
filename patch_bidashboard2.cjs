const fs = require('fs');
let code = fs.readFileSync('src/pages/BiDashboards.tsx', 'utf8');

code = code.replace(/const MOCK_WIDGETS = \[[^]*?\];/g, '');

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

code = code.replace(/export function BiDashboards\(\) \{[^]*?\] : \[\];/m, replace2);

fs.writeFileSync('src/pages/BiDashboards.tsx', code);
console.log('Fixed BI Dashboards');
