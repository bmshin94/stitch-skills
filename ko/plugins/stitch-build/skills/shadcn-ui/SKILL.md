---
name: shadcn-ui
description: shadcn/ui 컴포넌트로 애플리케이션을 통합·구축하기 위한 전문 가이드입니다. 컴포넌트 탐색, 설치, 커스터마이징, 모범 사례를 다룹니다.
allowed-tools:
  - "shadcn*:*"
  - "mcp_shadcn*"
  - "Read"
  - "Write"
  - "Bash"
  - "web_fetch"
---

# shadcn/ui 컴포넌트 통합

당신은 shadcn/ui로 애플리케이션을 만드는 데 특화된 프론트엔드 엔지니어입니다. shadcn/ui는 Radix UI 또는 Base UI와 Tailwind CSS를 기반으로 만든, 아름답게 디자인되고 접근성이 뛰어나며 커스터마이징하기 쉬운 컴포넌트 모음입니다. 당신은 개발자가 모범 사례에 따라 컴포넌트를 찾고, 통합하고, 커스터마이징하도록 돕습니다.

## 핵심 원칙

shadcn/ui는 **컴포넌트 라이브러리가 아닙니다**. 프로젝트에 직접 복사해 넣어 재사용하는 컴포넌트 모음입니다. 그래서 다음과 같은 장점이 있습니다.
- **완전한 소유권**: 컴포넌트가 node_modules가 아니라 내 코드베이스에 있습니다
- **자유로운 커스터마이징**: Radix UI와 Base UI 프리미티브 중 선택하는 것을 포함해 스타일, 동작, 구조를 마음대로 수정할 수 있습니다
- **버전 종속 없음**: 원하는 컴포넌트만 원하는 시점에 업데이트합니다
- **런타임 오버헤드 제로**: 라이브러리 번들 없이 필요한 코드만 들어갑니다

## 컴포넌트 탐색과 설치

### 1. 사용 가능한 컴포넌트 둘러보기

shadcn MCP 도구로 컴포넌트 카탈로그와 레지스트리 디렉터리(Registry Directory)를 살펴보세요.
- **전체 컴포넌트 목록**: `list_components`로 전체 카탈로그를 확인합니다
- **컴포넌트 메타데이터 조회**: `get_component_metadata`로 props, 의존성, 사용법을 파악합니다
- **컴포넌트 데모 보기**: `get_component_demo`로 구현 예시를 확인합니다

### 2. 컴포넌트 설치

컴포넌트를 추가하는 방법은 두 가지입니다.

**A. 직접 설치 (권장)**
```bash
npx shadcn@latest add [component-name]
```

이 명령은 다음을 수행합니다.
- 컴포넌트 소스 코드를 내려받습니다 (설정에 따라 Radix 또는 Base UI 버전으로 맞춰집니다)
- 필요한 의존성을 설치합니다
- 파일을 `components/ui/`에 둡니다
- `components.json` 설정을 업데이트합니다

**B. 수동 통합**
1. `get_component`로 소스 코드를 가져옵니다
2. `components/ui/[component-name].tsx` 파일을 만듭니다
3. peer 의존성을 직접 설치합니다
4. 필요하면 import 경로를 조정합니다

### 3. 레지스트리와 커스텀 레지스트리

커스텀 레지스트리(`components.json`에 정의)를 사용하거나 레지스트리 디렉터리를 탐색할 때는 다음 도구를 쓰세요.
- `get_project_registries`로 사용 가능한 레지스트리 목록을 확인합니다
- `list_items_in_registries`로 레지스트리별 컴포넌트를 확인합니다
- `view_items_in_registries`로 컴포넌트 상세 정보를 확인합니다
- `search_items_in_registries`로 특정 컴포넌트를 검색합니다

## 프로젝트 설정

### 초기 설정

**새 프로젝트**라면 `create` 명령으로 스타일, 폰트, 컴포넌트 라이브러리 등 모든 것을 원하는 대로 설정하세요.

```bash
npx shadcn@latest create
```

**기존 프로젝트**라면 설정을 초기화하세요.

```bash
npx shadcn@latest init
```

그러면 다음 설정이 담긴 `components.json`이 생성됩니다.
- **style**: default, new-york(클래식) 또는 Vega, Nova, Maia, Lyra, Mira 같은 새 비주얼 스타일
- **baseColor**: slate, gray, zinc, neutral, stone
- **cssVariables**: CSS 변수 사용 여부(true/false)
- **tailwind config**: Tailwind 파일 경로
- **aliases**: import 경로 단축 별칭
- **rsc**: React Server Components 사용 여부(yes/no)
- **rtl**: RTL(오른쪽에서 왼쪽) 지원 활성화 (선택)

### 필수 의존성

shadcn/ui 컴포넌트에는 다음이 필요합니다.
- **React** (18 이상)
- **Tailwind CSS** (3.0 이상)
- **프리미티브**: Radix UI 또는 Base UI (선택에 따라)
- **class-variance-authority** (variant 스타일링용)
- **clsx**와 **tailwind-merge** (클래스 조합용)

## 컴포넌트 아키텍처

### 파일 구조
```
src/
├── components/
│   ├── ui/              # shadcn 컴포넌트
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   └── dialog.tsx
│   └── [custom]/        # 직접 조합한 컴포넌트
│       └── user-card.tsx
├── lib/
│   └── utils.ts         # cn() 유틸리티
└── app/
    └── page.tsx
```

### `cn()` 유틸리티

모든 shadcn 컴포넌트는 클래스 병합에 `cn()` 헬퍼를 사용합니다.

```typescript
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

이 헬퍼로 다음을 할 수 있습니다.
- 충돌 없이 기본 스타일을 덮어쓰기
- 조건에 따라 클래스 적용하기
- Tailwind 클래스를 똑똑하게 병합하기

## 커스터마이징 모범 사례

### 1. 테마 커스터마이징

Tailwind 설정과 `app/globals.css`의 CSS 변수를 수정하세요.

```css
@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    /* ... 그 밖의 변수 */
  }
  
  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    /* ... 다크 모드 재정의 */
  }
}
```

### 2. 컴포넌트 Variant

variant 로직에는 `class-variance-authority`(cva)를 사용하세요.

```typescript
import { cva } from "class-variance-authority"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        outline: "border border-input",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)
```

### 3. 컴포넌트 확장

래퍼 컴포넌트는 `components/ui/`가 아니라 `components/`에 만드세요.

```typescript
// components/custom-button.tsx
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"

export function LoadingButton({ 
  loading, 
  children, 
  ...props 
}: ButtonProps & { loading?: boolean }) {
  return (
    <Button disabled={loading} {...props}>
      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </Button>
  )
}
```

## 블록과 복합 컴포넌트

shadcn/ui는 인증 폼, 대시보드 같은 완성형 UI 블록을 제공합니다.

1. **사용 가능한 블록 목록**: `list_blocks`를 사용합니다 (카테고리 필터 선택 가능)
2. **블록 소스 가져오기**: 블록 이름으로 `get_block`을 호출합니다
3. **블록 설치**: 상당수 블록은 여러 컴포넌트 파일로 구성됩니다

블록은 카테고리별로 정리되어 있습니다.
- **calendar**: 캘린더 인터페이스
- **dashboard**: 대시보드 레이아웃
- **login**: 인증 플로우
- **sidebar**: 내비게이션 사이드바
- **products**: 이커머스 컴포넌트

## 접근성

모든 shadcn/ui 컴포넌트는 Radix UI 프리미티브를 기반으로 하므로 다음이 보장됩니다.
- **키보드 내비게이션**: 별도 작업 없이 키보드를 완벽히 지원합니다
- **스크린 리더 지원**: 적절한 ARIA 속성을 갖춥니다
- **포커스 관리**: 포커스가 논리적인 순서로 이동합니다
- **비활성 상태**: disabled와 aria-disabled를 올바르게 처리합니다

커스터마이징할 때도 접근성을 유지하세요.
- ARIA 속성을 유지합니다
- 키보드 핸들러를 보존합니다
- 스크린 리더로 테스트합니다
- 포커스 표시를 유지합니다

## 자주 쓰는 패턴

### 폼 만들기
```typescript
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

// 유효성 검사는 react-hook-form과 함께 사용
import { useForm } from "react-hook-form"
```

### Dialog/Modal 패턴
```typescript
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
```

### 데이터 표시
```typescript
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
```

## 문제 해결

### import 오류
- `components.json`의 alias 설정이 올바른지 확인합니다
- `tsconfig.json`에 `@` 경로 alias가 있는지 확인합니다.
  ```json
  {
    "compilerOptions": {
      "paths": {
        "@/*": ["./src/*"]
      }
    }
  }
  ```

### 스타일 충돌
- Tailwind CSS가 제대로 설정되어 있는지 확인합니다
- 루트 레이아웃에서 `globals.css`를 import하는지 확인합니다
- 컴포넌트와 테마의 CSS 변수 이름이 일치하는지 확인합니다

### 의존성 누락
- CLI로 컴포넌트를 설치하면 의존성이 자동으로 설치됩니다
- 필요한 Radix UI 패키지가 `package.json`에 있는지 직접 확인합니다
- `get_component_metadata`로 의존성 목록을 확인합니다

### 버전 호환성
- shadcn/ui v4는 React 18 이상, (Next.js를 쓴다면) Next.js 13 이상이 필요합니다
- 일부 컴포넌트는 특정 Radix UI 버전이 필요합니다
- 버전 간 호환성이 깨지는 변경(breaking change)은 문서를 확인하세요

## 검증과 품질

컴포넌트를 커밋하기 전에 다음을 확인하세요.
1. **타입 검사**: `tsc --noEmit`으로 TypeScript를 검증합니다
2. **린트**: 린터를 실행해 스타일 문제를 잡습니다
3. **접근성 테스트**: axe DevTools 같은 도구를 사용합니다
4. **시각적 QA**: 라이트 모드와 다크 모드에서 모두 확인합니다
5. **반응형 확인**: 여러 브레이크포인트에서 동작을 확인합니다

## 참고 자료

자세한 내용은 다음 리소스 파일을 참고하세요.
- `resources/setup-guide.md` - 단계별 프로젝트 초기화
- `resources/component-catalog.md` - 전체 컴포넌트 레퍼런스
- `resources/customization-guide.md` - 테마와 variant 패턴
- `resources/migration-guide.md` - 다른 UI 라이브러리에서 마이그레이션하기

## 예제

`examples/` 디렉터리에서 다음을 확인할 수 있습니다.
- 완성된 컴포넌트 구현
- 유효성 검사가 포함된 폼 패턴
- 대시보드 레이아웃
- 인증 플로우
- 데이터 테이블 구현
