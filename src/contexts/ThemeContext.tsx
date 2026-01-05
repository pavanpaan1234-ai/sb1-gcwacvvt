import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';

interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
}

interface ThemeLayout {
  maxWidth: string;
  gridColumns: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
}

interface ThemeHeader {
  sticky: boolean;
  style: string;
}

interface ThemeProductCard {
  borderRadius: string;
  showQuickView: boolean;
  showWishlist: boolean;
}

interface ThemeConfig {
  colors: ThemeColors;
  fonts: {
    heading: string;
    body: string;
  };
  layout: ThemeLayout;
  header: ThemeHeader;
  productCard: ThemeProductCard;
}

interface Theme {
  id: string;
  name: string;
  slug: string;
  description: string;
  thumbnail_url: string;
  tags: string[];
  version: string;
  is_installed: boolean;
  is_active: boolean;
  config_schema: ThemeConfig;
  preview_url: string | null;
  author: string;
}

interface ThemeContextType {
  theme: Theme | null;
  config: ThemeConfig | null;
  loading: boolean;
  refreshTheme: () => Promise<void>;
}

const defaultConfig: ThemeConfig = {
  colors: {
    primary: '#2563eb',
    secondary: '#64748b',
    accent: '#f59e0b',
  },
  fonts: {
    heading: 'Inter',
    body: 'Inter',
  },
  layout: {
    maxWidth: '1280px',
    gridColumns: { mobile: 1, tablet: 2, desktop: 4 },
  },
  header: {
    sticky: true,
    style: 'classic',
  },
  productCard: {
    borderRadius: '8px',
    showQuickView: true,
    showWishlist: true,
  },
};

const ThemeContext = createContext<ThemeContextType>({
  theme: null,
  config: defaultConfig,
  loading: true,
  refreshTheme: async () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme | null>(null);
  const [config, setConfig] = useState<ThemeConfig>(defaultConfig);
  const [loading, setLoading] = useState(true);

  const loadActiveTheme = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('themes')
        .select('*')
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setTheme(data);
        setConfig(data.config_schema || defaultConfig);
        applyThemeToDOM(data.config_schema || defaultConfig);
      } else {
        setConfig(defaultConfig);
        applyThemeToDOM(defaultConfig);
      }
    } catch (error) {
      console.error('Error loading theme:', error);
      setConfig(defaultConfig);
      applyThemeToDOM(defaultConfig);
    } finally {
      setLoading(false);
    }
  };

  const applyThemeToDOM = (themeConfig: ThemeConfig) => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', themeConfig.colors.primary);
    root.style.setProperty('--color-secondary', themeConfig.colors.secondary);
    root.style.setProperty('--color-accent', themeConfig.colors.accent);
    root.style.setProperty('--font-heading', themeConfig.fonts.heading);
    root.style.setProperty('--font-body', themeConfig.fonts.body);
    root.style.setProperty('--layout-max-width', themeConfig.layout.maxWidth);
    root.style.setProperty('--product-border-radius', themeConfig.productCard.borderRadius);
  };

  useEffect(() => {
    loadActiveTheme();

    const channel = supabase
      .channel('theme-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'themes',
        },
        () => {
          loadActiveTheme();
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, config, loading, refreshTheme: loadActiveTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
