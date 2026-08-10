const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const oldCustomerGet = `      const customer = await db.select().from(customers).where(and(eq(customers.tenantId, tenantId), eq(customers.id, customerId))).limit(1);
      
      if (!customer.length) {
        return res.status(404).json({ error: "Customer not found" });
      }

      // Fetch related 360 data
      const customerOrders = await db.select().from(orders).where(eq(orders.customerId, customerId)).orderBy(desc(orders.date));
      const customerVisits = await db.select().from(visits).where(eq(visits.customerId, customerId)).orderBy(desc(visits.date));
      const customerInvoices = await db.select().from(invoices).where(eq(invoices.customerId, customerId)).orderBy(desc(invoices.date));
      const customerPayments = await db.select().from(payments).where(eq(payments.customerId, customerId)).orderBy(desc(payments.date));

      res.json({
        customer: customer[0],
        orders: customerOrders,
        visits: customerVisits,
        invoices: customerInvoices,
        payments: customerPayments
      });`;

const newCustomerGet = `      const customer = await db.select().from(customers).where(and(eq(customers.tenantId, tenantId), eq(customers.id, customerId))).limit(1);
      
      if (!customer.length) {
        return res.status(404).json({ error: "Customer not found" });
      }

      // Fetch related 360 data
      const customerOrders = await db.select().from(orders).where(eq(orders.customerId, customerId)).orderBy(desc(orders.date));
      const customerVisits = await db.select().from(visits).where(eq(visits.customerId, customerId)).orderBy(desc(visits.date));
      const customerInvoices = await db.select().from(invoices).where(eq(invoices.customerId, customerId)).orderBy(desc(invoices.date));
      const customerPayments = await db.select().from(payments).where(eq(payments.customerId, customerId)).orderBy(desc(payments.date));

      // Calculate dynamic stats
      const totalSales = customerOrders.filter(o => o.status !== 'Cancelled').reduce((sum, o) => sum + Number(o.total), 0);
      const totalInvoiced = customerInvoices.filter(i => i.status !== 'Cancelled').reduce((sum, i) => sum + Number(i.total), 0);
      const totalPaid = customerPayments.reduce((sum, p) => sum + Number(p.amount), 0);
      const outstanding = customerInvoices.filter(i => i.status !== 'Cancelled').reduce((sum, i) => sum + Number(i.remaining), 0);
      
      const now = new Date();
      const overdue = customerInvoices.filter(i => i.status !== 'Cancelled' && i.dueDate && new Date(i.dueDate) < now).reduce((sum, i) => sum + Number(i.remaining), 0);

      res.json({
        customer: {
          ...customer[0],
          stats: { totalSales, totalInvoiced, totalPaid, outstanding, overdue }
        },
        orders: customerOrders,
        visits: customerVisits,
        invoices: customerInvoices,
        payments: customerPayments
      });`;

code = code.replace(oldCustomerGet, newCustomerGet);
fs.writeFileSync('server.ts', code);
console.log('done');
