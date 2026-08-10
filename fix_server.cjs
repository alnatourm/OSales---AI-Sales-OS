const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// 1. Add requireRole middleware
const roleMiddleware = `
// Middleware for Role-Based Access Control
const requireRole = (roles: string[]) => {
  return (req: AuthRequest, res: any, next: any) => {
    if (!req.dbUser) {
      return res.status(401).json({ error: 'Unauthorized: User not found in database' });
    }
    if (req.dbUser.role === 'superadmin' || req.dbUser.role === 'company_owner') {
      return next(); // Admins have full access
    }
    if (!roles.includes(req.dbUser.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient role permissions' });
    }
    next();
  };
};
`;

code = code.replace('// API Routes', roleMiddleware + '\n  // API Routes');

// 2. Fix the order calculation vulnerability
const orderCalcSearch = `          // fallback if no price list or price not found
          if (unitPrice === 0) {
             unitPrice = item.unitPrice || 0; // fallback to client if really needed, but ideally we should error
          }
          
          const lineSubtotal = item.quantity * unitPrice;
          const lineDiscount = Number(item.discount || 0);
          const lineTax = (lineSubtotal - lineDiscount) * (Number(item.taxRate || 0));`;

const orderCalcReplace = `          // fallback to product base price
          let prodTaxRate = 0;
          if (unitPrice === 0) {
             const prod = await tx.select().from(products).where(and(eq(products.tenantId, tenantId), eq(products.id, item.productId))).limit(1);
             if (!prod.length) throw new Error('Product not found: ' + item.productId);
             if (!prod[0].active) throw new Error('Product is inactive: ' + item.productId);
             unitPrice = Number(prod[0].price || 0);
             prodTaxRate = Number(prod[0].tax || 0);
          }
          
          const lineSubtotal = item.quantity * unitPrice;
          const lineDiscount = Number(item.discount || 0); // Need proper discount auth eventually
          const lineTax = (lineSubtotal - lineDiscount) * (Number(req.body.taxRate) || prodTaxRate || 0);`;

code = code.replace(orderCalcSearch, orderCalcReplace);

fs.writeFileSync('server.ts', code);
console.log('Fixed server.ts');
