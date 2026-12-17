# React / Next.js / Tailwind 추출 패턴

이 레퍼런스는 가장 흔한 프런트엔드 스택인 React 컴포넌트 + Tailwind CSS
조합(선택적으로 CSS Modules, styled-components, Emotion 포함)을 다룹니다.

## 파일 탐색 순서

아래 우선순위대로 파일을 읽으세요. 우선순위가 높은 파일은 의도한 디자인 시스템을,
낮은 파일은 실제로 배포된 모습을 보여 줍니다.

1. **`tailwind.config.js` / `tailwind.config.ts`** — 가장 중요한 파일입니다.
   커스텀 `theme.extend.colors`, `fontFamily`, `spacing`, `borderRadius`,
   `screens`가 곧 디자인 시스템 정의입니다.

2. **`globals.css` / `global.css` / `index.css`** — CSS 커스텀 속성(`--*`),
   `@layer` 지시어, `@font-face` 선언, 기본 스타일.

3. **`theme.ts` / `theme.js` / `tokens.ts`** — 명시적인 디자인 토큰 파일입니다.
   Tailwind 설정이나 CSS-in-JS 프로바이더가 가져다 쓰는 객체를 export하기도 합니다.

4. **`src/app/layout.tsx` 또는 `src/App.tsx`** — 루트 레이아웃입니다. 전역 폰트
   설정(`next/font` 또는 `<link>`), body 배경, 전체 구조를 보여 줍니다.

5. **컴포넌트 파일(`*.tsx` / `*.jsx`)** — 대표 컴포넌트 5~8개를 살펴보고 사용
   패턴을 파악하세요.

## Tailwind 설정 추출

Tailwind 설정은 구조화되어 있어 기계가 읽기 쉽습니다. 바로 추출하세요.

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#294056',      // → "Deep Muted Teal-Navy" — 기본 CTA
        background: '#FCFAFA',   // → "Warm Barely-There Cream" — 페이지 배경
      },
      fontFamily: {
        sans: ['Manrope', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
        button: '8px',
      },
      spacing: {
        section: '5rem',
      }
    }
  }
}
```

각 커스텀 값에 서술형 이름과 역할을 매핑하세요.

## CSS 커스텀 속성

전역 CSS에서 `:root` 또는 `html` 블록을 찾으세요.

```css
:root {
  --color-primary: #294056;
  --color-bg: #FCFAFA;
  --font-heading: 'Manrope', sans-serif;
  --radius-card: 12px;
  --spacing-section: 5rem;
}
```

명시적으로 선언된 토큰입니다. 이름을 단서로 의도한 역할을 파악하세요.

## Next.js 폰트 패턴

Next.js는 최적화된 폰트 로딩을 위해 `next/font`를 사용합니다.

```tsx
import { Inter, Playfair_Display } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-display' })
```

`variable` 이름이 용도를 알려 줍니다. `--font-display`는 헤드라인용,
`--font-inter`는 본문용입니다.

## 컴포넌트 탐색 전략

모든 컴포넌트를 읽을 필요는 없습니다. 다음 유형에 집중하세요.

| 컴포넌트 유형 | 추출할 내용 |
|:---|:---|
| 레이아웃 / 셸 | max-width, padding, 그리드 구조 |
| 버튼 / CTA | 모서리 반경, 색상, hover 상태, padding |
| 카드 | 그림자, 테두리, 반경, 내부 간격 |
| 내비게이션 / 헤더 | 타이포그래피 처리, 활성 상태 |
| 폼 / 입력 필드 | 테두리, 포커스 상태, padding |
| 히어로 / 랜딩 섹션 | 간격, 타입 스케일, 정렬 |

각 컴포넌트에서 Tailwind 클래스는 `className` prop을, CSS-in-JS 값은
`styled()` / `css()` 호출을 확인하세요.

## CSS-in-JS 패턴(styled-components / Emotion)

프로젝트가 CSS-in-JS를 쓴다면 테마 프로바이더를 찾으세요.

```tsx
// 앱을 감싸는 ThemeProvider
const theme = {
  colors: {
    primary: '#294056',
    background: '#FCFAFA',
  },
  fonts: {
    heading: 'Manrope, sans-serif',
  },
  radii: {
    card: '12px',
    button: '8px',
  }
}
```

이 테마 객체가 *곧* 디자인 시스템입니다. 바로 추출하세요.

## 컴포넌트 라이브러리 연동

프로젝트가 Chakra UI, Material UI, Ant Design, shadcn/ui를 쓴다면:

- **Chakra**: 기본값을 덮어쓰는 `extendTheme()` 호출을 찾으세요.
- **MUI**: palette, typography, spacing을 덮어쓰는 `createTheme()`을 찾으세요.
- **Ant Design**: `ConfigProvider`의 theme prop이나 `theme.ts`의 오버라이드를 찾으세요.
- **shadcn/ui**: 색상이 `globals.css`에 CSS 커스텀 속성으로 정의되어 있습니다.
  스타일 설정은 `components.json`을 확인하세요.

오버라이드한 값이 곧 디자인 시스템입니다. 기본값은 라이브러리의 범용 스타일이므로
기록은 하되 강조하지는 마세요.

## 반응형 패턴

Tailwind의 `screens` 설정을 확인하고, 컴포넌트에서 반응형 클래스 접두사
(`sm:`, `md:`, `lg:`, `xl:`)를 찾으세요.

```js
screens: {
  sm: '640px',   // 모바일 가로 모드
  md: '768px',   // 태블릿
  lg: '1024px',  // 데스크톱
  xl: '1280px',  // 대형 데스크톱
  '2xl': '1536px'
}
```

`container` 설정과 레이아웃 컴포넌트의 `max-width` 패턴을 살펴보고 콘텐츠 너비
전략을 파악하세요.
