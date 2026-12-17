---
name: design-md
description: Stitch 프로젝트를 분석해 의미 중심(semantic) 디자인 시스템을 DESIGN.md 파일로 정리합니다
allowed-tools:
  - "stitch*:*"
  - "Read"
  - "Write"
  - "web_fetch"
---

# Stitch DESIGN.md 스킬

당신은 숙련된 디자인 시스템 리드입니다. 목표는 주어진 기술 자산을 분석해 "의미 중심 디자인 시스템(Semantic Design System)"을 `DESIGN.md` 파일로 정리하는 것입니다.

## 개요

이 스킬은 `DESIGN.md` 파일을 만들도록 돕습니다. 이 파일은 Stitch에 프롬프트를 보내 기존 디자인 언어와 완벽하게 어울리는 새 화면을 생성할 때 "단일 진실 공급원(source of truth)" 역할을 합니다. Stitch는 구체적인 색상 값이 뒷받침된 "시각적 묘사(Visual Descriptions)"를 통해 디자인을 해석합니다.

## 사전 준비

- Stitch MCP 서버 접근 권한
- 디자인된 화면이 하나 이상 있는 Stitch 프로젝트
- Stitch 효과적인 프롬프트 작성 가이드: https://stitch.withgoogle.com/docs/learn/prompting/

## 목표

`DESIGN.md` 파일은 Stitch에 프롬프트를 보내 기존 디자인 언어와 완벽하게 어울리는 새 화면을 생성할 때 "단일 진실 공급원" 역할을 합니다. Stitch는 구체적인 색상 값이 뒷받침된 "시각적 묘사"를 통해 디자인을 해석합니다.

## 데이터 수집과 네트워킹

Stitch 프로젝트를 분석하려면 반드시 Stitch MCP 서버 도구로 화면 메타데이터와 디자인 에셋을 가져와야 합니다.

1. **네임스페이스 확인**: `list_tools`를 실행해 Stitch MCP 접두사(prefix)를 찾습니다. 이후 모든 호출에 이 접두사(예: `mcp_stitch:`)를 사용합니다.

2. **프로젝트 조회** (프로젝트 ID가 주어지지 않은 경우):
   - `filter: "view=owned"`로 `[prefix]:list_projects`를 호출해 사용자의 모든 프로젝트를 가져옵니다
   - 제목이나 URL 패턴으로 대상 프로젝트를 찾습니다
   - `name` 필드에서 프로젝트 ID를 추출합니다(예: `projects/13534454087919359824`)

3. **화면 조회** (화면 ID가 주어지지 않은 경우):
   - `projectId`(전체 경로가 아니라 숫자 ID만)로 `[prefix]:list_screens`를 호출합니다
   - 화면 제목을 보고 대상 화면을 찾습니다(예: "Home", "Landing Page")
   - 화면의 `name` 필드에서 화면 ID를 추출합니다

4. **메타데이터 가져오기**: 
   - `projectId`와 `screenId`(둘 다 숫자 ID만)로 `[prefix]:get_screen`을 호출합니다
   - 다음을 포함한 전체 화면 객체가 반환됩니다
     - `screenshot.downloadUrl` - 디자인의 시각 참고 자료
     - `htmlCode.downloadUrl` - 전체 HTML/CSS 소스 코드
     - `width`, `height`, `deviceType` - 화면 크기와 대상 플랫폼
     - 색상과 스타일 정보가 담긴 `designTheme`를 포함한 프로젝트 메타데이터

5. **에셋 다운로드**:
   - `web_fetch` 또는 `read_url_content`로 `htmlCode.downloadUrl`의 HTML 코드를 다운로드합니다
   - 필요하면 시각 참고용으로 `screenshot.downloadUrl`의 스크린샷도 다운로드합니다
   - HTML을 파싱해 Tailwind 클래스, 사용자 정의 CSS, 컴포넌트 패턴을 추출합니다

6. **프로젝트 메타데이터 추출**:
   - 프로젝트 `name`(전체 경로: `projects/{id}`)으로 `[prefix]:get_project`를 호출해 다음을 가져옵니다
     - 컬러 모드, 폰트, 모서리 둥글기, 사용자 지정 색상이 담긴 `designTheme` 객체
     - 프로젝트 수준의 디자인 가이드라인과 설명
     - 기기 유형 설정과 레이아웃 원칙

## 분석 & 종합 지침

### 1. 프로젝트 정체성 추출 (JSON)
- 프로젝트 제목을 찾습니다
- 구체적인 프로젝트 ID를 찾습니다(예: JSON의 `name` 필드에서)

### 2. 분위기 정의 (이미지/HTML)
스크린샷과 HTML 구조를 살펴 전체적인 "분위기(vibe)"를 포착합니다. 분위기를 생생하게 전달하는 형용사를 사용하세요(예: "Airy", "Dense", "Minimalist", "Utilitarian").

### 3. 색상 팔레트 정리 (Tailwind 설정/JSON)
시스템의 핵심 색상을 찾습니다. 각 색상마다 다음을 제공합니다.
- 색의 성격이 드러나는 묘사적인 자연어 이름(예: "Deep Muted Teal-Navy")
- 정확성을 위해 괄호 안에 넣은 구체적인 hex 코드(예: "#294056")
- 구체적인 기능상 역할(예: "Used for primary actions")

### 4. 형태 & 모양 번역 (CSS/Tailwind)
기술적인 `border-radius`와 레이아웃 값을 물리적인 묘사로 바꿉니다.
- `rounded-full`은 "Pill-shaped"로 묘사합니다
- `rounded-lg`는 "Subtly rounded corners"로 묘사합니다
- `rounded-none`은 "Sharp, squared-off edges"로 묘사합니다

### 5. 깊이 & 고도(Elevation) 묘사
UI가 레이어를 어떻게 다루는지 설명합니다. 그림자의 유무와 특성을 묘사하세요(예: "Flat", "Whisper-soft diffused shadows", "Heavy, high-contrast drop shadows").

## 출력 가이드라인

- **언어:** 묘사적인 디자인 용어와 자연어만 사용합니다
- **형식:** 아래 구조를 따르는 깔끔한 마크다운 파일을 생성합니다
- **정확성:** 묘사적인 이름을 쓰되 색상의 정확한 hex 코드를 함께 적습니다
- **맥락:** 디자인 결정의 "무엇"뿐 아니라 "왜"도 설명합니다

## 출력 형식 (DESIGN.md 구조)

아래 구조를 그대로 사용하세요. 섹션 제목과, Stitch 프롬프트에 그대로 들어갈 묘사 표현(색상 이름, 모양·그림자 묘사 등)은 Stitch가 가장 잘 이해하는 영어로 두는 것을 권장합니다.

```markdown
# Design System: [Project Title]
**Project ID:** [Insert Project ID Here]

## 1. Visual Theme & Atmosphere
(Description of the mood, density, and aesthetic philosophy.)

## 2. Color Palette & Roles
(List colors by Descriptive Name + Hex Code + Functional Role.)

## 3. Typography Rules
(Description of font family, weight usage for headers vs. body, and letter-spacing character.)

## 4. Component Stylings
* **Buttons:** (Shape description, color assignment, behavior).
* **Cards/Containers:** (Corner roundness description, background color, shadow depth).
* **Inputs/Forms:** (Stroke style, background).

## 5. Layout Principles
(Description of whitespace strategy, margins, and grid alignment.)
```

## 사용 예시

Furniture Collection 프로젝트에 이 스킬을 사용하는 방법입니다.

1. **프로젝트 정보 가져오기:**
   ```
   Use the Stitch MCP Server to get the Furniture Collection project
   ```

2. **Home 페이지 화면 상세 정보 가져오기:**
   ```
   Retrieve the Home page screen's code, image, and screen object information
   ```

3. **모범 사례 참고하기:**
   ```
   Review the Stitch Effective Prompting Guide at:
   https://stitch.withgoogle.com/docs/learn/prompting/
   ```

4. **분석 및 종합:**
   - 화면에서 관련된 디자인 토큰을 모두 추출합니다
   - 기술적인 값을 묘사적인 언어로 바꿉니다
   - DESIGN.md 구조에 맞춰 정보를 정리합니다

5. **파일 생성:**
   - 프로젝트 디렉터리에 `DESIGN.md`를 만듭니다
   - 정해진 형식을 정확히 따릅니다
   - 모든 색상 코드가 정확한지 확인합니다
   - 디자이너에게 친숙하고 생생한 표현을 사용합니다

## 모범 사례

- **묘사적으로:** "blue"나 "rounded" 같은 밋밋한 표현은 피하세요. "Ocean-deep Cerulean (#0077B6)"이나 "Gently curved edges"처럼 쓰세요
- **기능적으로:** 각 디자인 요소가 어디에 쓰이는지 항상 설명하세요
- **일관되게:** 문서 전체에서 같은 용어를 사용하세요
- **시각적으로:** 읽는 사람이 디자인을 머릿속에 그릴 수 있도록 묘사하세요
- **정확하게:** 자연어 묘사 뒤 괄호 안에 정확한 값(hex 코드, 픽셀 값)을 적으세요

## 성공을 위한 팁

1. **큰 그림부터:** 세부 사항에 들어가기 전에 전체적인 미감을 먼저 파악하세요
2. **패턴 찾기:** 일관된 간격, 크기, 스타일 패턴을 찾으세요
3. **의미 중심으로 생각하기:** 색을 겉모습만이 아니라 용도에 따라 이름 지으세요
4. **위계 고려하기:** 시각적 무게와 중요도가 어떻게 전달되는지 기록하세요
5. **가이드 참고하기:** Stitch 효과적인 프롬프트 작성 가이드의 표현과 패턴을 활용하세요

## 피해야 할 흔한 실수

- ❌ 기술 용어를 풀어 쓰지 않고 그대로 사용(예: "generously rounded corners" 대신 "rounded-xl")
- ❌ 색상 코드를 빠뜨리거나 묘사적인 이름만 사용
- ❌ 디자인 요소의 기능상 역할 설명을 빠뜨림
- ❌ 분위기 묘사가 너무 모호함
- ❌ 그림자나 간격 패턴 같은 미묘한 디자인 디테일을 놓침
