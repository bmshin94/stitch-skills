# shadcn/ui 커스터마이징 가이드

브랜드와 디자인 요구사항에 맞게 shadcn/ui 컴포넌트를 커스터마이징하는 방법을 알아봅니다.

## 테마 적용 방식

shadcn/ui는 CSS 변수 기반 테마 시스템을 사용하므로 색상, 간격 등 디자인 토큰(design token)을 전역에서 쉽게 바꿀 수 있습니다.

## 색상 커스터마이징

### 색상 시스템 이해하기

shadcn/ui는 CSS 변수에 저장된 HSL 색상 값을 사용합니다. 각 색상에는 기본 값과, 그 위에 올라가는 텍스트/콘텐츠용 foreground 값이 짝을 이룹니다.

**기본 색상 변수** (`globals.css`):
```css
:root {
  --background: 0 0% 100%;        /* 페이지 배경 */
  --foreground: 222.2 84% 4.9%;   /* 기본 텍스트 색상 */
  --primary: 221.2 83.2% 53.3%;   /* 주 브랜드 색상 */
  --primary-foreground: 210 40% 98%; /* primary 위의 텍스트 */
  --secondary: 210 40% 96.1%;     /* 보조 액션 */
  --accent: 210 40% 96.1%;        /* 강조 하이라이트 */
  --muted: 210 40% 96.1%;         /* 차분한 배경 */
  --destructive: 0 84.2% 60.2%;   /* 오류/위험 */
  --border: 214.3 31.8% 91.4%;    /* 테두리 색상 */
  --input: 214.3 31.8% 91.4%;     /* 입력 필드 테두리 */
  --ring: 221.2 83.2% 53.3%;      /* 포커스 링 */
}
```

### 브랜드 색상 바꾸기

브랜드에 맞추려면 primary 색상을 수정합니다.

```css
:root {
  /* 기존 파란색 */
  --primary: 221.2 83.2% 53.3%;
  
  /* 브랜드 보라색으로 변경 */
  --primary: 270 91% 65%;
  
  /* 대비를 위해 foreground 조정 */
  --primary-foreground: 0 0% 100%;
}
```

**HSL 형식**: `hue saturation lightness`
- Hue(색상): 0-360 (색상환에서의 위치)
- Saturation(채도): 0-100% (색의 강도)
- Lightness(명도): 0-100% (밝기)

### 색상 선택 도구

1. **HSL Color Picker**: https://hslpicker.com/
2. **Shadcn Theme Generator**: https://ui.shadcn.com/themes
3. **Coolors**: https://coolors.co/ (팔레트 생성)

### 색 구성(color scheme) 만들기

주 브랜드 색상에서 출발해 나머지 색상을 파생시킵니다.

```css
:root {
  /* 1. 주 브랜드 색상 */
  --primary: 230 90% 60%;
  --primary-foreground: 0 0% 100%;
  
  /* 2. secondary용 밝은 변형 */
  --secondary: 230 30% 95%;
  --secondary-foreground: 230 90% 30%;
  
  /* 3. 은은한 accent (hue를 살짝 이동) */
  --accent: 200 90% 60%;
  --accent-foreground: 0 0% 100%;
  
  /* 4. 차분한 배경 (낮은 채도) */
  --muted: 230 20% 96%;
  --muted-foreground: 230 20% 40%;
  
  /* 5. destructive는 빨간색 계열 유지 */
  --destructive: 0 84% 60%;
  --destructive-foreground: 0 0% 100%;
}
```

## 다크 모드

### 다크 모드 설정하기

shadcn/ui는 다크 모드를 기본으로 지원합니다. 다크 모드 색상을 추가하세요.

```css
.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  /* ... 모든 색상 변수 */
}
```

### 다크 모드 전환하기

**Next.js + next-themes**:
```bash
npm install next-themes
```

```tsx
// app/providers.tsx
"use client"

import { ThemeProvider } from "next-themes"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </ThemeProvider>
  )
}

// app/layout.tsx
import { Providers } from "./providers"

export default function RootLayout({ children }) {
  return (
    <html suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

// components/theme-toggle.tsx
"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { setTheme, theme } = useTheme()

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
    >
      <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
```

## 컴포넌트 커스터마이징

### 변형(variant) 활용하기

shadcn/ui 컴포넌트는 변형을 정의할 때 `class-variance-authority`(cva)를 사용합니다. 다음은 Button의 예시입니다.

```typescript
// components/ui/button.tsx
import { cva, type VariantProps } from "class-variance-authority"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)
```

### 커스텀 변형 추가하기

새 변형을 추가하려면 `components/ui/`에 있는 컴포넌트 파일을 수정합니다.

```typescript
// 버튼에 새 "success" 변형 추가
const buttonVariants = cva(
  "...",
  {
    variants: {
      variant: {
        default: "...",
        destructive: "...",
        // 새 변형 추가
        success: "bg-green-600 text-white hover:bg-green-700",
      },
      // 새 크기 추가
      size: {
        default: "...",
        xl: "h-12 rounded-md px-10 text-base",
      },
    },
  }
)

// TypeScript 인터페이스 업데이트
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}
```

사용 예:
```tsx
<Button variant="success" size="xl">Save Changes</Button>
```

### 합성 컴포넌트 만들기

`components/ui/`를 직접 수정하지 마세요. 대신 래퍼 컴포넌트를 만듭니다.

```tsx
// components/loading-button.tsx
import { Button, ButtonProps } from "@/components/ui/button"
import { Loader2 } from "lucide-react"

interface LoadingButtonProps extends ButtonProps {
  loading?: boolean
}

export function LoadingButton({ 
  loading, 
  children, 
  disabled,
  ...props 
}: LoadingButtonProps) {
  return (
    <Button disabled={loading || disabled} {...props}>
      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </Button>
  )
}
```

## 타이포그래피 커스터마이징

### 글꼴(font family)

`tailwind.config.js`를 수정합니다.

```javascript
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Poppins', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
    },
  },
}
```

레이아웃에서 글꼴을 import합니다.

```tsx
// app/layout.tsx
import { Inter, Poppins } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })
const poppins = Poppins({ 
  weight: ['600', '700'], 
  subsets: ['latin'],
  variable: '--font-heading',
})

export default function RootLayout({ children }) {
  return (
    <html className={`${inter.variable} ${poppins.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  )
}
```

컴포넌트에서 사용하기:
```tsx
<h1 className="font-heading text-3xl">Heading</h1>
<p className="font-sans">Body text</p>
```

### 글자 크기

Tailwind의 글자 크기 스케일을 확장합니다.

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      fontSize: {
        'xs': '0.75rem',     // 12px
        'sm': '0.875rem',    // 14px
        'base': '1rem',      // 16px
        'lg': '1.125rem',    // 18px
        'xl': '1.25rem',     // 20px
        '2xl': '1.5rem',     // 24px
        '3xl': '1.875rem',   // 30px
        '4xl': '2.25rem',    // 36px
        '5xl': '3rem',       // 48px
        '6xl': '3.75rem',    // 60px
        '7xl': '4.5rem',     // 72px
      },
    },
  },
}
```

## 간격 & 레이아웃

### 모서리 둥글기(border radius)

모서리 둥글기를 전역으로 조정합니다.

```css
/* globals.css */
:root {
  --radius: 0.5rem;  /* 기본값 (8px) */
  
  /* 더 둥글게 */
  --radius: 1rem;    /* 16px */
  
  /* 각진 모서리 */
  --radius: 0;       /* 둥글기 없음 */
  
  /* 아주 둥글게 */
  --radius: 1.5rem;  /* 24px */
}
```

이 값은 `rounded-lg`, `rounded-md`, `rounded-sm`을 사용하는 모든 컴포넌트에 적용됩니다.

### 커스텀 간격

Tailwind의 간격 스케일을 확장합니다.

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      spacing: {
        '72': '18rem',
        '84': '21rem',
        '96': '24rem',
      },
    },
  },
}
```

## 애니메이션 커스터마이징

### 기존 애니메이션 조정하기

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      keyframes: {
        // 아코디언을 더 빠르게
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
        "accordion-down": "accordion-down 0.15s ease-out", // 더 빠르게
        "accordion-up": "accordion-up 0.15s ease-out",
      },
    },
  },
}
```

### 새 애니메이션 추가하기

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      keyframes: {
        "fade-in": {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        "slide-in-bottom": {
          "0%": { transform: "translateY(100%)" },
          "100%": { transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.3s ease-out",
        "slide-in-bottom": "slide-in-bottom 0.3s ease-out",
      },
    },
  },
}
```

컴포넌트에서 사용하기:
```tsx
<div className="animate-fade-in">Content</div>
```

## 고급 커스터마이징

### 디자인 시스템 만들기

커스터마이징 내용을 다음과 같이 구조화합니다.

```
src/
├── styles/
│   ├── globals.css          # CSS 변수 & 기본 스타일
│   ├── themes/
│   │   ├── default.css      # 기본 테마
│   │   └── brand.css        # 브랜드 전용 오버라이드
│   └── components/
│       └── custom.css       # 컴포넌트별 스타일
├── lib/
│   └── design-tokens.ts     # 공유 상수
└── components/
    ├── ui/                  # shadcn 컴포넌트 (수정 금지)
    └── custom/              # 직접 만든 래퍼 컴포넌트
```

### 디자인 토큰 파일

```typescript
// lib/design-tokens.ts
export const designTokens = {
  colors: {
    brand: {
      primary: 'hsl(230, 90%, 60%)',
      secondary: 'hsl(230, 30%, 95%)',
    },
  },
  spacing: {
    section: '5rem',
    card: '1.5rem',
  },
  radius: {
    card: '1rem',
    button: '0.5rem',
  },
  typography: {
    h1: 'text-5xl font-heading font-bold',
    h2: 'text-4xl font-heading font-semibold',
    h3: 'text-3xl font-heading font-semibold',
    body: 'text-base font-sans',
    small: 'text-sm text-muted-foreground',
  },
} as const
```

컴포넌트에서 사용하기:
```tsx
import { designTokens } from "@/lib/design-tokens"

<h1 className={designTokens.typography.h1}>Title</h1>
```

## 모범 사례

1. **`components/ui/` 파일을 직접 수정하지 마세요**: 대신 래퍼 컴포넌트를 만드세요
2. **테마는 CSS 변수로 관리하세요**: 유지보수와 테마 전환이 쉬워집니다
3. **Tailwind의 `extend`를 활용하세요**: 기본값을 대체하지 말고 확장하세요
4. **변형은 컴포넌트 파일 안에 두세요**: 변형 로직을 컴포넌트와 같은 곳에 둡니다
5. **다크 모드를 테스트하세요**: 모든 커스터마이징이 두 테마에서 모두 잘 동작하는지 확인하세요
6. **커스텀 변형을 문서화하세요**: 직접 추가한 부분에는 주석을 남기세요
7. **일관된 간격을 사용하세요**: Tailwind의 간격 스케일을 지키세요
8. **접근성을 유지하세요**: 미관을 위해 대비를 희생하지 마세요

## 참고 자료

- [Tailwind CSS 커스터마이징](https://tailwindcss.com/docs/theme)
- [CVA 문서](https://cva.style/docs)
- [Radix UI 테마](https://www.radix-ui.com/themes/docs/theme/overview)
- [HSL 색상 이론](https://www.w3.org/TR/css-color-3/#hsl-color)
