const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const teamAPI = `
  app.get("/api/tenants/:tenantId/users", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      const allUsers = await db.select().from(users).where(eq(users.tenantId, tenantId)).orderBy(desc(users.createdAt));
      res.json({ users: allUsers });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
`;

code = code.replace(`  // --- Customers API ---`, `  // --- Users API ---\n` + teamAPI + `\n  // --- Customers API ---`);

fs.writeFileSync('server.ts', code);
console.log('Added generic users API');
