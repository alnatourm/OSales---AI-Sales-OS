const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const postUser = `
  app.post("/api/tenants/:tenantId/users", authAndTenant, requireRole(['superadmin', 'company_owner', 'general_manager']), async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      const { name, email, role, phone, active } = req.body;
      const newUser = await db.insert(users).values({ 
          tenantId, 
          name, 
          email, 
          role: role || 'sales_rep', 
          phone, 
          active: active !== undefined ? active : true 
      }).returning();
      res.json({ user: newUser[0] });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
`;

code = code.replace(`  // --- Customers API ---`, postUser + `\n  // --- Customers API ---`);

fs.writeFileSync('server.ts', code);
console.log('Added users POST');
