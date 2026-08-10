const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const importRepl = `import { eq, desc, and } from 'drizzle-orm';
import { orderItems, customerPriceLists, productPrices, visits, visitNotes, visitPhotos, visitForms } from './src/db/schema.js';`;

code = code.replace("import { eq, desc, and } from 'drizzle-orm';\nimport { orderItems, customerPriceLists, productPrices } from './src/db/schema.js';", importRepl);

const visitApi = `
  // --- Visits API ---
  app.post("/api/tenants/:tenantId/visits", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      const { customerId, repId } = req.body;
      
      const newVisit = await db.insert(visits).values({
        tenantId,
        customerId,
        repId,
        status: 'In Progress',
        actualStart: new Date(),
        date: new Date()
      }).returning();
      
      res.json({ visit: newVisit[0] });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/tenants/:tenantId/visits/:visitId", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId, visitId } = req.params;
      const visit = await db.select().from(visits).where(and(eq(visits.tenantId, tenantId), eq(visits.id, visitId))).limit(1);
      if (!visit.length) return res.status(404).json({ error: 'Visit not found' });
      
      const customer = await db.select().from(customers).where(eq(customers.id, visit[0].customerId)).limit(1);
      const ordersInVisit = await db.select().from(orders).where(eq(orders.visitId, visitId));
      const paymentsInVisit = await db.select().from(payments).where(eq(payments.visitId, visitId));
      
      res.json({ visit: visit[0], customer: customer[0], orders: ordersInVisit, payments: paymentsInVisit });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/tenants/:tenantId/visits/:visitId/checkin", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId, visitId } = req.params;
      const { lat, lng } = req.body;
      const updated = await db.update(visits).set({
        checkInLat: lat ? lat.toString() : null,
        checkInLng: lng ? lng.toString() : null,
      }).where(and(eq(visits.tenantId, tenantId), eq(visits.id, visitId))).returning();
      res.json({ visit: updated[0] });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/tenants/:tenantId/visits/:visitId/checkout", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId, visitId } = req.params;
      const { lat, lng, outcome } = req.body;
      const updated = await db.update(visits).set({
        status: 'Completed',
        outcome,
        actualEnd: new Date(),
        checkOutLat: lat ? lat.toString() : null,
        checkOutLng: lng ? lng.toString() : null,
      }).where(and(eq(visits.tenantId, tenantId), eq(visits.id, visitId))).returning();
      res.json({ visit: updated[0] });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
`;

code = code.replace('  // --- Orders API ---', visitApi + '\n  // --- Orders API ---');

const orderPostSearch = `        // 6. Create order
        const newOrder = await tx.insert(orders).values({
          tenantId,
          customerId,
          repId,
          orderNumber: \`ORD-\${Date.now()}\`,
          subtotal: subtotal.toString(),
          discount: totalDiscount.toString(),
          tax: totalTax.toString(),
          total: grandTotal.toString(),
          status: 'Submitted'
        }).returning();`;

const orderPostReplace = `        // 6. Create order
        const newOrder = await tx.insert(orders).values({
          tenantId,
          customerId,
          repId,
          visitId: req.body.visitId || null,
          orderNumber: \`ORD-\${Date.now()}\`,
          subtotal: subtotal.toString(),
          discount: totalDiscount.toString(),
          tax: totalTax.toString(),
          total: grandTotal.toString(),
          status: 'Submitted'
        }).returning();`;

code = code.replace(orderPostSearch, orderPostReplace);

const paymentPostSearch = `        const newPayment = await tx.insert(payments).values({
          tenantId,
          customerId: invoice[0].customerId,
          invoiceId,
          repId,
          amount: amount.toString(),
          paymentMethod
        }).returning();`;

const paymentPostReplace = `        const newPayment = await tx.insert(payments).values({
          tenantId,
          customerId: invoice[0].customerId,
          invoiceId,
          repId,
          amount: amount.toString(),
          paymentMethod,
          visitId: req.body.visitId || null
        }).returning();`;

code = code.replace(paymentPostSearch, paymentPostReplace);

fs.writeFileSync('server.ts', code);
console.log('done patching server');
