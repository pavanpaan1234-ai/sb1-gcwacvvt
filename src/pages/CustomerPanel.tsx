import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Home, Package, MapPin, Heart, ShoppingCart, CreditCard,
  Wallet, Bell, Star, RotateCcw, HelpCircle, Lock, Settings,
  User, Menu, X
} from 'lucide-react';
import { Dashboard } from '../components/customer/Dashboard';
import { MyOrders } from '../components/customer/MyOrders';
import { MyProfile } from '../components/customer/MyProfile';
import { Addresses } from '../components/customer/Addresses';
import { Wishlist } from '../components/customer/Wishlist';
import { Reviews } from '../components/customer/Reviews';
import { Support } from '../components/customer/Support';
import { Notifications } from '../components/customer/Notifications';
import { Returns } from '../components/customer/Returns';
import { Security } from '../components/customer/Security';
import { CustomerSettings } from '../components/customer/CustomerSettings';
import { WalletComponent } from '../components/customer/Wallet';
import { Payments } from '../components/customer/Payments';

type TabType =
  | 'dashboard'
  | 'orders'
  | 'profile'
  | 'addresses'
  | 'wishlist'
  | 'reviews'
  | 'support'
  | 'notifications'
  | 'returns'
  | 'security'
  | 'settings'
  | 'wallet'
  | 'payments';

interface NavItem {
  id: TabType;
  label: string;
  icon: typeof Home;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'My Account', icon: Home },
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'reviews', label: 'Reviews & Ratings', icon: Star },
  { id: 'returns', label: 'Returns & Refunds', icon: RotateCcw },
  { id: 'support', label: 'Support', icon: HelpCircle },
  { id: 'security', label: 'Security', icon: Lock },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function CustomerPanel() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to access your account</h2>
          <p className="text-gray-600">You need to be logged in to view your account details.</p>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'orders':
        return <MyOrders />;
      case 'profile':
        return <MyProfile />;
      case 'addresses':
        return <Addresses />;
      case 'wishlist':
        return <Wishlist />;
      case 'reviews':
        return <Reviews />;
      case 'support':
        return <Support />;
      case 'notifications':
        return <Notifications />;
      case 'returns':
        return <Returns />;
      case 'security':
        return <Security />;
      case 'settings':
        return <CustomerSettings />;
      case 'wallet':
        return <WalletComponent />;
      case 'payments':
        return <Payments />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Account</h1>
            <p className="text-gray-600 mt-1">Welcome back, {profile?.full_name || user.email}</p>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-200 transition"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <aside className={`
            lg:w-64 flex-shrink-0
            ${mobileMenuOpen ? 'block' : 'hidden lg:block'}
          `}>
            <div className="bg-white rounded-xl shadow-sm p-4 sticky top-4">
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`
                        w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition
                        ${isActive
                          ? 'bg-blue-50 text-blue-600 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                        }
                      `}
                    >
                      <Icon size={20} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {renderContent()}
          </main>
        </div>
      </div>
    </div>
  );
}
