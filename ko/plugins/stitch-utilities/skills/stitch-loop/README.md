# Stitch 빌드 루프 스킬

자율적인 바통(baton) 전달 루프 패턴으로 에이전트가 Stitch를 사용해 웹사이트를 반복적으로 구축하는 방법을 알려 줍니다.

## 설치

```bash
npx skills add google-labs-code/stitch-skills --skill stitch-loop --global
```

## 하는 일

"바통" 시스템을 통해 웹사이트를 끊김 없이 자율적으로 개발할 수 있게 해 줍니다.

1. 에이전트가 `next-prompt.md`에서 작업을 읽습니다
2. Stitch MCP 도구로 페이지를 생성합니다
3. 사이트 구조에 통합합니다
4. 루프를 이어가기 위해 다음 작업을 기록합니다

## 사전 준비

- Stitch MCP 서버 접근 권한
- `DESIGN.md` 파일(`design-md` 스킬로 생성)
- 프로젝트 컨텍스트를 담은 `SITE.md` 파일

## 프롬프트 예시

```text
Read my next-prompt.md and generate the page using Stitch, then prepare the next iteration.
```

(한국어로는 "내 next-prompt.md를 읽고 Stitch로 페이지를 생성한 다음, 다음 반복을 준비해 줘."처럼 요청하면 됩니다.)

## 스킬 구조

```
stitch-loop/
├── SKILL.md              — 핵심 패턴 지침
├── README.md             — 이 파일
├── resources/
│   ├── baton-schema.md   — 바통 파일 형식 명세
│   └── site-template.md  — SITE.md/DESIGN.md 템플릿
└── examples/
    ├── next-prompt.md    — 바통 예시
    └── SITE.md           — 사이트 헌법(constitution) 예시
```

## 함께 쓰면 좋은 것

- **`design-md` 스킬**: 기존 Stitch 화면에서 `DESIGN.md`를 생성합니다
- **CI/CD**: 푸시할 때 GitHub Actions로 새 반복을 실행할 수 있습니다
- **에이전트 체인**: 다른 에이전트(Jules 등)에게 작업을 넘길 수 있습니다

## 더 알아보기

전체 지침은 [SKILL.md](./SKILL.md)를 참고하세요.
