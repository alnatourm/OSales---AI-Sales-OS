const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const search = `        if (order[0].status === 'Draft' || order[0].status === 'Cancelled') throw new Error('Invalid order status for invoicing');
        
        // Generate invoice`;

const replace = `        if (order[0].status === 'Draft' || order[0].status === 'Cancelled') throw new Error('Invalid order status for invoicing');
        
        // Prevent duplicate invoices
        const existing = await tx.select().from(invoices).where(eq(invoices.orderId, orderId)).limit(1);
        if (existing.length > 0) throw new Error('Invoice already exists for this order');

        // Generate invoice`;

code = code.replace(search, replace);
fs.writeFileSync('server.ts', code);
console.log('Fixed duplicate invoice');
