const fs = require('fs');
let code = fs.readFileSync('src/pages/Customers.tsx', 'utf8');

const modalImport = `import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Search, Plus, Download, Upload, MapPin, Phone, X } from 'lucide-react';`;

code = code.replace(/import \{ useState, useEffect \} from 'react';\nimport \{ useParams, Link \} from 'react-router-dom';\nimport \{ Search, Plus, Download, Upload, MapPin, Phone \} from 'lucide-react';/g, modalImport);

const modalState = `  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCustomerForm, setNewCustomerForm] = useState({ name: '', customerCode: '', type: 'Retail', phone: '', territory: '' });

  const handleAddCustomer = async (e: any) => {
    e.preventDefault();
    try {
      const res = await fetch(\`/api/tenants/\${companyId}/customers\`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': \`Bearer \${localStorage.getItem('token') || ''}\`
        },
        body: JSON.stringify(newCustomerForm)
      });
      if (res.ok) {
        const data = await res.json();
        setCustomers([data.customer, ...customers]);
        setShowAddModal(false);
        setNewCustomerForm({ name: '', customerCode: '', type: 'Retail', phone: '', territory: '' });
      }
    } catch (e) {
      console.error(e);
    }
  };`;

code = code.replace('  const [loading, setLoading] = useState(true);', modalState);

const buttonReplace = `<button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> Add Customer
          </button>`;

code = code.replace(/<button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">\s*<Plus className="w-4 h-4" \/> Add Customer\s*<\/button>/g, buttonReplace);

const modalJSX = `
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Add New Customer</h3>
              <button onClick={() => setShowAddModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleAddCustomer} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input required type="text" value={newCustomerForm.name} onChange={e => setNewCustomerForm({...newCustomerForm, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Code</label>
                <input type="text" value={newCustomerForm.customerCode} onChange={e => setNewCustomerForm({...newCustomerForm, customerCode: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                <select value={newCustomerForm.type} onChange={e => setNewCustomerForm({...newCustomerForm, type: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                  <option>Retail</option>
                  <option>Wholesale</option>
                  <option>Pharmacy</option>
                  <option>Supermarket</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                <input type="text" value={newCustomerForm.phone} onChange={e => setNewCustomerForm({...newCustomerForm, phone: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Territory</label>
                <input type="text" value={newCustomerForm.territory} onChange={e => setNewCustomerForm({...newCustomerForm, territory: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg">Save Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}`;

code = code.replace(/    <\/div>\s*<\/div>\s*<\/div>\s*\);\s*\}/g, modalJSX);

fs.writeFileSync('src/pages/Customers.tsx', code);
console.log('done');
