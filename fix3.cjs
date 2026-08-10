const fs = require('fs');
let code = fs.readFileSync('src/pages/Customers.tsx', 'utf8');
code = code.replace("import { Search, Plus, Download, Upload, MapPin, Phone }", "import { Search, Plus, Download, Upload, MapPin, Phone, X }");
fs.writeFileSync('src/pages/Customers.tsx', code);
console.log('done');
