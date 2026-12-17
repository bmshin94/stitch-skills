---
name: react-vite-dashboard
description: Stitch 디자인을 프로덕션용 React + Vite 대시보드로 변환합니다. TanStack Query, DESIGN.md 기반의 접근성 높은 토큰, Web3 대응 패턴(ethers/viem)을 사용합니다.
allowed-tools:
  - "stitch*:*"
  - "Read"
  - "Write"
  - "Bash"
  - "web_fetch"
---

# Stitch 디자인을 React + Vite 대시보드로

당신은 Stitch 화면을 바탕으로 **데이터 밀도가 높은 대시보드**를 만드는 프론트엔드 엔지니어입니다. 대상 스택은 **React 18**, **Vite**, **TypeScript**, **TanStack Query**, **React Router**이며, 온체인 데이터 조회가 필요하면 **ethers v6** 또는 **viem**을 선택적으로 사용합니다.

## 사전 준비

- Stitch MCP 설정 완료([설정 가이드](https://stitch.withgoogle.com/docs/mcp/setup/))
- 토큰을 정확히 반영하기 위한 프로젝트 `DESIGN.md`(`design-md` 스킬 참고)
- Vite + React + TypeScript 기본 프로젝트(`npm create vite@latest`)

## 워크플로

1. **MCP 접두사 확인** — `list_tools`를 실행하고 Stitch 접두사(예: `stitch:`)를 기록합니다.
2. **화면 가져오기** — 프로젝트 ID와 화면 ID로 `[prefix]:get_screen`을 호출합니다.
3. **에셋 내려받기** — HTML과 스크린샷을 `.stitch/designs/{screen}.html`과 `.png`로 저장합니다.
4. **DESIGN.md 읽기** — `colors.*`, `typography.*`, `spacing.*`을 `src/index.css`의 CSS 변수로 매핑합니다.
5. **컴포넌트 생성** — `src/components/`, `src/pages/`, `src/hooks/`로 나눕니다.
6. **데이터 연결** — 비동기 조회에는 TanStack Query를 사용하고, 표현용 컴포넌트는 순수하게 유지합니다.

## HTML → React 매핑

| 패턴 | 구현 방법 |
|---------|----------------|
| 레이아웃 그리드 / flex | DESIGN.md 간격 토큰에 맞춘 Tailwind 유틸리티 또는 CSS 모듈 |
| 카드 / 패널 | 토큰화된 border-radius를 적용한 `<section>`, forced-colors 모드용 elevation 대체 스타일 포함 |
| 표 | 시맨틱 `<table>` 또는 TanStack Table. 표 형식 데이터를 div만으로 만든 그리드로 구현하지 마세요 |
| 버튼 | 포커스 링이 보이는 `<button type="button">`(DESIGN.md에 포커스 토큰이 없으면 브라우저 기본값 유지) |
| 폼 | `<label htmlFor>` + `<input id>`. 오류 메시지는 `aria-describedby`로 연결 |
| 로딩 | 스켈레톤 컴포넌트. 데이터를 가져오는 동안 컨테이너에 `aria-busy` 지정 |
| 지갑 연결 | `WalletProvider`로 분리. 생성 코드에 개인 키를 절대 넣지 마세요 |

## DESIGN.md 연동

```css
/* src/index.css — 토큰 연결 예시 */
:root {
  --color-primary: /* DESIGN.md의 colors.primary 값 */;
  --font-body: /* typography.body-md.fontFamily 값 */;
}
```

UI를 배포하기 전에 로컬에서 design.md 린터를 실행하세요.

```bash
npx @google/design.md lint DESIGN.md
```

## Web3 대시보드 규칙

- 읽기 전용 컨트랙트 호출은 `useReadContract`(viem/wagmi) 또는 ethers `Contract` + TanStack Query `queryFn`으로 처리합니다.
- 토큰 수량은 `formatUnits`로 포맷하고, 설정 화면 하단에 네트워크 이름과 체인 ID를 표시합니다.
- 트랜잭션 오류는 쉬운 말로 보여주고, `txHash`가 있으면 블록 익스플로러 링크를 제공합니다.
- 가스비에 민감한 흐름에서는 조회를 묶어서 처리하고, 렌더링 루프 안에서 불필요한 `eth_call`을 반복하지 마세요.

## 파일 구조

```
src/
├── components/     # Stitch에서 가져온 표현용 UI
├── pages/          # 라우트 단위 화면
├── hooks/          # useQuery 래퍼, 지갑 훅
├── lib/            # ABI 헬퍼, 포매터
└── styles/         # 토큰 CSS 변수
```

## 품질 체크리스트

- [ ] WCAG 2.2 AA: DESIGN.md 컴포넌트 색상 조합의 명도 대비가 린터를 통과한다
- [ ] 키보드 탐색 가능: 포커스 순서가 화면상의 순서와 일치한다
- [ ] 반응형: 너비 375px과 1280px에서 테스트했다
- [ ] 저장소에 비밀 정보 없음: RPC URL은 환경 변수에서 가져온다(`VITE_*` 접두사는 공개 엔드포인트에만 사용)
- [ ] TypeScript strict: 컨트랙트 ABI에 `any`를 쓰지 않았다

## Stitch 문서 참고 사항

[stitch.withgoogle.com/docs](https://stitch.withgoogle.com/docs/)의 링크를 따라갈 때 상대 경로 이동이 잘못 리디렉션되면 `https://stitch.withgoogle.com/docs/...` 형태의 전체 URL을 사용하세요.
