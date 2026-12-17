---
name: stitch::manage-design-system
description: >-
  MCP 도구로 Stitch의 디자인 시스템을 관리합니다. 에셋 조회, Stitch 디자인 시스템
  생성·업데이트, 화면에 디자인 시스템 적용을 포함합니다.
allowed-tools:
  - "stitch*:*"
  - "Bash"
  - "Read"
  - "Write"
  - "web_fetch"
---

# 디자인 시스템

앞으로 만들 모든 화면이 일관성을 유지하도록, 프로젝트 디자인 언어의 "단일 기준
(source of truth)"을 만듭니다.

> [!NOTE]
> 이 스킬에 나오는 모든 도구(예: `get_screen`,
> `create_design_system_from_design_md`, `apply_design_system`)의 MCP 도구
> 접두사 처리 방법은 시스템 프롬프트의 지침을 따르세요.

## 📥 조회

Stitch 프로젝트를 분석하려면 Stitch MCP 도구로 메타데이터와 에셋을 가져와야
합니다.

1. **프로젝트 조회**: `list_projects`로 대상 `projectId`를 찾습니다.
2. **화면 조회**: 해당 `projectId`로 `list_screens`를 호출해 대표 화면(예:
   "Home", "Main Dashboard")을 찾습니다.
3. **메타데이터 가져오기**: 대상 화면으로 `get_screen`을 호출해
   `screenshot.downloadUrl`과 `htmlCode.downloadUrl`을 얻습니다.
4. **에셋 다운로드**: `read_url_content`로 HTML 코드를 가져옵니다.

## 🧠 설명으로 디자인 시스템 만들기

기존 화면에서 디자인 시스템을 추출해야 한다면 (`stitch-utilities` 플러그인의) `design-md` 스킬을 사용합니다.

기존 화면이 없거나(새 프로젝트) 사용자가 직접 설명을 제공한 경우(예: "dark theme, blue and purple, rounded, Inter font"):

1. 디자인 매핑(`stitch-utilities`의 `design-md` 스킬 또는 `generate-design` 스킬 참고)을 사용해 사용자의 모호한 표현을 정확한 값으로 바꿉니다.
2. 구체적인 hex 코드, 폰트 패밀리, 모서리 둥글기 값을 고릅니다.
3. `DESIGN.md` 파일을 생성합니다(구조는 `stitch-utilities`의 `design-md` 스킬 참고).
4. 아래의 "Stitch에서 디자인 시스템 생성 또는 업데이트" 단계로 넘어갑니다.

## 📝 출력 구조

`DESIGN.md` 파일은 (`stitch-utilities` 플러그인의) `design-md` 스킬에 정의된 구조를 따라야 합니다.

## 🚀 Stitch에서 디자인 시스템 생성 또는 업데이트

`.stitch/DESIGN.md`를 생성한 뒤에는 Stitch에서도 디자인 시스템을 반드시 생성하거나
업데이트하세요.

**디자인 시스템 생성 2단계:**

> [!WARNING]
> **Checkpoint — 사용자 확인 필수.**
> 업로드하기 전에 **반드시** 작업을 멈추고 사용자에게 확인을 받아야 합니다.
> 만들려는 디자인 시스템의 요약(표시 이름, 주요 색상, 폰트, 모서리 둥글기)을
> 보여주고, 명시적인 승인을 받은 뒤에 진행하세요. 사용자가 확인하기 전에는
> **절대** 업로드하지 마세요.

1. **`DESIGN.md` 업로드**:
   - **방법 A (권장 - 업로더 스크립트)**: `.md` 파일을 기본 지원하도록 수정된 `upload-to-stitch` Python 스크립트를 사용합니다. 이 스크립트는 마크다운 파일을 프로세스 안에서 base64로 인코딩해 `/v1/projects/{projectId}/screens:batchCreate` 엔드포인트로 보내므로 출력 토큰 한도를 우회합니다.
     ```bash
     python3 stitch-skills/plugins/stitch-design/skills/upload-to-stitch/scripts/upload_to_stitch.py \
       --project-id <PROJECT_ID> \
       --file-path /path/to/DESIGN.md \
       --api-key <API_KEY> \
       --generated-by <GENERATED_BY>
     ```
     `<GENERATED_BY>`에는 `DESIGN.md`를 만든 스킬이나 도구를 적습니다. 다른
     스킬에서 호출했다면 호출한 스킬 이름(예: `stitch::code-to-design`)을, 단독으로
     사용했다면 에이전트/도구 이름(예: `Gemini`, `Claude Code`)을 씁니다. 생략하면
     스크립트가 기본값 `UserUploadedDesignMd`를 사용합니다.

     업로드하면 `sourceScreen` ID와 `screenInstance` ID가 반환됩니다.
   - **방법 B (MCP 도구 직접 호출)**: `DESIGN.md`가 작다면(약 5KB 미만) `upload_design_md` MCP 도구를 직접 호출하고, base64로 인코딩한 디자인 마크다운 내용을 `designMdBase64`로 전달해도 됩니다.
2. **디자인 시스템 생성**: 업로드 직후 `create_design_system_from_design_md` 도구를 호출하고, `projectId`와 `selectedScreenInstance`(업로드 단계에서 반환된 `id`와 `sourceScreen` 포함)를 전달합니다.

업로드 스크립트와 `create_design_system_from_design_md`가 모두 끝나면 Stitch가
프로젝트 수준에서 디자인 토큰을 보관하므로, 생성 프롬프트에 토큰을 다시 넣을
필요가 없습니다.

## 🎨 화면에 디자인 시스템 적용

`apply_design_system`으로 기존 화면에 디자인 시스템을 적용합니다.

> [!IMPORTANT]
> `selectedScreenInstances`에는 `id`와 `sourceScreen`**만** 넣어야 합니다.
> 위치·크기 필드(`x`, `y`, `width`, `height`)를 절대 넣지 마세요. 넣으면 요청이
> "invalid argument" 오류로 실패합니다. 화면 인스턴스 ID는 `get_project`에서
> 얻습니다.

```json
{
  "projectId": "...",
  "assetId": "...",
  "selectedScreenInstances": [
    {
      "id": "...",
      "sourceScreen": "projects/.../screens/..."
    }
  ]
}
```

**필요한 ID를 얻는 방법:**
1. `get_project`를 호출해 `screenInstances`를 가져옵니다. 각 항목에는 `id`와
   `sourceScreen`이 있습니다.
2. `list_design_systems`를 호출해 디자인 시스템 `name`(형식:
   `assets/{assetId}`)을 가져옵니다. `assets/` 뒷부분을 `assetId`로 사용합니다.
3. `type: "DESIGN_SYSTEM_INSTANCE"`인 인스턴스는 걸러내고 실제 화면만
   전달합니다.

## 📋 프로젝트 메타데이터 갱신

`.stitch/DESIGN.md`를 작성한 뒤에는 `.stitch/metadata.json`도 생성하거나
업데이트해 `projectId`, `title`, 알려진 모든 화면, 디자인 시스템 요약을
기록합니다. 형식은 [examples/metadata.json](examples/metadata.json)을 참고하세요.

## 스키마 참고 자료

사용 가능한 모든 옵션이 담긴 `designSystem` 객체 전체 스키마는
[reference/tool-schema.md](reference/tool-schema.md)를 참고하세요.

## 💡 모범 사례

디자인 요소를 설명하는 모범 사례는 (`stitch-utilities` 플러그인의) `design-md` 스킬을 참고하세요.
