# shadcn/ui 컴포넌트 카탈로그

사용 가능한 모든 shadcn/ui 컴포넌트를 카테고리별로 정리한 전체 레퍼런스입니다.

> **참고**: 이 카탈로그의 의존성 목록은 **Radix UI** 기준입니다. **Base UI**를 사용한다면 `add` 명령이 올바른 의존성을 자동으로 처리합니다.

## 레이아웃 컴포넌트

### Accordion
접었다 펼 수 있는 콘텐츠 섹션입니다.
```bash
npx shadcn@latest add accordion
```
**사용 사례**: FAQ, 설정 패널, 내비게이션 메뉴
**주요 props**: `type` (single/multiple), `collapsible`
**의존성**: @radix-ui/react-accordion

### Card
관련 콘텐츠를 묶어 주는 컨테이너입니다.
```bash
npx shadcn@latest add card
```
**하위 컴포넌트**: CardHeader, CardTitle, CardDescription, CardContent, CardFooter
**사용 사례**: 상품 카드, 프로필 카드, 대시보드 위젯
**의존성**: 없음

### Separator
콘텐츠 섹션 사이의 시각적 구분선입니다.
```bash
npx shadcn@latest add separator
```
**Props**: `orientation` (horizontal/vertical), `decorative`
**의존성**: @radix-ui/react-separator

### Tabs
콘텐츠를 여러 패널로 나누고 한 번에 하나씩 보여 줍니다.
```bash
npx shadcn@latest add tabs
```
**하위 컴포넌트**: TabsList, TabsTrigger, TabsContent
**사용 사례**: 설정 페이지, 대시보드, 다단계 폼
**의존성**: @radix-ui/react-tabs

### Collapsible
부드러운 애니메이션으로 콘텐츠를 보이거나 숨깁니다.
```bash
npx shadcn@latest add collapsible
```
**Props**: `open`, `onOpenChange`, `disabled`
**의존성**: @radix-ui/react-collapsible

## 폼 컴포넌트

### Button
변형(variant)과 크기를 지원하는 클릭 가능한 버튼입니다.
```bash
npx shadcn@latest add button
```
**변형**: default, destructive, outline, secondary, ghost, link
**크기**: default, sm, lg, icon
**의존성**: @radix-ui/react-slot

### Input
텍스트 입력 필드입니다.
```bash
npx shadcn@latest add input
```
**타입**: text, email, password, number, tel, url
**사용 사례**: 폼, 검색창, 필터
**의존성**: 없음

### Label
폼 필드를 위한 접근성 있는 레이블입니다.
```bash
npx shadcn@latest add label
```
**함께 사용**: 접근성을 위해 모든 폼 입력 요소와 함께 사용
**의존성**: @radix-ui/react-label

### Textarea
여러 줄 텍스트 입력 필드입니다.
```bash
npx shadcn@latest add textarea
```
**Props**: `rows`, `cols`, `resize` (className으로 지정)
**의존성**: 없음

### Checkbox
켜기/끄기 두 가지 상태를 전환하는 컨트롤입니다.
```bash
npx shadcn@latest add checkbox
```
**Props**: `checked`, `onCheckedChange`, `disabled`
**의존성**: @radix-ui/react-checkbox

### Radio Group
여러 옵션 중 하나를 선택합니다.
```bash
npx shadcn@latest add radio-group
```
**하위 컴포넌트**: RadioGroupItem
**의존성**: @radix-ui/react-radio-group

### Select
드롭다운 선택 컨트롤입니다.
```bash
npx shadcn@latest add select
```
**하위 컴포넌트**: SelectTrigger, SelectContent, SelectItem, SelectValue
**사용 사례**: 국가 선택, 카테고리 필터
**의존성**: @radix-ui/react-select

### Switch
시각적 피드백이 있는 켜기/끄기 토글입니다.
```bash
npx shadcn@latest add switch
```
**Props**: `checked`, `onCheckedChange`, `disabled`
**사용 사례**: 설정 토글, 기능 플래그
**의존성**: @radix-ui/react-switch

### Slider
범위 안에서 값을 선택합니다.
```bash
npx shadcn@latest add slider
```
**Props**: `min`, `max`, `step`, `value`, `onValueChange`
**사용 사례**: 볼륨 조절, 필터, 설정
**의존성**: @radix-ui/react-slider

### Form
유효성 검사를 포함한 종합 폼 컴포넌트입니다.
```bash
npx shadcn@latest add form
```
**하위 컴포넌트**: FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage
**함께 쓰면 좋은 것**: react-hook-form, zod
**의존성**: @radix-ui/react-label, @radix-ui/react-slot

## 데이터 표시

### Table
구조화된 데이터를 행과 열로 표시합니다.
```bash
npx shadcn@latest add table
```
**하위 컴포넌트**: TableHeader, TableBody, TableHead, TableRow, TableCell, TableFooter, TableCaption
**함께 쓰면 좋은 것**: @tanstack/react-table
**의존성**: 없음

### Badge
상태나 카테고리를 강조해 표시합니다.
```bash
npx shadcn@latest add badge
```
**변형**: default, secondary, destructive, outline
**사용 사례**: 상태 표시, 태그, 알림
**의존성**: 없음

### Avatar
대체 이미지(fallback)를 지원하는 사용자 프로필 이미지입니다.
```bash
npx shadcn@latest add avatar
```
**하위 컴포넌트**: AvatarImage, AvatarFallback
**의존성**: @radix-ui/react-avatar

### Progress
작업 진행률을 시각적으로 보여 줍니다.
```bash
npx shadcn@latest add progress
```
**Props**: `value` (0-100)
**의존성**: @radix-ui/react-progress

### Skeleton
애니메이션이 적용된 로딩 플레이스홀더입니다.
```bash
npx shadcn@latest add skeleton
```
**사용 사례**: 콘텐츠 로딩 상태
**의존성**: 없음

### Calendar
날짜 선택 인터페이스입니다.
```bash
npx shadcn@latest add calendar
```
**Props**: `mode` (single/multiple/range), `selected`, `onSelect`
**의존성**: react-day-picker

## 오버레이 컴포넌트

### Dialog
모달 다이얼로그 오버레이입니다.
```bash
npx shadcn@latest add dialog
```
**하위 컴포넌트**: DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription
**사용 사례**: 확인 창, 폼, 상세 보기
**의존성**: @radix-ui/react-dialog

### Sheet
화면 가장자리에서 밀려 나오는 사이드 패널입니다.
```bash
npx shadcn@latest add sheet
```
**방향**: top, right, bottom, left
**하위 컴포넌트**: SheetTrigger, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription
**사용 사례**: 내비게이션 메뉴, 필터, 설정
**의존성**: @radix-ui/react-dialog

### Popover
떠 있는 형태의 콘텐츠 컨테이너입니다.
```bash
npx shadcn@latest add popover
```
**하위 컴포넌트**: PopoverTrigger, PopoverContent
**사용 사례**: 액션이 포함된 툴팁, 미니 폼
**의존성**: @radix-ui/react-popover

### Tooltip
마우스를 올렸을 때 맥락 정보를 보여 줍니다.
```bash
npx shadcn@latest add tooltip
```
**하위 컴포넌트**: TooltipProvider, TooltipTrigger, TooltipContent
**Props**: `side`, `sideOffset`, `delayDuration`
**의존성**: @radix-ui/react-tooltip

### Dropdown Menu
액션을 담은 컨텍스트 메뉴입니다.
```bash
npx shadcn@latest add dropdown-menu
```
**하위 컴포넌트**: DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuSeparator, DropdownMenuLabel
**사용 사례**: 액션 메뉴, 설정
**의존성**: @radix-ui/react-dropdown-menu

### Context Menu
마우스 오른쪽 클릭 메뉴입니다.
```bash
npx shadcn@latest add context-menu
```
**하위 컴포넌트**: DropdownMenu와 비슷함
**사용 사례**: 오른쪽 클릭 액션, 고급 UI
**의존성**: @radix-ui/react-context-menu

### Menubar
가로형 메뉴 바입니다.
```bash
npx shadcn@latest add menubar
```
**하위 컴포넌트**: MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem
**사용 사례**: 애플리케이션 메뉴(File, Edit, View)
**의존성**: @radix-ui/react-menubar

### Alert Dialog
중요한 확인을 받기 위한 모달 다이얼로그입니다.
```bash
npx shadcn@latest add alert-dialog
```
**하위 컴포넌트**: AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel
**사용 사례**: 삭제 확인, 되돌릴 수 없는 작업
**의존성**: @radix-ui/react-alert-dialog

### Hover Card
마우스를 올리면 나타나는 콘텐츠 카드입니다.
```bash
npx shadcn@latest add hover-card
```
**하위 컴포넌트**: HoverCardTrigger, HoverCardContent
**사용 사례**: 사용자 미리보기, 상세 정보
**의존성**: @radix-ui/react-hover-card

## 내비게이션

### Navigation Menu
드롭다운을 지원하는 접근성 있는 내비게이션입니다.
```bash
npx shadcn@latest add navigation-menu
```
**하위 컴포넌트**: NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink
**사용 사례**: 사이트 메인 내비게이션
**의존성**: @radix-ui/react-navigation-menu

### Breadcrumb
계층 구조에서 현재 페이지 위치를 보여 줍니다.
```bash
npx shadcn@latest add breadcrumb
```
**하위 컴포넌트**: BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator
**사용 사례**: 다단계 내비게이션
**의존성**: 없음

### Pagination
여러 페이지로 나뉜 콘텐츠를 탐색합니다.
```bash
npx shadcn@latest add pagination
```
**하위 컴포넌트**: PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis
**의존성**: 없음

## 피드백 컴포넌트

### Alert
중요한 메시지를 표시합니다.
```bash
npx shadcn@latest add alert
```
**변형**: default, destructive
**하위 컴포넌트**: AlertTitle, AlertDescription
**사용 사례**: 오류 메시지, 경고, 안내
**의존성**: 없음

### Toast
잠깐 나타났다 사라지는 알림 메시지입니다.
```bash
npx shadcn@latest add toast
```
**Props**: `title`, `description`, `action`, `variant`
**사용법**: `useToast()` 훅으로 호출
**의존성**: @radix-ui/react-toast

### Sonner
토스트의 대안 구현체입니다.
```bash
npx shadcn@latest add sonner
```
**이럴 때 더 적합**: 풍부한 알림, 여러 개의 토스트 동시 표시
**의존성**: sonner

## 커맨드 & 검색

### Command
검색과 키보드 내비게이션을 지원하는 커맨드 팔레트입니다.
```bash
npx shadcn@latest add command
```
**하위 컴포넌트**: CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandSeparator
**사용 사례**: 커맨드 팔레트, 검색 인터페이스
**의존성**: cmdk

### Combobox
검색 가능한 선택 드롭다운입니다.
```bash
npx shadcn@latest add combobox
```
**사용 사례**: 자동 완성, 국가 선택
**의존성**: cmdk (command를 통해)

## 유틸리티 컴포넌트

### Aspect Ratio
가로세로 비율을 일정하게 유지합니다.
```bash
npx shadcn@latest add aspect-ratio
```
**Props**: `ratio` (예: 16/9, 4/3)
**의존성**: @radix-ui/react-aspect-ratio

### Scroll Area
스크롤바 스타일을 커스터마이징합니다.
```bash
npx shadcn@latest add scroll-area
```
**사용 사례**: 커스텀 스크롤 영역
**의존성**: @radix-ui/react-scroll-area

### Resizable
크기를 조절할 수 있는 패널 레이아웃입니다.
```bash
npx shadcn@latest add resizable
```
**하위 컴포넌트**: ResizablePanelGroup, ResizablePanel, ResizableHandle
**사용 사례**: 분할 화면, 조절 가능한 레이아웃
**의존성**: react-resizable-panels

## 날짜 & 시간

### Date Picker
캘린더 팝업으로 날짜를 선택합니다.
```bash
npx shadcn@latest add date-picker
```
**변형**: 단일 날짜, 날짜 범위
**의존성**: react-day-picker, date-fns

## 고급 컴포넌트

### Carousel
슬라이드쇼 컴포넌트입니다.
```bash
npx shadcn@latest add carousel
```
**하위 컴포넌트**: CarouselContent, CarouselItem, CarouselPrevious, CarouselNext
**의존성**: embla-carousel-react

### Drawer
모바일 인터페이스용 하단 서랍(drawer)입니다.
```bash
npx shadcn@latest add drawer
```
**이럴 때 적합**: 모바일 우선 디자인
**의존성**: vaul

## 컴포넌트 조합 패턴

### 폼 + 유효성 검사 패턴
```bash
npx shadcn@latest add form input label button
npm install react-hook-form zod @hookform/resolvers
```

### 데이터 테이블 패턴
```bash
npx shadcn@latest add table button dropdown-menu
npm install @tanstack/react-table
```

### 대시보드 레이아웃 패턴
```bash
npx shadcn@latest add card tabs badge avatar
```

### 인증 패턴
```bash
npx shadcn@latest add card input label button tabs
```

## 빠른 참조

| 컴포넌트 | 카테고리 | 복잡도 | 의존성 |
|-----------|----------|------------|--------------|
| Button | 폼 | 단순 | radix-slot |
| Input | 폼 | 단순 | 없음 |
| Card | 레이아웃 | 단순 | 없음 |
| Dialog | 오버레이 | 보통 | radix-dialog |
| Table | 데이터 | 단순 | 없음 |
| Form | 폼 | 복잡 | radix-label/slot |
| Command | 검색 | 복잡 | cmdk |
| Calendar | 날짜 | 보통 | react-day-picker |

## 설치 바로가기

자주 쓰는 컴포넌트 묶음입니다.

```bash
# 필수 폼 컴포넌트
npx shadcn@latest add form input label button select checkbox

# 데이터 표시
npx shadcn@latest add table badge avatar progress skeleton

# 오버레이/모달 컴포넌트
npx shadcn@latest add dialog sheet popover tooltip alert-dialog

# 내비게이션
npx shadcn@latest add navigation-menu breadcrumb pagination

# 레이아웃
npx shadcn@latest add card accordion tabs separator
```

## 컴포넌트 업데이트

컴포넌트를 최신 버전으로 업데이트하려면 다음을 실행합니다.

```bash
# 컴포넌트 다시 추가 (덮어쓸지 물어봄)
npx shadcn@latest add button

# 또는 diff 명령으로 변경 사항 확인
npx shadcn@latest diff button
```

## 더 읽어 보기

- [공식 컴포넌트 문서](https://ui.shadcn.com/docs/components)
- [컴포넌트 예제](https://ui.shadcn.com/examples)
- [Radix UI Primitives](https://www.radix-ui.com/primitives)
