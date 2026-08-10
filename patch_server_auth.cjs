const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// Replace standard requireAuth with one that also validates tenantId
const newMiddlewares = `
// Middleware to ensure user belongs to the requested tenant
const requireTenantAccess = async (req: AuthRequest, res: any, next: any) => {
  const { tenantId } = req.params;
  if (!req.dbUser) {
    return res.status(401).json({ error: 'Unauthorized: User not found in database' });
  }
  if (req.dbUser.role !== 'superadmin' && req.dbUser.tenantId !== tenantId) {
    return res.status(403).json({ error: 'Forbidden: You do not have access to this tenant\\'s data' });
  }
  next();
};

const authAndTenant = [requireAuth, requireTenantAccess];
`;

code = code.replace('  // API Routes', newMiddlewares + '\n  // API Routes');
code = code.replace(/requireAuth, async/g, 'authAndTenant, async');
code = code.replace('app.post("/api/auth/sync", authAndTenant, async', 'app.post("/api/auth/sync", requireAuth, async');
code = code.replace('app.get("/api/tenants", authAndTenant, async', 'app.get("/api/tenants", requireAuth, async');
code = code.replace('app.post("/api/ai/journey-plan", authAndTenant, async', 'app.post("/api/ai/journey-plan", requireAuth, async');

fs.writeFileSync('server.ts', code);
console.log('done');
