const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace("import { orderItems, customerPriceLists, productPrices, visitNotes, visitPhotos, visitForms, returnItems, productCategories } from './src/db/schema.js';",
                    "import { users, priceLists, orderItems, customerPriceLists, productPrices, visitNotes, visitPhotos, visitForms, returnItems, productCategories } from './src/db/schema.js';");

fs.writeFileSync('server.ts', code);
console.log('Fixed imports');
