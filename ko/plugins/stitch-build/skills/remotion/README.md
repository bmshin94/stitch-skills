# Stitch-Remotion 워크스루 영상 스킬

Remotion으로 Stitch 앱 디자인의 전문적인 워크스루 영상을 만듭니다.

## 이 스킬이 하는 일

이 스킬은 Stitch(UI 디자인 플랫폼)와 Remotion(코드로 영상을 만드는 라이브러리)을 연결해, 앱 화면을 소개하는 워크스루 영상을 자동으로 만들어 줍니다. 영상에는 다음 요소가 들어갑니다.

- **부드러운 전환**: 크로스페이드, 슬라이드, 확대 효과
- **텍스트 오버레이**: 화면 제목, 설명, 기능 콜아웃
- **전문적인 애니메이션**: spring 기반의 자연스러운 움직임
- **조절 가능한 타이밍**: 화면별 표시 시간 설정

## 사전 준비

1. **Stitch MCP 서버**: Stitch 프로젝트에서 화면을 가져올 수 있는 접근 권한
2. **Node.js**: Remotion 실행용
3. **Remotion**: Remotion MCP 서버 또는 Remotion CLI

## 사용 사례

**사용자 요청:**
> "Look up the screens in my Stitch project 'Calculator App' and build a remotion video that shows a walkthrough of the screens."
>
> (뜻: "내 Stitch 프로젝트 'Calculator App'의 화면들을 찾아서, 화면을 차례로 보여주는 워크스루 Remotion 영상을 만들어 줘.")

**진행 과정:**
1. 에이전트가 Stitch 프로젝트의 모든 화면을 가져옵니다
2. 화면별 스크린샷을 내려받습니다
3. 전환 효과가 들어간 Remotion 컴포지션을 만듭니다
4. 부드러운 애니메이션과 텍스트 오버레이가 들어간 영상을 생성합니다
5. 최종 MP4 영상을 렌더링합니다

## 주요 기능

- Stitch 프로젝트에서 **에셋 자동 가져오기**
- 쉽게 커스터마이즈할 수 있는 **모듈형 Remotion 컴포넌트**
- **다양한 전환 스타일**(페이드, 슬라이드, 줌)
- 주석을 위한 **텍스트 오버레이 시스템**
- 화면별 **타이밍 설정**
- 품질 최적화를 갖춘 **전문적인 렌더링**

## 설치

다음 명령으로 이 스킬을 설치합니다.

```bash
npx skills add google-labs-code/stitch-skills --skill remotion --global
```

## 파일 구조

이 스킬을 사용하면 에이전트가 다음과 같은 구조를 만듭니다.

```
project/
├── video/                      # Remotion 프로젝트
│   ├── src/
│   │   ├── WalkthroughComposition.tsx
│   │   ├── ScreenSlide.tsx
│   │   └── components/
│   ├── public/assets/screens/  # Stitch 스크린샷
│   └── remotion.config.ts
├── screens.json                # 화면 매니페스트
└── output.mp4                  # 최종 영상
```

## 동작 방식

1. **탐색**: Stitch와 Remotion MCP 서버를 확인합니다
2. **가져오기**: Stitch 프로젝트에서 화면과 메타데이터를 가져옵니다
3. **에셋 다운로드**: 화면별 스크린샷을 내려받습니다
4. **컴포지션**: Remotion React 컴포넌트를 생성합니다
5. **미리 보기**: 다듬기 위해 Remotion Studio를 엽니다(선택 사항)
6. **렌더링**: 최종 영상 파일을 만듭니다

## 연동 지점

**Stitch와 연동:**
- Stitch MCP로 프로젝트와 화면 목록을 조회합니다
- 스크린샷과 HTML 코드를 내려받습니다
- 화면 메타데이터(제목, 크기)를 추출합니다

**Remotion과 연동:**
- TypeScript/React 컴포넌트를 만듭니다
- 컴포지션 설정을 구성합니다
- Remotion CLI 또는 MCP로 영상을 렌더링합니다

## 고급 기능

- **동적 텍스트 추출**: Stitch HTML을 파싱해 주석을 자동 생성합니다
- **인터랙티브 핫스팟**: 클릭 가능한 요소를 강조합니다
- **내레이션 연동**: 화면 전환에 맞춰 내레이션을 동기화합니다
- **다양한 영상 패턴**: 슬라이드 쇼, 기능 강조, 사용자 흐름

## 관련 스킬

- **design-md**: Stitch 프로젝트에서 디자인 시스템을 추출합니다(영상의 브랜딩을 일관되게 유지할 때 유용합니다)
- **react-components**: Stitch 디자인을 React로 변환합니다(영상 대신 인터랙티브 데모가 필요할 때)

## 더 알아보기

자세한 지침, 문제 해결, 모범 사례는 전체 [SKILL.md](./SKILL.md)를 참고하세요.

## 라이선스

이 프로젝트는 Google의 공식 지원 제품이 아닙니다.
