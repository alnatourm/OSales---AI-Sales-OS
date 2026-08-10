const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const search = `        chartData: [
          { name: 'Mon', sales: 4000, collections: 1200 },
          { name: 'Tue', sales: 3000, collections: 800 },
          { name: 'Wed', sales: 5000, collections: 1500 },
          { name: 'Thu', sales: 2780, collections: 1000 },
          { name: 'Fri', sales: todaysRevenue, collections: todaysCollections },
          { name: 'Sat', sales: 0, collections: 0 },
          { name: 'Sun', sales: 0, collections: 0 }
        ]`;

const replace = `        chartData: [
          { name: 'Mon', sales: 0, collections: 0 },
          { name: 'Tue', sales: 0, collections: 0 },
          { name: 'Wed', sales: 0, collections: 0 },
          { name: 'Thu', sales: 0, collections: 0 },
          { name: 'Today', sales: todaysRevenue, collections: todaysCollections },
          { name: 'Sat', sales: 0, collections: 0 },
          { name: 'Sun', sales: 0, collections: 0 }
        ]`;

code = code.replace(search, replace);
fs.writeFileSync('server.ts', code);
console.log('Fixed chart data');
