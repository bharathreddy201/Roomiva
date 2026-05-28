export const colors = {
  primary: {
    50: '#eef2ff',
    100: '#e0e7ff',
    200: '#c7d2fe',
    300: '#a5b4fc',
    400: '#818cf8',
    500: '#6366f1',
    600: '#4f46e5',
    700: '#4338ca',
    800: '#3730a3',
    900: '#312e81',
  },
  dark: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
    950: '#020617',
  },
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  white: '#ffffff',
  black: '#000000',
} as const;

export const lightTheme = {
  background: colors.white,
  surface: colors.dark[50],
  card: colors.white,
  text: colors.dark[900],
  textSecondary: colors.dark[500],
  border: colors.dark[200],
  primary: colors.primary[600],
};

export const darkTheme = {
  background: colors.dark[950],
  surface: colors.dark[900],
  card: colors.dark[800],
  text: colors.white,
  textSecondary: colors.dark[400],
  border: colors.dark[700],
  primary: colors.primary[500],
};
