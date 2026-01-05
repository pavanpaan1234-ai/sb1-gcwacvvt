import { useState } from 'react';
import { Receipt, FileText, Download, Calculator } from 'lucide-react';

export function TaxManager() {
  const [activeTab, setActiveTab] = useState<'settings' | 'invoices'>('settings');

  const taxRates = [
    { id: 1, region: 'California', rate: 8.25, type: 'State Tax' },
    { id: 2, region: 'New York', rate: 8.0, type: 'State Tax' },
    { id: 3, region: 'Texas', rate: 6.25, type: 'State Tax' },
    { id: 4, region: 'Federal', rate: 0, type: 'Federal Tax' },
  ];

  const invoices = [
    {
      id: 'INV-001',
      orderId: '#12345',
      customer: 'John Doe',
      amount: 150.00,
      tax: 12.38,
      total: 162.38,
      date: '2024-01-15',
      status: 'Paid'
    },
    {
      id: 'INV-002',
      orderId: '#12346',
      customer: 'Jane Smith',
      amount: 89.99,
      tax: 7.42,
      total: 97.41,
      date: '2024-01-14',
      status: 'Pending'
    },
    {
      id: 'INV-003',
      orderId: '#12347',
      customer: 'Mike Johnson',
      amount: 245.50,
      tax: 20.25,
      total: 265.75,
      date: '2024-01-13',
      status: 'Paid'
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Tax & Invoices</h1>
        <p className="text-gray-600">Manage tax settings and invoice generation</p>
      </div>

      {/* Tax Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tax Collected</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">$2,847.65</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Calculator className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Invoices Generated</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{invoices.length}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <FileText className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Paid Invoices</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {invoices.filter(inv => inv.status === 'Paid').length}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Receipt className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Invoices</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">
                {invoices.filter(inv => inv.status === 'Pending').length}
              </p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <FileText className="text-orange-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="border-b">
          <div className="flex">
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'settings'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Calculator size={20} />
              <span>Tax Settings</span>
            </button>
            <button
              onClick={() => setActiveTab('invoices')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition ${
                activeTab === 'invoices'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Receipt size={20} />
              <span>Invoices</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Tax Configuration</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                  Add Tax Rate
                </button>
              </div>

              {/* Tax Settings Form */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">General Settings</h4>
                  <div className="space-y-3">
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" defaultChecked />
                      <span className="text-sm text-gray-700">Enable tax calculation</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" defaultChecked />
                      <span className="text-sm text-gray-700">Include tax in product prices</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm text-gray-700">Tax exempt for certain products</span>
                    </label>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Invoice Settings</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Invoice Number Prefix
                      </label>
                      <input
                        type="text"
                        defaultValue="INV-"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Starting Number
                      </label>
                      <input
                        type="number"
                        defaultValue="1000"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Tax Rates Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Region</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Tax Rate (%)</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Type</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {taxRates.map((rate) => (
                      <tr key={rate.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium text-gray-900">{rate.region}</td>
                        <td className="py-3 px-4 text-gray-900">{rate.rate}%</td>
                        <td className="py-3 px-4 text-gray-600">{rate.type}</td>
                        <td className="py-3 px-4">
                          <div className="flex justify-end space-x-2">
                            <button className="text-blue-600 hover:text-blue-700 text-sm">Edit</button>
                            <button className="text-red-600 hover:text-red-700 text-sm">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'invoices' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Invoice Management</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                  Generate Invoice
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Invoice ID</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Order ID</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Customer</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Amount</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Tax</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Total</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((invoice) => (
                      <tr key={invoice.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-mono text-sm text-gray-900">{invoice.id}</td>
                        <td className="py-3 px-4 font-mono text-sm text-gray-900">{invoice.orderId}</td>
                        <td className="py-3 px-4 text-gray-900">{invoice.customer}</td>
                        <td className="py-3 px-4 text-gray-900">${invoice.amount.toFixed(2)}</td>
                        <td className="py-3 px-4 text-gray-900">${invoice.tax.toFixed(2)}</td>
                        <td className="py-3 px-4 font-semibold text-gray-900">${invoice.total.toFixed(2)}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            invoice.status === 'Paid'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {invoice.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex justify-end space-x-2">
                            <button className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm">
                              <Download size={14} />
                              <span>PDF</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}