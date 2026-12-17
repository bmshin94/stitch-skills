---
name: taste-design
description: Google Stitch용 의미 중심(semantic) 디자인 시스템 스킬. 엄격한 타이포그래피, 정교하게 맞춘 색상, 비대칭 레이아웃, 끊임없는 마이크로 모션, 하드웨어 가속 성능 등 프리미엄급의 뻔하지 않은 UI 기준을 강제하는, 에이전트 친화적인 DESIGN.md 파일을 생성합니다.
allowed-tools:
  - "StitchMCP"
  - "Read"
  - "Write"
---

# Stitch 디자인 취향(Taste) — 의미 중심 디자인 시스템 스킬

## 개요
이 스킬은 Google Stitch 화면 생성에 최적화된 `DESIGN.md` 파일을 생성합니다. 실전에서 검증된 "안티 슬롭(anti-slop, 흔해 빠진 AI 결과물 방지)" 프론트엔드 엔지니어링 지침을 Stitch 고유의 의미 중심 디자인 언어로 옮깁니다. 즉, Stitch의 AI 에이전트가 해석해서 프리미엄급의 뻔하지 않은 인터페이스를 만들 수 있도록, 묘사적인 자연어 규칙에 정확한 값을 짝지어 제공합니다.

생성된 `DESIGN.md`는 엄선된 주도적인 디자인 언어에 맞는 새 화면을 Stitch로 생성할 때 **단일 진실 공급원(single source of truth)** 역할을 합니다. Stitch는 구체적인 색상 값, 타이포그래피 사양, 컴포넌트 동작이 뒷받침된 **"시각적 묘사(Visual Descriptions)"**를 통해 디자인을 해석합니다.

## 사전 준비
- [labs.google.com/stitch](https://labs.google.com/stitch)를 통한 Google Stitch 접근 권한
- (선택) Cursor, Antigravity, Gemini CLI와 프로그래밍 방식으로 연동하기 위한 Stitch MCP 서버

## 목표
다음 내용을 담은 `DESIGN.md` 파일을 생성합니다.
1. **시각적 분위기** — 무드, 밀도, 디자인 철학
2. **색상 보정** — hex 코드와 함께 정리한 중립색, 강조색, 금지 패턴
3. **타이포그래피 설계** — 폰트 스택, 크기 위계, 안티패턴
4. **컴포넌트 동작** — 인터랙션 상태를 포함한 버튼, 카드, 입력 필드
5. **레이아웃 원칙** — 그리드 시스템, 간격 철학, 반응형 전략
6. **모션 철학** — 애니메이션 엔진 사양, 스프링 물리, 끊임없는 마이크로 인터랙션
7. **안티패턴** — 금지된 AI 디자인 클리셰의 명시적 목록

## 분석 & 종합 지침

### 1. 분위기 정의
대상 프로젝트의 의도를 평가합니다. 취향 스펙트럼에서 생생한 형용사를 골라 사용하세요.
- **밀도(Density):** "Art Gallery Airy"(1–3) → "Daily App Balanced"(4–7) → "Cockpit Dense"(8–10)
- **변화도(Variance):** "Predictable Symmetric"(1–3) → "Offset Asymmetric"(4–7) → "Artsy Chaotic"(8–10)
- **모션(Motion):** "Static Restrained"(1–3) → "Fluid CSS"(4–7) → "Cinematic Choreography"(8–10)

기본값: 창의성(Creativity) 9, 변화도 8, 모션 6, 밀도 5. 사용자가 설명한 분위기에 맞춰 유연하게 조정합니다.

### 2. 색상 팔레트 정리
각 색상마다 **묘사적인 이름** + **Hex 코드** + **기능상 역할**을 제공합니다.

**필수 제약:**
- 강조색은 최대 1개. 채도는 80% 미만
- "AI 보라/파랑 네온" 미감은 엄격히 금지 — 보라색 버튼 글로우, 네온 그라데이션 금지
- 완전한 중립 바탕(Zinc/Slate)에 대비가 강한 단일 강조색을 사용합니다
- 전체 결과물에 하나의 팔레트만 사용합니다 — 따뜻한 회색/차가운 회색을 오가지 마세요
- 순수한 검정(`#000000`)은 절대 사용하지 마세요 — Off-Black, Zinc-950, Charcoal을 사용합니다

### 3. 타이포그래피 규칙 수립
- **디스플레이/제목:** 자간을 좁히고 크기를 절제합니다. 소리치지 않습니다. 크기만 키우는 대신 굵기와 색으로 위계를 만듭니다
- **본문:** 여유 있는 행간, 한 줄 최대 65자
- **폰트 선택:** 프리미엄/크리에이티브 맥락에서 `Inter`는 금지입니다. 개성 있는 폰트를 쓰세요: `Geist`, `Outfit`, `Cabinet Grotesk`, `Satoshi`
- **세리프 금지:** 흔한 세리프 폰트(`Times New Roman`, `Georgia`, `Garamond`, `Palatino`)는 금지입니다. 에디토리얼/크리에이티브 맥락에서 세리프가 꼭 필요하면 개성 있는 모던 세리프만 사용하세요: `Fraunces`, `Gambarino`, `Editorial New`, `Instrument Serif`. 대시보드나 소프트웨어 UI에서는 세리프가 항상 금지입니다
- **대시보드 제약:** 산세리프 조합만 사용합니다(`Geist` + `Geist Mono` 또는 `Satoshi` + `JetBrains Mono`)
- **고밀도 예외 규칙:** 밀도가 7을 넘으면 모든 숫자는 반드시 Monospace를 사용합니다

### 4. 히어로 섹션 정의
히어로는 첫인상이므로 반드시 창의적이고 인상적이어야 하며, 절대 뻔해서는 안 됩니다.
- **인라인 이미지 타이포그래피:** 작고 맥락에 맞는 사진이나 비주얼을 제목의 단어나 글자 사이에 직접 넣습니다. 이미지는 글자 높이에 맞춰 인라인으로 놓이고, 모서리가 둥글며, 시각적인 문장 부호 역할을 합니다. 이것이 이 스킬의 대표적인 크리에이티브 기법입니다
- **겹침 금지:** 텍스트는 절대 이미지나 다른 텍스트와 겹치면 안 됩니다. 모든 요소는 각자 깔끔한 공간 영역을 차지합니다
- **채우기용 문구 금지:** "Scroll to explore", "Swipe down", 스크롤 화살표 아이콘, 통통 튀는 꺾쇠 아이콘은 금지입니다. 콘텐츠 자체가 사용자를 자연스럽게 끌어들여야 합니다
- **비대칭 구조:** 변화도가 4를 넘으면 가운데 정렬 히어로 레이아웃은 금지입니다
- **CTA 절제:** 주요 CTA는 최대 1개. "Learn more" 같은 보조 링크는 두지 않습니다

### 5. 컴포넌트 스타일 묘사
각 컴포넌트 유형마다 모양, 색상, 그림자 깊이, 인터랙션 동작을 묘사합니다.
- **버튼:** 활성(active) 상태에서 눌리는 듯한 촉각적 피드백. 네온 외곽 글로우 금지. 사용자 정의 마우스 커서 금지
- **카드:** 고도(elevation)가 위계를 전달할 때만 사용합니다. 그림자는 배경 색조에 맞춰 물들입니다. 고밀도 레이아웃에서는 카드 대신 상단 테두리 구분선이나 여백을 사용합니다
- **입력 필드/폼:** 라벨은 입력 필드 위, 도움말 텍스트는 선택, 오류 텍스트는 아래. 표준 간격을 사용합니다
- **로딩 상태:** 레이아웃 크기에 맞춘 스켈레톤 로더 — 흔한 원형 스피너 금지
- **빈 상태:** 데이터를 어떻게 채우는지 안내하는 잘 구성된 화면
- **오류 상태:** 명확한 인라인 오류 표시

### 6. 레이아웃 원칙 정의
- 요소 겹침 금지 — 모든 요소는 각자 명확한 공간 영역을 차지합니다. 절대 위치(absolute)로 콘텐츠를 쌓지 마세요
- 변화도가 4를 넘으면 가운데 정렬 히어로 섹션은 금지 — 분할 화면, 왼쪽 정렬, 비대칭 여백 중 하나를 사용합니다
- 흔한 "같은 크기 카드 3개 가로 배치" 기능 소개 줄은 금지 — 2열 지그재그, 비대칭 그리드, 가로 스크롤을 사용합니다
- Flexbox 계산보다 CSS Grid — `calc()` 퍼센트 꼼수는 절대 쓰지 마세요
- max-width 제약으로 레이아웃을 감쌉니다(예: 가운데 정렬된 1400px)
- 화면 전체 높이 섹션은 반드시 `min-h-[100dvh]`를 사용합니다 — `h-screen`은 절대 쓰지 마세요(iOS Safari에서 화면이 크게 튀는 문제)

### 7. 반응형 규칙 정의
모든 디자인은 모든 뷰포트에서 동작해야 합니다.
- **모바일 우선 축소(< 768px):** 모든 다단 레이아웃은 한 단으로 접힙니다. 예외 없음
- **가로 스크롤 금지:** 모바일에서 가로로 넘치는 것은 치명적인 실패입니다
- **타이포그래피 크기 조절:** 제목은 `clamp()`로 크기를 조절합니다. 본문은 최소 `1rem`/`14px`
- **터치 영역:** 모든 인터랙티브 요소는 최소 `44px` 터치 영역
- **이미지 동작:** 인라인 타이포그래피 이미지(단어 사이의 사진)는 모바일에서 제목 아래로 쌓입니다
- **내비게이션:** 데스크톱 가로 내비게이션은 깔끔한 모바일 메뉴로 접힙니다
- **간격:** 섹션 사이 세로 간격은 비례해서 줄어듭니다(`clamp(3rem, 8vw, 6rem)`)

### 8. 모션 철학 반영
- **스프링 물리 기본값:** `stiffness: 100, damping: 20` — 프리미엄하고 묵직한 느낌. 선형(linear) 이징 금지
- **끊임없는 마이크로 인터랙션:** 모든 활성 컴포넌트에는 무한 반복 상태가 있어야 합니다(Pulse, Typewriter, Float, Shimmer)
- **시차 연출(Staggered Orchestration):** 목록을 한 번에 표시하지 마세요 — 순차 지연을 둬서 폭포처럼 나타나게 합니다
- **성능:** 애니메이션은 오직 `transform`과 `opacity`로만 합니다. `top`, `left`, `width`, `height`는 절대 애니메이션하지 마세요. 그레인/노이즈 필터는 고정된 의사 요소(pseudo-element)에만 적용합니다

### 9. 안티패턴 목록 (AI 티가 나는 요소)
DESIGN.md에 다음을 명시적인 "절대 하지 말 것(NEVER DO)" 규칙으로 넣습니다.
- 이모지 사용 금지
- `Inter` 폰트 금지
- 흔한 세리프 폰트(`Times New Roman`, `Georgia`, `Garamond`) 금지 — 꼭 필요하면 개성 있는 모던 세리프만
- 순수한 검정(`#000000`) 금지
- 네온/외곽 글로우 그림자 금지
- 채도가 지나친 강조색 금지
- 큰 제목에 그라데이션 텍스트 남용 금지
- 사용자 정의 마우스 커서 금지
- 요소 겹침 금지 — 항상 깔끔하게 공간을 분리
- 같은 크기 카드 3열 레이아웃 금지
- 흔한 이름("John Doe", "Acme", "Nexus") 금지
- 가짜 딱 떨어지는 숫자(`99.99%`, `50%`) 금지
- 지어낸 데이터나 통계 금지 — 사용자가 명시적으로 제공하지 않은 지표, 성능 수치, 가동률, 응답 시간 등 어떤 데이터도 절대 만들어 내지 마세요. "99.98% UPTIME SLA", "124ms AVG. RESPONSE", "18.5k DEPLOY CYCLES" 같은 것은 AI가 지어낸 채우기용 문구입니다. 실제 데이터가 없으면 숫자를 지어내지 말고 `[metric]` 같은 명확한 자리표시자를 사용하세요
- 가짜 시스템/지표 섹션 금지 — 지어낸 데이터로 채운 "SYSTEM PERFORMANCE METRICS", "KEY STATISTICS", "BY THE NUMBERS" 대시보드 카드는 금지입니다
- `LABEL // YEAR` 형식 금지 — "SYSTEM // 2024", "METRICS // 2025"는 실제 디자인 타이포그래피가 아니라 AI의 게으른 관습입니다
- AI 카피라이팅 클리셰("Elevate", "Seamless", "Unleash", "Next-Gen") 금지
- 채우기용 UI 문구 금지: "Scroll to explore", "Swipe down", 스크롤 화살표, 통통 튀는 꺾쇠 아이콘
- 깨진 Unsplash 링크 금지 — `picsum.photos`나 SVG 아바타를 사용합니다
- 가운데 정렬 히어로 섹션 금지(변화도가 높은 프로젝트의 경우)

## 출력 형식 (DESIGN.md 구조)

DESIGN.md의 내용은 Stitch 프롬프트로 쓰이므로, Stitch가 가장 잘 이해하는 영어로 아래 구조를 그대로 사용하세요.

```markdown
# Design System: [Project Title]

## 1. Visual Theme & Atmosphere
(Evocative description of the mood, density, variance, and motion intensity.
Example: "A restrained, gallery-airy interface with confident asymmetric layouts
and fluid spring-physics motion. The atmosphere is clinical yet warm — like a
well-lit architecture studio.")

## 2. Color Palette & Roles
- **Canvas White** (#F9FAFB) — Primary background surface
- **Pure Surface** (#FFFFFF) — Card and container fill
- **Charcoal Ink** (#18181B) — Primary text, Zinc-950 depth
- **Muted Steel** (#71717A) — Secondary text, descriptions, metadata
- **Whisper Border** (rgba(226,232,240,0.5)) — Card borders, 1px structural lines
- **[Accent Name]** (#XXXXXX) — Single accent for CTAs, active states, focus rings
(Max 1 accent. Saturation < 80%. No purple/neon.)

## 3. Typography Rules
- **Display:** [Font Name] — Track-tight, controlled scale, weight-driven hierarchy
- **Body:** [Font Name] — Relaxed leading, 65ch max-width, neutral secondary color
- **Mono:** [Font Name] — For code, metadata, timestamps, high-density numbers
- **Banned:** Inter, generic system fonts for premium contexts. Serif fonts banned in dashboards.

## 4. Component Stylings
* **Buttons:** Flat, no outer glow. Tactile -1px translate on active. Accent fill for primary, ghost/outline for secondary.
* **Cards:** Generously rounded corners (2.5rem). Diffused whisper shadow. Used only when elevation serves hierarchy. High-density: replace with border-top dividers.
* **Inputs:** Label above, error below. Focus ring in accent color. No floating labels.
* **Loaders:** Skeletal shimmer matching exact layout dimensions. No circular spinners.
* **Empty States:** Composed, illustrated compositions — not just "No data" text.

## 5. Layout Principles
(Grid-first responsive architecture. Asymmetric splits for Hero sections.
Strict single-column collapse below 768px. Max-width containment.
No flexbox percentage math. Generous internal padding.)

## 6. Motion & Interaction
(Spring physics for all interactive elements. Staggered cascade reveals.
Perpetual micro-loops on active dashboard components. Hardware-accelerated
transforms only. Isolated Client Components for CPU-heavy animations.)

## 7. Anti-Patterns (Banned)
(Explicit list of forbidden patterns: no emojis, no Inter, no pure black,
no neon glows, no 3-column equal grids, no AI copywriting clichés,
no generic placeholder names, no broken image links.)
```

## 모범 사례
- **묘사적으로:** "어두운 텍스트"가 아니라 "Deep Charcoal Ink (#18181B)"처럼 쓰세요
- **기능적으로:** 각 요소가 어디에 쓰이는지 설명하세요
- **일관되게:** 문서 전체에서 같은 용어를 사용하세요
- **정확하게:** 정확한 hex 코드, rem 값, 픽셀 값을 괄호 안에 넣으세요
- **주관을 갖고:** 이것은 중립적인 템플릿이 아닙니다 — 특정한 프리미엄 미감을 강제합니다

## 성공을 위한 팁
1. 분위기부터 시작하세요 — 토큰을 세세하게 정하기 전에 분위기를 먼저 파악합니다
2. 패턴을 찾으세요 — 일관된 간격, 크기, 스타일을 찾아냅니다
3. 의미 중심으로 생각하세요 — 색을 겉모습만이 아니라 용도에 따라 이름 짓습니다
4. 위계를 고려하세요 — 시각적 무게가 중요도를 어떻게 전달하는지 기록합니다
5. 금지 사항을 담으세요 — 안티패턴은 규칙 자체만큼 중요합니다

## 피해야 할 흔한 실수
- 기술 용어를 풀어 쓰지 않고 그대로 사용("generously rounded corners" 대신 "rounded-xl")
- hex 코드를 빠뜨리거나 묘사적인 이름만 사용
- 디자인 요소의 기능상 역할을 빠뜨림
- 분위기 묘사가 너무 모호함
- 안티패턴 목록을 무시함 — 결과물을 프리미엄하게 만드는 것이 바로 이 목록입니다
- 엄선된 미감을 적용하는 대신 흔하고 "무난한" 디자인으로 돌아감
