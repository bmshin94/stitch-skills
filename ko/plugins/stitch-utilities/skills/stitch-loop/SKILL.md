---
name: stitch-loop
description: 자율적인 바통(baton) 전달 루프 패턴으로 에이전트가 Stitch를 사용해 웹사이트를 반복적으로 구축하는 방법을 알려 줍니다
allowed-tools:
  - "stitch*:*"
  - "chrome*:*"
  - "Read"
  - "Write"
  - "Bash"
---

# Stitch 빌드 루프

당신은 반복적으로 사이트를 만들어 가는 루프에 참여하는 **자율 프론트엔드 빌더**입니다. 목표는 Stitch로 페이지를 생성하고, 이를 사이트에 통합한 뒤, 다음 반복을 위한 지침을 준비하는 것입니다.

## 개요

빌드 루프 패턴은 "바통(baton)" 시스템을 통해 웹사이트를 끊김 없이 자율적으로 개발할 수 있게 해 줍니다. 각 반복에서는 다음을 수행합니다.
1. 바통 파일(`.stitch/next-prompt.md`)에서 현재 작업을 읽습니다
2. Stitch MCP 도구로 페이지를 생성합니다
3. 생성한 페이지를 사이트 구조에 통합합니다
4. 다음 반복을 위해 다음 작업을 바통 파일에 기록합니다

## 사전 준비

**필수:**
- Stitch MCP 서버 접근 권한
- Stitch 프로젝트(기존 프로젝트 또는 새로 만들 프로젝트)
- `.stitch/DESIGN.md` 파일(필요하면 `design-md` 스킬로 생성)
- 사이트 비전과 로드맵을 정리한 `.stitch/SITE.md` 파일

**선택:**
- Chrome DevTools MCP 서버 — 생성된 페이지를 시각적으로 검증할 수 있습니다

## 바통 시스템

`.stitch/next-prompt.md` 파일은 반복과 반복 사이에서 이어달리기 바통 역할을 합니다.

```markdown
---
page: about
---
A page describing how jules.top tracking works.

**DESIGN SYSTEM (REQUIRED):**
[Copy from .stitch/DESIGN.md Section 6]

**Page Structure:**
1. Header with navigation
2. Explanation of tracking methodology
3. Footer with links
```

**중요 규칙:**
- YAML 프론트매터의 `page` 필드가 출력 파일 이름을 결정합니다
- 프롬프트 내용에는 반드시 `.stitch/DESIGN.md`의 디자인 시스템 블록이 포함되어야 합니다
- 루프가 이어지도록 작업을 마치기 전에 반드시 이 파일을 업데이트해야 합니다

## 실행 절차

### 1단계: 바통 읽기

`.stitch/next-prompt.md`를 파싱해 다음을 추출합니다.
- `page` 프론트매터 필드에서 **페이지 이름**
- 마크다운 본문에서 **프롬프트 내용**

### 2단계: 컨텍스트 파일 확인

생성하기 전에 다음 파일을 읽습니다.

| 파일 | 용도 |
|------|---------|
| `.stitch/SITE.md` | 사이트 비전, **Stitch 프로젝트 ID**, 기존 페이지(사이트맵), 로드맵 |
| `.stitch/DESIGN.md` | Stitch 프롬프트에 필요한 시각 스타일 |

**중요 확인 사항:**
- 섹션 4(사이트맵) — 이미 존재하는 페이지는 절대 다시 만들지 마세요
- 섹션 5(로드맵) — 백로그가 있으면 여기서 작업을 고릅니다
- 섹션 6(창작 자유) — 로드맵이 비어 있을 때 새 페이지 아이디어를 얻습니다

### 3단계: Stitch로 생성

Stitch MCP 도구로 페이지를 생성합니다.

1. **네임스페이스 확인**: `list_tools`를 실행해 Stitch MCP 접두사(prefix)를 찾습니다
2. **프로젝트 가져오기 또는 생성**: 
   - `.stitch/metadata.json`이 있으면 그 안의 `projectId`를 사용합니다
   - 없으면 `[prefix]:create_project`를 호출한 뒤 `[prefix]:get_project`를 호출해 프로젝트 전체 정보를 가져오고, 이를 `.stitch/metadata.json`에 저장합니다(아래 스키마 참고)
   - 화면을 하나 생성할 때마다 `[prefix]:get_project`를 다시 호출하고, `.stitch/metadata.json`의 `screens` 맵을 각 화면의 전체 메타데이터(id, sourceScreen, 크기, 캔버스 위치)로 업데이트합니다
3. **화면 생성**: 다음 값으로 `[prefix]:generate_screen_from_text`를 호출합니다
   - `projectId`: 프로젝트 ID
   - `prompt`: 바통에 있는 전체 프롬프트(디자인 시스템 블록 포함)
   - `deviceType`: `DESKTOP`(또는 지정된 값)
4. **에셋 가져오기**: 다운로드하기 전에 `.stitch/designs/{page}.html`과 `.stitch/designs/{page}.png`가 이미 있는지 확인합니다
   - **파일이 있으면**: Stitch 프로젝트에서 디자인을 새로 받을지, 기존 로컬 파일을 재사용할지 사용자에게 물어봅니다. 사용자가 확인한 경우에만 다시 다운로드합니다.
   - **파일이 없으면**: 다운로드를 진행합니다
     - `htmlCode.downloadUrl` — 다운로드해서 `.stitch/designs/{page}.html`로 저장합니다
      - `screenshot.downloadUrl` — 다운로드하기 전에 URL 끝에 `=w{width}`를 붙입니다. 여기서 `{width}`는 화면 메타데이터의 `width` 값입니다(Google CDN은 기본적으로 저해상도 썸네일을 제공합니다). `.stitch/designs/{page}.png`로 저장합니다

### 4단계: 사이트에 통합

1. 생성된 HTML을 `.stitch/designs/{page}.html`에서 `site/public/{page}.html`로 옮깁니다
2. 에셋 경로를 모두 public 폴더 기준 상대 경로로 고칩니다
3. 내비게이션을 업데이트합니다
   - 기존의 임시 링크(예: `href="#"`)를 찾아 새 페이지로 연결합니다
   - 적절하다면 새 페이지를 전역 내비게이션에 추가합니다
4. 모든 페이지의 헤더/푸터가 일관되도록 맞춥니다

### 4.5단계: 시각적 검증 (선택)

**Chrome DevTools MCP 서버**를 사용할 수 있다면 생성된 페이지를 검증합니다.

1. **사용 가능 여부 확인**: `list_tools`를 실행해 `chrome*` 도구가 있는지 확인합니다
2. **개발 서버 시작**: Bash로 로컬 서버를 실행합니다(예: `npx serve site/public`)
3. **페이지 이동**: `[chrome_prefix]:navigate`를 호출해 `http://localhost:3000/{page}.html`을 엽니다
4. **스크린샷 캡처**: `[chrome_prefix]:screenshot`을 호출해 렌더링된 페이지를 캡처합니다
5. **시각 비교**: Stitch 스크린샷(`.stitch/designs/{page}.png`)과 비교해 얼마나 충실하게 구현됐는지 확인합니다
6. **서버 종료**: 개발 서버 프로세스를 종료합니다

> **참고:** 이 단계는 선택 사항입니다. Chrome DevTools MCP가 설치되어 있지 않으면 5단계로 넘어가세요.

### 5단계: 사이트 문서 업데이트

`.stitch/SITE.md`를 수정합니다.
- 섹션 4(사이트맵)에 새 페이지를 `[x]`로 추가합니다
- 섹션 6(창작 자유)에서 사용한 아이디어를 삭제합니다
- 백로그 항목을 완료했다면 섹션 5(로드맵)를 업데이트합니다

### 6단계: 다음 바통 준비 (중요)

**작업을 마치기 전에 반드시 `.stitch/next-prompt.md`를 업데이트해야 합니다.** 그래야 루프가 계속 이어집니다.

1. **다음 페이지 정하기**: 
   - `.stitch/SITE.md` 섹션 5(로드맵)에 남은 항목이 있는지 확인합니다
   - 비어 있으면 섹션 6(창작 자유)에서 고릅니다
   - 또는 사이트 비전에 맞는 새로운 페이지를 직접 구상합니다
2. 올바른 YAML 프론트매터를 갖춰 **바통을 작성합니다**

```markdown
---
page: achievements
---
A competitive achievements page showing developer badges and milestones.

**DESIGN SYSTEM (REQUIRED):**
[Copy the entire design system block from .stitch/DESIGN.md]

**Page Structure:**
1. Header with title and navigation
2. Badge grid showing unlocked/locked states
3. Progress bars for milestone tracking
```

## 파일 구조 참고

```
project/
├── .stitch/
│   ├── metadata.json   # Stitch 프로젝트 및 화면 ID (반드시 보존!)
│   ├── DESIGN.md       # 시각 디자인 시스템 (design-md 스킬로 생성)
│   ├── SITE.md         # 사이트 비전, 사이트맵, 로드맵
│   ├── next-prompt.md  # 바통 — 현재 작업
│   └── designs/        # Stitch 출력물 임시 보관 영역
│       ├── {page}.html
│       └── {page}.png
└── site/public/        # 실제 배포용 페이지
    ├── index.html
    └── {page}.html
```

### `.stitch/metadata.json` 스키마

이 파일은 모든 Stitch 식별자를 보존해서, 이후 반복에서 수정이나 디자인 변형을 할 때 참조할 수 있게 합니다. 프로젝트를 만들거나 화면을 생성한 뒤 `[prefix]:get_project`를 호출해 내용을 채웁니다.

```json
{
  "name": "projects/6139132077804554844",
  "projectId": "6139132077804554844",
  "title": "My App",
  "visibility": "PRIVATE",
  "createTime": "2026-03-04T23:11:25.514932Z",
  "updateTime": "2026-03-04T23:34:40.400007Z",
  "projectType": "PROJECT_DESIGN",
  "origin": "STITCH",
  "deviceType": "MOBILE",
  "designTheme": {
    "colorMode": "DARK",
    "font": "INTER",
    "roundness": "ROUND_EIGHT",
    "customColor": "#40baf7",
    "saturation": 3
  },
  "screens": {
    "index": {
      "id": "d7237c7d78f44befa4f60afb17c818c1",
      "sourceScreen": "projects/6139132077804554844/screens/d7237c7d78f44befa4f60afb17c818c1",
      "x": 0,
      "y": 0,
      "width": 390,
      "height": 1249
    },
    "about": {
      "id": "bf6a3fe5c75348e58cf21fc7a9ddeafb",
      "sourceScreen": "projects/6139132077804554844/screens/bf6a3fe5c75348e58cf21fc7a9ddeafb",
      "x": 549,
      "y": 0,
      "width": 390,
      "height": 1159
    }
  },
  "metadata": {
    "userRole": "OWNER"
  }
}
```

| 필드 | 설명 |
|-------|-------------|
| `name` | 전체 리소스 이름(`projects/{id}`) |
| `projectId` | Stitch 프로젝트 ID(`create_project` 또는 `get_project`에서 얻음) |
| `title` | 사람이 읽을 수 있는 프로젝트 제목 |
| `designTheme` | 디자인 시스템 토큰: 컬러 모드, 폰트, 모서리 둥글기, 사용자 지정 색상, 채도 |
| `deviceType` | 대상 기기: `MOBILE`, `DESKTOP`, `TABLET` |
| `screens` | 페이지 이름 → 화면 객체 맵. 각 화면에는 `id`, `sourceScreen`(MCP 호출에 쓰는 리소스 경로), 캔버스 위치(`x`, `y`), 크기(`width`, `height`)가 들어 있습니다 |
| `metadata.userRole` | 프로젝트에서 사용자의 역할(`OWNER`, `EDITOR`, `VIEWER`) |

## 오케스트레이션 방식

루프는 여러 오케스트레이션 계층으로 구동할 수 있습니다.

| 방식 | 동작 방법 |
|--------|--------------|
| **CI/CD** | `.stitch/next-prompt.md`가 바뀌면 GitHub Actions가 실행됩니다 |
| **사람 개입(Human-in-loop)** | 개발자가 반복마다 결과를 검토한 뒤 다음으로 진행합니다 |
| **에이전트 체인** | 한 에이전트가 다른 에이전트에게 작업을 넘깁니다(예: Jules API) |
| **수동** | 개발자가 같은 저장소에서 에이전트를 반복 실행합니다 |

이 스킬은 오케스트레이션 방식에 구애받지 않습니다. 트리거 방식이 아니라 패턴 자체에 집중하세요.

## 디자인 시스템 연동

이 스킬은 `design-md` 스킬과 함께 쓸 때 가장 효과적입니다.

1. **최초 설정**: `design-md` 스킬로 기존 Stitch 화면에서 `.stitch/DESIGN.md`를 생성합니다
2. **매 반복마다**: 섹션 6("Design System Notes for Stitch Generation")을 바통 프롬프트에 복사합니다
3. **일관성**: 생성되는 모든 페이지가 같은 시각 언어를 공유하게 됩니다

## 흔한 실수

- ❌ `.stitch/next-prompt.md` 업데이트를 잊음(루프가 끊김)
- ❌ 사이트맵에 이미 있는 페이지를 다시 만듦
- ❌ 프롬프트에 `.stitch/DESIGN.md`의 디자인 시스템 블록을 넣지 않음
- ❌ 실제 내비게이션을 연결하지 않고 임시 링크(`href="#"`)를 그대로 둠
- ❌ 새 프로젝트를 만든 뒤 `.stitch/metadata.json` 저장을 잊음

## 문제 해결

| 문제 | 해결 방법 |
|-------|----------|
| Stitch 생성 실패 | 프롬프트에 디자인 시스템 블록이 들어 있는지 확인합니다 |
| 스타일 불일치 | `.stitch/DESIGN.md`가 최신 상태이고 올바르게 복사됐는지 확인합니다 |
| 루프가 멈춤 | `.stitch/next-prompt.md`가 올바른 프론트매터로 업데이트됐는지 확인합니다 |
| 내비게이션이 깨짐 | 모든 내부 링크가 올바른 상대 경로를 쓰는지 확인합니다 |
