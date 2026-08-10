const fs = require('fs');
let code = fs.readFileSync('src/db/schema.ts', 'utf8');

if (!code.includes('export const productCategories =')) {
  code += `
export const productCategories = pgTable("product_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").references(() => tenants.id).notNull(),
  name: text("name").notNull(),
  code: text("code"),
  parentId: uuid("parent_id"),
  status: text("status").default('active'),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
`;
  fs.writeFileSync('src/db/schema.ts', code);
  console.log('Added productCategories');
}
