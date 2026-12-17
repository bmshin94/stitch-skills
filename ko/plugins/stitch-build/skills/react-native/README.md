# Stitch → React Native 컴포넌트 스킬

## 설치

```bash
npx skills add google-labs-code/stitch-skills --skill react-native --global
```

## 예시 프롬프트

```text
Convert my Login screen in my Stitch Project to React Native components.
```

(뜻: "내 Stitch 프로젝트의 Login 화면을 React Native 컴포넌트로 변환해 줘.")

## 스킬 구조

이 스킬은 **Agent Skills** 오픈 표준을 따릅니다. 각 스킬은 자체 로직, 검증 스크립트, 디자인 토큰을 모두 갖춘 독립적인 구성입니다.

```text
skills/react-native/
├── SKILL.md           — 핵심 지침과 워크플로
├── package.json       — 검증기 의존성
├── scripts/           — 네트워킹과 AST 검증
├── resources/         — 아키텍처 체크리스트와 컴포넌트 템플릿
└── examples/          — 모범 코드 예제
```

## 동작 방식

스킬이 활성화되면 에이전트는 디자인에서 네이티브 코드까지 이어지는 파이프라인을 따릅니다.

1. **가져오기**: 시스템 수준의 `curl` 스크립트로 Google Cloud Storage에서 Stitch HTML과 스크린샷을 내려받습니다.
2. **매핑**: HTML 요소를 React Native 기본 요소(`View`, `Text`, `Pressable`, `Image` 등)로 옮기고, CSS/Tailwind를 `StyleSheet.create()` 호출로 변환합니다.
3. **생성**: 아토믹 디자인(아톰, 몰레큘, 오거니즘)으로 컴포넌트의 뼈대를 만듭니다.
4. **검증**: 자동 AST 검사로 누락된 Props 인터페이스나 하드코딩된 스타일 값을 잡아냅니다.
5. **검수**: 아키텍처 체크리스트로 마지막 자체 점검을 수행합니다.
