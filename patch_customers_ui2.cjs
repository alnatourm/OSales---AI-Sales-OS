const fs = require('fs');
let code = fs.readFileSync('src/pages/Customers.tsx', 'utf8');

const search = `            </tbody>
          </table>
       
      {showAddModal && (`;

const replacement = `            </tbody>
          </table>
        </div>
      </div>
      {showAddModal && (`;

code = code.replace(search, replacement);
fs.writeFileSync('src/pages/Customers.tsx', code);
console.log('done');
