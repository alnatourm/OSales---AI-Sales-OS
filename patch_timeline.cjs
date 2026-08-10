const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const timelineAPI = `
  app.get("/api/tenants/:tenantId/timeline", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      
      const allVisits = await db.select({ visit: visits, customer: { name: customers.name }, rep: { name: users.name }})
        .from(visits)
        .leftJoin(customers, eq(visits.customerId, customers.id))
        .leftJoin(users, eq(visits.repId, users.id))
        .where(eq(visits.tenantId, tenantId)).limit(20);
        
      const allOrders = await db.select({ order: orders, customer: { name: customers.name }, rep: { name: users.name }})
        .from(orders)
        .leftJoin(customers, eq(orders.customerId, customers.id))
        .leftJoin(users, eq(orders.repId, users.id))
        .where(eq(orders.tenantId, tenantId)).limit(20);
        
      const allPayments = await db.select({ payment: payments, customer: { name: customers.name }, rep: { name: users.name }})
        .from(payments)
        .leftJoin(customers, eq(payments.customerId, customers.id))
        .leftJoin(users, eq(payments.repId, users.id))
        .where(eq(payments.tenantId, tenantId)).limit(20);

      const events = [];
      
      allVisits.forEach(v => {
         if (v.visit.actualStart) {
            events.push({ id: 'v_in_'+v.visit.id, type: 'check_in', time: v.visit.actualStart, rep: v.rep?.name, customer: v.customer?.name, details: '' });
         }
         if (v.visit.actualEnd) {
            events.push({ id: 'v_out_'+v.visit.id, type: 'check_out', time: v.visit.actualEnd, rep: v.rep?.name, customer: v.customer?.name, details: 'Outcome: ' + v.visit.outcome });
         }
      });
      
      allOrders.forEach(o => {
         events.push({ id: 'o_'+o.order.id, type: 'order', time: o.order.createdAt, rep: o.rep?.name, customer: o.customer?.name, details: \`Order \${o.order.orderNumber} created (\${Number(o.order.total).toFixed(2)} JOD)\` });
      });
      
      allPayments.forEach(p => {
         events.push({ id: 'p_'+p.payment.id, type: 'payment', time: p.payment.createdAt, rep: p.rep?.name, customer: p.customer?.name, details: \`Payment collected (\${Number(p.payment.amount).toFixed(2)} JOD)\` });
      });
      
      events.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

      res.json({ timeline: events.slice(0, 50) });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
`;

code = code.replace(`  app.get("/api/tenants/:tenantId/returns", authAndTenant, async (req: AuthRequest, res) => {`, timelineAPI + `\n  app.get("/api/tenants/:tenantId/returns", authAndTenant, async (req: AuthRequest, res) => {`);

fs.writeFileSync('server.ts', code);
console.log('Added generic timeline API');
