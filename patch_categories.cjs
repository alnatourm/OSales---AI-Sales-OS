const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const catAPI = `
  app.get("/api/tenants/:tenantId/categories", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      const allCategories = await db.select().from(productCategories).where(eq(productCategories.tenantId, tenantId)).orderBy(desc(productCategories.createdAt));
      res.json({ categories: allCategories });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
`;

code = code.replace(`  app.get("/api/tenants/:tenantId/products", authAndTenant, async (req: AuthRequest, res) => {`, catAPI + `\n  app.get("/api/tenants/:tenantId/products", authAndTenant, async (req: AuthRequest, res) => {`);

fs.writeFileSync('server.ts', code);
console.log('Added generic categories API');
