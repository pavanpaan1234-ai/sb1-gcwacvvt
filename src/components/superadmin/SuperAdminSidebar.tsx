import {
  Building2,
  Package,
  ToggleLeft,
  Users,
  Plug,
  Palette,
  Settings,
  Globe,
  FileText,
  CreditCard,
  Menu,
  X
} from 'lucide-react';

type SuperAdminTab = 'tenants' | 'agencies' | 'plans' | 'agency-plans' | 'features' | 'tenant-features' | 'plugins' | 'themes' | 'whitelabel' | 'whatsapp' | 'audit-logs' | 'settings';

interface SuperAdminSidebarProps {
  activeSection: SuperAdminTab;
  onSectionChange: (section: SuperAdminTab) => void;
  isOpen: boolean;
  onToggle: () => void;
}

const menuItems = [
  { id: 'tenants', label: 'Tenants', icon: Building2 },
  { id: 'agencies', label: 'Agencies', icon: Users },
  { id: 'plans', label: 'Plans', icon: Package },
  { id: 'agency-plans', label: 'Agency Plans', icon: CreditCard },
  { id: 'features', label: 'Features', icon: ToggleLeft },
  { id: 'tenant-features', label: 'Tenant Features', icon: Users },
  { id: 'plugins', label: 'Plugins', icon: Plug },
  { id: 'themes', label: 'Themes', icon: Palette },
  { id: 'whitelabel', label: 'White-Label', icon: Globe },
  { id: 'whatsapp', label: 'WhatsApp Providers', icon: FileText },
  { id: 'audit-logs', label: 'Audit Logs', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

export function SuperAdminSidebar({ activeSection, onSectionChange, isOpen, onToggle }: SuperAdminSidebarProps) {
  return (
    <>
      <div className={`fixed left-0 top-0 h-full bg-white shadow-lg border-r transition-all duration-300 z-30 flex flex-col ${
        isOpen ? 'w-64' : 'w-16'
      }`}>
        <div className="p-4 border-b flex-shrink-0">
          <div className="flex items-center justify-between">
            {isOpen && (
              <h2 className="text-xl font-bold text-gray-900">SuperAdmin</h2>
            )}
            <button
              onClick={onToggle}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onSectionChange(item.id as SuperAdminTab)}
                className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                } ${!isOpen ? 'justify-center' : ''}`}
                title={!isOpen ? item.label : undefined}
              >
                <Icon size={20} className="flex-shrink-0" />
                {isOpen && <span className="font-medium">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
}
