# Svelte / SvelteKit 추출 패턴

Svelte는 Vue보다도 스타일을 더 긴밀하게 한곳에 둡니다. 모든 `.svelte` 파일에는
기본적으로 스코프가 적용되는 `<style>` 블록이 있습니다. Svelte 프로젝트의 디자인
시스템은 보통 전역 CSS, CSS 커스텀 속성, 또는 공유 테마 스토어에 있습니다.

## 파일 탐색 순서

1. **`src/app.css` / `src/app.postcss`** — 전역 스타일과 CSS 커스텀 속성.
   가장 중요한 파일입니다.

2. **`svelte.config.js`** — CSS 전처리기, Tailwind, UnoCSS 설정을 참조할 수
   있습니다.

3. **`tailwind.config.js`**(Tailwind/UnoCSS 사용 시) — React와 같은 방식으로 추출합니다.

4. **`src/lib/theme.ts` / `src/lib/tokens.ts`** — JS 객체로 export된 공유 디자인
   토큰.

5. **`src/routes/+layout.svelte`** — 루트 레이아웃. 전역 폰트 로딩, 배경, 구조
   패턴을 보여 줍니다.

6. **컴포넌트 `<style>` 블록** — 컴포넌트 패턴을 드러내는 스코프 스타일.

## Svelte 컴포넌트 스타일 패턴

```svelte
<script>
  export let variant = 'primary'
</script>

<button class="btn btn-{variant}">
  <slot />
</button>

<style>
  .btn {
    border-radius: 8px;
    padding: 0.875rem 2rem;
    font-weight: 500;
    transition: all 250ms ease-in-out;
  }

  .btn-primary {
    background-color: var(--color-primary);
    color: white;
  }

  .btn-primary:hover {
    filter: brightness(0.9);
  }
</style>
```

**추출 포인트:**
- 컴포넌트 props(`variant` 등)는 의도한 변형(variant) 체계를 보여 줍니다
- `var(--*)` 참조 → `app.css`까지 추적하세요
- 전환(transition) 값은 인터랙션 디자인 철학을 보여 줍니다

## SvelteKit 레이아웃 패턴

- 라우트 루트의 **`+layout.svelte`** — 전역 헤더, 푸터, 폰트 로딩
- **`+layout.ts/js`** — 테마 데이터나 토큰을 불러올 수 있습니다
- **`$lib/`** 디렉터리 — 재사용 컴포넌트와 공용 유틸리티

## CSS 커스텀 속성 전략

Svelte 프로젝트는 테마 적용에 CSS 커스텀 속성을 적극적으로 사용합니다.

```css
/* app.css */
:root {
  --color-primary: #294056;
  --color-bg: #FCFAFA;
  --color-surface: #F5F5F5;
  --color-text: #2C2C2C;
  --color-text-muted: #6B6B6B;

  --font-heading: 'Manrope', sans-serif;
  --font-body: 'Inter', sans-serif;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-full: 9999px;

  --shadow-hover: 0 2px 8px rgba(0,0,0,0.06);
  --spacing-section: 5rem;
}
```

이런 변수 이름은 매우 의도적입니다. 디자인 시스템 추출의 기반으로 삼으세요.

## Skeleton UI / DaisyUI / Flowbite-Svelte

컴포넌트 라이브러리를 사용한다면:
- **Skeleton UI**: Skeleton의 디자인 토큰 체계로 `tailwind.config.js`에 테마가
  정의됩니다. 커스텀 테마 설정 객체를 찾으세요.
- **DaisyUI**: `tailwind.config.js` → `daisyui.themes` 배열에 테마가 있습니다.
- **Flowbite-Svelte**: 표준 Tailwind 테마 방식을 따릅니다.
