const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const returnsLogic = `
  app.post("/api/tenants/:tenantId/returns", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      const { customerId, repId, visitId, notes, items } = req.body;
      
      if (!customerId || !repId || !items || !items.length) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      await db.transaction(async (tx) => {
        const customer = await tx.select().from(customers).where(and(eq(customers.tenantId, tenantId), eq(customers.id, customerId))).limit(1);
        if (!customer.length) throw new Error('Customer not found');

        const newReturn = await tx.insert(returns).values({
          tenantId,
          customerId,
          repId,
          visitId: visitId || null,
          notes,
          status: 'Pending Approval',
          date: new Date()
        }).returning();

        for (const item of items) {
          if (item.quantity <= 0) throw new Error('Quantity must be positive');
          const prod = await tx.select().from(products).where(and(eq(products.tenantId, tenantId), eq(products.id, item.productId))).limit(1);
          if (!prod.length) throw new Error('Product not found: ' + item.productId);

          await tx.insert(returnItems).values({
            tenantId,
            returnId: newReturn[0].id,
            productId: item.productId,
            quantity: item.quantity,
            reason: item.reason || 'Customer Request',
            batch: item.batch || null,
            notes: item.notes || null
          });
        }
        res.json({ return: newReturn[0] });
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/tenants/:tenantId/returns/:returnId/approve", authAndTenant, requireRole(['superadmin', 'company_owner', 'general_manager', 'warehouse']), async (req: AuthRequest, res) => {
    try {
      const { tenantId, returnId } = req.params;
      const updated = await db.update(returns).set({ status: 'Approved' }).where(and(eq(returns.tenantId, tenantId), eq(returns.id, returnId))).returning();
      if (!updated.length) return res.status(404).json({ error: 'Return not found' });
      res.json({ return: updated[0] });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
`;

code = code.replace(`  app.get("/api/tenants/:tenantId/returns", authAndTenant, async (req: AuthRequest, res) => {`, returnsLogic + `\n  app.get("/api/tenants/:tenantId/returns", authAndTenant, async (req: AuthRequest, res) => {`);

fs.writeFileSync('server.ts', code);
console.log('Added returns API');
