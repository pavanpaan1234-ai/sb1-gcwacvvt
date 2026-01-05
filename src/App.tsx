import { useState, useEffect } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { TenantProvider } from './contexts/TenantContext';
import { Header } from './components/Header';
import { Cart } from './components/Cart';
import { AuthModal } from './components/AuthModal';
import { Home } from './pages/Home';
import { ProductDetails } from './pages/ProductDetails';
import { Checkout } from './pages/Checkout';
import { Admin } from './pages/Admin';
import { CustomerPanel } from './pages/CustomerPanel';
import { SuperAdmin } from './pages/SuperAdmin';

type Page = 'home' | 'product-details' | 'checkout' | 'admin' | 'customer-panel' | 'superadmin' | 'order-success';

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image_url: string;
  stock: number;
  featured: boolean;
  category_id: string;
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image_url: string;
  stock: number;
}

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const handleAddToCart = (product: Product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        if (existingItem.quantity < product.stock) {
          return prevCart.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
        return prevCart;
      }
      return [
        ...prevCart,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image_url: product.image_url,
          stock: product.stock,
        },
      ];
    });
    setCartOpen(true);
  };

  const handleUpdateQuantity = (id: string, quantity: number) => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  const handleCheckout = () => {
    setCartOpen(false);
    setCurrentPage('checkout');
  };

  const handleCheckoutSuccess = () => {
    setCart([]);
    setCurrentPage('order-success');
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setCurrentPage('product-details');
  };

  const handleNavigateHome = () => {
    setCurrentPage('home');
    setSelectedProduct(null);
  };

  const handleNavigateAdmin = () => {
    setCurrentPage('admin');
  };

  const handleNavigateAccount = () => {
    setCurrentPage('customer-panel');
  };

  const handleNavigateSuperAdmin = () => {
    setCurrentPage('superadmin');
  };

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handleNavigation = (e: PopStateEvent) => {
      const path = window.location.pathname;
      if (path === '/superadmin') {
        setCurrentPage('superadmin');
      } else if (path === '/admin') {
        setCurrentPage('admin');
      } else if (path === '/account') {
        setCurrentPage('customer-panel');
      } else {
        setCurrentPage('home');
      }
    };

    window.addEventListener('popstate', handleNavigation);

    const path = window.location.pathname;
    if (path === '/superadmin') {
      setCurrentPage('superadmin');
    } else if (path === '/admin') {
      setCurrentPage('admin');
    } else if (path === '/account') {
      setCurrentPage('customer-panel');
    }

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const link = target.closest('a[href]');
      if (link) {
        const href = link.getAttribute('href');
        if (href === '/superadmin') {
          e.preventDefault();
          window.history.pushState({}, '', '/superadmin');
          setCurrentPage('superadmin');
        } else if (href === '/admin') {
          e.preventDefault();
          window.history.pushState({}, '', '/admin');
          setCurrentPage('admin');
        } else if (href === '/account') {
          e.preventDefault();
          window.history.pushState({}, '', '/account');
          setCurrentPage('customer-panel');
        } else if (href === '/') {
          e.preventDefault();
          window.history.pushState({}, '', '/');
          setCurrentPage('home');
        }
      }
    };

    document.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('popstate', handleNavigation);
      document.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {currentPage !== 'order-success' && (
        <Header
          cartItemCount={cartItemCount}
          onCartClick={() => setCartOpen(true)}
          onLoginClick={() => setAuthModalOpen(true)}
        />
      )}

      {currentPage === 'home' && (
        <Home
          onAddToCart={handleAddToCart}
          onProductClick={handleProductClick}
        />
      )}

      {currentPage === 'product-details' && selectedProduct && (
        <ProductDetails
          product={selectedProduct}
          onClose={handleNavigateHome}
          onAddToCart={handleAddToCart}
        />
      )}

      {currentPage === 'checkout' && (
        <Checkout
          items={cart}
          onBack={() => {
            setCurrentPage('home');
            setCartOpen(true);
          }}
          onSuccess={handleCheckoutSuccess}
        />
      )}

      {currentPage === 'admin' && (
        <Admin onBack={handleNavigateHome} />
      )}

      {currentPage === 'superadmin' && (
        <SuperAdmin onBack={handleNavigateHome} />
      )}

      {currentPage === 'customer-panel' && (
        <CustomerPanel />
      )}

      {currentPage === 'order-success' && (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="bg-white rounded-xl shadow-lg p-12 text-center max-w-md">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Order Placed Successfully!</h2>
            <p className="text-gray-600 mb-8">
              Thank you for your order. We'll send you a confirmation email shortly.
            </p>
            <button
              onClick={handleNavigateHome}
              className="theme-bg-primary text-white px-8 py-3 rounded-lg transition font-semibold hover:opacity-90"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}

      <Cart
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleCheckout}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <TenantProvider>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </TenantProvider>
    </AuthProvider>
  );
}

export default App;
