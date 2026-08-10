const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const additionalAPIs = `
  app.post("/api/tenants/:tenantId/invoices", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      const { orderId } = req.body;
      
      await db.transaction(async (tx) => {
        const order = await tx.select().from(orders).where(and(eq(orders.tenantId, tenantId), eq(orders.id, orderId))).limit(1);
        if (!order.length) throw new Error('Order not found');
        if (order[0].status === 'Draft' || order[0].status === 'Cancelled') throw new Error('Invalid order status for invoicing');
        
        // Generate invoice
        const newInvoice = await tx.insert(invoices).values({
          tenantId,
          invoiceNumber: \`INV-\${Date.now()}\`,
          orderId,
          customerId: order[0].customerId,
          subtotal: order[0].subtotal,
          discount: order[0].discount,
          tax: order[0].tax,
          total: order[0].total,
          paid: '0',
          remaining: order[0].total,
          status: 'Issued'
        }).returning();
        
        // Update order status
        await tx.update(orders).set({ status: 'Approved' }).where(eq(orders.id, orderId));
        
        // Update customer balance
        const customer = await tx.select().from(customers).where(eq(customers.id, order[0].customerId)).limit(1);
        if (customer.length) {
          const newBalance = Number(customer[0].balance || 0) + Number(order[0].total);
          await tx.update(customers).set({ balance: newBalance.toString() }).where(eq(customers.id, order[0].customerId));
        }

        res.json({ invoice: newInvoice[0] });
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/tenants/:tenantId/payments", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      const { invoiceId, amount, paymentMethod, repId } = req.body;
      
      if (Number(amount) <= 0) {
        return res.status(400).json({ error: 'Payment amount must be greater than zero' });
      }

      await db.transaction(async (tx) => {
        const invoice = await tx.select().from(invoices).where(and(eq(invoices.tenantId, tenantId), eq(invoices.id, invoiceId))).limit(1);
        if (!invoice.length) throw new Error('Invoice not found');
        
        if (Number(amount) > Number(invoice[0].remaining)) {
          throw new Error('Payment exceeds remaining balance');
        }
        
        const newPayment = await tx.insert(payments).values({
          tenantId,
          customerId: invoice[0].customerId,
          invoiceId,
          repId,
          amount: amount.toString(),
          paymentMethod
        }).returning();
        
        const newPaid = Number(invoice[0].paid) + Number(amount);
        const newRemaining = Number(invoice[0].remaining) - Number(amount);
        const newStatus = newRemaining <= 0 ? 'Paid' : 'Partially Paid';
        
        await tx.update(invoices).set({
          paid: newPaid.toString(),
          remaining: newRemaining.toString(),
          status: newStatus
        }).where(eq(invoices.id, invoiceId));
        
        // Update customer balance
        const customer = await tx.select().from(customers).where(eq(customers.id, invoice[0].customerId)).limit(1);
        if (customer.length) {
          const newBalance = Number(customer[0].balance || 0) - Number(amount);
          await tx.update(customers).set({ balance: newBalance.toString() }).where(eq(customers.id, invoice[0].customerId));
        }

        res.json({ payment: newPayment[0] });
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
`;

code = code.replace('  // --- Other Commercial APIs ---', '  // --- Other Commercial APIs ---\n' + additionalAPIs);
fs.writeFileSync('server.ts', code);
console.log('done');
