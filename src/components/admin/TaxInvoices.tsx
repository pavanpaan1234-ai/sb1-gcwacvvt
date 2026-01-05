import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Download, Eye, Receipt } from 'lucide-react';

interface TaxInvoicesProps {
  activeTab: string;
}

export function TaxInvoices({ activeTab }: TaxInvoicesProps) {
  const [taxSettings, setTaxSettings] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    if (activeTab === 'tax-settings' || activeTab === 'tax-invoices') {
      const { data } = await supabase.from('tax_settings').select('*').order('name');
      if (data) setTaxSettings(data);
    } else if (activeTab === 'invoices') {
      const { data } = await supabase
        .from('invoices')
        .select('*, orders(customer_name, customer_email, created_at)')
        .order('created_at', { ascending: false });
      if (data) setInvoices(data);
    }
    setLoading(false);
  };

  const toggleTaxActive = async (id: string, currentStatus: boolean) => {
    await supabase
      .from('tax_settings')
      .update({ is_active: !currentStatus })
      .eq('id', id);
    loadData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const renderTaxSettings = () => (
    <div className="space-y-4">
      <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
        <Plus size={20} />
        <span>Add Tax Setting</span>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {taxSettings.map((tax) => (
          <div key={tax.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{tax.name}</h3>
                <p className="text-3xl font-bold text-blue-600 mt-2">{tax.rate}%</p>
              </div>
              <span className={`px-2 py-1 text-xs rounded-full ${
                tax.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {tax.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>

            <div className="space-y-1 text-sm mb-4">
              <p className="text-gray-600">Country: <span className="font-medium text-gray-900">{tax.country}</span></p>
              {tax.state && (
                <p className="text-gray-600">State: <span className="font-medium text-gray-900">{tax.state}</span></p>
              )}
            </div>

            <button
              onClick={() => toggleTaxActive(tax.id, tax.is_active)}
              className="w-full px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition"
            >
              {tax.is_active ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderInvoices = () => (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Invoice #</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Customer</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Date</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Subtotal</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Tax</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Total</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="border-t hover:bg-gray-50">
                <td className="py-4 px-4">
                  <div className="flex items-center space-x-2">
                    <Receipt className="text-blue-600" size={18} />
                    <span className="font-medium text-gray-900">{invoice.invoice_number}</span>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div>
                    <p className="font-medium text-gray-900">{invoice.orders?.customer_name}</p>
                    <p className="text-sm text-gray-500">{invoice.orders?.customer_email}</p>
                  </div>
                </td>
                <td className="py-4 px-4 text-gray-700">
                  {new Date(invoice.created_at).toLocaleDateString()}
                </td>
                <td className="py-4 px-4 text-gray-900">
                  ${Number(invoice.subtotal).toFixed(2)}
                </td>
                <td className="py-4 px-4 text-gray-900">
                  ${Number(invoice.tax_amount).toFixed(2)}
                </td>
                <td className="py-4 px-4 font-bold text-gray-900">
                  ${Number(invoice.total).toFixed(2)}
                </td>
                <td className="py-4 px-4">
                  <div className="flex justify-end space-x-2">
                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded transition">
                      <Eye size={18} />
                    </button>
                    <button className="p-2 text-green-600 hover:bg-green-50 rounded transition">
                      <Download size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      {(activeTab === 'tax-settings' || activeTab === 'tax-invoices') && renderTaxSettings()}
      {activeTab === 'invoices' && renderInvoices()}
    </div>
  );
}
