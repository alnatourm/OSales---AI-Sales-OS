const fs = require('fs');
const code = fs.readFileSync('server.ts', 'utf8');
const search = '  app.get("/api/tenants/:tenantId/customers", requireAuth, async (req: AuthRequest, res) => {';
const replacement = `  app.get("/api/tenants", requireAuth, async (req: AuthRequest, res) => {
    try {
      const allTenants = await db.select().from(tenants);
      res.json({ tenants: allTenants });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

` + search;
fs.writeFileSync('server.ts', code.replace(search, replacement));
console.log('done');
