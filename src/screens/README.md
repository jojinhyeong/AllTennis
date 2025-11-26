# Screens

화면 컴포넌트들을 저장하는 폴더입니다.

## 구조 규칙

- 각 화면은 자체 폴더에 있어야 합니다
- 화면 폴더 구조:
  ```
  ScreenName/
    ├── index.tsx          # 화면 컴포넌트
    ├── ScreenName.tsx     # (선택사항) 메인 컴포넌트
    ├── ScreenName.styles.ts  # 스타일 파일
    └── ScreenName.test.tsx   # 테스트 파일 (선택사항)
  ```

## 네이밍 규칙

- 화면 이름은 PascalCase를 사용합니다
- 파일 이름은 화면 이름과 동일하게 합니다
- 예: `HomeScreen`, `ProfileScreen`, `SettingsScreen`

