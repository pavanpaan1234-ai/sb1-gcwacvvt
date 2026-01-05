import { ShoppingCart, User, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  cartItemCount: number;
  onCartClick: () => void;
  onLoginClick: () => void;
}

export function Header({ cartItemCount, onCartClick, onLoginClick }: HeaderProps) {
  const { user, profile, signOut, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isSuperAdmin = profile?.role === 'superadmin';

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <a href="/" className="text-2xl font-bold text-gray-900">ShopHub</a>
          </div>

          <nav className="hidden md:flex space-x-8">
            <a href="/" className="text-gray-700 hover:text-gray-900 transition">Home</a>
            <a href="#categories" className="text-gray-700 hover:text-gray-900 transition">Categories</a>
            {isSuperAdmin && (
              <a href="/superadmin" className="text-red-600 font-medium transition hover:opacity-80">SuperAdmin</a>
            )}
            {isAdmin && !isSuperAdmin && (
              <a href="/admin" className="theme-text-primary font-medium transition hover:opacity-80">Admin Panel</a>
            )}
          </nav>

          <div className="hidden md:flex items-center space-x-4">
            <button
              onClick={onCartClick}
              className="relative p-2 text-gray-700 hover:text-gray-900 transition"
            >
              <ShoppingCart size={24} />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 theme-bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </button>

            {user ? (
              <div className="flex items-center space-x-3">
                <a
                  href="/account"
                  className="flex items-center space-x-2 text-sm text-gray-700 hover:text-gray-900 transition cursor-pointer"
                >
                  <User size={20} />
                  <span>{profile?.full_name || profile?.email}</span>
                </a>
                <button
                  onClick={signOut}
                  className="flex items-center space-x-1 text-gray-700 hover:text-gray-900 transition"
                >
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="theme-bg-primary text-white px-6 py-2 rounded-lg transition hover:opacity-90"
              >
                Sign In
              </button>
            )}
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-700"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t">
          <div className="px-4 py-4 space-y-3">
            <a href="/" className="block text-gray-700 hover:text-gray-900">Home</a>
            <a href="#categories" className="block text-gray-700 hover:text-gray-900">Categories</a>
            {isSuperAdmin && (
              <a href="/superadmin" className="block text-red-600 font-medium hover:opacity-80">SuperAdmin</a>
            )}
            {isAdmin && !isSuperAdmin && (
              <a href="/admin" className="block theme-text-primary font-medium hover:opacity-80">Admin Panel</a>
            )}
            <button
              onClick={onCartClick}
              className="flex items-center space-x-2 text-gray-700 w-full"
            >
              <ShoppingCart size={20} />
              <span>Cart ({cartItemCount})</span>
            </button>
            {user ? (
              <>
                <a href="/account" className="flex items-center space-x-2 text-gray-700 w-full">
                  <User size={20} />
                  <span>{profile?.full_name || profile?.email}</span>
                </a>
                <button
                  onClick={signOut}
                  className="flex items-center space-x-2 text-gray-700 w-full"
                >
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <button
                onClick={onLoginClick}
                className="theme-bg-primary text-white px-6 py-2 rounded-lg transition hover:opacity-90 w-full"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
