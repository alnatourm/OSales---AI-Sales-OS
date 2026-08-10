const fs = require('fs');
let code = fs.readFileSync('src/pages/CustomerProfile.tsx', 'utf8');

const importSearch = `import { useParams } from 'react-router-dom';`;
const importReplace = `import { useParams, useNavigate } from 'react-router-dom';`;
code = code.replace(importSearch, importReplace);

const initSearch = `  const { companyId, customerId } = useParams<{ companyId: string, customerId: string }>();`;
const initReplace = `  const { companyId, customerId } = useParams<{ companyId: string, customerId: string }>();
  const navigate = useNavigate();`;
code = code.replace(initSearch, initReplace);

fs.writeFileSync('src/pages/CustomerProfile.tsx', code);
console.log('patched customer profile 2');
