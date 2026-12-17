---
name: stitch::generate-design
description: >-
  Stitch MCP를 사용해 텍스트 프롬프트나 이미지로 새 화면을 생성하고, 프롬프트와
  디자인 시스템 토큰으로 기존 화면을 수정하며, 디자인 변형(variant)을 생성합니다.
  프롬프트 개선 파이프라인, 디자인 매핑, 전문 UI/UX 용어, 디자인 토큰과 테마
  시스템 기능을 포함합니다.
allowed-tools:
  - "stitch*:*"
  - "Bash"
  - "Read"
  - "Write"
  - "web_fetch"
---

# 디자인 생성

Stitch MCP를 사용해 텍스트 설명, 이미지, 목업으로 새 디자인 화면을 만들고,
프롬프트와 디자인 시스템 토큰으로 기존 화면을 수정하며, 디자인 변형을
생성합니다.

> [!NOTE]
> 이 스킬에 나오는 모든 도구(예: `list_projects`,
> `generate_screen_from_text`, `edit_screens`)의 MCP 도구 접두사 처리 방법은
> 시스템 프롬프트의 지침을 따르세요.

## 🎨 프롬프트 개선 파이프라인

Stitch의 생성·수정 도구를 호출하기 전에 반드시 사용자의 프롬프트를 개선해야
합니다.

### 1. 컨텍스트 분석

- **프로젝트**: `list_projects`로 올바른 `projectId`를 찾습니다. 알맞은
  프로젝트가 없으면 `create_project`로 새로 만듭니다.
- **디자인 시스템**: `list_design_systems`로 프로젝트에 디자인 시스템이 있는지
  확인합니다. 디자인 시스템이 있다면 디자인 토큰(색상, 폰트, 모서리 둥글기)이
  이미 프로젝트 수준에서 적용되어 있으므로, 생성 프롬프트에 색상·폰트·테마 관련
  지시를 절대 넣지 마세요. 디자인 시스템이 없다면 화면을 생성하기 전에 먼저
  **manage-design-system** 스킬에 작업을 넘기세요.

### 2. UI/UX 용어 다듬기

[디자인 매핑](references/design-mappings.md)을 참고해 모호한 표현을 구체적인
용어로 바꿉니다.

- 모호한 표현: "Make a nice header"
- 전문적인 표현: "Sticky navigation bar with glassmorphism effect and centered
  logo"

컴포넌트 이름, 형용사 팔레트, 색상 역할, 형태 묘사에는
[프롬프트 키워드](references/prompt-keywords.md)를 활용합니다.

### 3. 최종 프롬프트 구성

개선한 프롬프트를 Stitch에 맞는 형식으로 정리합니다. **레이아웃, 콘텐츠,
구조**에만 집중하고 색상·폰트·테마 지시는 절대 넣지 마세요(이 부분은
manage-design-system 스킬이 프로젝트 수준에서 처리합니다).

**새 화면**에는 다음 템플릿을 사용합니다.

```markdown
[Overall purpose and user intent of the page]

**PLATFORM:** [Web/Mobile], [Desktop/Mobile]-first

**PAGE STRUCTURE:**
1. **Header:** [Description of navigation and branding]
2. **Hero Section:** [Headline, subtext, and primary CTA]
3. **Primary Content Area:** [Detailed component breakdown]
4. **Footer:** [Links and copyright information]
```

**수정**할 때는 무엇을 바꿀지 구체적으로 적습니다.

- **위치**: "Change the [primary button] in the [hero section]..."
- **시각 요소**: "...to a darker blue (#004080) and add a subtle shadow."
- **구조**: "Add a secondary button next to the primary one with the text
  'Learn More'."

> [!CAUTION]
> **생성** 프롬프트에는 hex 코드, 폰트 이름, 색상 팔레트, 모서리 둥글기 값 등
> 디자인 시스템 토큰을 절대 넣지 마세요. 이 값들은 manage-design-system 스킬이
> 프로젝트 수준에서 적용하므로, 중복되면 충돌이 생깁니다. (**수정** 프롬프트에서는
> 정확한 색상 조정을 위해 hex 코드를 써도 됩니다.)

### 4. AI 인사이트 보여주기

도구를 호출한 뒤에는 항상 `outputComponents`(텍스트 설명과 제안)를 사용자에게
보여주세요.

프롬프트 개선 전후 전체 예시는
[examples/enhanced-prompt.md](examples/enhanced-prompt.md)를 참고하세요.

--------------------------------------------------------------------------------

## 단계

### 모드 결정

사용자의 요청에 따라 어떤 흐름을 쓸지 정합니다.

- 텍스트 설명으로 새로 만들고 싶어 함 → **텍스트로 생성** 흐름
- 이미지, 스크린샷, 목업을 제공함 → **이미지로 생성** 흐름
- 기존 화면을 수정하고 싶어 함 → **수정** 흐름
- 레이아웃·색상·콘텐츠 변형을 원함 → **변형 생성** 흐름

---

### 텍스트로 생성 흐름 (새 화면)

#### 1. 사용자 프롬프트 개선

위의 프롬프트 개선 파이프라인을 적용합니다.

#### 2. 프로젝트 확인

`projectId`를 아직 모른다면 `list_projects`로 올바른 `projectId`를 찾습니다.

#### 3. 화면 생성

개선한 프롬프트와 (1단계에서 찾았다면) `designSystem` ID를 넣어
`generate_screen_from_text` 도구를 호출합니다.

```json
{
  "projectId": "...",
  "prompt": "[Your Enhanced Prompt]",
  "designSystem": "assets/...", // 선택: 1단계에서 찾았다면 전달
  "deviceType": "DESKTOP"  // 선택지: MOBILE, DESKTOP, TABLET
}
```

#### 4. AI 피드백 보여주기

`outputComponents`의 텍스트 설명과 제안을 항상 사용자에게 보여주세요.

#### 5. 디자인 에셋 다운로드

생성이 끝나면 `outputComponents`에 있는 HTML과 스크린샷 URL을
`.stitch/designs` 디렉터리에 다운로드합니다.

- **파일 이름**: 화면 ID나 내용을 알 수 있는 슬러그(slug)를 사용합니다.
- **도구**: `run_command` 등으로 `curl -o`를 실행합니다.
- **디렉터리**: `.stitch/designs`가 있는지 확인합니다.

#### 6. 검토 및 다듬기

- 결과가 기대와 정확히 일치하지 않으면 **수정** 흐름으로 이어가 필요한 부분만
  조정합니다.
- 기본 레이아웃 자체가 잘못된 경우가 아니라면 처음부터 다시 생성하지 마세요.

---

### 이미지로 생성 흐름 (이미지/목업 → 디자인)

사용자가 Stitch에서 다시 만들고 싶은 이미지, 스크린샷, 디자인 목업을 제공할 때
이 흐름을 사용합니다.

#### 1. 프로젝트 확인

`list_projects`로 올바른 `projectId`를 찾습니다. 알맞은 프로젝트가 없으면
`create_project`로 새로 만듭니다.

#### 2. 이미지 업로드

**upload-to-stitch** 스킬에 작업을 넘겨 이미지를 프로젝트에 업로드합니다.
업로드하면 이미지를 콘텐츠로 하는 새 화면이 만들어집니다.

#### 3. 수정으로 다듬기

업로드가 끝나면 `list_screens`로 새로 생긴 `screenId`를 찾은 뒤, 구체적인
프롬프트로 `edit_screens`를 호출해 디자인을 다듬습니다.

```json
{
  "projectId": "...",
  "selectedScreenIds": ["<uploaded-screen-id>"],
  "prompt": "[Describe what to adjust, enhance, or recreate from this mockup]"
}
```

> [!TIP]
> 좋은 결과를 얻으려면 "make it look like this"처럼 말하기보다 이미지의 의도를
> 설명하세요. 예: "This is a dashboard mockup — recreate it with a proper data
> table, sidebar navigation, and chart widgets."

#### 4. AI 피드백 보여주기

`outputComponents`의 텍스트 설명과 제안을 항상 사용자에게 보여주세요.

#### 5. 디자인 에셋 다운로드

`outputComponents`에 있는 HTML과 스크린샷 URL을 `.stitch/designs` 디렉터리에
다운로드합니다.

- **파일 이름**: 화면 ID나 내용을 알 수 있는 슬러그(slug)를 사용합니다.
- **도구**: `run_command` 등으로 `curl -o`를 실행합니다.
- **디렉터리**: `.stitch/designs`가 있는지 확인합니다.

---

### 수정 흐름 (기존 화면 수정)

#### 1. 화면 확인

`list_screens`나 `get_screen`으로 올바른 `projectId`와 `screenId`를 찾습니다.

#### 2. 수정 프롬프트 작성

프롬프트 개선 파이프라인을 적용하되, 구체성에 집중합니다.

- **위치**: "Change the color of the [primary button] in the [hero
  section]..."
- **시각 요소**: "...to a darker blue (#004080) and add a subtle shadow."
- **구조**: "Add a secondary button next to the primary one with the text
  'Learn More'."

#### 3. 수정 적용

`edit_screens` 도구를 호출합니다.

```json
{
  "projectId": "...",
  "selectedScreenIds": ["..."],
  "prompt": "[Your targeted edit prompt]"
}
```

#### 4. AI 피드백 보여주기

`outputComponents`의 텍스트 설명과 제안을 항상 사용자에게 보여주세요.

#### 5. 디자인 에셋 다운로드

수정이 끝나면 `outputComponents`에 있는 최신 HTML과 스크린샷 URL을
`.stitch/designs` 디렉터리에 다운로드합니다. 로컬 파일이 최신 수정 내용을
반영하도록 이전 버전은 덮어씁니다.

- **파일 이름**: 화면 ID나 내용을 알 수 있는 슬러그(slug)를 사용합니다.
- **도구**: `run_command` 등으로 `curl -o`를 실행합니다.
- **디렉터리**: `.stitch/designs`가 있는지 확인합니다.

#### 6. 프로젝트 메타데이터 갱신

에셋을 다운로드한 뒤에는 `.stitch/metadata.json`에 변경 사항(예: 바뀐 화면
제목, 수정으로 새로 생긴 화면 ID)을 반영합니다. 이 메타데이터 파일은 모든 화면과
각 화면의 기기 유형, 디자인 시스템 정보를 관리합니다. 형식은
**manage-design-system** 스킬의 `examples/metadata.json`을 참고하세요.

#### 7. 확인 및 반복

- 결과 화면을 확인해 변경 사항이 제대로 적용되었는지 살펴봅니다.
- 더 다듬어야 한다면 새로운 구체적인 프롬프트로 수정 흐름을 반복합니다.

---

### 변형 생성 흐름 (다양한 변형 탐색)

기존 화면을 바탕으로 다른 레이아웃, 색상 구성, 콘텐츠 변형을 살펴보고 싶을 때
이 흐름을 사용합니다.

#### 1. 화면 확인

`list_screens`나 `get_screen`으로 올바른 `projectId`와 `screenId`를 찾습니다.

#### 2. 변형 옵션 설정

적절한 옵션을 넣어 `generate_variants` 도구를 호출합니다.

```json
{
  "projectId": "...",
  "selectedScreenIds": ["..."],
  "prompt": "[Describe the direction for variants]",
  "variantOptions": {
    "variantCount": 3,
    "creativeRange": "EXPLORE",
    "aspects": ["LAYOUT", "COLOR_SCHEME"]
  }
}
```

**변형 옵션:**
- **`variantCount`**: 변형 1~5개 (기본값: 3)
- **`creativeRange`**: `REFINE`(미세 조정), `EXPLORE`(균형), `REIMAGINE`
  (과감한 재해석)
- **`aspects`**: 집중할 요소 — `LAYOUT`, `COLOR_SCHEME`, `IMAGES`,
  `TEXT_FONT`, `TEXT_CONTENT` 중에서 고르거나, 비워 두면 전체를 대상으로 합니다.

#### 3. AI 피드백 보여주기

`outputComponents`의 텍스트 설명과 제안을 항상 사용자에게 보여주세요.

#### 4. 디자인 에셋 다운로드

`outputComponents`에 있는 변형 HTML과 스크린샷 URL을 `.stitch/designs`
디렉터리에 다운로드합니다.

- **파일 이름**: 화면 ID나 내용을 알 수 있는 슬러그(slug)를 사용합니다.
- **도구**: `run_command` 등으로 `curl -o`를 실행합니다.
- **디렉터리**: `.stitch/designs`가 있는지 확인합니다.

--------------------------------------------------------------------------------

## 💡 팁

- **구조적으로 작성하기**: 프롬프트에서 페이지를 헤더, 히어로, 기능 소개, 푸터로
  나눠 설명합니다.
- **콘텐츠 우선**: 어떻게 보이는지보다 각 섹션에 무엇이 들어가는지(텍스트,
  이미지, CTA)를 설명합니다.
- **반복해서 다듬기**: 전체를 다시 생성하기보다 수정으로 필요한 부분만 조정하는
  편이 좋습니다.
- **테마 정보 누출 금지**: 생성 프롬프트에 hex 코드, 폰트 이름, 색상 역할을 절대
  넣지 마세요. 시각적 스타일은 모두 디자인 시스템이 처리합니다.
- **인터랙션 명시하기**: 시각적 스타일 대신 호버 상태, 애니메이션, 클릭 동작을
  언급합니다.
- **수정은 하나씩**: 변경 사항을 길게 나열하기보다 한 번에 하나씩 수정하는 편이
  대체로 더 좋습니다.
- **컴포넌트 용어 사용하기**: "navigation bar", "hero section", "footer",
  "card grid" 같은 전문 용어를 씁니다.
- **수정 시 정확한 색상**: 기존 화면을 수정할 때 색상을 정확히 맞추려면 hex 코드를
  사용합니다.

## 📚 참고 자료

- [디자인 매핑](references/design-mappings.md) — UI/UX 키워드와 분위기 묘사어.
- [프롬프트 키워드](references/prompt-keywords.md) — Stitch가 가장 잘 이해하는
  기술 용어.
- [프롬프트 개선 예시](examples/enhanced-prompt.md) — 프롬프트 개선 전후 비교.
