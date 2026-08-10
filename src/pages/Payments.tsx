import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

export function Payments() {
  const { companyId } = useParams<{ companyId: string }>();
  const [payments, setPayments] = useState<any[]>([]);

  useEffect(() => {
    fetch(`/api/tenants/${companyId}/payments`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
      }
    })
      .then(res => res.json())
      .then(res => {
        setPayments(res.payments || []);
      })
      .catch(console.error);
  }, [companyId]);

  return (
    <div className="flex h-full flex-col bg-slate-50">
      <div className="border-b bg-white px-8 py-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Payments & Collections</h1>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center text-slate-500">
          Payments & Collections module is structurally ready. Displaying {payments.length} payments.
        </div>
      </div>
    </div>
  );
}
