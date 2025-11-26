// 앱 전역 상수 정의
export const APP_NAME = 'Tennis App';

// 모던한 색상 팔레트
export const Colors = {
  // Primary Colors - 테니스 코트 그린 계열
  primary: '#00C853',
  primaryLight: '#5EFC82',
  primaryDark: '#00A043',
  
  // Secondary Colors - 세련된 블루
  secondary: '#2196F3',
  secondaryLight: '#64B5F6',
  secondaryDark: '#1976D2',
  
  // Accent Colors
  accent: '#FF6F00',
  accentLight: '#FFB74D',
  
  // Status Colors
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',
  
  // Neutral Colors
  background: '#F5F5F5',
  backgroundLight: '#FFFFFF',
  backgroundDark: '#E0E0E0',
  
  text: '#212121',
  textSecondary: '#757575',
  textTertiary: '#9E9E9E',
  textInverse: '#FFFFFF',
  
  border: '#E0E0E0',
  borderLight: '#F5F5F5',
  divider: '#BDBDBD',
  
  // Shadow
  shadow: 'rgba(0, 0, 0, 0.1)',
  shadowDark: 'rgba(0, 0, 0, 0.2)',
} as const;

// 스페이싱 상수
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;

// 폰트 크기 상수
export const FontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

