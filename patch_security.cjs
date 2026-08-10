const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const productsSearch = `app.post("/api/tenants/:tenantId/products", authAndTenant, async (req: AuthRequest, res) => {`;
const productsReplace = `app.post("/api/tenants/:tenantId/products", authAndTenant, requireRole(['superadmin', 'company_owner', 'general_manager', 'warehouse']), async (req: AuthRequest, res) => {`;
code = code.replace(productsSearch, productsReplace);

const returnsSearch = `        for (const item of items) {
          if (item.quantity <= 0) throw new Error('Quantity must be positive');
          const prod = await tx.select().from(products).where(and(eq(products.tenantId, tenantId), eq(products.id, item.productId))).limit(1);
          if (!prod.length) throw new Error('Product not found: ' + item.productId);`;

const returnsReplace = `        for (const item of items) {
          if (item.quantity <= 0) throw new Error('Quantity must be positive');
          const prod = await tx.select().from(products).where(and(eq(products.tenantId, tenantId), eq(products.id, item.productId))).limit(1);
          if (!prod.length) throw new Error('Product not found: ' + item.productId);

          // Check if return exceeds purchased
          const purchasedRows = await tx.execute(\`
             SELECT COALESCE(SUM(oi.quantity), 0) as total
             FROM order_items oi
             JOIN orders o ON o.id = oi.order_id
             WHERE o.customer_id = '\${customerId}' AND oi.product_id = '\${item.productId}' AND o.tenant_id = '\${tenantId}'
          \`);
          const totalPurchased = Number(purchasedRows.rows?.[0]?.total || 0);

          const returnedRows = await tx.execute(\`
             SELECT COALESCE(SUM(ri.quantity), 0) as total
             FROM return_items ri
             JOIN returns r ON r.id = ri.return_id
             WHERE r.customer_id = '\${customerId}' AND ri.product_id = '\${item.productId}' AND r.tenant_id = '\${tenantId}'
          \`);
          const totalReturned = Number(returnedRows.rows?.[0]?.total || 0);

          if (totalReturned + item.quantity > totalPurchased) {
             throw new Error('Return quantity exceeds total purchased quantity for product: ' + item.productId);
          }`;
code = code.replace(returnsSearch, returnsReplace);

fs.writeFileSync('server.ts', code);
console.log('Patched security');
