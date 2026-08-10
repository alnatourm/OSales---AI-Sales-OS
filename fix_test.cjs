const fs = require('fs');
let code = fs.readFileSync('seed4_visit_test.ts', 'utf8');
code = code.replace("const tenant = await db.select().from(tenants).where(eq(tenants.name, 'OSales Demo Company')).limit(1);", 
"const tenant = await db.select().from(tenants).where(eq(tenants.name, 'OSales Demo Company')).orderBy(desc(tenants.createdAt)).limit(1);");

code = code.replace("import { eq } from 'drizzle-orm';", "import { eq, desc } from 'drizzle-orm';");

fs.writeFileSync('seed4_visit_test.ts', code);
console.log('fixed test');
