# shadcn/ui 설정 가이드

이 가이드는 새 프로젝트와 기존 프로젝트에 shadcn/ui를 설정하는 과정을 단계별로 안내합니다.

## 사전 요구 사항

시작하기 전에 다음을 확인하세요.
- **Node.js 18 이상** 설치
- 프로젝트에 **React 18 이상**
- **Tailwind CSS 3.0 이상** 설정
- 패키지 매니저: npm, yarn, pnpm, bun 중 하나

## 빠른 시작 (새 프로젝트)

### 방법 1: npx shadcn create (권장)

shadcn/ui로 새 프로젝트를 시작하는 가장 쉬운 방법은 `create` 명령입니다. 프레임워크, 라이브러리, 스타일, 폰트 등 모든 것을 원하는 대로 설정할 수 있습니다.

```bash
npx shadcn@latest create
```

이 대화형 명령은 다음 항목을 차례로 안내합니다.
1.  **프로젝트 이름**: 앱을 만들 디렉터리입니다.
2.  **비주얼 스타일**: Vega, Nova, Maia, Lyra, Mira, Classic 중에서 고릅니다.
3.  **기본 색상**: 테마의 주 색상을 선택합니다.
4.  **프레임워크**: Next.js, Vite, Laravel 등을 선택합니다.
5.  **컴포넌트 라이브러리**: **Radix UI** 또는 **Base UI**를 선택합니다.
6.  **RTL 지원**: 필요하면 오른쪽에서 왼쪽(RTL) 레이아웃 지원을 켭니다.

### 방법 2: 기존 방식의 수동 설정 (Next.js)

```bash
# 새 Next.js 프로젝트 생성
npx create-next-app@latest my-app
cd my-app

# shadcn/ui 초기화
npx shadcn@latest init

# 첫 번째 컴포넌트 추가
npx shadcn@latest add button
```

### 방법 3: 기존 방식의 수동 설정 (Vite + React)

```bash
# 새 Vite 프로젝트 생성
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install

# Tailwind CSS 설치
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# shadcn/ui 초기화
npx shadcn@latest init

# 첫 번째 컴포넌트 추가
npx shadcn@latest add button
```

## 기존 프로젝트 설정

### 1단계: Tailwind CSS 설치 확인

Tailwind가 설치되어 있지 않다면 다음을 실행하세요.

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

`tailwind.config.js`를 설정합니다.

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

### 2단계: shadcn/ui 초기화

초기화 명령을 실행합니다.

```bash
npx shadcn@latest init
```

다음 항목을 설정하라는 질문이 나옵니다.

1. **Style**: `default`, `new-york` 또는 새 스타일(Vega, Nova 등) 중에서 고릅니다
   - `default`: 깔끔하고 미니멀한 디자인
   - `new-york`: 섬세한 디테일이 더해진 세련된 디자인

2. **Base Color**: 주 색상 팔레트를 고릅니다
   - slate, gray, zinc, neutral, stone 중 하나

3. **CSS Variables**: 테마 설정이 쉬워지므로 `yes`를 권장합니다

4. **TypeScript**: 타입 안전성을 위해 `yes`를 권장합니다

5. **Import Alias**: 기본값은 `@/components`입니다 (권장)

6. **React Server Components**: 프레임워크에 따라 선택합니다
   - app 디렉터리를 쓰는 Next.js 13 이상이면 `yes`
   - Vite, CRA, Next.js pages 디렉터리면 `no`

7. **RTL Support**: 오른쪽에서 왼쪽(RTL) 레이아웃 지원이 필요하면 `yes`라고 답합니다 (`ml-4` 대신 `ms-4` 같은 논리 속성을 사용하게 됩니다).

## 고급 기능

### 비주얼 스타일
이제 shadcn/ui는 기본 스타일 외에도 여러 비주얼 스타일을 제공합니다.
- **Vega**: 클래식한 shadcn/ui 스타일입니다.
- **Nova**: 패딩과 마진을 줄인 컴팩트한 스타일입니다.
- **Maia**: 부드럽고 둥글며 여백이 넉넉한 스타일입니다.
- **Lyra**: 각지고 선명하며 모노 폰트와 잘 어울리는 스타일입니다.
- **Mira**: 촘촘하고 컴팩트한 스타일입니다.

### Base UI 지원
이제 기반 프리미티브 라이브러리로 **Radix UI**와 **Base UI** 중 하나를 선택할 수 있습니다. 두 라이브러리는 같은 컴포넌트 API와 추상화를 공유하므로 사용법은 그대로입니다.


### 3단계: 설정 확인

init 명령은 여러 파일을 생성하거나 업데이트합니다.

**components.json** (프로젝트 루트):
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/index.css",
    "baseColor": "slate",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib"
  }
}
```

**src/lib/utils.ts**:
```typescript
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

**업데이트된 tailwind.config.js**:
```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        // ... 그 밖의 색상
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
```

**업데이트된 globals.css** (또는 이에 해당하는 파일):
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    /* ... 다크 모드 변수 */
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

### 4단계: 경로 alias 설정

`tsconfig.json`에 경로 alias가 있는지 확인하세요.

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

Vite를 쓴다면 `vite.config.ts`도 수정합니다.

```typescript
import path from "path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
```

### 5단계: 컴포넌트 추가

이제 컴포넌트를 추가할 수 있습니다.

```bash
# 컴포넌트를 하나씩 추가
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add dialog

# 여러 컴포넌트를 한 번에 추가
npx shadcn@latest add button card dialog input label
```

컴포넌트는 기본적으로 `src/components/ui/`에 추가됩니다.

## 프레임워크별 고려 사항

### Next.js App Router

- `components.json`에서 `rsc: true`로 설정합니다
- 상태를 가진 컴포넌트에는 `"use client"`를 추가합니다
- 기본적으로 서버 컴포넌트에서도 컴포넌트를 import해 사용할 수 있습니다

### Next.js Pages Router

- `components.json`에서 `rsc: false`로 설정합니다
- 모든 컴포넌트가 기본적으로 클라이언트 측에서 동작합니다

### Vite

- `vite.config.ts`에 경로 alias가 설정되어 있는지 확인합니다
- 메인 엔트리 포인트(`main.tsx`)에서 `globals.css`를 import합니다

### Create React App

- 경로 alias를 쓰려면 `craco`나 `react-app-rewired`를 사용합니다
- 또는 alias 대신 상대 경로 import를 사용합니다

## 확인 절차

1. **파일 구조 확인**:
   ```
   src/
   ├── components/
   │   └── ui/
   ├── lib/
   │   └── utils.ts
   └── index.css (또는 globals.css)
   ```

2. **간단한 컴포넌트 테스트**:
   ```tsx
   import { Button } from "@/components/ui/button"
   
   export default function App() {
     return <Button>Click me</Button>
   }
   ```

3. **Tailwind 동작 확인**:
   - 컴포넌트가 스타일이 제대로 적용된 상태로 렌더링되어야 합니다
   - 브라우저 개발자 도구에서 적용된 클래스를 확인합니다

4. **다크 모드 테스트** (CSS 변수를 쓰는 경우):
   ```tsx
   <html className="dark">
   ```

## 문제 해결

### "Cannot find module '@/components/ui/button'"

**해결 방법**: `tsconfig.json`과 프레임워크 설정의 경로 alias 설정을 확인하세요.

### 스타일이 적용되지 않을 때

**해결 방법**: 
- 앱 엔트리 포인트에서 `globals.css`를 import하는지 확인하세요
- Tailwind 설정의 `content` 경로에 내 파일이 포함되어 있는지 확인하세요
- `globals.css`에 CSS 변수가 정의되어 있는지 확인하세요

### 컴포넌트에서 TypeScript 오류가 날 때

**해결 방법**:
- `npm install`을 실행해 모든 의존성이 설치되었는지 확인하세요
- `@types/react`가 설치되어 있는지 확인하세요
- 에디터에서 TypeScript 서버를 재시작하세요

### 컴포넌트가 깨져 보일 때

**해결 방법**:
- `tailwindcss-animate`가 설치되어 있는지 확인하세요: `npm install tailwindcss-animate`
- CSS 변수가 올바르게 정의되어 있는지 확인하세요
- 전역 스타일로 컴포넌트 스타일을 덮어쓰고 있지 않은지 확인하세요

## 다음 단계

1. [컴포넌트 카탈로그](./component-catalog.md) 둘러보기
2. [커스터마이징 가이드](./customization-guide.md) 읽기
3. `/examples`의 구현 예제 살펴보기
4. [shadcn/ui Discord](https://discord.com/invite/vNvTqVaWm6) 참여하기

## 추가 자료

- [공식 문서](https://ui.shadcn.com)
- [컴포넌트 예제](https://ui.shadcn.com/examples)
- [GitHub 저장소](https://github.com/shadcn-ui/ui)
- [Tailwind CSS 문서](https://tailwindcss.com/docs)
