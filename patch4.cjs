const fs = require('fs');
let code = fs.readFileSync('src/middleware/auth.ts', 'utf8');
code = code.replace("export interface AuthRequest extends Request {", `import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';

export interface AuthRequest extends Request {
  dbUser?: any;`);

const search = `    // Bypass for preview
    req.user = { uid: 'demo-user' } as any;
    next();
    return;`;
const replace = `    // Bypass for preview
    req.user = { uid: 'demo-user', email: 'sales@example.com' } as any;
    const dbUser = await db.select().from(users).where(eq(users.email, 'sales@example.com')).limit(1);
    if (dbUser.length > 0) {
      req.dbUser = dbUser[0];
    }
    next();
    return;`;
code = code.replace(search, replace);
fs.writeFileSync('src/middleware/auth.ts', code);
console.log('done');
