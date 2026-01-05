import {
  LayoutDashboard,
  Package,
  Warehouse,
  ShoppingBag,
  Users,
  CreditCard,
  Truck,
  Megaphone,
  FileText,
  BarChart3,
  Star,
  Receipt,
  UserCog,
  Palette,
  Plug,
  Globe,
  Paintbrush,
  MessageSquare,
  Settings,
  HelpCircle,
  Menu,
  X
} from 'lucide-react';
import { AdminSection } from '../../pages/Admin';

interface AdminSidebarProps {
  activeSection: AdminSection;
  onSectionChange: (section: AdminSection) => void;
  isOpen: boolean;
  onToggle: () => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'inventory', label: 'Inventory', icon: Warehouse },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'shipping', label: 'Shipping', icon: Truck },
  { id: 'marketing', label: 'Marketing', icon: Megaphone },
  { id: 'content', label: 'Content', icon: FileText },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'tax', label: 'Tax & Invoices', icon: Receipt },
  { id: 'users', label: 'Users & Roles', icon: UserCog },
  { id: 'whatsapp-dashboard', label: 'WhatsApp Dashboard', icon: BarChart3 },
  { id: 'whatsapp', label: 'WhatsApp Config', icon: Settings },
  { id: 'whatsapp-contacts', label: 'WhatsApp Contacts', icon: Users },
  { id: 'whatsapp-templates', label: 'WhatsApp Templates', icon: FileText },
  { id: 'whatsapp-quick-replies', label: 'Quick Replies', icon: MessageSquare },
  { id: 'plugins', label: 'Plugins', icon: Plug },
  { id: 'themes', label: 'Themes', icon: Palette },
  { id: 'domain', label: 'Domain', icon: Globe },
  { id: 'branding', label: 'Branding', icon: Paintbrush },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'support', label: 'Support', icon: HelpCircle },
] as const;

export function AdminSidebar({ activeSection, onSectionChange, isOpen, onToggle }: AdminSidebarProps) {
  return (
    <>
      <div className={`fixed left-0 top-0 h-full bg-white shadow-lg border-r transition-all duration-300 z-30 flex flex-col ${
        isOpen ? 'w-64' : 'w-16'
      }`}>
        <div className="p-4 border-b flex-shrink-0">
          <div className="flex items-center justify-between">
            {isOpen && (
              <h2 className="text-xl font-bold text-gray-900">ShopHub Admin</h2>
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
                onClick={() => onSectionChange(item.id as AdminSection)}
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