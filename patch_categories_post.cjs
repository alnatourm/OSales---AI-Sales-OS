const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const postCategory = `
  app.post("/api/tenants/:tenantId/categories", authAndTenant, requireRole(['superadmin', 'company_owner', 'general_manager', 'warehouse']), async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      const { name, code } = req.body;
      const newCat = await db.insert(productCategories).values({ tenantId, name, code }).returning();
      res.json({ category: newCat[0] });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
`;

code = code.replace(`  app.get("/api/tenants/:tenantId/products", authAndTenant, async (req: AuthRequest, res) => {`, postCategory + `\n  app.get("/api/tenants/:tenantId/products", authAndTenant, async (req: AuthRequest, res) => {`);

fs.writeFileSync('server.ts', code);
console.log('Added categories POST');
