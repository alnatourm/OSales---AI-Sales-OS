const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// For visits
const visitsCreateSearch = `      const newVisit = await db.insert(visits).values({
        tenantId,
        customerId,
        repId,`;

const visitsCreateReplace = `      const customer = await db.select().from(customers).where(and(eq(customers.id, customerId), eq(customers.tenantId, tenantId))).limit(1);
      if (!customer.length) throw new Error("Customer not found or access denied");
      const rep = await db.select().from(users).where(and(eq(users.id, repId), eq(users.tenantId, tenantId))).limit(1);
      if (!rep.length) throw new Error("Rep not found or access denied");

      const newVisit = await db.insert(visits).values({
        tenantId,
        customerId,
        repId,`;

code = code.replace(visitsCreateSearch, visitsCreateReplace);

// For orders
const ordersSearch = `        // 1. Get customer
        const customer = await tx.select().from(customers).where(and(eq(customers.tenantId, tenantId), eq(customers.id, customerId))).limit(1);`;

// orders already checks tenantId for customer. What about repId?
const ordersReplace = `        // 1. Get customer
        const customer = await tx.select().from(customers).where(and(eq(customers.tenantId, tenantId), eq(customers.id, customerId))).limit(1);
        if (!customer.length) throw new Error('Customer not found');
        const rep = await tx.select().from(users).where(and(eq(users.tenantId, tenantId), eq(users.id, repId))).limit(1);
        if (!rep.length) throw new Error('Rep not found');`;
// let's do this via regex

code = code.replace("if (!customer.length) throw new Error('Customer not found');", 
                    "if (!customer.length) throw new Error('Customer not found');\n        const rep = await tx.select().from(users).where(and(eq(users.tenantId, tenantId), eq(users.id, repId))).limit(1);\n        if (!rep.length) throw new Error('Rep not found');");

fs.writeFileSync('server.ts', code);
console.log('Patched creates');
