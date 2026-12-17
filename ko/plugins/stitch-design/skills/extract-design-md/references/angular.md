# Angular 추출 패턴

Angular 프로젝트는 구조적이고 관례가 많은 방식으로 스타일링합니다. 디자인 시스템은
보통 SCSS/CSS 파일에 있으며, 전역 테마와 컴포넌트 스코프 스타일이 명확히 나뉘어
있습니다.

## 파일 탐색 순서

1. **`angular.json`** — `projects.*.architect.build.options.styles`에 전역 스타일
   파일이 나열되어 있습니다. 이것이 진입점 CSS/SCSS 파일입니다.

2. **`src/styles.scss` / `src/styles.css`** — 전역 스타일시트. CSS 커스텀 속성,
   폰트 import, 기본 스타일이 여기에 있습니다.

3. **`src/theme.scss` / `src/theme/`** — 명시적인 테마 디렉터리. 커스텀
   Material/컴포넌트 팔레트.

4. **Tailwind 설정(`tailwind.config.js` 또는 Tailwind v4 `@theme {}`)** — Tailwind v3라면 `tailwind.config.js`를 읽으세요. Tailwind v4라면 전역 CSS/SCSS(예: `src/styles.css` 또는 `src/assets/tailwind.css`)에서 `@theme {}` 블록, `@custom-variant`, `@plugin 'tailwindcss-primeui'`를 살펴보고 CSS 커스텀 속성 토큰(`--color-*`, `--font-*`, `--text-*`, `--breakpoint-*`)을 확인하세요.

5. **`src/app/app.component.scss`** — 루트 컴포넌트 스타일. 전역 레이아웃 패턴을
   보여 줍니다.

6. **컴포넌트 `.scss` / `.css` 파일** — 함께 위치한 스타일(기본적으로
   ViewEncapsulation으로 스코프가 적용됨).

7. **외부 템플릿 `.html` 파일(`src/app/**/*.component.html`)** — Tailwind CSS 유틸리티 클래스(`bg-*`, `text-*`, `p-*`, `rounded-*`)나 구조적 클래스 바인딩(`[ngClass]`, `[class.*]`)을 쓰는 Angular 17+ 스탠드얼론 컴포넌트에서는 필수로 확인해야 합니다. 유틸리티 클래스로 스타일링한다면 항상 `.html` 템플릿을 살펴보세요.

## Angular Material 테마 추출

Angular Material은 가장 흔한 컴포넌트 라이브러리입니다. 테마는 SCSS 기반입니다.

```scss
// src/theme.scss
@use '@angular/material' as mat;

$primary-palette: mat.m2-define-palette(mat.$m2-teal-palette, 800);
$accent-palette: mat.m2-define-palette(mat.$m2-blue-grey-palette);
$warn-palette: mat.m2-define-palette(mat.$m2-red-palette);

$theme: mat.m2-define-light-theme((
  color: (
    primary: $primary-palette,
    accent: $accent-palette,
    warn: $warn-palette,
  ),
  typography: mat.m2-define-typography-config(
    $font-family: 'Manrope, sans-serif',
    $headline-1: mat.m2-define-typography-level(3.5rem, 4rem, 600),
    $headline-5: mat.m2-define-typography-level(1.5rem, 2rem, 500),
    $body-1: mat.m2-define-typography-level(1rem, 1.7, 400),
  ),
));

@include mat.all-component-themes($theme);
```

**추출할 내용:**
- 팔레트 선택 → 기능적 색상 역할에 매핑
- 타이포그래피 설정 → 위계 섹션에 그대로 매핑
- 라이트/다크 테마 → 분위기

Angular Material 3(MDC 기반)라면 `--mat-*` CSS 커스텀 속성을 쓰는 새 토큰
체계의 `mat.define-theme()`을 찾으세요.

## SCSS 변수 패턴

많은 Angular 프로젝트가 토큰을 SCSS 변수로 관리합니다.

```scss
// _variables.scss
$color-primary: #294056;
$color-background: #FCFAFA;
$color-surface: #F5F5F5;
$color-text: #2C2C2C;

$font-heading: 'Manrope', sans-serif;
$font-body: 'Inter', sans-serif;

$radius-button: 8px;
$radius-card: 12px;

$breakpoint-mobile: 768px;
$breakpoint-desktop: 1024px;

$spacing-section: 5rem;
$spacing-component: 2rem;
```

이것들은 명시적인 디자인 토큰입니다. 그대로 매핑하세요.

## ViewEncapsulation과 스코프 스타일

Angular는 기본적으로 스타일에 스코프를 적용합니다(Vue의 `scoped`와 비슷합니다).
컴포넌트 스타일을 살펴볼 때는:

- `:host` 선택자를 찾으세요 — 컴포넌트의 루트 요소를 스타일링합니다
- `::ng-deep`(지원 중단되었지만 여전히 쓰임) — 캡슐화를 뚫고 적용되는 스타일
- 여러 컴포넌트에서 반복되는 값은 디자인 시스템의 관례를 나타냅니다

## PrimeNG / Nebular / NG-ZORRO

컴포넌트 라이브러리를 사용한다면:
- **PrimeNG(v17/v18/v19+)**: `src/app.config.ts`에서 최신 테마 설정을 찾으세요(예: `providePrimeNG({ theme: { preset: Aura, options: { darkModeSelector: '.app-dark' } } })`). CSS 에셋에서 `@plugin 'tailwindcss-primeui'`를 통한 Tailwind v4 연동 여부를 확인하세요. PrimeNG 토큰이 정의한 CSS 커스텀 속성(`--primary-color`, `--surface-*`)을 살펴보세요.
- **Nebular**: `styles.scss`의 `nb-theme()`와 커스텀 테마 객체.
- **NG-ZORRO(Angular용 Ant Design)**: `ng-zorro-antd.less` 변수 또는
  `angular.json`의 커스텀 테마 설정.

## 최신 Angular(v17 ~ v19) 스탠드얼론 컴포넌트와 제어 흐름

최신 Angular 저장소에서는:
- **스탠드얼론 컴포넌트(`@Component({ standalone: true })`)**: 컴포넌트가 NgModule 없이 의존성을 직접 import합니다. 컴포넌트 메타데이터의 `templateUrl`과 `styleUrl(s)`를 확인해 템플릿과 스타일 파일 위치를 찾으세요.
- **제어 흐름(`@if`, `@for`, `@switch`)**: 컴포넌트 밀도와 간격 규칙을 분석할 때, `.html` 템플릿에서 조건부 레이아웃과 목록이 어떻게 구성되는지 살펴보세요.
- **시그널과 Zoneless(`signal()`, `input()`, `computed()`, `provideZonelessChangeDetection()`)**: 동적 스타일링이나 테마 전환은 템플릿에서 `[class.dark]`나 커스텀 CSS 클래스에 바인딩된 시그널로 구동되는 경우가 많습니다. 앱 전역 프로바이더는 `app.config.ts`를 확인하세요.

## 반응형 패턴

다음을 확인하세요.
- `styles.scss`와 컴포넌트 스타일의 `@media` 쿼리
- 컴포넌트의 Angular CDK `BreakpointObserver` 사용
- Tailwind가 설정되어 있다면 Tailwind 반응형 접두사
- 템플릿의 Angular Flex-Layout 디렉티브(`fxLayout`, `fxFlex`)
