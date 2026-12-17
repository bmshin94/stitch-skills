---
name: Alpine Peak
colors:
  surface: '#fcf8fa'
  surface-dim: '#dcd9db'
  surface-bright: '#fcf8fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f5'
  surface-container: '#f0edef'
  surface-container-high: '#eae7e9'
  surface-container-highest: '#e4e2e4'
  on-surface: '#1b1b1d'
  on-surface-variant: '#45464d'
  inverse-surface: '#303032'
  inverse-on-surface: '#f3f0f2'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#5c5f61'
  on-secondary: '#ffffff'
  secondary-container: '#e0e3e5'
  on-secondary-container: '#626567'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#161c22'
  on-tertiary-container: '#7e848c'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#e0e3e5'
  secondary-fixed-dim: '#c4c7c9'
  on-secondary-fixed: '#191c1e'
  on-secondary-fixed-variant: '#444749'
  tertiary-fixed: '#dde3eb'
  tertiary-fixed-dim: '#c1c7cf'
  on-tertiary-fixed: '#161c22'
  on-tertiary-fixed-variant: '#41474e'
  background: '#fcf8fa'
  on-background: '#1b1b1d'
  surface-variant: '#e4e2e4'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  body-base:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: '0'
  body-bold:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: '0'
  label-caps:
    fontFamily: Lexend
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
  stat-lg:
    fontFamily: Lexend
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 16px
  margin-mobile: 20px
  margin-desktop: 40px
---

## Brand & Style

브랜드 성격은 고성능, 세련됨, 신뢰성입니다. 혹독한 환경에서도 명확함과 정밀함을
요구하는 현대 스키어를 위해 설계되었습니다. 시각 언어는 산봉우리의 수정 같은
아름다움을 떠올리게 하면서도, 야외 내비게이션에 필요한 견고한 실용성을 우선합니다.

이 디자인 시스템은 **글래스모피즘(Glassmorphism)**을 활용해 얼음과 다져진 눈의
질감을 닮은 "얼어붙은" 미감을 만듭니다. 여기에 **고대비(High-Contrast)** 철학을
더해, 슬로프 상태나 기상 경보 같은 핵심 정보가 강렬한 산악 햇빛 아래에서도,
눈보라로 시야가 나쁜 상황에서도 또렷하게 읽히도록 합니다.

## Colors

팔레트의 중심은 **Deep Peak Blue**입니다. 짙은 네이비로, 흰색 텍스트와 지도에
안정적인 대비를 제공합니다. **Powder White**는 기본 캔버스 역할을 하며,
인터페이스가 산뜻하고 차갑게 느껴지도록 합니다.

**Safety Orange**는 주요 행동 유도(CTA), 위험 경고, 긴급 슬로프 폐쇄에만 엄격하게
사용해 시선이 즉시 향하도록 합니다. **Electric Blue**(정보 상태)는 날씨 업데이트와
일반적인 인터랙션에 쓰입니다. 슬로프 난이도에는 업계 표준 색상(초록, 파랑, 검정)을
사용하되, 흰 배경 위에서 돋보이도록 채도를 높여 표현합니다.

## Typography

타이포그래피 체계는 핵심 기능 텍스트와 본문에 **Inter**를 사용합니다. x-height가
뛰어나고 작은 크기에서도 가독성이 좋기 때문입니다. 레이블과 통계 수치에는
**Lexend**를 도입했습니다. 읽기 쉬우면서도 역동적인 이 서체의 성격은 속도나
고도 하강 같은 스키 데이터의 "활동적인" 특성과 잘 어울립니다.

야외의 눈부심에 대응하기 위해 폰트 굵기는 일반적인 웹 애플리케이션보다 대체로
두껍게 설정합니다. 디스플레이 스타일은 좁은 자간과 굵은 웨이트로 강인한 인상을
줍니다. 레이블은 항상 배경 대비가 높은 색상을 사용합니다.

## Layout & Spacing

이 디자인 시스템은 넉넉한 안전 영역을 둔 **플루이드 그리드(Fluid Grid)** 모델을
사용합니다. 요소 간격은 엄격한 4px/8px 기준 리듬을 따라 절제되고 전문적인 인상을
유지합니다.

장갑을 낀 사용자를 위해 터치 영역은 의도적으로 크게(최소 48x48px) 잡았습니다.
카드와 컨테이너 내부 padding은 넉넉하게(`lg` 또는 `xl`) 유지해, 복잡한 슬로프
데이터를 보여 줄 때도 인터페이스가 어수선해 보이지 않게 합니다.

## Elevation & Depth

깊이감은 전통적인 무거운 그림자 대신 **글래스모피즘**과 backdrop 필터로
표현합니다. 표면은 투명도에 따라 위계를 가집니다.

1.  **기본 레이어:** 불투명한 'Powder White' 또는 'Deep Peak Blue'.
2.  **중간 레이어(카드/모달):** 불투명도 70%의 흰색에 20px backdrop blur와
    얇은 1px 'Ice' 테두리(불투명도 40%의 흰색)를 적용합니다.
3.  **최상위 레이어(플로팅 액션):** 불투명도 90%에 은은한 4px 앰비언트 그림자를
    더해, 흐려진 배경과 요소를 분리합니다.

이렇게 "겹겹이 쌓인 얼음" 효과를 만들어 시각적 명료함을 유지하면서도 UI에
프리미엄하고 현대적인 느낌을 줍니다.

## Shapes

형태 언어는 현대적이고 유기적인 **둥근 모서리**로 정의됩니다. 이는 고대비 색상
팔레트를 부드럽게 다듬고, 앱을 친근하게 느끼게 합니다.

버튼과 칩 같은 인터랙티브 요소는 `rounded-lg`(1rem) 또는 `rounded-xl`(1.5rem)을
사용해 손에 잡힐 듯한 "조약돌" 느낌을 줍니다. 지도 오버레이 같은 큰 컨테이너는
1rem 모서리를 쓰고, 슬로프 난이도를 나타내는 작은 상태 표시는 즉시 알아볼 수 있도록
알약(pill) 모양을 쓸 수 있습니다.

## Components

### Buttons

기본 버튼은 'Safety Orange' 또는 'Deep Peak Blue' 단색 채우기에 흰색 텍스트를
사용합니다. 보조 액션에는 고대비 외곽선을 사용합니다. 장갑 낀 손으로도 쓸 수 있도록
모든 버튼은 최소 높이 52px를 반드시 지켜야 합니다.

### Cards & Modals

카드는 글래스모피즘 효과, 즉 반투명 배경에 1px 흰색 테두리를 사용합니다. 덕분에
아래에 깔린 지도 이미지나 사진이 살짝 비쳐 보여 "얼어붙은" 미감이 유지됩니다.

### Trail Status Chips

채도 높은 아이콘이 들어간 알약 모양 표시입니다. 초록(쉬움), 파랑(중급),
검정(상급), 더블 블랙(최상급)으로 구분합니다. 색각 이상 사용자도 알아볼 수 있도록
아이콘 옆에 반드시 텍스트 레이블을 함께 표시해야 합니다.

### Input Fields

입력 필드는 'Cloud Gray' 배경에 두꺼운 하단 테두리를 두며, 포커스되면 테두리가
'Electric Blue'로 바뀝니다. 밝은 환경에서도 사용자가 맥락을 잃지 않도록 레이블은
항상 필드 위에 표시합니다.

### Weather Widgets

해, 눈, 바람은 굵은 선(최소 2pt 스트로크)의 대담한 아이콘으로 표현합니다. 아이콘은
크게 표시하고, 기온과 풍속은 'Lexend' 서체와 함께 보여 줘야 합니다.
