const fs = require('fs');
let code = fs.readFileSync('src/pages/Timeline.tsx', 'utf8');

const search = `    // In a real app we would call /api/tenants/:id/timeline
    // For now we will just show a realistic timeline structure
    const mockEvents = [
      { id: 1, type: 'check_in', time: '2026-08-09T05:22:00Z', rep: 'Khaled', customer: 'ABC Supermarket', details: '' },
      { id: 2, type: 'photo', time: '2026-08-09T05:28:00Z', rep: 'Khaled', customer: 'ABC Supermarket', details: 'Shelf photo captured' },
      { id: 3, type: 'form', time: '2026-08-09T05:35:00Z', rep: 'Khaled', customer: 'ABC Supermarket', details: 'Stock audit completed' },
      { id: 4, type: 'order', time: '2026-08-09T05:42:00Z', rep: 'Khaled', customer: 'ABC Supermarket', details: 'Order #ORD-10293 created (350.00 JOD)' },
      { id: 5, type: 'payment', time: '2026-08-09T05:51:00Z', rep: 'Khaled', customer: 'ABC Supermarket', details: 'Payment collected (200.00 JOD)' },
      { id: 6, type: 'check_out', time: '2026-08-09T05:55:00Z', rep: 'Khaled', customer: 'ABC Supermarket', details: '' }
    ];
    setEvents(mockEvents);
    setLoading(false);`;

const replace = `    fetch(\`/api/tenants/\${companyId}/timeline\`, {
      headers: { 'Authorization': \`Bearer \${localStorage.getItem('token') || ''}\` }
    })
      .then(res => res.json())
      .then(res => {
        setEvents(res.timeline || []);
        setLoading(false);
      })
      .catch(console.error);`;

code = code.replace(search, replace);

fs.writeFileSync('src/pages/Timeline.tsx', code);
console.log('Fixed Timeline UI');
