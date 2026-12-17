import * as React from 'react';

export type ThemeMode = 'light';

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

export const LIGHT_TOKENS: ThemeTokens = {
  mode: 'light',
  appBg: '#F2F1ED',
  headerBg: '#FAF9F6',
  panelBg: '#F7F5F0',
  cardBg: '#FFFFFF',
  cardHoverBg: '#F0EDE6',
  border: '#D6D2C9',
  borderStrong: '#AFA89B',
  textPrimary: '#16181D',
  textSecondary: '#3E434D',
  textMuted: '#6D727D',
  accentAmber: '#B45309',
  accentBlue: '#0369A1',
  accentEmerald: '#0F766E',
  accentCrimson: '#B91C1C',
  canvasBg: '#E6E8EC',
  gridCell: '#D4D8E0',
  gridSection: '#B4BCC8',
  pinBg: 'rgba(255, 255, 255, 0.96)',
  pinText: '#16181D',
  pinActiveBg: '#FEF3C7',
  overlayCardBg: 'rgba(250, 249, 246, 0.96)',
};

interface ThemeContextValue {
  theme: ThemeMode;
  tokens: ThemeTokens;
}

const ThemeContext = React.createContext<ThemeContextValue>({
  theme: 'light',
  tokens: LIGHT_TOKENS,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeContext.Provider value={{ theme: 'light', tokens: LIGHT_TOKENS }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return React.useContext(ThemeContext);
}
