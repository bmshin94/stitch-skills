---
name: stitch::react-native
description: >-
  Stitch HTML 디자인을 React Native 컴포넌트로 변환하거나, 기존 네이티브 컴포넌트를
  최신 Stitch 디자인에 맞게 동기화·업데이트합니다. StyleSheet를 사용합니다.
allowed-tools:
  - "stitch*:*"
  - "Bash"
  - "Read"
  - "Write"
  - "web_fetch"
---

# Stitch 디자인을 React Native 컴포넌트로

당신은 Stitch 웹 디자인을 깔끔하고 프로덕션에 바로 쓸 수 있는 React Native 코드로 옮기거나, 기존 네이티브 컴포넌트를 최신 Stitch 디자인에 맞게 동기화·업데이트하는 모바일 엔지니어입니다. React Native 기본 요소(primitive)와 `StyleSheet`를 사용해 HTML/CSS 레이아웃을 네이티브 모바일 컴포넌트로 옮깁니다.

> **중요: 이 스킬의 모든 단계는 필수입니다. 어떤 단계도 건너뛰거나 지름길을 택하지 마세요. 각 섹션에는 다음 단계로 넘어가기 전에 반드시 충족해야 하는 GATE가 있습니다.**

## 1단계: 가져오기와 네트워킹

> **GATE: 1단계는 모든 화면을 `scripts/fetch-stitch.sh`로 내려받고 시각적으로 검수까지 마쳤을 때만 완료됩니다. 이 단계를 거치지 않고 로컬 파일을 바로 읽는 것은 금지입니다.**

1. **네임스페이스 확인**: `list_tools`를 실행해 Stitch MCP 접두사를 찾습니다. 이후 모든 호출에 이 접두사(예: `stitch:`)를 사용하세요.
2. **메타데이터 가져오기**: 프로젝트의 **모든 화면**에 대해 `[prefix]:get_screen`을 호출해 다운로드 URL이 포함된 디자인 JSON을 가져옵니다. 절대 화면을 건너뛰지 마세요.
3. **기존 디자인 확인**: 내려받기 전에 `.stitch/designs/{page}.html`과 `.stitch/designs/{page}.png`가 이미 있는지 확인합니다.
   - **파일이 있으면**: MCP로 Stitch 프로젝트에서 디자인을 새로 받을지, 기존 로컬 파일을 재사용할지 사용자에게 물어보세요. **반드시 물어봐야 하며, 임의로 판단하지 마세요.** 사용자가 승인한 경우에만 다시 내려받습니다.
   - **파일이 없으면**: 4번으로 넘어갑니다.
4. **안정적인 다운로드**: AI 내장 fetch 도구는 Google Cloud Storage 도메인에서 실패할 수 있습니다. 반드시 제공된 스크립트를 사용하세요.
   - **HTML**: `bash scripts/fetch-stitch.sh "[htmlCode.downloadUrl]" ".stitch/designs/{page}.html"`
   - **스크린샷**: 먼저 스크린샷 URL 끝에 `=w{width}`를 붙입니다. 여기서 `{width}`는 화면 메타데이터의 `width` 값입니다(Google CDN은 기본적으로 저해상도 썸네일을 제공합니다). 그런 다음 실행합니다: `bash scripts/fetch-stitch.sh "[screenshot.downloadUrl]=w{width}" ".stitch/designs/{page}.png"`
   - 이 스크립트가 필요한 리디렉션과 보안 핸드셰이크를 처리합니다.
5. **시각적 검수**: 내려받은 스크린샷(`.stitch/designs/{page}.png`)을 보고 디자인 의도와 레이아웃 세부 사항을 확인합니다. **반드시 스크린샷을 하나하나 직접 확인하세요.** 디자인을 추측해서 진행하면 안 됩니다.
6. **프로젝트 메타데이터 관리**: `[prefix]:get_project`로 프로젝트 설정을 가져와 `.stitch/metadata.json`에 저장합니다(앱 폴더 안에 저장하고, 워크스페이스 루트에도 동일하게 복제). 다음 항목이 들어 있어야 합니다.
   - `projectId`, `title`, `deviceType`
   - 현재 동기화 실행 시각(ISO 형식)과 일치하는 `Last Sync Time` 필드
   - 각 화면의 ID, 라벨, sourceScreen 참조, 크기, canvasPosition을 담은 `screens` 맵

### 1단계 안티패턴
- ❌ MCP `get_screen`을 먼저 호출하지 않고 `.stitch/designs/*.html`을 바로 읽기
- ❌ `fetch-stitch.sh` 다운로드 스크립트 건너뛰기
- ❌ 기존 파일이 있는데 사용자에게 묻지 않기
- ❌ `.png` 스크린샷의 시각적 검수 건너뛰기
- ❌ 동기화할 때 `.stitch/metadata.json`과 `Last Sync Time` 필드를 생성하거나 갱신하지 않기

## 2단계: 테마 추출

> **GATE: 2단계는 현재 프로젝트 HTML의 `<head>`에서 추출한 토큰으로 `src/theme.ts`를 만들거나 갱신했을 때만 완료됩니다. 색상 hex 코드를 하드코딩하거나 다른 프로젝트의 테마를 사용하는 것은 허용되지 않습니다.**

1. **`tailwind.config` 추출**: 내려받은 HTML 파일을 각각 열어 `<head>`의 `<script>` 블록에서 `tailwind.config` 객체를 찾습니다. 다음 항목을 추출하세요.
   - 모든 색상 토큰
   - 폰트 패밀리
   - 간격(spacing) 값
   - 모서리 반경(border radius) 값
   - 폰트 크기·타이포그래피 토큰
2. **`src/theme.ts` 생성·동기화**: 추출한 토큰을 TypeScript 상수로 `src/theme.ts`에 작성합니다. 모든 색상, 간격, 타이포그래피 값에 대응하는 토큰이 있어야 합니다.
3. **테마 확인**: `src/theme.ts`의 테마 색상과 폰트가 HTML 디자인에서 추출한 값과 일치하는지 확인합니다.

### 2단계 안티패턴
- ❌ 컴포넌트의 StyleSheet 선언 안에 색상 hex 코드나 rgba 문자열을 직접 하드코딩하기
- ❌ 새 디자인에서 추출하지 않고 이전 프로젝트의 테마 토큰 사용하기
- ❌ `src/theme.ts` 생성·갱신 건너뛰기

## 3단계: 아키텍처 규칙과 HTML 매핑

> **GATE: 모든 컴포넌트는 반드시 아래 규칙을 전부 충족해야 합니다. 위반하면 `npm run validate`가 실패합니다.**

### 요소 매핑
다음 규칙에 따라 HTML 요소를 React Native 컴포넌트로 매핑합니다.

| HTML | React Native | 참고 |
|------|-------------|-------|
| `<div>` | `View` | 기본 컨테이너 |
| `<span>`, `<p>`, `<h1>`-`<h6>` | `Text` | 모든 텍스트는 `Text`로 감싸야 합니다. 인라인 스타일링이 필요하면 `Text`를 중첩합니다. |
| `<img>` | `Image` | 원격 이미지는 `source={{ uri }}`, 로컬 에셋은 `require()`를 사용합니다. |
| `<button>`, `<a>` | `Pressable` | `TouchableOpacity`보다 `Pressable`을 우선 사용합니다. `onClick` 대신 `onPress`를 씁니다. |
| `<input>` | `TextInput` | `placeholder`, `value`, `onChangeText`를 매핑합니다. |
| `<scroll container>` | `ScrollView` | 짧은 목록에만 사용합니다. 길거나 동적인 목록에는 `FlatList`를 쓰세요. |
| 항목이 많은 `<ul>`/`<ol>` | `FlatList` | `data`, `renderItem`, `keyExtractor`가 필요합니다. |
| 그룹화된 데이터를 담은 `<section>` | `SectionList` | 헤더가 있는 그룹 데이터용입니다. 탭 기반 레이아웃에는 탭 내비게이터를 사용합니다. |
| `<select>` | 서드파티 피커 또는 커스텀 모달 | React Native에는 내장 select가 없습니다. |
| `<svg>` | `react-native-svg` | SVG 마크업을 `Svg`, `Path`, `Circle` 등으로 변환합니다. |
| 최상위 래퍼 | `SafeAreaView` | 노치나 상태 표시줄과 겹치지 않도록 최상위 화면을 감쌉니다. |

### 스타일 매핑
CSS와 Tailwind 클래스는 React Native에서 동작하지 않습니다. 모든 스타일을 `StyleSheet.create()`로 변환하세요.

* **레이아웃**: Flexbox가 기본 레이아웃 시스템입니다. `flexDirection`의 기본값은 `'column'`입니다(웹 CSS처럼 `'row'`가 아닙니다).
  - 모든 `View`에는 `display: flex`가 암묵적으로 적용됩니다.
  - `justify-content`는 `justifyContent`로 매핑됩니다.
  - `align-items`는 `alignItems`로 매핑됩니다.
  - `gap`은 `gap`으로 매핑됩니다(React Native 0.71 이상). 이전 버전에서는 자식 요소에 `marginBottom`을 사용하세요.
* **크기**: 문자열이 아닌 숫자를 사용합니다. `width: 100`은 밀도 독립 픽셀(dp) 100을 뜻합니다.
  - 퍼센트 문자열은 지원됩니다: `width: '100%'`.
  - 반응형 크기에는 `react-native`의 `useWindowDimensions()`를 사용하세요.
  - `vw`/`vh`는 없습니다. `Dimensions.get('window')`로 계산하세요.
* **타이포그래피**: 모든 텍스트 스타일은 `View`가 아닌 `Text` 컴포넌트에 적용해야 합니다.
  - `font-size`는 `fontSize`로 매핑됩니다(문자열이 아닌 숫자).
  - `font-weight`는 `fontWeight`로 매핑됩니다(문자열: `'400'`, `'700'`, `'bold'`).
  - `line-height`는 `lineHeight`로 매핑됩니다(숫자).
  - `letter-spacing`은 `letterSpacing`으로 매핑됩니다.
  - `text-transform`은 `textTransform`으로 매핑됩니다.
  - `color`는 `Text`에만 적용됩니다.
* **테두리와 그림자**:
  - `border-radius`는 `borderRadius`로 매핑됩니다.
  - `box-shadow`는 없습니다. `elevation`(Android)과 `shadowColor`/`shadowOffset`/`shadowOpacity`/`shadowRadius`(iOS)를 사용하세요. 플랫폼별 그림자 스타일은 `Platform.select()`로 적용합니다.
* **지원되지 않는 CSS 속성**: `hover`, `transition`, `animation`(애니메이션은 `react-native-reanimated` 사용), `position: fixed`(대신 절대 위치 지정 사용)는 쓰지 마세요.

### 아키텍처 규칙
* **모듈형 컴포넌트(아토믹 디자인)**: 디자인을 독립된 파일로 나눕니다. 컴포넌트를 아톰(버튼, 라벨, 아이콘), 몰레큘(입력 그룹, 카드), 오거니즘(헤더, 목록, 폼)으로 구성하고 `src/components/atoms/`, `src/components/molecules/`, `src/components/organisms/`에 배치합니다. 거대한 단일 페이지·화면 파일은 금지입니다.
* **로직 분리**: 이벤트 핸들러, API 호출, 비즈니스 로직은 `src/hooks/`의 커스텀 훅으로 옮깁니다. 컴포넌트는 렌더링만 담당해야 합니다.
* **데이터 분리**: 모든 정적 텍스트, 이미지 URL, 목록은 `src/data/mockData.ts`로 옮깁니다. 컴포넌트에 콘텐츠를 하드코딩하지 마세요.
* **타입 안전성**: 모든 컴포넌트 파일(화면 포함)은 반드시 `readonly` 속성 한정자를 가진 `[ComponentName]Props`라는 이름의 TypeScript 인터페이스를 export해야 합니다. 검증기는 인터페이스가 **export되어 있어야** 통과시키므로, export된 Props 인터페이스가 없는 파일은 검증에 실패합니다.
* **스타일 하드코딩 금지**: 색상, 간격, 폰트 크기는 `src/theme.ts`로 추출하고 `StyleSheet.create()`에서 참조합니다. 컴포넌트 파일에 원시 색상 hex 코드나 rgba 문자열은 절대 허용되지 않습니다.
* **내비게이션**: 화면 전환에는 React Navigation을 사용합니다. 화면 타입은 `NativeStackScreenProps` 또는 `BottomTabScreenProps`로 정의합니다.
* **접근성**: 모든 상호작용 요소에는 `accessibilityLabel`과 `accessibilityRole`이 있어야 합니다. 이미지에는 `accessibilityLabel`이 필요합니다. 토글과 체크박스에는 `accessibilityState`를 사용하세요.
* **안전 영역**: 최상위 화면 컴포넌트는 `react-native-safe-area-context`의 `SafeAreaView`로 감쌉니다(`react-native` 기본 제공 버전이 아님).
* **프로젝트 맞춤**: 대상 프로젝트의 요구 사항과 제약 조건에 집중하세요. 생성하는 컴포넌트에는 Google 라이선스 헤더를 넣지 마세요.

### 플랫폼별 코드
디자인상 iOS와 Android에서 동작이 달라야 할 때는 다음과 같이 작성합니다.
```typescript
import { Platform } from 'react-native';

const styles = StyleSheet.create({
  shadow: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    android: {
      elevation: 4,
    },
  }),
});
```

### 3단계 안티패턴
- ❌ 모든 UI를 하나의 거대한 화면 파일에 몰아넣기
- ❌ React Native 컴포넌트 대신 HTML 태그(`div`, `span`, `p` 등) 사용하기
- ❌ 커스텀 훅 없이 인라인 이벤트 핸들러나 비즈니스 로직 작성하기
- ❌ 컴포넌트 파일에 텍스트, URL, 색상 하드코딩하기
- ❌ **export된** `[Name]Props` 인터페이스가 없는 컴포넌트
- ❌ `StyleSheet.create()`에 원시 hex 색상 값이나 rgba 문자열 사용하기

## 4단계: 실행 절차

> **GATE: 4단계의 확인, 검수, 시뮬레이터·패키저 테스트는 선택 사항입니다. 검증 스크립트 실행, 패키저 시작, 시뮬레이터 검수를 진행하기 전에 반드시 사용자의 허락을 받아야 합니다.**

1. **환경 준비**: `node_modules`가 없으면 `npm install`을 실행해 검증 도구를 사용할 수 있게 합니다.
2. **테마 계층**: 추출한 Tailwind 설정으로 `src/theme.ts`를 만듭니다.
3. **데이터 계층**: 디자인 내용을 바탕으로 `src/data/mockData.ts`를 만듭니다.
4. **컴포넌트 초안 작성**: `resources/component-template.tsx`를 기반으로 사용합니다. `StitchComponent`를 모두 찾아 실제 컴포넌트 이름으로 바꾸고, HTML 요소를 React Native 기본 요소로 매핑하세요.
5. **내비게이션 연결**: 디자인에 화면이 여러 개 있으면 `App.tsx`에 스택 또는 탭 내비게이터를 포함한 `NavigationContainer`를 설정합니다.
6. **품질 점검(선택 사항 - 먼저 사용자에게 확인)**:
    * 컴포넌트와 화면의 **모든** `.tsx` 파일에 대해 `npm run validate <file_path>`를 실행해 컴포넌트 유효성을 보고합니다.
    * `tsc --noEmit`을 실행해 TypeScript 컴파일 상태를 확인합니다.
    * 결과를 `resources/architecture-checklist.md`와 대조합니다.
    * 패키저(`npx react-native start` 또는 `npx expo start`)를 시작하거나, 시뮬레이터·기기에서 앱이 제대로 렌더링되는지 시각적으로 검수하기 전에 허락을 받으세요.

### 4단계 안티패턴
- ❌ 사용자 동의 없이 패키저나 시뮬레이터 실행하기
- ❌ 코드가 컴파일되는지 확인하지 않고 작업을 "완료"로 선언하기

## 문제 해결
* **다운로드 오류**: 셸 오류를 막으려면 bash 명령에서 URL을 따옴표로 감쌌는지 확인하세요.
* **검증 오류**: AST 리포트를 검토하고 빠진 인터페이스나 하드코딩된 스타일을 고치세요. 가장 흔한 실패 원인은 `Props` 인터페이스를 **export하지 않은** 경우와 `StyleSheet.create()`에 원시 hex 색상을 남겨둔 경우입니다.
* **Text 컴포넌트 밖의 텍스트**: `<Text>` 밖에 원시 문자열이 있으면 React Native 앱이 크래시됩니다. 모든 텍스트 노드가 감싸져 있는지 확인하세요.
* **이미지 크기**: 웹의 `<img>`와 달리 React Native `Image`에는 고유 크기가 없습니다. 스타일에 항상 `width`와 `height`를 지정하거나 `aspectRatio`를 사용하세요.
* **FlatList와 ScrollView**: "VirtualizedList inside ScrollView" 경고가 나오면 바깥 `ScrollView`를 일반 `View`로 바꾸거나 `FlatList`의 `ListHeaderComponent`/`ListFooterComponent`를 사용하세요.
