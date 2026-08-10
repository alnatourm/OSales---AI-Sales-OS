const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const checkoutSearch = `  app.post("/api/tenants/:tenantId/visits/:visitId/checkout", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId, visitId } = req.params;
      const { lat, lng, outcome } = req.body;`;

const checkoutReplace = `  app.post("/api/tenants/:tenantId/visits/:visitId/checkout", authAndTenant, async (req: AuthRequest, res) => {
    try {
      const { tenantId, visitId } = req.params;
      const { lat, lng, outcome } = req.body;
      
      // Verify outcome compliance
      if (outcome === 'ORDER CREATED' || outcome === 'ORDER + PAYMENT') {
         const hasOrder = await db.select().from(orders).where(eq(orders.visitId, visitId)).limit(1);
         if (!hasOrder.length) return res.status(400).json({ error: 'Cannot complete with order outcome: No order found for this visit.' });
      }
      if (outcome === 'PAYMENT COLLECTED' || outcome === 'ORDER + PAYMENT') {
         const hasPayment = await db.select().from(payments).where(eq(payments.visitId, visitId)).limit(1);
         if (!hasPayment.length) return res.status(400).json({ error: 'Cannot complete with payment outcome: No payment found for this visit.' });
      }
`;

code = code.replace(checkoutSearch, checkoutReplace);
fs.writeFileSync('server.ts', code);
console.log('Fixed checkout outcome validation');
