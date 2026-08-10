const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const importReplacement = `import { eq, desc, and } from 'drizzle-orm';
import { orderItems, customerPriceLists, productPrices } from './src/db/schema.js';`;

code = code.replace("import { eq, desc, and } from 'drizzle-orm';", importReplacement);

const searchOrderPost = `  app.post("/api/tenants/:tenantId/orders", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      const newOrder = await db.insert(orders).values({
        ...req.body,
        tenantId
      }).returning();
      res.json({ order: newOrder[0] });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });`;

const newOrderPost = `  app.post("/api/tenants/:tenantId/orders", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      const { customerId, repId, items, orderDiscount = 0, taxRate = 0 } = req.body;
      
      if (!customerId || !repId || !items || !items.length) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      await db.transaction(async (tx) => {
        // 1. Get customer
        const customer = await tx.select().from(customers).where(and(eq(customers.tenantId, tenantId), eq(customers.id, customerId))).limit(1);
        if (!customer.length) throw new Error('Customer not found');

        // 2. Get customer price list
        const custPL = await tx.select().from(customerPriceLists).where(eq(customerPriceLists.customerId, customerId)).limit(1);
        const priceListId = custPL.length > 0 ? custPL[0].priceListId : null;

        let subtotal = 0;
        const processedItems = [];

        // 3. Calculate line items
        for (const item of items) {
          if (item.quantity <= 0) throw new Error('Quantity must be positive');
          
          let unitPrice = 0;
          if (priceListId) {
            const pp = await tx.select().from(productPrices).where(and(eq(productPrices.productId, item.productId), eq(productPrices.priceListId, priceListId))).limit(1);
            if (pp.length > 0) unitPrice = Number(pp[0].price);
          }
          // fallback if no price list or price not found
          if (unitPrice === 0) {
             unitPrice = item.unitPrice || 0; // fallback to client if really needed, but ideally we should error
          }
          
          const lineSubtotal = item.quantity * unitPrice;
          const lineDiscount = Number(item.discount || 0);
          const lineTax = (lineSubtotal - lineDiscount) * (Number(item.taxRate || 0));
          const lineTotal = lineSubtotal - lineDiscount + lineTax;
          
          subtotal += lineSubtotal;
          
          processedItems.push({
            tenantId,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: unitPrice.toString(),
            discount: lineDiscount.toString(),
            tax: lineTax.toString(),
            lineTotal: lineTotal.toString()
          });
        }
        
        // 4. Calculate totals
        const totalDiscount = Number(orderDiscount) + processedItems.reduce((sum, item) => sum + Number(item.discount), 0);
        const taxableAmount = subtotal - totalDiscount;
        const totalTax = taxableAmount * Number(taxRate) + processedItems.reduce((sum, item) => sum + Number(item.tax), 0);
        const grandTotal = taxableAmount + totalTax;
        
        // 5. Check credit limit
        const cust = customer[0];
        const creditLimit = Number(cust.creditLimit || 0);
        const currentBalance = Number(cust.balance || 0);
        if (creditLimit > 0 && (currentBalance + grandTotal > creditLimit)) {
          throw new Error('Credit limit exceeded');
        }

        // 6. Create order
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
        }).returning();

        const orderId = newOrder[0].id;

        // 7. Create order items
        for (const item of processedItems) {
          await tx.insert(orderItems).values({
            ...item,
            orderId
          });
        }
        
        res.json({ order: newOrder[0] });
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });`;

code = code.replace(searchOrderPost, newOrderPost);
fs.writeFileSync('server.ts', code);
console.log('done');
