const fs = require('fs');
let clientCode = fs.readFileSync('src/pages/CompanyDashboard.tsx', 'utf8');

const clientSearch = `  const stats = [
    { name: 'Today\\'s Sales', value: \`\${kpis?.todaysRevenue?.toFixed(2) || '12,450.00'} JOD\`, icon: TrendingUp, change: '+12% vs yesterday', changeType: 'positive' },
    { name: 'Orders', value: kpis?.todaysOrders || '87', icon: ShoppingCart, change: 'Today', changeType: 'neutral' },
    { name: 'Collections', value: '8,320.00 JOD', icon: DollarSign, change: 'Today', changeType: 'positive' },
    { name: 'Visit Plan Compliance', value: '142 / 160 (89%)', icon: CheckCircle, change: 'Today', changeType: 'positive' },
    { name: 'Target Achievement', value: '78%', icon: Target, change: 'This Month', changeType: 'positive' },
    { name: 'New Customers', value: '12', icon: Users, change: 'This Week', changeType: 'positive' },
    { name: 'Total Outstanding', value: '34,500.00 JOD', icon: Clock, change: 'All Time', changeType: 'negative' },
  ];`;

// wait let me verify if that string exists, maybe the previous replace was different. Let's just use regex.
clientCode = clientCode.replace(/const stats = \[[\s\S]*?\];/, `const stats = [
    { name: 'Today\\'s Sales', value: \`\${kpis?.todaysRevenue?.toFixed(2) || '0.00'} JOD\`, icon: TrendingUp, change: 'Total: ' + (kpis?.totalRevenue?.toFixed(2) || '0.00'), changeType: 'positive' },
    { name: 'Orders', value: kpis?.todaysOrders || '0', icon: ShoppingCart, change: 'Today', changeType: 'neutral' },
    { name: 'Collections', value: \`\${kpis?.todaysCollections?.toFixed(2) || '0.00'} JOD\`, icon: DollarSign, change: 'Total: ' + (kpis?.totalCollections?.toFixed(2) || '0.00'), changeType: 'positive' },
    { name: 'Visit Compliance', value: \`\${kpis?.completedVisits || 0} / \${kpis?.plannedVisits || 0}\`, icon: CheckCircle, change: \`\${kpis?.visitCompliance?.toFixed(1) || 0}%\`, changeType: 'positive' },
    { name: 'Active Customers', value: kpis?.activeCustomers || '0', icon: Users, change: 'Total assigned', changeType: 'neutral' },
    { name: 'Total Outstanding', value: \`\${kpis?.outstanding?.toFixed(2) || '0.00'} JOD\`, icon: Clock, change: 'All Time', changeType: 'negative' },
  ];`);
  
fs.writeFileSync('src/pages/CompanyDashboard.tsx', clientCode);
console.log('done client');
