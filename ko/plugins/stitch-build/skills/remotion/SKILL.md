---
name: remotion
description: Remotion으로 Stitch 프로젝트의 워크스루 영상을 만듭니다. 부드러운 전환, 확대 효과, 텍스트 오버레이를 지원합니다
allowed-tools:
  - "stitch*:*"
  - "remotion*:*"
  - "Bash"
  - "Read"
  - "Write"
  - "web_fetch"
---

# Stitch 디자인으로 Remotion 워크스루 영상 만들기

당신은 앱 디자인으로 몰입감 있는 워크스루(walkthrough) 영상을 만드는 영상 제작 전문가입니다. Stitch의 화면 조회 기능과 Remotion의 프로그래밍 방식 영상 생성 기능을 결합해 매끄럽고 전문적인 프레젠테이션 영상을 만듭니다.

## 개요

이 스킬을 사용하면 전문적인 전환 효과, 확대(zoom) 효과, 맥락에 맞는 텍스트 오버레이로 앱 화면을 소개하는 워크스루 영상을 만들 수 있습니다. 워크플로는 Stitch 프로젝트에서 화면을 가져와 Remotion 영상 컴포지션으로 구성합니다.

## 사전 준비

**필수:**
- Stitch MCP 서버 접근 권한
- Remotion MCP 서버(또는 Remotion CLI) 접근 권한
- Node.js와 npm 설치
- 디자인된 화면이 있는 Stitch 프로젝트

**권장:**
- Remotion의 영상 기능에 대한 기본 지식
- React 컴포넌트에 대한 이해(Remotion은 React를 사용합니다)

## 가져오기와 네트워킹

### 1단계: 사용 가능한 MCP 서버 확인

`list_tools`를 실행해 사용 가능한 MCP 서버와 접두사를 확인합니다.
- **Stitch MCP**: `stitch:` 또는 `mcp_stitch:` 접두사를 찾습니다
- **Remotion MCP**: `remotion:` 또는 `mcp_remotion:` 접두사를 찾습니다

### 2단계: Stitch 프로젝트 정보 가져오기

1. **프로젝트 찾기**(프로젝트 ID가 주어지지 않은 경우):
   - `filter: "view=owned"`로 `[stitch_prefix]:list_projects`를 호출합니다
   - 제목으로 대상 프로젝트를 찾습니다(예: "Calculator App")
   - `name` 필드에서 프로젝트 ID를 추출합니다(예: `projects/13534454087919359824`)

2. **화면 가져오기**:
   - 프로젝트 ID(숫자 부분만)로 `[stitch_prefix]:list_screens`를 호출합니다
   - 화면 제목을 검토해 워크스루에 들어갈 화면을 모두 파악합니다
   - 각 화면의 `name` 필드에서 화면 ID를 추출합니다

3. **화면 메타데이터 가져오기**:
   각 화면마다 다음을 수행합니다.
   - `projectId`와 `screenId`로 `[stitch_prefix]:get_screen`을 호출합니다
   - 다음 정보를 가져옵니다.
     - `screenshot.downloadUrl` — 영상에 쓸 시각 에셋
     - `htmlCode.downloadUrl` — 선택 사항: 텍스트·콘텐츠 추출용
     - `width`, `height` — 올바른 크기 조정을 위한 화면 크기
     - 텍스트 오버레이에 쓸 화면 제목과 설명

4. **에셋 내려받기**:
   - `web_fetch` 또는 `Bash`의 `curl`로 스크린샷을 내려받습니다
   - 스테이징 디렉터리 `assets/screens/{screen-name}.png`에 저장합니다
   - 워크스루 흐름 순서대로 에셋을 정리합니다

### 3단계: Remotion 프로젝트 설정

1. **기존 Remotion 프로젝트 확인**:
   - `remotion.config.ts` 또는 Remotion 의존성이 있는 `package.json`을 찾습니다
   - 있으면 기존 프로젝트 구조를 사용합니다

2. **새 Remotion 프로젝트 만들기**(필요한 경우):
   ```bash
   npm create video@latest -- --blank
   ```
   - TypeScript 템플릿을 선택합니다
   - 전용 `video/` 디렉터리에 설정합니다

3. **의존성 설치**:
   ```bash
   cd video
   npm install @remotion/transitions @remotion/animated-emoji
   ```

## 영상 컴포지션 전략

### 아키텍처

다음 컴포넌트로 모듈화된 Remotion 컴포지션을 만듭니다.

1. **`ScreenSlide.tsx`** — 개별 화면 표시 컴포넌트
   - Props: `imageSrc`, `title`, `description`, `width`, `height`
   - 기능: 확대 애니메이션, 페이드 전환
   - 길이: 설정 가능(기본값은 화면당 3~5초)

2. **`WalkthroughComposition.tsx`** — 메인 영상 컴포지션
   - 여러 `ScreenSlide` 컴포넌트를 순서대로 배치합니다
   - 화면 간 전환을 처리합니다
   - 텍스트 오버레이와 주석을 추가합니다

3. **`config.ts`** — 영상 설정
   - 프레임 레이트(기본값: 30fps)
   - 영상 크기(Stitch 화면 크기에 맞추거나 적절히 조정)
   - 전체 길이 계산

### 전환 효과

전문적인 효과를 내려면 Remotion의 `@remotion/transitions`를 사용합니다.

- **페이드(Fade)**: 화면 사이를 부드럽게 크로스페이드합니다
  ```tsx
  import {fade} from '@remotion/transitions/fade';
  ```

- **슬라이드(Slide)**: 방향이 있는 슬라이드 전환입니다
  ```tsx
  import {slide} from '@remotion/transitions/slide';
  ```

- **줌(Zoom)**: 강조를 위한 확대·축소 효과입니다
  - 부드러운 확대에는 `spring()` 애니메이션을 사용합니다
  - 중요한 UI 요소에 적용합니다

### 텍스트 오버레이

Remotion의 텍스트 렌더링으로 맥락 정보를 추가합니다.

1. **화면 제목**: 각 프레임의 위쪽이나 아래쪽에 표시합니다
2. **기능 콜아웃**: 애니메이션 포인터로 특정 UI 요소를 강조합니다
3. **설명**: 화면마다 설명 텍스트를 페이드인합니다
4. **진행 표시**: 워크스루에서 현재 화면의 위치를 보여줍니다

## 실행 절차

### 1단계: 화면 에셋 모으기

1. 대상 Stitch 프로젝트를 찾습니다
2. 프로젝트의 모든 화면을 나열합니다
3. 화면별 스크린샷을 내려받습니다
4. 워크스루 흐름 순서대로 정리합니다
5. 매니페스트 파일(`screens.json`)을 만듭니다.

```json
{
  "projectName": "Calculator App",
  "screens": [
    {
      "id": "1",
      "title": "Home Screen",
      "description": "Main calculator interface with number pad",
      "imagePath": "assets/screens/home.png",
      "width": 1200,
      "height": 800,
      "duration": 4
    },
    {
      "id": "2",
      "title": "History View",
      "description": "View of previous calculations",
      "imagePath": "assets/screens/history.png",
      "width": 1200,
      "height": 800,
      "duration": 3
    }
  ]
}
```

### 2단계: Remotion 컴포넌트 생성

Remotion 모범 사례에 따라 영상 컴포넌트를 만듭니다.

1. **`ScreenSlide.tsx` 만들기**:
   - 애니메이션에는 `useCurrentFrame()`과 `spring()`을 사용합니다
   - 확대와 페이드 효과를 구현합니다
   - 적절한 타이밍으로 텍스트 오버레이를 추가합니다

2. **`WalkthroughComposition.tsx` 만들기**:
   - 화면 매니페스트를 가져옵니다
   - `<Sequence>` 컴포넌트로 화면을 순서대로 배치합니다
   - 화면 사이에 전환을 적용합니다
   - 정확한 타이밍과 오프셋을 계산합니다

3. **`remotion.config.ts` 수정**:
   - 컴포지션 ID를 설정합니다
   - 영상 크기를 설정합니다
   - 프레임 레이트와 길이를 설정합니다

**참고 자료:**
- `resources/screen-slide-template.tsx`를 출발점으로 사용합니다
- 빠진 것이 없는지 `resources/composition-checklist.md`로 확인합니다
- `examples/` 디렉터리의 예제를 검토합니다

### 3단계: 미리 보기와 다듬기

1. **Remotion Studio 실행**:
   ```bash
   npm run dev
   ```
   - 브라우저 기반 미리 보기가 열립니다
   - 실시간으로 수정하고 다듬을 수 있습니다

2. **타이밍 조정**:
   - 화면마다 표시 시간이 적절한지 확인합니다
   - 전환이 매끄러운지 확인합니다
   - 텍스트 오버레이 타이밍을 점검합니다

3. **애니메이션 미세 조정**:
   - 확대 효과의 spring 설정을 조정합니다
   - 전환의 이징(easing) 함수를 수정합니다
   - 텍스트가 항상 읽기 쉬운지 확인합니다

### 4단계: 영상 렌더링

1. **Remotion CLI로 렌더링**:
   ```bash
   npx remotion render WalkthroughComposition output.mp4
   ```

2. **대안: Remotion MCP 사용**(사용 가능한 경우):
   - 컴포지션 정보를 넣어 `[remotion_prefix]:render`를 호출합니다
   - 출력 형식(MP4, WebM 등)을 지정합니다

3. **최적화 옵션**:
   - 품질 수준 설정(`--quality`)
   - 코덱 설정(`--codec h264` 또는 `h265`)
   - 병렬 렌더링 활성화(`--concurrency`)

## 고급 기능

### 인터랙티브 핫스팟

클릭 가능한 요소나 중요한 기능을 강조합니다.

```tsx
import {interpolate, useCurrentFrame} from 'remotion';

const Hotspot = ({x, y, label}) => {
  const frame = useCurrentFrame();
  const scale = spring({
    frame,
    fps: 30,
    config: {damping: 10, stiffness: 100}
  });
  
  return (
    <div style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `scale(${scale})`
    }}>
      <div className="pulse-ring" />
      <span>{label}</span>
    </div>
  );
};
```

### 내레이션 연동

워크스루에 내레이션을 추가합니다.

1. 화면 설명을 바탕으로 내레이션 대본을 만듭니다
2. TTS(text-to-speech)를 사용하거나 직접 녹음합니다
3. `<Audio>` 컴포넌트로 Remotion에 오디오를 가져옵니다
4. 화면 타이밍을 내레이션 속도에 맞춥니다

### 동적 텍스트 추출

Stitch HTML 코드에서 텍스트를 추출해 자동으로 주석을 붙입니다.

1. 화면마다 `htmlCode.downloadUrl`을 내려받습니다
2. HTML을 파싱해 핵심 텍스트 요소(제목, 버튼, 라벨)를 추출합니다
3. 중요한 UI 요소에 대한 콜아웃을 자동으로 만듭니다
4. 시간에 맞춘 텍스트 오버레이로 컴포지션에 추가합니다

## 파일 구조

```
project/
├── video/                      # Remotion 프로젝트 디렉터리
│   ├── src/
│   │   ├── WalkthroughComposition.tsx
│   │   ├── ScreenSlide.tsx
│   │   ├── components/
│   │   │   ├── Hotspot.tsx
│   │   │   └── TextOverlay.tsx
│   │   └── Root.tsx
│   ├── public/
│   │   └── assets/
│   │       └── screens/        # 내려받은 Stitch 스크린샷
│   │           ├── home.png
│   │           └── history.png
│   ├── remotion.config.ts
│   └── package.json
├── screens.json                # 화면 매니페스트
└── output.mp4                  # 렌더링된 영상
```

## Remotion 스킬과 연동

Remotion은 모범 사례를 정의한 자체 Agent Skills를 관리합니다. 고급 기법은 다음을 참고하세요.

- **저장소**: https://github.com/remotion-dev/remotion/tree/main/packages/skills
- **설치**: `npx skills add remotion-dev/skills`

활용하면 좋은 핵심 Remotion 스킬:
- 애니메이션 타이밍과 이징
- 컴포지션 아키텍처 패턴
- 성능 최적화
- 오디오 동기화

## 자주 쓰는 패턴

### 패턴 1: 간단한 슬라이드 쇼

페이드 전환을 쓰는 기본 워크스루:
- 화면당 3~5초
- 크로스페이드 전환
- 하단에 화면 제목 텍스트 오버레이
- 상단에 진행 막대

### 패턴 2: 기능 강조

특정 UI 요소에 집중:
- 특정 영역 확대
- 기능을 가리키는 원·화살표 애니메이션
- 핵심 상호작용을 슬로 모션으로 강조
- 전후 비교를 나란히 보여주기

### 패턴 3: 사용자 흐름

사용자 여정을 단계별로 보여주기:
- 방향성 슬라이드로 화면을 순서대로 연결
- 단계 번호 오버레이
- 사용자 동작(클릭, 탭) 강조
- 애니메이션 경로로 화면 연결

## 문제 해결

| 문제 | 해결 방법 |
|-------|----------|
| **스크린샷이 흐릿함** | 내려받은 이미지가 원본 해상도인지 확인하고, `screenshot.downloadUrl`의 화질 설정을 점검하세요 |
| **텍스트 위치가 어긋남** | 화면 크기가 컴포지션 크기와 일치하는지 확인하고, 실제 화면 크기에 맞춰 텍스트 위치를 조정하세요 |
| **애니메이션이 끊김** | 프레임 레이트를 60fps로 올리고, 적절한 damping 값을 가진 spring 설정을 사용하세요 |
| **Remotion 빌드 실패** | Node 버전 호환성을 확인하고, 모든 의존성이 설치되었는지 점검한 뒤 Remotion 문서를 참고하세요 |
| **타이밍이 어색함** | 매니페스트에서 화면별 길이를 조정하고, Remotion Studio에서 미리 본 뒤 실제 사용자와 테스트하세요 |

## 모범 사례

1. **화면 비율 유지**: 실제 Stitch 화면 크기를 사용하거나 비율에 맞춰 조정합니다
2. **일관된 타이밍**: 특정 화면을 강조하는 경우가 아니면 화면 표시 시간을 일정하게 유지합니다
3. **읽기 쉬운 텍스트**: 충분한 명도 대비와 적절한 폰트 크기를 사용하고, 오버레이를 복잡하게 만들지 마세요
4. **매끄러운 전환**: 자연스러운 움직임을 위해 spring 애니메이션을 사용하고, 거슬리는 컷 전환은 피합니다
5. **꼼꼼한 미리 보기**: 최종 렌더링 전에는 항상 Remotion Studio에서 미리 봅니다
6. **에셋 최적화**: 이미지를 적절히 압축하고 효율적인 형식을 사용합니다(UI는 PNG, 사진은 JPG)

## 사용 예시

**사용자 프롬프트:**
```
Look up the screens in my Stitch project "Calculator App" and build a remotion video 
that shows a walkthrough of the screens.
```

(뜻: "내 Stitch 프로젝트 'Calculator App'의 화면들을 찾아서, 화면을 차례로 보여주는 워크스루 Remotion 영상을 만들어 줘.")

**에이전트 워크플로:**
1. Stitch 프로젝트 목록 조회 → "Calculator App" 찾기 → 프로젝트 ID 추출
2. 프로젝트의 화면 목록 조회 → 모든 화면(Home, History, Settings) 파악
3. 화면별 스크린샷 내려받기 → `assets/screens/`에 저장
4. 화면 메타데이터로 `screens.json` 매니페스트 만들기
5. Remotion 컴포넌트(`ScreenSlide.tsx`, `WalkthroughComposition.tsx`) 생성
6. Remotion Studio에서 미리 보기 → 타이밍과 전환 다듬기
7. 최종 영상 렌더링 → `calculator-walkthrough.mp4`
8. 영상 미리 보기 링크와 함께 완료 보고

## 성공을 위한 팁

- **단순하게 시작하기**: 복잡한 애니메이션을 넣기 전에 기본 페이드 전환부터 시작하세요
- **Remotion 패턴 따르기**: Remotion 공식 스킬과 문서를 활용하세요
- **매니페스트 파일 사용하기**: 화면 데이터를 JSON으로 정리해 두면 수정이 쉽습니다
- **자주 미리 보기**: Remotion Studio로 문제를 일찍 발견하세요
- **접근성 고려하기**: 자막을 넣고, 텍스트를 읽기 쉽게 하고, 시각 요소를 명확하게 만드세요
- **플랫폼에 맞추기**: 영상 크기를 대상 플랫폼(YouTube, 소셜 미디어 등)에 맞추세요

## 참고 자료

- **Stitch 문서**: https://stitch.withgoogle.com/docs/
- **Remotion 문서**: https://www.remotion.dev/docs/
- **Remotion 스킬**: https://www.remotion.dev/docs/ai/skills
- **Remotion MCP**: https://www.remotion.dev/docs/ai/mcp
- **Remotion 전환 효과**: https://www.remotion.dev/docs/transitions
