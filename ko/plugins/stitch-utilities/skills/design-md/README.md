# Stitch 디자인 시스템 문서화 스킬

## 설치

```bash
npx skills add google-labs-code/stitch-skills --skill design-md --global
```

## 프롬프트 예시

```text
Analyze my Furniture Collection project's Home screen and generate a comprehensive DESIGN.md file documenting the design system.
```

(한국어로는 "내 Furniture Collection 프로젝트의 Home 화면을 분석해서 디자인 시스템을 정리한 상세한 DESIGN.md 파일을 만들어 줘."처럼 요청하면 됩니다.)

## 스킬 구조

이 저장소는 **Agent Skills** 오픈 표준을 따릅니다. 각 스킬은 자체 로직, 워크플로, 참고 자료를 모두 갖춘 독립된 단위입니다.

```text
design-md/
├── SKILL.md           — 핵심 지침 & 워크플로
├── examples/          — DESIGN.md 출력 예시
└── README.md          — 이 파일
```

## 동작 방식

스킬이 활성화되면 에이전트는 다음과 같은 체계적인 디자인 분석 파이프라인을 따릅니다.

1. **수집(Retrieval)**: Stitch MCP 서버로 프로젝트 화면, HTML 코드, 디자인 메타데이터를 가져옵니다.
2. **추출(Extraction)**: 색상, 타이포그래피, 간격, 컴포넌트 패턴 등 디자인 토큰을 찾아냅니다.
3. **번역(Translation)**: 기술적인 CSS/Tailwind 값을 묘사적이고 자연스러운 디자인 언어로 바꿉니다.
4. **종합(Synthesis)**: 의미 중심(semantic) 디자인 시스템 형식에 맞춰 상세한 DESIGN.md를 생성합니다.
5. **정렬(Alignment)**: 최적의 화면 생성을 위해 결과물이 Stitch 효과적인 프롬프트 작성 가이드의 원칙을 따르도록 합니다.
