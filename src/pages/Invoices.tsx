import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Search, Download, FileText } from 'lucide-react';

export function Invoices() {
  const { companyId } = useParams<{ companyId: string }>();
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/tenants/${companyId}/invoices`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
      }
    })
      .then(res => res.json())
      .then(res => {
        setInvoices(res.invoices || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [companyId]);

  return (
    <div className="flex h-full flex-col bg-slate-50">
      <div className="border-b bg-white px-8 py-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Invoices</h1>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center text-slate-500">
          Invoices module is structurally ready. Displaying {invoices.length} invoices.
        </div>
      </div>
    </div>
  );
}
