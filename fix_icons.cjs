const fs = require('fs');
let code = fs.readFileSync('src/pages/CustomerProfile.tsx', 'utf8');

code = code.replace(/import \{([^}]+)\} from 'lucide-react';/, function(match, p1) {
  if (!p1.includes('Play')) {
    return `import { ${p1.trim()}, Play } from 'lucide-react';`;
  }
  return match;
});

fs.writeFileSync('src/pages/CustomerProfile.tsx', code);
console.log('fixed icons');
