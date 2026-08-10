const fs = require('fs');
let code = fs.readFileSync('src/pages/CustomerProfile.tsx', 'utf8');

code = code.replace("// In a real app we'd fetch from our new API. For now we can use mock data or call the API.", "");
code = code.replace("// Let's call the API since we built it!", "");
fs.writeFileSync('src/pages/CustomerProfile.tsx', code);
console.log('Fixed CustomerProfile');
