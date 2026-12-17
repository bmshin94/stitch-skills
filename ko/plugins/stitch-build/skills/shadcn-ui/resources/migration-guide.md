# shadcn/ui 마이그레이션 가이드

이 가이드는 다른 UI 라이브러리에서 shadcn/ui로 옮겨 가는 방법을 안내합니다.

## 왜 shadcn/ui로 옮겨야 할까요?

- **완전한 소유권**: 코드가 node_modules가 아니라 프로젝트 안에 있습니다
- **자유로운 커스터마이징**: 필요에 맞게 어떤 컴포넌트든 수정할 수 있습니다
- **호환성이 깨지는 변경 없음**: 컴포넌트를 하나씩 개별적으로 업데이트합니다
- **더 작은 번들**: 실제로 사용하는 것만 포함됩니다
- **모던 스택**: Radix UI와 Tailwind CSS 기반으로 만들어졌습니다
- **타입 안전성**: TypeScript를 완벽하게 지원합니다

## 마이그레이션 전략

### 전략 1: 점진적 마이그레이션 (권장)

시간을 두고 컴포넌트를 조금씩 교체합니다.

1. 기존 라이브러리와 함께 shadcn/ui를 설치합니다
2. 페이지 단위 또는 기능 단위로 컴포넌트를 교체합니다
3. 마이그레이션이 끝나면 기존 라이브러리를 제거합니다

**장점**: 위험이 낮고, 기능 개발과 병행할 수 있습니다
**단점**: 일시적으로 번들 크기가 커집니다

### 전략 2: 일괄(Big Bang) 마이그레이션

모든 컴포넌트를 한 번에 교체합니다.

1. shadcn/ui를 설정합니다
2. 컴포넌트 대응표 문서를 작성합니다
3. 모든 컴포넌트를 한 번에 교체합니다
4. 꼼꼼하게 테스트합니다

**장점**: 깔끔하게 전환되고, UI가 뒤섞이지 않습니다
**단점**: 위험이 크고, 별도의 작업 시간이 필요합니다

## 내부 마이그레이션 (shadcn 전용)

### RTL 지원 마이그레이션
기존 shadcn/ui 프로젝트에서 RTL 언어(아랍어, 히브리어 등)를 지원해야 한다면 다음을 실행합니다.

```bash
npx shadcn@latest migrate rtl
```

이 CLI 명령은 컴포넌트가 **논리 속성(logical properties)**을 사용하도록 변환합니다.
- `ml-4` -> `ms-4` (margin-start)
- `pl-4` -> `ps-4` (padding-start)
- `text-left` -> `text-start`

수작업 리팩터링 없이도 UI가 레이아웃 방향에 맞게 올바르게 적응합니다.

## Material-UI(MUI)에서 옮기기

### 컴포넌트 대응표

| MUI 컴포넌트 | shadcn/ui 대응 컴포넌트 | 비고 |
|---------------|----------------------|-------|
| Button | Button | API가 비슷함 |
| TextField | Input + Label | 별도 컴포넌트로 분리 |
| Select | Select | 구조가 다름 |
| Dialog | Dialog | 개념이 비슷함 |
| Drawer | Sheet | 사이드 패널 |
| Card | Card | 매우 비슷함 |
| Table | Table | TanStack Table과 함께 사용 |
| Checkbox | Checkbox | API가 비슷함 |
| Switch | Switch | API가 비슷함 |
| Tabs | Tabs | 구조가 비슷함 |
| Tooltip | Tooltip | API가 더 단순함 |
| Menu | Dropdown Menu | 트리거 방식이 다름 |
| Snackbar | Toast | 구현 방식이 다름 |
| Autocomplete | Combobox | Command와 함께 사용 |

### 주요 차이점

**1. import 구조**
```tsx
// MUI
import Button from '@mui/material/Button'

// shadcn/ui
import { Button } from '@/components/ui/button'
```

**2. 폼 컴포넌트**
```tsx
// MUI
<TextField
  label="Email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={!!errors.email}
  helperText={errors.email}
/>

// shadcn/ui
<div className="space-y-2">
  <Label htmlFor="email">Email</Label>
  <Input
    id="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
  />
  {errors.email && (
    <p className="text-sm text-destructive">{errors.email}</p>
  )}
</div>

// 또는 Form 컴포넌트 사용
<FormField
  control={form.control}
  name="email"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Email</FormLabel>
      <FormControl>
        <Input {...field} />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>
```

**3. 테마 설정**
```tsx
// MUI
import { ThemeProvider, createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
  },
})

<ThemeProvider theme={theme}>
  <App />
</ThemeProvider>

// shadcn/ui
// globals.css 수정
:root {
  --primary: 215 100% 50%;
}
```

**4. 스타일링 방식**
```tsx
// MUI (sx prop)
<Button sx={{ px: 4, py: 2, borderRadius: 2 }}>
  Click me
</Button>

// shadcn/ui (Tailwind 클래스)
<Button className="px-4 py-2 rounded-lg">
  Click me
</Button>
```

### 마이그레이션 예시: 로그인 폼

**이전 (MUI)**:
```tsx
import { TextField, Button, Box } from '@mui/material'

export function LoginForm() {
  return (
    <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <TextField label="Email" type="email" required />
      <TextField label="Password" type="password" required />
      <Button variant="contained" type="submit">
        Sign In
      </Button>
    </Box>
  )
}
```

**이후 (shadcn/ui)**:
```tsx
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

export function LoginForm() {
  return (
    <form className="flex flex-col gap-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" required />
      </div>
      <Button type="submit">Sign In</Button>
    </form>
  )
}
```

## Chakra UI에서 옮기기

### 컴포넌트 대응표

| Chakra UI | shadcn/ui | 비고 |
|-----------|-----------|-------|
| Button | Button | 변형(variant)이 비슷함 |
| Input | Input | 더 기본적임 |
| Select | Select | 구조가 다름 |
| Modal | Dialog | 개념이 비슷함 |
| Drawer | Sheet | 매우 비슷함 |
| Box | div | Tailwind 클래스 사용 |
| Flex | div | flex 유틸리티 사용 |
| Stack | div | space-y-* 클래스 사용 |
| Text | p/span | 타이포그래피 클래스 사용 |
| Heading | h1/h2/etc | 타이포그래피 클래스 사용 |
| useToast | useToast | API가 다름 |
| Menu | Dropdown Menu | 비슷함 |

### 주요 차이점

**1. 레이아웃 컴포넌트**
```tsx
// Chakra UI
<Stack spacing={4} direction="column">
  <Box>Item 1</Box>
  <Box>Item 2</Box>
</Stack>

// shadcn/ui
<div className="flex flex-col space-y-4">
  <div>Item 1</div>
  <div>Item 2</div>
</div>
```

**2. 반응형 스타일**
```tsx
// Chakra UI
<Box display={{ base: 'block', md: 'flex' }} />

// shadcn/ui
<div className="block md:flex" />
```

**3. 컬러 모드**
```tsx
// Chakra UI
import { useColorMode } from '@chakra-ui/react'

const { colorMode, toggleColorMode } = useColorMode()

// shadcn/ui (next-themes 사용)
import { useTheme } from 'next-themes'

const { theme, setTheme } = useTheme()
```

## Ant Design에서 옮기기

### 컴포넌트 대응표

| Ant Design | shadcn/ui | 비고 |
|------------|-----------|-------|
| Button | Button | 비슷함 |
| Input | Input | 더 기본적임 |
| Form | Form | 접근 방식이 다름 |
| Table | Table | TanStack Table 사용 |
| Modal | Dialog | 비슷함 |
| Drawer | Sheet | 비슷함 |
| Select | Select | API가 다름 |
| DatePicker | Calendar + Popover | 수작업이 더 필요함 |
| Menu | Navigation Menu | 다름 |
| message | Toast | API가 다름 |
| notification | Toast | 개념이 비슷함 |

### 주요 차이점

**1. 폼 처리**
```tsx
// Ant Design
<Form
  form={form}
  onFinish={onSubmit}
>
  <Form.Item name="email" rules={[{ required: true }]}>
    <Input />
  </Form.Item>
  <Form.Item>
    <Button type="primary" htmlType="submit">Submit</Button>
  </Form.Item>
</Form>

// shadcn/ui (react-hook-form 사용)
<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)}>
    <FormField
      control={form.control}
      name="email"
      render={({ field }) => (
        <FormItem>
          <FormControl>
            <Input {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
    <Button type="submit">Submit</Button>
  </form>
</Form>
```

**2. 알림**
```tsx
// Ant Design
import { message } from 'antd'

message.success('Success!')

// shadcn/ui
import { useToast } from '@/components/ui/use-toast'

const { toast } = useToast()

toast({
  title: "Success!",
  description: "Operation completed.",
})
```

## Bootstrap에서 옮기기

### 컴포넌트 대응표

| Bootstrap | shadcn/ui | 비고 |
|-----------|-----------|-------|
| btn | Button | 변형(variant)이 비슷함 |
| form-control | Input | 비슷함 |
| card | Card | 구조가 매우 비슷함 |
| modal | Dialog | API가 다름 |
| dropdown | Dropdown Menu | 개념이 비슷함 |
| nav/navbar | Navigation Menu | 다름 |
| alert | Alert | 비슷함 |
| badge | Badge | 비슷함 |
| table | Table | TanStack Table과 함께 사용 |

### 주요 차이점

**1. 클래스 기반 vs 컴포넌트 기반**
```tsx
// Bootstrap
<button className="btn btn-primary btn-lg">
  Click me
</button>

// shadcn/ui
<Button variant="default" size="lg">
  Click me
</Button>
```

**2. 카드**
```html
<!-- Bootstrap -->
<div class="card">
  <div class="card-header">Title</div>
  <div class="card-body">Content</div>
  <div class="card-footer">Footer</div>
</div>

<!-- shadcn/ui -->
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>Footer</CardFooter>
</Card>
```

## 마이그레이션 체크리스트

### 마이그레이션 전

- [ ] 현재 컴포넌트 사용 현황 점검
- [ ] 테스트 브랜치에 shadcn/ui 설정
- [ ] 컴포넌트 대응표 문서 작성
- [ ] 마이그레이션 순서 계획 (단순한 컴포넌트부터 시작)
- [ ] Tailwind CSS 올바르게 설정
- [ ] 경로 별칭(path alias) 구성

### 마이그레이션 중

- [ ] 필요한 shadcn/ui 컴포넌트를 그때그때 설치
- [ ] 컴포넌트를 점진적으로 교체
- [ ] 스타일을 Tailwind 클래스로 전환
- [ ] 마이그레이션 후 페이지/기능별로 테스트
- [ ] 새 컴포넌트에 맞게 테스트 코드 수정
- [ ] 폼 유효성 검사 처리 (react-hook-form + zod로 전환)
- [ ] 테마/색상 변수 이전

### 마이그레이션 후

- [ ] 기존 UI 라이브러리 의존성 제거
- [ ] 사용하지 않는 import 정리
- [ ] 번들 크기 최적화
- [ ] 문서 업데이트
- [ ] 디자인 시스템 검토 및 업데이트
- [ ] 새 컴포넌트에 대한 팀 교육

## 자주 하는 실수

### 1. Tailwind를 제대로 설정하지 않음

shadcn/ui는 Tailwind가 필수입니다. 다음을 확인하세요.
- `tailwind.config.js`에 올바른 content 경로가 포함되어 있는지
- `globals.css`에 CSS 변수가 정의되어 있는지
- Tailwind 플러그인(예: `tailwindcss-animate`)이 설치되어 있는지

### 2. 경로 별칭 설정을 잊음

컴포넌트는 `@/` 형태의 import를 사용합니다. 다음을 구성하세요.
- `tsconfig.json`의 경로 별칭
- 런타임 경로 해석을 위한 Vite/Next.js 설정

### 3. 기존 라이브러리와 똑같이 만들려고 함

shadcn/ui를 기존 라이브러리처럼 억지로 동작시키지 마세요. 새로운 패턴을 받아들이세요.
- 설정(configuration)보다 조합(composition)을 활용합니다
- Tailwind 유틸리티를 적극 활용합니다
- 커스텀 요구사항은 래퍼 컴포넌트를 만들어 해결합니다

### 4. 폼 라이브러리를 사용하지 않음

shadcn/ui의 폼 컴포넌트는 기본 기능만 제공합니다. 복잡한 폼에는 다음을 사용하세요.
- 폼 상태 관리: `react-hook-form`
- 유효성 검사: `zod`
- 통합: shadcn의 `Form` 컴포넌트

### 5. 접근성을 소홀히 함

shadcn/ui는 기본적으로 접근성을 갖추고 있지만, 커스텀 수정으로 이를 해칠 수 있습니다. 다음으로 테스트하세요.
- 키보드 내비게이션
- 스크린 리더
- ARIA 속성 검증

## 도움 받기

- **Discord**: [shadcn/ui Discord](https://discord.com/invite/vNvTqVaWm6)
- **GitHub Discussions**: [shadcn/ui Discussions](https://github.com/shadcn-ui/ui/discussions)
- **공식 문서**: [ui.shadcn.com](https://ui.shadcn.com)

## 다음 단계

마이그레이션을 마쳤다면:
1. [커스터마이징 가이드](./customization-guide.md)를 살펴봅니다
2. [컴포넌트 카탈로그](./component-catalog.md)를 둘러봅니다
3. [예제](../examples/)를 확인합니다
4. shadcn/ui 위에 자체 컴포넌트 라이브러리를 구축하는 것을 고려합니다
