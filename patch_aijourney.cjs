const fs = require('fs');
let code = fs.readFileSync('src/pages/AIJourney.tsx', 'utf8');

code = code.replace("import { MOCK_CUSTOMERS, MOCK_SALES_REPS } from '../mockData';", 
                    "import { useEffect } from 'react';");

const search = `  const reps = MOCK_SALES_REPS.filter(r => r.companyId === companyId);
  const customers = MOCK_CUSTOMERS.filter(c => c.companyId === companyId);`;

const replace = `  const [reps, setReps] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);

  useEffect(() => {
    fetch(\`/api/tenants/\${companyId}/users\`, { headers: { 'Authorization': \`Bearer \${localStorage.getItem('token') || ''}\` } })
      .then(res => res.json()).then(res => setReps(res.users || []));
    fetch(\`/api/tenants/\${companyId}/customers\`, { headers: { 'Authorization': \`Bearer \${localStorage.getItem('token') || ''}\` } })
      .then(res => res.json()).then(res => setCustomers(res.customers || []));
  }, [companyId]);`;

code = code.replace(search, replace);

fs.writeFileSync('src/pages/AIJourney.tsx', code);
console.log('Fixed AIJourney');
