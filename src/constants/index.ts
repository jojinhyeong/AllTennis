// 앱 전역 상수 정의
export const APP_NAME = 'Tennis App';

// 세련된 테니스 테마 디자인 시스템
export const Colors = {
  // Brand Colors
  primary: '#1A5D3A', // Deep Forest Green (클래식하고 고급스러운 느낌)
  primaryDark: '#0F3B23',
  primaryLight: '#2E7D52',

  accent: '#D4F41A', // Tennis Ball Neon (활기차고 스포티한 포인트)
  accentDark: '#A8C700',

  // Secondary Brand
  secondary: '#2D3748', // Cool Dark Gray
  secondaryLight: '#4A5568',

  // Backgrounds
  background: '#F8FAFC', // 아주 연한 쿨 그레이 (깨끗한 배경)
  surface: '#FFFFFF',    // 카드 등 표면
  surfaceAlt: '#F1F5F9', // 대체 표면

  // Text
  text: '#111827',       // Near Black (가독성 최적화)
  textSecondary: '#64748B', // Slate Gray
  textTertiary: '#94A3B8',
  textInverse: '#FFFFFF',
  textAccent: '#1A5D3A',

  // Status
  success: '#10B981', // Emerald
  warning: '#F59E0B', // Amber
  error: '#EF4444',   // Red
  info: '#3B82F6',    // Blue

  // UI Elements
  border: '#E2E8F0',
  divider: '#CBD5E1',

  // Shadows
  shadow: '#0f172a',
} as const;

// 스페이싱 시스템
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  section: 64,
} as const;

// 타이포그래피 시스템
export const FontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  display: 36,
  hero: 48,
} as const;

// 레이아웃 상수
export const Layout = {
  radius: {
    sm: 8,
    md: 12,
    lg: 20,
    xl: 32,
    round: 9999,
  },
  headerHeight: 60,
} as const;
