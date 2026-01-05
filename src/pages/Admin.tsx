import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { Dashboard } from '../components/admin/Dashboard';
import { ProductsManager } from '../components/admin/ProductsManager';
import { OrdersManager } from '../components/admin/OrdersManager';
import { CustomersManager } from '../components/admin/CustomersManager';
import { InventoryManager } from '../components/admin/InventoryManager';
import { PaymentsManager } from '../components/admin/PaymentsManager';
import { ShippingManager } from '../components/admin/ShippingManager';
import { MarketingManager } from '../components/admin/MarketingManager';
import { ContentManager } from '../components/admin/ContentManager';
import { ReportsManager } from '../components/admin/ReportsManager';
import { ReviewsManager } from '../components/admin/ReviewsManager';
import { TaxManager } from '../components/admin/TaxManager';
import { UsersManager } from '../components/admin/UsersManager';
import { PluginsManager } from '../components/admin/PluginsManager';
import { SettingsManager } from '../components/admin/SettingsManager';
import { SupportManager } from '../components/admin/SupportManager';
import { ThemesManager } from '../components/admin/ThemesManager';
import { DomainManager } from '../components/admin/DomainManager';
import { BrandingManager } from '../components/admin/BrandingManager';
import { WhatsAppManager } from '../components/admin/WhatsAppManager';
import { WhatsAppTemplatesManager } from '../components/admin/WhatsAppTemplatesManager';
import { WhatsAppDashboard } from '../components/admin/WhatsAppDashboard';
import { WhatsAppContacts } from '../components/admin/WhatsAppContacts';
import { WhatsAppQuickReplies } from '../components/admin/WhatsAppQuickReplies';

export type AdminSection =
  | 'dashboard'
  | 'products'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'payments'
  | 'shipping'
  | 'marketing'
  | 'content'
  | 'reports'
  | 'reviews'
  | 'tax'
  | 'users'
  | 'whatsapp-dashboard'
  | 'whatsapp'
  | 'whatsapp-contacts'
  | 'whatsapp-templates'
  | 'whatsapp-quick-replies'
  | 'plugins'
  | 'themes'
  | 'domain'
  | 'branding'
  | 'settings'
  | 'support';

interface AdminProps {
  onBack: () => void;
}

export function Admin({ onBack }: AdminProps) {
  const { isAdmin } = useAuth();
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">You need admin privileges to access this page.</p>
          <button
            onClick={onBack}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <ProductsManager />;
      case 'inventory':
        return <InventoryManager />;
      case 'orders':
        return <OrdersManager />;
      case 'customers':
        return <CustomersManager />;
      case 'payments':
        return <PaymentsManager />;
      case 'shipping':
        return <ShippingManager />;
      case 'marketing':
        return <MarketingManager />;
      case 'content':
        return <ContentManager />;
      case 'reports':
        return <ReportsManager />;
      case 'reviews':
        return <ReviewsManager />;
      case 'tax':
        return <TaxManager />;
      case 'users':
        return <UsersManager />;
      case 'plugins':
        return <PluginsManager />;
      case 'themes':
        return <ThemesManager />;
      case 'whatsapp-dashboard':
        return <WhatsAppDashboard />;
      case 'whatsapp':
        return <WhatsAppManager />;
      case 'whatsapp-contacts':
        return <WhatsAppContacts />;
      case 'whatsapp-templates':
        return <WhatsAppTemplatesManager />;
      case 'whatsapp-quick-replies':
        return <WhatsAppQuickReplies />;
      case 'domain':
        return <DomainManager />;
      case 'branding':
        return <BrandingManager />;
      case 'settings':
        return <SettingsManager />;
      case 'support':
        return <SupportManager />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      <AdminSidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <div className="bg-white shadow-sm border-b px-6 py-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition"
              >
                <ArrowLeft size={20} />
                <span>Back to Store</span>
              </button>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}