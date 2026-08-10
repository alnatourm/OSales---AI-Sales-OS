const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const search = `        // 3. Calculate line items
        for (const item of items) {
          if (item.quantity <= 0) throw new Error('Quantity must be positive');`;

const replace = `        const getDiscountLimit = (role: string) => {
          switch (role) {
            case 'superadmin':
            case 'company_owner':
            case 'general_manager': return 100;
            case 'sales_manager': return 15;
            case 'supervisor': return 10;
            case 'sales_rep': return 5;
            default: return 0;
          }
        };
        const maxDiscountPercent = getDiscountLimit(req.dbUser!.role);

        // 3. Calculate line items
        for (const item of items) {
          if (item.quantity <= 0) throw new Error('Quantity must be positive');`;

code = code.replace(search, replace);

const search2 = `          const lineSubtotal = item.quantity * unitPrice;
          const lineDiscount = Number(item.discount || 0); // Need proper discount auth eventually`;

const replace2 = `          const lineSubtotal = item.quantity * unitPrice;
          const lineDiscount = Number(item.discount || 0);
          
          if (lineSubtotal > 0 && (lineDiscount / lineSubtotal) * 100 > maxDiscountPercent) {
             throw new Error(\`Discount exceeds authorized limit for role: \${req.dbUser!.role}\`);
          }`;

code = code.replace(search2, replace2);

const search3 = `        // 4. Calculate totals
        const totalDiscount = Number(orderDiscount) + processedItems.reduce((sum, item) => sum + Number(item.discount), 0);`;

const replace3 = `        // 4. Calculate totals
        if (subtotal > 0 && (Number(orderDiscount) / subtotal) * 100 > maxDiscountPercent) {
             throw new Error(\`Order discount exceeds authorized limit for role: \${req.dbUser!.role}\`);
        }
        const totalDiscount = Number(orderDiscount) + processedItems.reduce((sum, item) => sum + Number(item.discount), 0);`;

code = code.replace(search3, replace3);

fs.writeFileSync('server.ts', code);
console.log('Fixed order discounts');
