# Stitch → React 컴포넌트 스킬

## 설치

```bash
npx skills add google-labs-code/stitch-skills --skill react:components --global
```

## 예시 프롬프트

```text
Convert my Landing Page screen in my Podcast Stitch Project to a React component system.
```

(뜻: "Podcast Stitch 프로젝트의 Landing Page 화면을 React 컴포넌트 시스템으로 변환해 줘.")

## 스킬 구조

이 저장소는 **Agent Skills** 오픈 표준을 따릅니다. 각 스킬은 자체 로직, 검증 스크립트, 디자인 토큰을 모두 갖춘 독립적인 구성입니다.

```text
skills/react-components/
├── SKILL.md           — 핵심 지침과 워크플로
├── package.json       — 검증기 의존성
├── scripts/           — 네트워킹과 AST 검증
├── resources/         — 스타일 가이드와 API 레퍼런스
└── examples/          — 모범 코드 예제
```

## 동작 방식

스킬이 활성화되면 에이전트는 정밀한 엔지니어링 파이프라인을 따릅니다.

1. **가져오기**: 시스템 수준의 `curl` 스크립트로 Google Cloud Storage의 TLS/SNI 문제를 우회합니다.
2. **매핑**: Stitch 메타데이터와 로컬 `style-guide.json`을 대조해 토큰 일관성을 보장합니다.
3. **생성**: 엄격한 아토믹 디자인(Atomic Design) 패턴으로 컴포넌트의 뼈대를 만듭니다.
4. **검증**: `@swc/core`를 사용한 자동 AST 검사로 하드코딩된 hex 값이나 누락된 인터페이스를 잡아냅니다.
5. **검수**: 20개 항목의 아키텍처 체크리스트로 마지막 자체 점검을 수행합니다.
