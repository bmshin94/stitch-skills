# 순수 CSS / SASS / Less 추출 패턴

정적 사이트, WordPress 테마, 바닐라 HTML/CSS, CSS 전처리기를 많이 쓰는 프로젝트처럼
JavaScript 프레임워크가 없는 프로젝트를 위한 문서입니다.

## 파일 탐색 순서

1. **`index.html` / `*.html`** — `<link>` 태그와 `<style>` 블록에서 스타일시트
   참조, 인라인 스타일, 폰트 로딩을 확인하세요.

2. **메인 스타일시트**(`style.css`, `main.css`, `app.css`) — 핵심 CSS 파일입니다.
   커스텀 속성, 기본 스타일, 타이포그래피를 찾으세요.

3. **`_variables.scss` / `_tokens.scss` / `variables.less`** — 디자인 토큰이 담긴
   전처리기 변수 파일.

4. **`_mixins.scss`** — 재사용 스타일 패턴에서 디자인 관례가 드러납니다.

5. **컴포넌트/모듈 스타일시트** — UI 컴포넌트별 CSS 파일.

## CSS 커스텀 속성(모던 CSS)

최신 바닐라 CSS 프로젝트는 커스텀 속성으로 디자인 시스템을 정의하는 경우가 많습니다.

```css
:root {
  /* 색상 */
  --color-primary: #294056;
  --color-bg: #FCFAFA;
  --color-surface: #F5F5F5;
  --color-text: #2C2C2C;
  --color-text-secondary: #6B6B6B;
  --color-border: #E0E0E0;
  --color-success: #10B981;
  --color-error: #EF4444;

  /* 타이포그래피 */
  --font-heading: 'Manrope', sans-serif;
  --font-body: 'Inter', sans-serif;
  --font-size-base: 1rem;
  --line-height-body: 1.7;

  /* 간격 */
  --spacing-xs: 0.5rem;
  --spacing-sm: 1rem;
  --spacing-md: 2rem;
  --spacing-lg: 4rem;
  --spacing-xl: 6rem;

  /* 형태 */
  --radius-button: 8px;
  --radius-card: 12px;

  /* 그림자 */
  --shadow-card: 0 2px 8px rgba(0,0,0,0.06);
}
```

가장 깔끔한 단일 진실 공급원(source of truth)입니다. 그대로 추출하고 토큰마다
이름을 붙이세요.

## SASS/SCSS 토큰 패턴

```scss
// _variables.scss
$colors: (
  'primary': #294056,
  'background': #FCFAFA,
  'surface': #F5F5F5,
  'text': #2C2C2C,
  'text-muted': #6B6B6B,
);

$font-stack-heading: 'Manrope', sans-serif;
$font-stack-body: 'Inter', sans-serif;

$breakpoints: (
  'mobile': 768px,
  'tablet': 1024px,
  'desktop': 1280px,
);

$spacers: (
  'section': 5rem,
  'component': 2rem,
  'element': 1rem,
);
```

SASS 맵은 사실상 디자인 토큰 사전입니다. 모든 값을 추출하세요.

## Less 변수 패턴

```less
@primary-color: #294056;
@bg-color: #FCFAFA;
@text-color: #2C2C2C;
@font-heading: 'Manrope', sans-serif;
@border-radius-base: 8px;
```

추출 방식은 같습니다. 각 변수를 서술형 이름과 역할에 매핑하세요.

## 정적 사이트와 WordPress

정적 사이트나 WordPress 테마라면:

- **WordPress**: `style.css` 헤더 주석에서 테마 메타데이터를 확인하세요.
  스타일시트는 `wp-content/themes/<name>/assets/css/`에서 찾으세요.
  `functions.php`에서 Google Fonts를 enqueue하기도 합니다.
- **Jekyll/Hugo**: `_sass/` 또는 `assets/css/` 디렉터리를 확인하세요.
- **정적 HTML**: 모든 것이 CSS 파일과 `<style>` 블록에 있습니다.

## 인라인 스타일 탐색

인라인 스타일이 많은 프로젝트(레거시 코드베이스, 이메일 템플릿)라면:

HTML 파일에서 `style="..."` 속성을 검색하세요. 고유한 값을 속성 유형별로
묶습니다.

```
background-color: #FCFAFA, #F5F5F5, #294056
color: #2C2C2C, #6B6B6B, white
border-radius: 8px, 12px
font-family: 'Manrope', 'Inter'
```

그런 다음 중복을 제거하고 역할을 부여하세요.

## 색상 추출 전략

명시적인 토큰 체계가 없다면 모든 스타일시트에서 색상을 찾아내야 합니다.
다음을 검색하세요.

```
background-color:
background:
color:
border-color:
border:
outline-color:
box-shadow:
fill:
stroke:
```

고유한 hex 값, `rgb()`, `rgba()`, `hsl()` 값을 모두 수집하세요. 근접도(몇 단계
차이 이내의 비슷한 색)로 묶고, 문맥(어떤 선택자가 사용하는지)에 따라 역할을
부여합니다.

## 반응형 패턴

모든 스타일시트에서 `@media` 쿼리를 찾으세요. 흔한 패턴은 다음과 같습니다.

```css
@media (max-width: 768px) { ... }   /* 모바일 우선 브레이크포인트 */
@media (min-width: 1024px) { ... }  /* 데스크톱 확장 */
@media (prefers-color-scheme: dark) { ... } /* 다크 모드 지원 */
```

모든 브레이크포인트와 각 구간의 콘텐츠 전략(컬럼 변화, padding 조정, 내비게이션
변형)을 문서화하세요.
