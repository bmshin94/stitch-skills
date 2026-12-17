---
name: stitch::extract-design-md
description: >-
  React, Vue, Svelte, Angular, 순수 HTML/CSS 등 모든 웹 프레임워크의 프런트엔드
  소스 코드에서 종합적인 디자인 시스템(DESIGN.md)을 직접 추출합니다. 컴포넌트 파일,
  스타일시트, Tailwind 설정, 테마 정의, 디자인 토큰을 분석해 Stitch와 호환되는
  풍부한 디자인 시스템 문서를 만듭니다. 사용자가 기존 코드베이스에서 디자인 시스템을
  역설계하거나, 프로젝트의 시각 언어를 점검하거나, 소스 파일에서 디자인 토큰을
  추출하거나, 프런트엔드 저장소의 스타일링 패턴을 파악하고 싶어 할 때 이 스킬을
  사용하세요. "이 앱은 어떻게 생겼어?", "이 코드에서 디자인 좀 뽑아 줘"처럼
  가볍게 말하는 경우에도 해당합니다.
allowed-tools:
  - "stitch*:*"
  - "Bash"
  - "Read"
  - "Write"
  - "web_fetch"
---

# 프런트엔드 코드에서 디자인 시스템 추출하기

프런트엔드 소스 코드를 분석해, 프로젝트의 시각 언어(색상, 타이포그래피, 간격,
컴포넌트 패턴, 레이아웃 원칙)를 담은 종합 디자인 시스템 문서(DESIGN.md)를
추출합니다. 애플리케이션을 빌드하거나 렌더링할 필요 없이 소스 파일에서 바로
작업합니다.

## 이 스킬이 필요한 이유

`design-md` 스킬은 렌더링된 HTML을 기반으로 동작합니다. 하지만 앱을 실행하기도
전에 코드베이스의 디자인 시스템부터 파악하고 싶을 때가 많습니다. 의존성이 빠져
있거나, 빌드가 깨져 있거나, 그냥 빠르게 점검만 하고 싶을 수도 있습니다. 이 스킬은
스타일시트, 컴포넌트 파일, 테마 설정, Tailwind 구성 같은 소스 파일 자체를 읽습니다.
더 빠르고, 어떤 환경에서든 동작합니다.

## 언제 사용하나요

- 사용자가 프런트엔드 코드베이스의 디자인 시스템을 추출하거나 문서화하려는 경우
- 프로젝트의 시각적 아이덴티티를 Stitch로 옮기려는 경우
- 저장소의 "스타일링을 점검"하거나 "디자인 언어를 파악"해 달라고 요청하는 경우
- 기존 소스 코드로 DESIGN.md를 만들려는 경우
- 앱을 빌드하거나 렌더링할 수는 없지만 소스는 있는 경우
- 코드베이스 곳곳에서 일관되지 않은 스타일을 통일하거나 정리하려는 경우

## 사전 준비

- 프런트엔드 프로젝트 소스 디렉터리에 접근할 수 있어야 합니다
- 빌드나 런타임 의존성은 필요 없습니다. 이 스킬은 소스 파일만 읽습니다

---

## 워크플로

### 1단계: 프로젝트 파악

먼저 어떤 프로젝트를 다루는지 파악합니다. 이에 따라 어떤 추출 패턴을 쓸지
결정됩니다.

#### 1. 프레임워크와 기술 스택 감지

프로젝트 루트에서 단서가 되는 파일을 찾습니다.

| 단서 파일 | 프레임워크 / 도구 |
|:---|:---|
| `react`가 포함된 `package.json` | React / Next.js |
| `vue`가 포함된 `package.json` | Vue / Nuxt |
| `svelte`가 포함된 `package.json` | Svelte / SvelteKit |
| `@angular/core`가 포함된 `package.json` | Angular |
| `tailwind.config.js/ts` | Tailwind CSS |
| `postcss.config.js` | PostCSS 파이프라인 |
| 의존성에 `styled-components` 또는 `@emotion` | CSS-in-JS |
| `.css` / `.scss` / `.less` 파일만 있음 | 순수 CSS / SASS |
| `theme.js` / `theme.ts` / `tokens.js` | 디자인 토큰 파일 |

`package.json`을 가장 먼저 읽으세요. 프레임워크, CSS 도구, 디자인 토큰
라이브러리(예: `style-dictionary`, `@chakra-ui/react`, `@mui/material`,
`ant-design`)를 알 수 있습니다. 이 정보로 스타일링 정보를 *어디서* 찾아야
할지 알 수 있습니다.

#### 2. 소스 트리 파악

분석할 핵심 디렉터리와 파일을 확인합니다.

```
src/
├── components/     ← 컴포넌트 단위 스타일
├── styles/         ← 전역 스타일시트
├── theme/          ← 테마 정의, 토큰
├── assets/         ← 폰트, 이미지
├── app.css         ← 루트 스타일
└── index.css       ← 진입점 CSS
```

다음 항목도 확인하세요.
- `tailwind.config.js` / `tailwind.config.ts` — 커스텀 색상, 폰트, 간격
- `globals.css` / `global.css` — CSS 커스텀 속성(변수)
- 모든 `theme.*` 또는 `tokens.*` 파일
- 컴포넌트 라이브러리 설정(예: `chakra-theme.ts`, `vuetify.config.ts`)

#### 3. 프레임워크별 가이드 읽기

추출 패턴은 해당 레퍼런스를 참고하세요.

- **React / Next.js / Tailwind** → [references/react-tailwind.md](references/react-tailwind.md)
- **Vue / Nuxt** → [references/vue.md](references/vue.md)
- **Svelte / SvelteKit** → [references/svelte.md](references/svelte.md)
- **Angular** → [references/angular.md](references/angular.md)
- **순수 CSS / SASS / Less** → [references/plain-css.md](references/plain-css.md)

각 레퍼런스에는 색상, 타이포그래피, 간격, 컴포넌트 스타일을 찾는 프레임워크별
패턴이 정리되어 있습니다. 다음 단계로 넘어가기 전에 해당하는 문서를 읽으세요.

---

### 2단계: 심층 추출

디자인 요소를 하나씩 체계적으로 살펴봅니다. 요소마다 소스 파일에서 원시 데이터를
모은 뒤, 이를 서술형 언어로 정리합니다.

목표는 모든 CSS 속성을 쏟아내는 것이 아닙니다. 스타일링 선택 뒤에 있는 *의도*를
이해하고, 다른 디자이너(또는 Stitch)가 같은 시각적 느낌을 재현할 수 있도록
사람이 읽기 좋은 에디토리얼 문체로 설명하는 것입니다.

#### 1. 시각적 테마와 분위기

전체 분위기를 파악하기 위해 가장 넓은 범위의 스타일부터 읽습니다.

- **루트 배경**: `body`나 루트 요소의 배경은 무엇인가요? 밝은 크림색(#f 대역)은
  산뜻하고 깔끔한 느낌을, 어두운 색(#0~#2 대역)은 무게감 있고 극적인 느낌을 줍니다.
- **여백 철학**: 간격 값이 넉넉한가요(32px 이상), 촘촘한가요? 루트 컨테이너,
  섹션 래퍼, 카드 컴포넌트의 padding/margin 값을 확인하세요.
- **밀도**: 페이지나 섹션당 컴포넌트 수를 세어 보세요. 적고 여유로우면 미니멀,
  많고 빽빽하면 정보 밀집형입니다.
- **색온도**: 중립색이 따뜻한 계열(크림, 황갈색)인가요, 차가운 계열(블루그레이,
  슬레이트)인가요?
- **전체 느낌**: 분위기를 담은 풍부한 문장 1~2개로 정리하세요.

소스에서 다음 단서를 찾으세요.

| 소스 위치 | 알 수 있는 것 |
|:---|:---|
| 레이아웃의 루트 `background-color` 또는 Tailwind `bg-*` | 전체적인 명암 |
| Tailwind 설정이나 CSS 변수의 간격 스케일 | 여백 철학 |
| 컴포넌트 수 대비 래퍼 padding | 밀도 |
| 커스텀 속성 이름(`--warm-*` vs `--cool-*`) | 의도한 색온도 |
| 테마 파일의 주석 | 개발자가 직접 쓴 디자인 의도 |

#### 2. 색상 팔레트와 역할

코드베이스에서 고유한 색상을 모두 추출하고 기능적 역할을 부여합니다.
모든 레이어를 빠짐없이 검색하세요.

**색상을 찾을 위치:**

| 레이어 | 검색 대상 |
|:---|:---|
| CSS 커스텀 속성 | `--color-*`, `--primary`, `--bg-*` |
| Tailwind 설정 | `theme.extend.colors` |
| 테마/토큰 파일 | 색상 객체, 팔레트 |
| 컴포넌트 스타일 | `background-color`, `color`, `border-color` |
| 인라인/스코프 스타일 | 템플릿의 `bg-*`, `text-*` 클래스 |
| CSS-in-JS 테마 객체 | `colors`, `palette` 키 |

**정리 방법:** 색상을 색조가 아니라 기능별로 묶습니다.

1. **기본 바탕(Primary Foundation)** — 배경 및 표면(surface) 색상
2. **강조 및 인터랙션(Accent & Interactive)** — CTA 버튼, 활성 상태, 링크
3. **타이포그래피 및 텍스트 위계(Typography & Text Hierarchy)** — 1차, 2차, 3차 텍스트
4. **기능 상태(Functional States)** — 성공, 오류, 경고, 정보

각 색상에는 hex 값 대신 그 색의 성격이 떠오르는 서술형 이름을 붙이세요.

- ❌ `#294056` → "Blue"
- ✅ `#294056` → **"Deep Muted Teal-Navy"** — 기본 CTA, 활성 내비게이션

**중복 제거가 중요합니다.** 코드베이스에는 거의 같은 색상이 여러 개 있는 경우가
많습니다(예: `#333`과 `#2C2C2C`). 의도한 색을 가장 잘 나타내는 하나의 이름으로
통합하세요.

#### 3. 타이포그래피 규칙

타이포그래피 체계 전체를 추출합니다.

**폰트 패밀리:**
- CSS `font-family`, Tailwind `fontFamily`, Google Fonts 링크, 로컬 `@font-face`
  선언을 확인하세요.
- 각 폰트의 **성격**을 기록하세요. 기하학적인지 휴머니스트인지, 세리프인지
  산세리프인지, 어떤 느낌을 주는지 적습니다.

**타입 스케일(위계):**
- 모든 제목 레벨(H1~H6)과 본문 텍스트를 찾아 다음을 기록하세요.
  - `font-size`(rem 또는 px)
  - `font-weight`(숫자 값 + 서술형 이름)
  - `letter-spacing`(그리고 그 이유: 우아함? 압축감?)
  - `line-height`(가독성을 위해 넉넉한가? 디스플레이용으로 촘촘한가?)
- 컴포넌트별 사용처를 매핑하세요. 상품 카드는 어떤 제목 레벨을 쓰나요? 히어로
  섹션은요?

**간격 원칙:**
- 텍스트 간격이 전체 간격 스케일과 어떻게 연결되나요?
- 제목과 본문의 자간(letter-spacing) 패턴
- 행간 철학(본문은 넉넉하고 여유롭게, 디스플레이는 더 촘촘하게)

#### 4. 컴포넌트 스타일

가장 중요한 UI 기본 요소 4~5개를 분석합니다.

**버튼:**
- 모서리 반경(그리고 그것이 전달하는 느낌: 경쾌함? 전문성? 미니멀?)
- primary, secondary, ghost 변형의 색상 구성
- hover/focus/active 상태와 전환(transition) 타이밍
- padding 비율(가로 대 세로)

**카드 / 컨테이너:**
- 모서리 반경(버튼과 다른 경우가 많으며, 보통 조금 더 둥급니다)
- 그림자 전략: 평면형, hover 시 은은한 그림자, 항상 떠 있는 형태?
- 테두리 처리: 헤어라인 테두리, 컬러 포인트, 또는 없음?
- 내부 padding(넉넉한가, 촘촘한가?)
- 카드 안 이미지 처리(풀블리드, 여백 있음, 둥근 모서리?)

**내비게이션:**
- 레이아웃 패턴(가로 바, 세로 사이드바, 드로어)
- 타이포그래피 처리(대문자, 자간, 굵기)
- 활성/hover 상태 표시(밑줄, 색상, 배경)
- 모바일 동작(햄버거 메뉴, 하단 내비게이션, 드로어)

**입력 필드와 폼:**
- 테두리 스타일과 포커스 상태 동작
- 버튼과의 모서리 스타일 일관성
- padding과 터치 영역 크기

**도메인 특화 컴포넌트:**
- 이 프로젝트에만 있는 컴포넌트 1~2개(예: 상품 카드, 대시보드 위젯, 채팅 말풍선)를
  찾아 스타일링 패턴을 설명하세요.

#### 5. 레이아웃 원칙

구조 체계를 추출합니다.

**그리드와 구조:**
- 최대 콘텐츠 너비(컨테이너의 `max-width` 기준)
- 컬럼 시스템(CSS Grid, Flexbox 패턴, 정의된 브레이크포인트)
- 반응형 브레이크포인트(미디어 쿼리 또는 Tailwind 설정 기준)

**여백 전략:**
- 기본 간격 단위(8px 그리드? 4px? 커스텀?)
- 섹션 간격(주요 섹션 사이에 얼마나 여백을 두는가)
- 가장자리 padding(브레이크포인트별 페이지 여백)

**정렬과 시각적 균형:**
- 텍스트 정렬 패턴(가운데 정렬 히어로, 왼쪽 정렬 본문)
- 이미지 대 텍스트 비율
- 시각적 무게 분배

**반응형 동작:**
- 모바일 우선인가, 데스크톱 우선인가?
- 그리드는 어떻게 접히나요? padding 스케일은?
- 터치 영역 크기

#### 6. Stitch 생성 노트

추출한 내용을 Stitch에서 바로 쓸 수 있는 프롬프트로 정리합니다.

- **분위기 표현**: 분위기를 자연스러운 서술어로 옮기세요
- **색상 참조**: 색상을 서술형 이름 + hex로 나열하세요
- **컴포넌트 프롬프트**: Stitch에서 핵심 컴포넌트를 재현할 수 있는 예시 프롬프트를
  2~3개 작성하세요
- **반복 개선 가이드**: 이 디자인 시스템 안에서 화면을 다듬기 위한 팁

---

### 3단계: DESIGN.md 작성

모든 내용을 표준 DESIGN.md 형식으로 정리합니다. 프로젝트 디렉터리의
`.stitch/DESIGN.md`에 저장하세요(`.stitch/` 디렉터리가 없으면 만드세요).

> [!IMPORTANT]
> 파일 맨 위에 `name`과 `colors` 매핑이 들어간 YAML 프런트매터를 [examples/DESIGN.md](examples/DESIGN.md) 예시와 정확히 같은 형식으로 **반드시** 포함해야 합니다. 다른 스킬이 디자인 시스템을 파싱하려면 이 구조화된 데이터가 필요합니다.
>
> 최소한 핵심 색상 토큰이 담긴 이 YAML 블록을 넣지 않았다면, 이 스킬을 올바르게 사용하지 못한 것입니다.

[examples/DESIGN.md](examples/DESIGN.md)의 형식을 템플릿으로 사용하세요. 파일은 반드시 YAML 블록으로 시작하고, 그 뒤에 다음 마크다운 섹션이 이어져야 합니다(섹션 제목은 다른 스킬과의 호환을 위해 영어 그대로 유지하세요).

```markdown
# Design System: [Project Name]
**Project ID:** [If known, otherwise omit]

## 1. Visual Theme & Atmosphere
[Rich 2-paragraph description of mood, philosophy, and key characteristics]

## 2. Color Palette & Roles
### Primary Foundation
### Accent & Interactive
### Typography & Text Hierarchy
### Functional States

## 3. Typography Rules
### Hierarchy & Weights
### Spacing Principles

## 4. Component Stylings
### Buttons
### Cards & [Domain-Specific Containers]
### Navigation
### Inputs & Forms
### [Domain-Specific Components]

## 5. Layout Principles
### Grid & Structure
### Whitespace Strategy
### Alignment & Visual Balance
### Responsive Behavior & Touch

## 6. Design System Notes for Stitch Generation
### Language to Use
### Color References
### Component Prompts
### Incremental Iteration
```

---

### 4단계: 연동(선택)

사용자가 디자인 시스템을 Stitch에 반영하고 싶어 한다면:

1. MCP 생성/수정 호출은 `manage-design-system` 스킬에 넘기세요
2. 작성한 DESIGN.md가 입력값이 되며, Stitch API 연동은 manage-design-system
   스킬이 처리합니다

사용자가 문서만 원한다면 3단계에서 작업이 끝납니다.

---

## 품질 체크리스트

DESIGN.md를 전달하기 전에 다음을 확인하세요.

- [ ] 모든 색상에 서술형 이름, hex 코드, 기능적 역할이 있다
- [ ] 타이포그래피에 폰트 패밀리, 성격 설명, 전체 위계가 포함되어 있다
- [ ] 컴포넌트 스타일에 형태, 색상, 상태, 전환 효과가 설명되어 있다
- [ ] 레이아웃에 max-width, 그리드, 브레이크포인트, 간격 전략이 포함되어 있다
- [ ] Stitch 생성 노트가 CSS 문법이 아닌 자연어로 작성되어 있다
- [ ] 분위기 섹션이 기술 문서가 아니라 에디토리얼 카피처럼 읽힌다
- [ ] 거의 같은 색상들이 하나로 통합되어 있다
- [ ] 원시 값만이 아니라 스타일링 뒤에 있는 *의도*가 담겨 있다

## 더 잘 추출하기 위한 팁

- **주석과 커밋 메시지를 읽으세요.** 개발자는 코드 주석(`/* hero section — breathable */`)이나
  커밋 메시지에 디자인 의도를 남기는 경우가 많습니다. *왜* 그렇게 했는지 이해하는 데
  더없이 귀중한 자료입니다.
- **디자인 토큰 라이브러리를 확인하세요.** 프로젝트가 `style-dictionary`,
  `@tokens-studio` 같은 도구를 쓴다면, 그 파일이 디자인 값의 가장 권위 있는
  출처입니다.
- **테마 파일이 컴포넌트 스타일보다 신호가 강합니다.** 팔레트를 정의한
  `theme.ts`는 의도한 디자인 시스템을 보여 주고, 컴포넌트 곳곳의 인라인 스타일은
  실제로 배포된 모습을 보여 줍니다. 둘 다 중요하지만 테마부터 시작하세요.
- **Tailwind 설정은 그 자체로 디자인 시스템입니다.** 프로젝트에 커스터마이즈된
  `tailwind.config.js`가 있다면 그것이 *곧* 디자인 시스템입니다. 먼저 거기서
  추출한 뒤, 컴포넌트에서 덮어쓴 값이 있는지 표본 점검하세요.
- **CSS 커스텀 속성은 의도적인 것입니다.** 개발자가 `--brand-primary`를
  정의했다면, 이것이 디자인 토큰이라고 알려 주는 것입니다. 그 의도를 존중하세요.
