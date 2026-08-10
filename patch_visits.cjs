const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const visitsAPI = `
  app.get("/api/tenants/:tenantId/visits", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      const allVisits = await db.select({
        visit: visits,
        customer: { name: customers.name },
        rep: { name: users.name }
      })
      .from(visits)
      .leftJoin(customers, eq(visits.customerId, customers.id))
      .leftJoin(users, eq(visits.repId, users.id))
      .where(eq(visits.tenantId, tenantId))
      .orderBy(desc(visits.date));
      
      const formattedVisits = allVisits.map(row => ({
        ...row.visit,
        customerName: row.customer?.name || 'Unknown Customer',
        repName: row.rep?.name || 'Unknown Rep'
      }));
      res.json({ visits: formattedVisits });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
`;

code = code.replace(`  app.post("/api/tenants/:tenantId/visits", authAndTenant, async (req: AuthRequest, res) => {`, visitsAPI + `\n  app.post("/api/tenants/:tenantId/visits", authAndTenant, async (req: AuthRequest, res) => {`);

fs.writeFileSync('server.ts', code);
console.log('Added generic visits API');
