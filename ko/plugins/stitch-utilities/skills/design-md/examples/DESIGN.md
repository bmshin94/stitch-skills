# Design System: Furniture Collections List
**Project ID:** 13534454087919359824

## 1. Visual Theme & Atmosphere (시각 테마 & 분위기)

Furniture Collections List는 스칸디나비아 디자인의 깨끗한 단순함과 고급 에디토리얼 지면의 세련된 시각 언어를 결합한 **세련되고 미니멀한 안식처(sophisticated, minimalist sanctuary)**를 구현합니다. 인터페이스는 **넓고 고요하게(spacious and tranquil)** 느껴지며, 무엇보다 여유 있는 공간과 시각적 명료함을 우선합니다. 디자인 철학은 갤러리 같고 사진 중심이어서, 가구 하나하나가 독립된 예술 작품처럼 시선을 끌 수 있게 합니다.

전체적인 분위기는 **가볍지만 안정감 있게(airy yet grounded)**, 동경을 불러일으키면서도 친근하고 편안한 미감을 만듭니다. 인터페이스는 **절제된 면에서는 실용적(utilitarian in its restraint)**이지만 표현은 우아하며, 모든 요소가 분명한 목적을 지니면서도 시각적 세련미를 유지합니다. 고객이 시각적으로 압도당하지 않고 여유롭게 둘러볼 수 있는, 고급 가구 쇼룸의 차분한 분위기를 떠올리게 합니다.

**핵심 특징:**
- 요소 사이에 넉넉한 숨 쉴 공간을 만드는 넓은 여백
- 구조화된 콘텐츠 블록으로 이루어진 깔끔하고 건축적인 그리드 시스템
- UI 간섭을 최소화한 사진 중심 구성
- 소리치지 않고 자연스럽게 시선을 이끄는 아주 은은한 시각 위계
- 세련되고 절제된 인터랙티브 요소
- 전문적이면서도 친근한 에디토리얼 톤

## 2. Color Palette & Roles (색상 팔레트 & 역할)

### 기본 바탕
- **Warm Barely-There Cream** (#FCFAFA) – 기본 배경색. 순백보다 더 편안하게 느껴지는, 거의 알아채기 힘든 따뜻함을 더해 전체 경험의 차분한 캔버스 역할을 합니다.
- **Crisp Very Light Gray** (#F5F5F5) – 카드 배경과 콘텐츠 영역에 쓰는 보조 표면색. 가볍고 산뜻한 느낌을 유지하면서 은근하게 영역을 구분합니다.

### 강조 & 인터랙션
- **Deep Muted Teal-Navy** (#294056) – 팔레트에서 유일하게 선명한 강조색. 주요 CTA 버튼(예: "Shop Now", "View all products"), 활성 내비게이션 링크, 선택된 필터 상태, 은은한 인터랙션 하이라이트에만 사용합니다. 차분한 중립색 바탕을 해치지 않으면서 시선이 모이는 지점을 만드는 세련된 기준색입니다.

### 타이포그래피 & 텍스트 위계
- **Charcoal Near-Black** (#2C2C2C) – 제목과 상품명에 쓰는 기본 텍스트 색. 순수한 검정보다 부드럽고 세련되면서도 읽기 좋은 강한 대비를 제공합니다.
- **Soft Warm Gray** (#6B6B6B) – 본문, 상품 설명, 보조 메타데이터에 쓰는 보조 텍스트 색. 거친 대비 없이 분명한 타이포그래피 위계를 만듭니다.
- **Ultra-Soft Silver Gray** (#E0E0E0) – 테두리, 구분선, 은은한 구조 요소에 쓰는 3차 색상. 거의 느껴지지 않을 만큼 부드럽게 영역을 나눕니다.

### 기능 상태 (시스템 피드백 전용)
- **Success Moss** (#10B981) – 재고 있음, 확인 상태, 긍정적 표시
- **Alert Terracotta** (#EF4444) – 재고 부족 경고, 오류 상태, 중요 알림
- **Informational Slate** (#64748B) – 중립적인 시스템 메시지, 안내용 강조 영역

## 3. Typography Rules (타이포그래피 규칙)

**기본 폰트 패밀리:** Manrope  
**성격:** 은은한 휴머니스트 감성을 지닌 모던한 기하학적 산세리프. 살짝 둥근 글자 형태가 현대적이면서도 친근하게 느껴집니다.

### 위계 & 굵기
- **디스플레이 제목 (H1):** Semi-bold(600), 우아함을 위한 넉넉한 자간(0.02em), 2.75~3.5rem 크기. 히어로 섹션과 주요 페이지 제목에만 절제해서 사용합니다.
- **섹션 제목 (H2):** Semi-bold(600), 은은한 자간(0.01em), 2~2.5rem 크기. 콘텐츠 구역과 추천 컬렉션을 분명하게 구분합니다.
- **하위 섹션 제목 (H3):** Medium(500), 기본 자간, 1.5~1.75rem 크기. 상품명과 카테고리 라벨에 사용합니다.
- **본문:** Regular(400), 여유 있는 행간(1.7), 1rem 크기. 설명과 보조 콘텐츠는 편안한 가독성을 우선합니다.
- **작은 텍스트/메타:** Regular(400), 약간 좁은 행간(1.5), 0.875rem 크기. 가격, 재고, 메타데이터는 읽기 쉽되 시각적으로 한발 물러서 있습니다.
- **CTA 버튼:** Medium(500), 은은한 자간(0.01em), 1rem 크기. 시각적으로 공격적이지 않으면서 균형 잡힌 존재감을 가집니다.

### 간격 원칙
- 제목은 세련된 우아함을 위해 자간을 살짝 넓힙니다
- 본문은 편하게 읽히도록 넉넉한 행간(1.7)을 유지합니다
- 관련된 텍스트 블록 사이에 2~3rem의 일관된 수직 리듬을 둡니다
- 주요 섹션 사이에는 큰 여백(4~6rem)을 두어 넓은 공간감을 강조합니다

## 4. Component Stylings (컴포넌트 스타일)

### 버튼
- **모양:** 살짝 둥근 모서리(8px/0.5rem radius) — 장난스럽거나 유치해 보이지 않으면서 친근하고 모던한 느낌
- **주요 CTA:** Deep Muted Teal-Navy(#294056) 배경에 순백 텍스트, 편안한 패딩(세로 0.875rem, 가로 2rem)
- **호버 상태:** 더 짙은 네이비로 은은하게 어두워지며, 250ms ease-in-out으로 부드럽게 전환
- **포커스 상태:** 키보드 내비게이션 접근성을 위해 기본 색상으로 부드러운 외곽 글로우 표시
- **보조 CTA (필요 시):** Deep Muted Teal-Navy 테두리에 투명 배경인 아웃라인 스타일. 호버 시 아주 옅은 틸 색조로 채워짐

### 카드 & 상품 컨테이너
- **모서리 스타일:** 부드럽고 세련된 가장자리를 만드는 완만하게 둥근 모서리(12px/0.75rem radius)
- **배경:** 레이어 구분이 필요한 정도에 따라 Warm Barely-There Cream과 Crisp Very Light Gray를 번갈아 사용
- **그림자 전략:** 기본은 평평(flat). 호버 시 아주 은은하게 퍼지는 그림자(`0 2px 8px rgba(0,0,0,0.06)`)가 나타나 미묘한 깊이감을 만듦
- **테두리:** 그림자가 없을 때 섬세하게 윤곽을 잡기 위한 Ultra-Soft Silver Gray 헤어라인 테두리(1px, 선택 사항)
- **내부 패딩:** 콘텐츠에 편안한 여유를 주는 넉넉한 2~2.5rem
- **이미지 처리:** 카드 상단에 여백 없이 꽉 채움(full-bleed). 정사각형 또는 4:3 비율로 가장자리까지 매끄럽게 표시

### 내비게이션
- **스타일:** 메뉴 항목 사이에 넉넉한 간격(2~3rem)을 둔 깔끔한 가로 레이아웃
- **타이포그래피:** Medium(500), 은은한 대문자, 세련미를 위해 넓힌 자간(0.06em)
- **기본 상태:** Charcoal Near-Black 텍스트
- **활성/호버 상태:** 200ms 동안 Deep Muted Teal-Navy로 부드럽게 색 전환
- **활성 표시:** 현재 섹션 아래에 Deep Muted Teal-Navy 색의 얇은 밑줄(2px)
- **모바일:** 슬라이딩 드로어가 있는 깔끔한 햄버거 메뉴로 전환

### 입력 필드 & 폼
- **선 스타일:** Soft Warm Gray 색의 세련된 1px 테두리
- **배경:** Warm Barely-There Cream이며, 포커스 시 Crisp Very Light Gray로 전환
- **모서리 스타일:** 시각적 일관성을 위해 버튼과 같은 둥글기(8px/0.5rem)
- **포커스 상태:** 테두리 색이 Deep Muted Teal-Navy로 바뀌고 은은한 외곽 글로우 표시
- **패딩:** 터치하기 편하도록 세로 0.875rem, 가로 1.25rem
- **플레이스홀더 텍스트:** 우아하고 눈에 거슬리지 않는 Ultra-Soft Silver Gray

### 상품 카드 (전용 패턴)
- **이미지 영역:** 카드 너비를 가득 채우는 정사각형(1:1) 또는 가로형(4:3) 비율
- **콘텐츠 구성:** 상품명(H3), 짧은 설명, 소재/마감, 가격 순서
- **가격 표시:** Charcoal Near-Black 색에 Semi-bold(600)로 강조
- **호버 동작:** 그림자가 진해지면서 살짝 떠오르는 효과(translateY -4px)
- **간격:** 이미지 아래에 1.5rem의 일관된 내부 패딩

## 5. Layout Principles (레이아웃 원칙)

### 그리드 & 구조
- **최대 콘텐츠 너비:** 큰 화면에서 최적의 가독성과 시각적 균형을 위해 1440px
- **그리드 시스템:** 유동적인 거터(모바일 24px, 데스크톱 32px)를 가진 반응형 12열 그리드
- **상품 그리드:** 대형 데스크톱 4열, 데스크톱 3열, 태블릿 2열, 모바일 1열
- **브레이크포인트:** 
  - 모바일: <768px
  - 태블릿: 768-1024px  
  - 데스크톱: 1024-1440px
  - 대형 데스크톱: >1440px

### 여백 전략 (이 디자인의 핵심)
- **기본 단위:** 미세 간격은 8px, 컴포넌트 간격은 16px
- **수직 리듬:** 관련 요소 사이에 2rem(32px)의 일관된 기본 단위
- **섹션 여백:** 주요 섹션 사이에 넉넉한 5~8rem(80-128px)을 두어 극적인 여유 공간을 만듦
- **가장자리 패딩:** 편안한 프레이밍을 위해 모바일 1.5rem(24px), 태블릿/데스크톱 3rem(48px)
- **히어로 섹션:** 인상적인 연출을 위해 위아래 패딩을 아주 넉넉하게(8~12rem)

### 정렬 & 시각적 균형
- **텍스트 정렬:** 본문과 내비게이션은 왼쪽 정렬(최적의 가독성), 히어로 제목과 추천 콘텐츠는 가운데 정렬
- **이미지 대 텍스트 비율:** 이미지 비중을 크게(70:30) 두어 사진 중심 철학을 강화
- **비대칭 균형:** 큰 히어로 이미지와 작고 정제된 텍스트 블록이 서로 균형을 이룸
- **시각적 무게 배분:** 여백을 전략적으로 활용해 대표 상품과 주요 CTA로 시선을 끌어모음
- **읽기 흐름:** 의도된 초점이 있는, 위에서 아래로·왼쪽에서 오른쪽으로 흐르는 명확한 패턴

### 반응형 동작 & 터치
- **모바일 우선 기반:** 핵심 경험을 가장 작은 화면부터 먼저 설계하고 완성
- **점진적 향상:** 더 큰 브레이크포인트에서 열, 이미지, 디테일을 자연스럽게 추가
- **터치 영역:** 모든 인터랙티브 요소는 최소 44x44px(WCAG AAA 준수)
- **이미지 최적화:** 브레이크포인트별로 적절한 해상도의 반응형 이미지, 성능을 위한 지연 로딩(lazy-loading)
- **축소 전략:** 내비게이션은 햄버거 메뉴로 접히고, 그리드 열 수가 줄고, 패딩은 비례해서 줄어듦

## 6. Design System Notes for Stitch Generation (Stitch 생성용 디자인 시스템 메모)

이 프로젝트의 새 화면을 Stitch로 만들 때는 다음 지침을 참고하세요. 따옴표 안의 표현은 Stitch 프롬프트에 그대로 넣을 문구이므로 영어로 유지합니다.

### 사용할 표현
- **분위기:** "Sophisticated minimalist sanctuary with gallery-like spaciousness"
- **버튼 모양:** "Subtly rounded corners"("rounded-md"나 "8px"가 아님)
- **그림자:** "Whisper-soft diffused shadows on hover"("shadow-sm"이 아님)
- **간격:** "Generous breathing room", "expansive whitespace"

### 색상 참조
항상 묘사적인 이름과 hex 코드를 함께 사용합니다.
- 주요 CTA: "Deep Muted Teal-Navy (#294056)"
- 배경: "Warm Barely-There Cream (#FCFAFA)" 또는 "Crisp Very Light Gray (#F5F5F5)"
- 텍스트: "Charcoal Near-Black (#2C2C2C)" 또는 "Soft Warm Gray (#6B6B6B)"

### 컴포넌트 프롬프트
- "Create a product card with gently rounded corners, full-bleed square product image, and whisper-soft shadow on hover"
- "Design a primary call-to-action button in Deep Muted Teal-Navy (#294056) with subtle rounded corners and comfortable padding"
- "Add a navigation bar with generous spacing between items, using medium-weight Manrope with subtle uppercase and expanded letter-spacing"

### 점진적 반복
기존 화면을 다듬을 때는 다음을 지킵니다.
1. 한 번에 컴포넌트 하나에만 집중합니다(예: "Update the product grid cards")
2. 무엇을 바꿀지 구체적으로 적습니다(예: "Increase the internal padding of product cards from 1.5rem to 2rem")
3. 이 디자인 시스템의 표현을 일관되게 참조합니다
