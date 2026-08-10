const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const importRepl = `import { Visits } from './pages/Visits';
import { ActiveVisit } from './pages/ActiveVisit';`;

code = code.replace("import { Visits } from './pages/Visits';", importRepl);

const routeRepl = `<Route path="/company/:companyId/visits" element={<Visits />} />
        <Route path="/company/:companyId/visits/:visitId" element={<ActiveVisit />} />`;

code = code.replace('<Route path="/company/:companyId/visits" element={<Visits />} />', routeRepl);

fs.writeFileSync('src/App.tsx', code);
console.log('done patching app');
