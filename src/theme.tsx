import * as React from 'react';

export type ThemeMode = 'dark' | 'light';

export interface ThemeTokens {
  mode: ThemeMode;
  appBg: string;
  headerBg: string;
  panelBg: string;
  cardBg: string;
  cardHoverBg: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentAmber: string;
  accentBlue: string;
  accentEmerald: string;
  accentCrimson: string;
  canvasBg: string;
  gridCell: string;
  gridSection: string;
  pinBg: string;
  pinText: string;
  pinActiveBg: string;
  overlayCardBg: string;
}

export const DARK_TOKENS: ThemeTokens = {
  mode: 'dark',
  appBg: '#0B0F17',
  headerBg: '#101622',
  panelBg: '#131A28',
  cardBg: '#172030',
  cardHoverBg: '#1E293E',
  border: '#26324A',
  borderStrong: '#384A6B',
  textPrimary: '#F4F7FC',
  textSecondary: '#A8B5CC',
  textMuted: '#7B8AA4',
  accentAmber: '#F59E0B',
  accentBlue: '#38BDF8',
  accentEmerald: '#10B981',
  accentCrimson: '#EF4444',
  canvasBg: '#0C111B',
  gridCell: '#192336',
  gridSection: '#2A3A57',
  pinBg: 'rgba(13, 18, 30, 0.94)',
  pinText: '#F8FAFC',
  pinActiveBg: 'rgba(245, 158, 11, 0.25)',
  overlayCardBg: 'rgba(15, 22, 35, 0.93)',
};

export const LIGHT_TOKENS: ThemeTokens = {
  mode: 'light',
  appBg: '#EEF2F7',
  headerBg: '#FFFFFF',
  panelBg: '#F8FAFC',
  cardBg: '#FFFFFF',
  cardHoverBg: '#F1F5F9',
  border: '#CBD5E1',
  borderStrong: '#94A3B8',
  textPrimary: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#64748B',
  accentAmber: '#D97706',
  accentBlue: '#0284C7',
  accentEmerald: '#059669',
  accentCrimson: '#DC2626',
  canvasBg: '#E7EDF5',
  gridCell: '#D3DCE8',
  gridSection: '#AEBCD0',
  pinBg: 'rgba(255, 255, 255, 0.96)',
  pinText: '#0F172A',
  pinActiveBg: 'rgba(217, 119, 6, 0.16)',
  overlayCardBg: 'rgba(255, 255, 255, 0.94)',
};

interface ThemeContextValue {
  theme: ThemeMode;
  tokens: ThemeTokens;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = React.createContext<ThemeContextValue>({
  theme: 'dark',
  tokens: DARK_TOKENS,
  toggleTheme: () => {},
  setTheme: () => {},
});

export function ThemeProvider({
  initialTheme = 'dark',
  children,
}: {
  initialTheme?: ThemeMode;
  children: React.ReactNode;
}) {
  const [theme, setTheme] = React.useState<ThemeMode>(initialTheme);

  const toggleTheme = React.useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const tokens = theme === 'light' ? LIGHT_TOKENS : DARK_TOKENS;

  return (
    <ThemeContext.Provider value={{ theme, tokens, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return React.useContext(ThemeContext);
}
