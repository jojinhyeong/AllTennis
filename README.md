# Tennis App

React Native로 개발된 테니스 앱입니다.

## 🚀 시작하기

### 필수 요구사항
- Node.js 20.19.4 이상
- npm 또는 yarn
- Expo CLI (자동 설치됨)

### 설치

```bash
# 의존성 설치
npm install
```

### 실행

```bash
# 개발 서버 시작
npm start

# Android 실행
npm run android

# iOS 실행 (macOS 필요)
npm run ios

# 웹 실행
npm run web
```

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
│   └── store/           # 상태 관리
├── assets/              # 이미지, 폰트 등 정적 파일
├── App.tsx              # 앱 진입점
└── index.ts             # 엔트리 포인트
```

## 🛠️ 개발 도구

### 코드 품질
- **ESLint**: 코드 린팅
- **Prettier**: 코드 포맷팅
- **TypeScript**: 타입 안정성

### 명령어

```bash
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

## 📖 가이드라인

프로젝트 코딩 규칙과 가이드라인은 [PROJECT_GUIDELINES.md](./PROJECT_GUIDELINES.md)를 참고하세요.

## 📝 라이선스

이 프로젝트는 비공개 프로젝트입니다.

