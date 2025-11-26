# Tennis App 프로젝트 가이드라인

## 📋 목차
1. [프로젝트 구조](#프로젝트-구조)
2. [코딩 규칙](#코딩-규칙)
3. [네이밍 규칙](#네이밍-규칙)
4. [컴포넌트 작성 규칙](#컴포넌트-작성-규칙)
5. [스타일 규칙](#스타일-규칙)
6. [TypeScript 규칙](#typescript-규칙)
7. [Git 규칙](#git-규칙)

## 📁 프로젝트 구조

```
tennisApp/
├── src/
│   ├── components/      # 재사용 가능한 컴포넌트
│   ├── screens/         # 화면 컴포넌트
│   ├── navigation/      # 네비게이션 설정
│   ├── hooks/           # 커스텀 훅
│   ├── utils/           # 유틸리티 함수
│   ├── types/           # TypeScript 타입 정의
│   ├── constants/       # 상수 정의
│   ├── services/        # API 서비스
│   └── store/           # 상태 관리 (Redux, Zustand 등)
├── assets/              # 이미지, 폰트 등 정적 파일
├── App.tsx              # 앱 진입점
└── index.ts             # 엔트리 포인트
```

## 📝 코딩 규칙

### 일반 규칙
- **항상 TypeScript를 사용합니다**
- **ESLint와 Prettier 규칙을 준수합니다**
- **컴포넌트는 함수형 컴포넌트만 사용합니다**
- **클래스 컴포넌트는 사용하지 않습니다**

### Import 순서
1. React 및 React Native 관련
2. 서드파티 라이브러리
3. 프로젝트 내부 모듈 (절대 경로 사용)
4. 타입 import (type 키워드 사용)

```typescript
// 예시
import React from 'react';
import { View, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { Colors } from '@constants';
import { formatDate } from '@utils';

import type { User } from '@types';
```

## 🏷️ 네이밍 규칙

### 파일 및 폴더
- **컴포넌트**: PascalCase (예: `Button.tsx`, `UserProfile.tsx`)
- **유틸리티/훅**: camelCase (예: `useAuth.ts`, `formatDate.ts`)
- **상수 파일**: camelCase (예: `index.ts`, `api.ts`)
- **타입 파일**: camelCase (예: `index.ts`, `user.ts`)

### 변수 및 함수
- **변수**: camelCase (예: `userName`, `isLoading`)
- **함수**: camelCase (예: `getUserData`, `handleSubmit`)
- **상수**: UPPER_SNAKE_CASE (예: `API_BASE_URL`, `MAX_RETRY_COUNT`)
- **컴포넌트**: PascalCase (예: `Button`, `UserCard`)

### 타입 및 인터페이스
- **인터페이스**: PascalCase, `I` 접두사 없음 (예: `User`, `Product`)
- **타입 별칭**: PascalCase (예: `UserRole`, `ApiResponse`)
- **제네릭**: 단일 대문자 (예: `T`, `K`, `V`)

## 🧩 컴포넌트 작성 규칙

### 컴포넌트 구조
```typescript
// 1. Import 문
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { Colors, Spacing } from '@constants';

import type { ComponentProps } from './types';

// 2. 타입 정의
interface ButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}

// 3. 컴포넌트
export const Button: React.FC<ButtonProps> = ({ title, onPress, disabled = false }) => {
  return (
    <View style={[styles.container, disabled && styles.disabled]}>
      <Text style={styles.title} onPress={onPress}>
        {title}
      </Text>
    </View>
  );
};

// 4. 스타일
const styles = StyleSheet.create({
  container: {
    padding: Spacing.md,
    backgroundColor: Colors.primary,
  },
  disabled: {
    opacity: 0.5,
  },
  title: {
    color: Colors.text,
    fontSize: 16,
  },
});
```

### 컴포넌트 규칙
- **하나의 파일에는 하나의 컴포넌트만 export합니다**
- **컴포넌트는 항상 명시적으로 타입을 지정합니다**
- **Props는 인터페이스로 정의합니다**
- **기본값은 default parameter로 설정합니다**

## 🎨 스타일 규칙

### StyleSheet 사용
- **항상 StyleSheet.create를 사용합니다**
- **인라인 스타일은 피합니다** (동적 스타일링 제외)
- **상수는 constants에서 가져옵니다**

```typescript
// ✅ 좋은 예
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.md,
    backgroundColor: Colors.background,
  },
});

// ❌ 나쁜 예
<View style={{ flex: 1, padding: 16, backgroundColor: '#fff' }} />
```

### 스타일 네이밍
- **camelCase 사용** (예: `container`, `titleText`, `buttonContainer`)
- **의미 있는 이름 사용** (예: `primaryButton` vs `btn1`)

## 📘 TypeScript 규칙

### 타입 정의
- **any 타입 사용 금지**
- **unknown을 any 대신 사용**
- **타입 단언은 최소화**
- **인터페이스와 타입 별칭 적절히 사용**

```typescript
// ✅ 좋은 예
interface User {
  id: string;
  name: string;
  email: string;
}

const getUser = async (id: string): Promise<User> => {
  // ...
};

// ❌ 나쁜 예
const getUser = async (id: any): Promise<any> => {
  // ...
};
```

### 타입 import
- **타입만 import할 때는 `type` 키워드 사용**

```typescript
import type { User } from '@types';
import { formatDate } from '@utils';
```

## 🔧 유틸리티 및 훅

### 커스텀 훅
- **파일명은 `use`로 시작** (예: `useAuth.ts`, `useApi.ts`)
- **훅 내부에서만 사용하는 타입은 파일 내부에 정의**

```typescript
// useAuth.ts
import { useState, useEffect } from 'react';

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}

export const useAuth = (): AuthState => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  // ...
  return { isAuthenticated, user };
};
```

### 유틸리티 함수
- **순수 함수로 작성**
- **명확한 함수명 사용**
- **JSDoc 주석 추가 (복잡한 함수의 경우)**

```typescript
/**
 * 날짜를 한국어 형식으로 포맷팅합니다.
 * @param date - 포맷팅할 날짜
 * @returns 포맷팅된 날짜 문자열 (예: "2024년 1월 1일")
 */
export const formatDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('ko-KR');
};
```

## 📦 절대 경로 사용

TypeScript path alias를 사용하여 절대 경로로 import합니다:

```typescript
// ✅ 좋은 예
import { Colors } from '@constants';
import { Button } from '@components/Button';
import { useAuth } from '@hooks/useAuth';

// ❌ 나쁜 예
import { Colors } from '../../../constants';
import { Button } from '../../components/Button';
```

## 🔄 Git 규칙

### 커밋 메시지
- **커밋 메시지는 명확하고 간결하게 작성**
- **형식**: `[타입] 간단한 설명`

타입:
- `feat`: 새로운 기능
- `fix`: 버그 수정
- `docs`: 문서 수정
- `style`: 코드 포맷팅
- `refactor`: 코드 리팩토링
- `test`: 테스트 추가/수정
- `chore`: 빌드 설정 등

예시:
```
feat: 사용자 인증 기능 추가
fix: 로그인 화면 레이아웃 오류 수정
refactor: API 호출 로직 개선
```

### 브랜치 전략
- `main`: 프로덕션 브랜치
- `develop`: 개발 브랜치
- `feature/기능명`: 기능 개발 브랜치
- `fix/버그명`: 버그 수정 브랜치

## 🚀 실행 명령어

```bash
# 개발 서버 시작
npm start

# Android 실행
npm run android

# iOS 실행
npm run ios

# 웹 실행
npm run web

# 린트 검사
npm run lint

# 린트 자동 수정
npm run lint:fix

# 코드 포맷팅
npm run format

# 포맷팅 검사
npm run format:check

# 타입 체크
npm run type-check
```

## 📚 추가 참고사항

- **React Native 공식 문서**: https://reactnative.dev/
- **Expo 문서**: https://docs.expo.dev/
- **TypeScript 핸드북**: https://www.typescriptlang.org/docs/

---

이 가이드라인은 프로젝트 진행에 따라 업데이트될 수 있습니다.

