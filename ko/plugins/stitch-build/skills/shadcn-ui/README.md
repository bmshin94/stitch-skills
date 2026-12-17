# shadcn/ui 통합 스킬

## 설치

```bash
npx skills add google-labs-code/stitch-skills --skill shadcn-ui --global
```

## 하는 일

이 스킬은 React 애플리케이션에 shadcn/ui 컴포넌트를 통합하기 위한 전문 가이드를 제공합니다. 모범 사례에 따라 shadcn/ui 컴포넌트를 찾고, 설치하고, 커스터마이징하고, 최적화하도록 돕습니다.

## 프롬프트 예시

```text
Next.js 프로젝트에 shadcn/ui를 설정해 줘

정렬과 필터링이 되는 데이터 테이블 컴포넌트를 앱에 추가해 줘

버튼 컴포넌트에 새 variant를 추가해서 커스터마이징하는 방법을 알려 줘

shadcn/ui 컴포넌트로 유효성 검사가 포함된 로그인 폼을 만들어 줘

shadcn/ui 블록을 사용해서 사이드바 내비게이션이 있는 대시보드 레이아웃을 만들어 줘
```

## shadcn/ui란?

shadcn/ui는 아름답게 디자인되고 접근성이 뛰어나며 커스터마이징하기 쉬운 컴포넌트 모음으로, 다음 기술로 만들어졌습니다.
- **Radix UI 또는 Base UI**: 스타일이 없고 접근성을 갖춘 컴포넌트 프리미티브
- **Tailwind CSS**: 유틸리티 우선(utility-first) 스타일링 프레임워크
- **TypeScript**: 완전한 타입 안전성

**핵심 차이점**: 기존 컴포넌트 라이브러리와 달리 shadcn/ui는 컴포넌트를 프로젝트에 직접 복사해 넣습니다. 그래서 다음과 같은 장점이 있습니다.
- 코드를 완전히 통제할 수 있음
- 버전 종속 없음
- 커스터마이징이 완전히 자유로움
- 런타임 오버헤드 제로

## 스킬 구조

```text
skills/shadcn-ui/
├── SKILL.md              — 핵심 지침과 워크플로
├── README.md             — 이 파일
├── examples/             — 구현 예제
│   ├── form-pattern.tsx       — 유효성 검사가 포함된 폼
│   ├── data-table.tsx         — 정렬 기능이 있는 고급 테이블
│   └── auth-layout.tsx        — 인증 플로우
├── resources/            — 참고 문서
│   ├── setup-guide.md         — 프로젝트 초기화
│   ├── component-catalog.md   — 컴포넌트 레퍼런스
│   ├── customization-guide.md — 테마 패턴
│   └── migration-guide.md     — 다른 라이브러리에서 마이그레이션
└── scripts/              — 유틸리티 스크립트
    └── verify-setup.sh        — 프로젝트 설정 검증
```

## 동작 방식

스킬이 활성화되면 에이전트는 다음 워크플로를 따릅니다.

### 1. **탐색과 계획**
- shadcn MCP 도구로 사용 가능한 컴포넌트 목록을 확인합니다
- 필요한 의존성을 파악합니다
- 컴포넌트 조합 전략을 세웁니다

### 2. **설정과 구성**
- `components.json`을 확인하거나 초기화합니다
- Tailwind CSS 설정을 점검합니다
- import alias와 경로를 검증합니다

### 3. **컴포넌트 통합**
- 컴포넌트 소스 코드를 가져옵니다
- CLI 또는 수동 방식으로 설치합니다
- 의존성 설치를 처리합니다

### 4. **커스터마이징**
- 테마 커스터마이징을 적용합니다
- 컴포넌트 variant를 만듭니다
- 커스텀 로직으로 컴포넌트를 확장합니다

### 5. **품질 보증**
- TypeScript 타입을 검증합니다
- 접근성 준수 여부를 점검합니다
- 반응형 동작을 확인합니다

## 사전 요구 사항

프로젝트에 다음이 갖춰져 있어야 합니다.
- **React 18 이상**
- **Tailwind CSS 3.0 이상**
- **TypeScript** (권장)
- **Node.js 18 이상**

## 빠른 시작

### 새 프로젝트

```bash
# shadcn/ui를 사용하는 Next.js 프로젝트 생성
npx create-next-app@latest my-app
cd my-app
npx shadcn@latest init

# 컴포넌트 추가
npx shadcn@latest add button
npx shadcn@latest add card
```

### 기존 프로젝트

```bash
# shadcn/ui 초기화
npx shadcn@latest init

# 프롬프트가 나오면 다음을 설정:
# - 스타일 선택 (default/new-york)
# - 기본 색상 선택
# - CSS 변수 설정
# - import alias 지정

# 첫 번째 컴포넌트 추가
npx shadcn@latest add button
```

## 사용 가능한 컴포넌트

shadcn/ui는 다음을 포함해 50개 이상의 컴포넌트를 제공합니다.

**레이아웃**: Accordion, Card, Separator, Tabs, Collapsible  
**폼**: Button, Input, Label, Checkbox, Radio Group, Select, Textarea  
**데이터 표시**: Table, Badge, Avatar, Progress, Skeleton  
**오버레이**: Dialog, Sheet, Popover, Tooltip, Dropdown Menu  
**내비게이션**: Navigation Menu, Tabs, Breadcrumb, Pagination  
**피드백**: Alert, Alert Dialog, Toast, Command  

여기에 다음과 같은 완성형 **블록(Blocks)**도 있습니다.
- 인증 폼
- 대시보드 레이아웃
- 캘린더 인터페이스
- 사이드바 내비게이션
- 이커머스 컴포넌트

## 커스터마이징 방식

### 테마 수준 커스터마이징
`globals.css`의 CSS 변수를 수정합니다.
```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --secondary: 210 40% 96.1%;
  /* ... */
}
```

### 컴포넌트 수준 커스터마이징
컴포넌트는 variant에 `class-variance-authority`를 사용합니다.
```typescript
const buttonVariants = cva(
  "base-classes",
  {
    variants: {
      variant: { default: "...", destructive: "..." },
      size: { default: "...", sm: "..." },
    }
  }
)
```

### 조합
상위 수준의 컴포넌트를 만듭니다.
```typescript
// 기존 컴포넌트를 조합
export function FeatureCard({ title, description, icon }) {
  return (
    <Card>
      <CardHeader>
        {icon}
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p>{description}</p>
      </CardContent>
    </Card>
  )
}
```

## MCP 도구 연동

이 스킬은 shadcn MCP 서버의 기능을 활용합니다.

- `list_components` - 컴포넌트 카탈로그 둘러보기
- `get_component` - 컴포넌트 소스 가져오기
- `get_component_metadata` - props와 의존성 확인
- `get_component_demo` - 사용 예시 보기
- `list_blocks` - UI 블록 둘러보기
- `get_block` - 블록 소스를 모든 파일과 함께 가져오기
- `search_items_in_registries` - 커스텀 레지스트리에서 컴포넌트 찾기

## 모범 사례

1. **`ui/`는 원본 그대로 유지**: `components/ui/`의 컴포넌트를 직접 수정하지 마세요
2. **포크하지 말고 조합하기**: 원본을 고치는 대신 래퍼 컴포넌트를 만드세요
3. **CLI 활용**: 의존성과 업데이트는 `shadcn add`에 맡기세요
4. **일관성 유지**: 클래스 병합에는 항상 `cn()` 유틸리티를 사용하세요
5. **접근성 존중**: ARIA 속성과 키보드 핸들러를 보존하세요
6. **반응형 테스트**: shadcn 컴포넌트는 기본적으로 반응형입니다. 그 상태를 유지하세요

## 문제 해결

### "Module not found" 오류
`tsconfig.json`에 경로 alias가 있는지 확인하세요.
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### 스타일이 적용되지 않을 때
- 루트 레이아웃에서 `globals.css`를 import하세요
- Tailwind 설정에 컴포넌트 경로가 포함되어 있는지 확인하세요
- CSS 변수 정의가 컴포넌트가 기대하는 이름과 일치하는지 확인하세요

### TypeScript 오류
- Radix UI peer 의존성이 모두 설치되어 있는지 확인하세요
- CLI로 컴포넌트를 추가한 뒤 `npm install`을 실행하세요
- React 타입이 최신인지 확인하세요

## 더 읽어 보기

- [공식 문서](https://ui.shadcn.com)
- [컴포넌트 소스](https://github.com/shadcn-ui/ui)
- [Radix UI 문서](https://www.radix-ui.com)
- [Tailwind CSS 문서](https://tailwindcss.com)

## 기여하기

이 스킬을 개선하는 기여는 언제나 환영합니다! 가이드라인은 루트의 [CONTRIBUTING.md](../../../../CONTRIBUTING.md)를 참고하세요.

## 라이선스

저장소 루트의 [LICENSE](../../../../LICENSE)를 참고하세요.