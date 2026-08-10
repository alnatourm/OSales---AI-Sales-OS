const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// Replace duplicate visits import
code = code.replace("import { orderItems, customerPriceLists, productPrices, visits, visitNotes, visitPhotos, visitForms } from './src/db/schema.js';",
                    "import { orderItems, customerPriceLists, productPrices, visitNotes, visitPhotos, visitForms } from './src/db/schema.js';");

fs.writeFileSync('server.ts', code);
console.log('Fixed imports');
