import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft } from 'lucide-react';
import { SuperAdminSidebar } from '../components/superadmin/SuperAdminSidebar';
import { TenantsManager } from '../components/superadmin/TenantsManager';
import { PlansManager } from '../components/superadmin/PlansManager';
import { FeaturesManager } from '../components/superadmin/FeaturesManager';
import { TenantFeaturesManager } from '../components/superadmin/TenantFeaturesManager';
import { PluginsManager } from '../components/superadmin/PluginsManager';
import { ThemesManager } from '../components/admin/ThemesManager';
import { WhiteLabelManager } from '../components/superadmin/WhiteLabelManager';
import { AgenciesManager } from '../components/superadmin/AgenciesManager';
import { AgencyPlansManager } from '../components/superadmin/AgencyPlansManager';
import { WhatsAppProvidersManager } from '../components/superadmin/WhatsAppProvidersManager';
import { AuditLogsViewer } from '../components/superadmin/AuditLogsViewer';
import { SuperAdminSettingsManager } from '../components/superadmin/SuperAdminSettingsManager';

interface SuperAdminProps {
  onBack: () => void;
}

type SuperAdminTab = 'tenants' | 'agencies' | 'plans' | 'agency-plans' | 'features' | 'tenant-features' | 'plugins' | 'themes' | 'whitelabel' | 'whatsapp' | 'audit-logs' | 'settings';

export const SuperAdmin = ({ onBack }: SuperAdminProps) => {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<SuperAdminTab>('tenants');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (profile?.role !== 'superadmin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white rounded-xl shadow-lg p-12 text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">
            You don't have permission to access the SuperAdmin panel.
          </p>
          <button
            onClick={onBack}
            className="theme-bg-primary text-white px-6 py-2 rounded-lg hover:opacity-90 transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'tenants':
        return <TenantsManager />;
      case 'agencies':
        return <AgenciesManager />;
      case 'plans':
        return <PlansManager />;
      case 'agency-plans':
        return <AgencyPlansManager />;
      case 'features':
        return <FeaturesManager />;
      case 'tenant-features':
        return <TenantFeaturesManager />;
      case 'plugins':
        return <PluginsManager />;
      case 'themes':
        return <ThemesManager />;
      case 'whitelabel':
        return <WhiteLabelManager />;
      case 'whatsapp':
        return <WhatsAppProvidersManager />;
      case 'audit-logs':
        return <AuditLogsViewer />;
      case 'settings':
        return <SuperAdminSettingsManager />;
      default:
        return <TenantsManager />;
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      <SuperAdminSidebar
        activeSection={activeTab}
        onSectionChange={setActiveTab}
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
              <h1 className="text-2xl font-bold text-gray-900">SuperAdmin Panel</h1>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};
