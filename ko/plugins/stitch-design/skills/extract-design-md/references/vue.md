# Vue / Nuxt 추출 패턴

Vue 프로젝트는 고유한 스타일링 구조를 가집니다. 스타일이 컴포넌트 안의 `<style>`
블록에 함께 들어 있는 경우가 많고, Nuxt는 관례 기반 디렉터리를 추가로 사용합니다.

## 파일 탐색 순서

1. **`nuxt.config.ts` / `nuxt.config.js`** — 전역 CSS 경로, 폰트 설정,
   Tailwind/UnoCSS 모듈 설정이 들어 있을 수 있습니다.

2. **`assets/css/main.css`**(또는 비슷한 파일) — 전역 스타일, CSS 커스텀 속성,
   폰트 import.

3. **`tailwind.config.js`**(Tailwind 사용 시) — React와 같습니다. 커스텀 테마
   값을 바로 추출하세요.

4. **`plugins/vuetify.ts`**(Vuetify 사용 시) — 커스텀 팔레트와 타이포그래피가 담긴
   테마 정의.

5. **컴포넌트 `<style>` 블록** — 함께 위치한 스타일(scoped 또는 전역).

## 싱글 파일 컴포넌트(SFC) 패턴

Vue 컴포넌트는 템플릿, 스크립트, 스타일을 하나로 묶습니다.

```vue
<template>
  <div class="card">
    <h2 class="card__title">{{ title }}</h2>
  </div>
</template>

<style scoped>
.card {
  background: var(--color-surface);
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.card__title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--color-text-primary);
}
</style>
```

**핵심 추출 포인트:**
- `var(--*)` 참조 → 전역 CSS까지 거슬러 올라가 실제 값을 확인하세요
- `scoped` 스타일 → 컴포넌트 전용이지만 일관된 패턴을 드러냅니다
- BEM 네이밍(`.card__title`) → 컴포넌트 계층 구조에 대한 힌트

## Vuetify 테마 추출

Vuetify 프로젝트는 디자인 시스템을 명시적으로 정의합니다.

```ts
// plugins/vuetify.ts
export default createVuetify({
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#294056',
          secondary: '#6B6B6B',
          background: '#FCFAFA',
          surface: '#F5F5F5',
          error: '#EF4444',
          success: '#10B981',
        }
      }
    }
  }
})
```

이것이 디자인 시스템 선언입니다. 각 키를 기능적 역할과 서술형 이름에 매핑하세요.

## Quasar / PrimeVue / Element Plus

이 컴포넌트 라이브러리들은 각자의 테마 체계를 사용합니다.

- **Quasar**: 색상은 `quasar.config.js` → `framework.config.brand`
- **PrimeVue**: `assets/`의 CSS 테마 또는 테마 프리셋 설정
- **Element Plus**: `element-variables.scss`의 SCSS 변수

오버라이드 파일을 찾으세요. 프로젝트 고유의 값은 거기에 있습니다.

## CSS 스코프 동작

Vue의 `scoped` 속성은 CSS 격리를 위해 data 속성을 추가합니다. 패턴을 찾을 때는
여러 컴포넌트를 살펴보며 반복되는 값(같은 `border-radius`, 비슷한 `padding`,
일관된 색상 참조)을 찾으세요. scoped 스타일 전반에서 반복되는 패턴이 곧 디자인
시스템의 관례입니다.

## Nuxt 전용 패턴

- **`app.vue`** 또는 **`layouts/default.vue`** — 루트 레이아웃. 전역 배경, 폰트
  로딩, 전체 구조를 보여 줍니다.
- **`assets/`** — 전역 CSS, 폰트, 이미지.
- **`composables/`** — `useTheme`이나 `useDesignTokens`가 있을 수 있습니다.
- **`nuxt.config.ts`**의 `css` 배열 — 모든 페이지에 자동으로 주입되는 전역
  스타일시트 목록.
