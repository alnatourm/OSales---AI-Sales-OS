const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const plAPI = `
  app.get("/api/tenants/:tenantId/price-lists", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      const allLists = await db.select().from(priceLists).where(eq(priceLists.tenantId, tenantId)).orderBy(desc(priceLists.createdAt));
      res.json({ priceLists: allLists });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/tenants/:tenantId/price-lists", authAndTenant, requireRole(['superadmin', 'company_owner', 'general_manager', 'sales_manager']), async (req: AuthRequest, res) => {
    try {
      const { tenantId } = req.params;
      const { name, currency } = req.body;
      const newList = await db.insert(priceLists).values({ tenantId, name, currency: currency || 'JOD' }).returning();
      res.json({ priceList: newList[0] });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/tenants/:tenantId/price-lists/:priceListId/products", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId, priceListId } = req.params;
      const prices = await db.select({
        id: productPrices.id,
        productId: products.id,
        productName: products.name,
        price: productPrices.price,
      })
      .from(productPrices)
      .leftJoin(products, eq(productPrices.productId, products.id))
      .where(and(eq(productPrices.tenantId, tenantId), eq(productPrices.priceListId, priceListId)));
      res.json({ products: prices });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/tenants/:tenantId/price-lists/:priceListId/products", authAndTenant, requireRole(['superadmin', 'company_owner', 'general_manager', 'sales_manager']), async (req: AuthRequest, res) => {
    try {
      const { tenantId, priceListId } = req.params;
      const { productId, price } = req.body;
      
      const existing = await db.select().from(productPrices).where(and(eq(productPrices.priceListId, priceListId), eq(productPrices.productId, productId))).limit(1);
      if (existing.length > 0) {
        const updated = await db.update(productPrices).set({ price: price.toString() }).where(eq(productPrices.id, existing[0].id)).returning();
        return res.json({ productPrice: updated[0] });
      } else {
        const newPrice = await db.insert(productPrices).values({ tenantId, priceListId, productId, price: price.toString() }).returning();
        return res.json({ productPrice: newPrice[0] });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
`;

code = code.replace(`  // --- Products API ---`, `  // --- Price Lists API ---\n` + plAPI + `\n  // --- Products API ---`);

fs.writeFileSync('server.ts', code);
console.log('Added price lists API');
