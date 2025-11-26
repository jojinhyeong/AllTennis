# Components

재사용 가능한 컴포넌트들을 저장하는 폴더입니다.

## 구조 규칙

- 각 컴포넌트는 자체 폴더에 있어야 합니다
- 컴포넌트 폴더 구조:
  ```
  ComponentName/
    ├── index.tsx          # 컴포넌트 파일
    ├── ComponentName.tsx  # (선택사항) 메인 컴포넌트
    ├── ComponentName.styles.ts  # 스타일 파일
    └── ComponentName.test.tsx   # 테스트 파일 (선택사항)
  ```

## 네이밍 규칙

- 컴포넌트 이름은 PascalCase를 사용합니다
- 파일 이름은 컴포넌트 이름과 동일하게 합니다
- 예: `Button`, `Card`, `InputField`

## 스타일 규칙

- StyleSheet.create를 사용하여 스타일을 정의합니다
- 인라인 스타일은 피합니다
- 색상, 스페이싱 등은 constants에서 가져옵니다

