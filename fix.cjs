const fs = require('fs');
let code = fs.readFileSync('src/pages/Customers.tsx', 'utf8');
code = code.replace("          </table>\n       \n      {showAddModal && (", "          </table>\n        </div>\n      </div>\n      {showAddModal && (");
fs.writeFileSync('src/pages/Customers.tsx', code);
console.log('done');
