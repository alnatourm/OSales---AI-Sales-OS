const fs = require('fs');
let code = fs.readFileSync('src/pages/CompanyDashboard.tsx', 'utf8');

code = code.replace("import { MOCK_COMPANIES } from '../mockData';", "");
const search = `  const company = MOCK_COMPANIES.find(c => c.id === companyId) || { name: 'OSales Tenant' };`;
const replace = `  const [company, setCompany] = useState({ name: 'OSales Tenant' });
  useEffect(() => {
    fetch(\`/api/tenants\`, { headers: { 'Authorization': \`Bearer \${localStorage.getItem('token') || ''}\` } })
      .then(res => res.json())
      .then(res => {
         const t = (res.tenants || []).find((x: any) => x.id === companyId);
         if (t) setCompany(t);
      })
      .catch(console.error);
  }, [companyId]);`;

code = code.replace(search, replace);

fs.writeFileSync('src/pages/CompanyDashboard.tsx', code);
console.log('Fixed CompanyDashboard MOCK');
