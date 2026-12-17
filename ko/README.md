# Stitch Design Skills

> 이 문서는 [영어 원문](../README.md)을 한국어로 옮긴 것입니다. 원문은 저장소 루트에 그대로 보존되어 있습니다.

[Google Stitch](https://stitch.withgoogle.com)용 에이전트 스킬과 플러그인 모음으로, [Agent Skills](https://agentskills.io) 오픈 표준을 따릅니다. Codex, Antigravity, Gemini CLI, Claude Code, Cursor, OpenCode(수동 설치) 같은 코딩 에이전트와 함께 사용할 수 있습니다.

## 빠른 시작

### 1. 플러그인 설치 (권장)
Stitch 플러그인 전체를 전역으로 가장 빠르게 설정하는 방법입니다.

#### Codex

Stitch Skills 마켓플레이스를 추가한 다음, 필요한 플러그인을 설치합니다.

<details open>
<summary><strong>CLI로 설치</strong> (권장)</summary>

```bash
codex plugin marketplace add google-labs-code/stitch-skills --ref main \
  --sparse .agents/plugins \
  --sparse plugins/stitch-design \
  --sparse plugins/stitch-build \
  --sparse plugins/stitch-utilities
```

> [!TIP]
> `--sparse` 플래그는 선택 사항입니다. 나열한 경로만 체크아웃해서
> 클론 속도를 높여 줍니다. 저장소 전체를 받으려면 생략하세요.

</details>

<details>
<summary><strong>Codex UI로 설치</strong></summary>

**Settings → Plugin Marketplaces → Add**로 이동해 다음과 같이 입력합니다.

| 항목 | 값 |
|---|---|
| **Source** | `https://github.com/google-labs-code/stitch-skills` |
| **Git ref** | `main` |
| **Sparse paths** | *(선택)* `.agents/plugins`, `plugins/stitch-design`, `plugins/stitch-build`, `plugins/stitch-utilities` |

</details>

마켓플레이스를 등록하고 나면 다음 플러그인을 원하는 대로 조합해 설치할 수 있습니다.

- **`stitch-design`** — 디자인 중심 스킬
- **`stitch-build`** — 빌드 및 컴포넌트 스킬
- **`stitch-utilities`** — 유틸리티 및 보조 스킬

#### Claude Code & Cursor

```bash
# Claude Code — 현재 프로젝트에 설치
npx plugins add google-labs-code/stitch-skills --scope project --target claude-code
```

```bash
# Cursor — 현재 워크스페이스에 설치
npx plugins add google-labs-code/stitch-skills --scope workspace --target cursor
```

#### OpenCode

OpenCode는 `npx plugins` / `npx skills`나 Codex/Claude 마켓플레이스 구조를 사용하지 **않습니다**.
스킬과 Stitch MCP 서버를 직접 설치해야 합니다.

**1. 스킬** — 필요한 스킬 폴더를 OpenCode가 찾을 수 있는 경로로 복사합니다.

```bash
# 프로젝트 로컬 (권장)
mkdir -p .opencode/skills
cp -R plugins/stitch-design/skills/generate-design .opencode/skills/generate-design
# plugins/*/skills/ 아래의 다른 스킬도 같은 방식으로 복사
```

OpenCode는 `.claude/skills/`와 `.agents/skills/`도 인식합니다([OpenCode 스킬 문서](https://opencode.ai/docs/skills/) 참고).

> **이름 규칙:** OpenCode는 스킬의 `name` 프론트매터가 소문자 kebab-case이고 디렉터리 이름과 일치해야 합니다. `stitch::…` 형식의 이름(또는 kebab-case가 아닌 이름)을 쓰는 스킬은 `name` 필드와 폴더 이름을 바꿔야 OpenCode에서 로드됩니다. `allowed-tools` 같은 추가 프론트매터는 무시됩니다.

**2. Stitch MCP** — [Stitch MCP 설정](https://stitch.withgoogle.com/docs/mcp/setup/)을 마친 뒤, 프로젝트의 `opencode.json` 또는 `~/.config/opencode/opencode.json`에 원격 MCP 항목을 추가합니다.

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "stitch": {
      "type": "remote",
      "url": "YOUR_STITCH_MCP_URL",
      "enabled": true
    }
  }
}
```

`YOUR_STITCH_MCP_URL`은 Stitch MCP 설정 과정에서 받은 엔드포인트로 바꾸세요(해당 가이드의 인증 정보와 환경 변수 설정도 그대로 필요합니다).

스킬 지침에 나오는 도구 이름이 OpenCode 내장 도구 이름과 다를 수 있습니다(`web_fetch` / `run_command` 대신 `webfetch` / `bash`). OpenCode용으로 스킬을 고칠 때는 OpenCode 도구 이름을 사용하세요.

### 2. 스킬 골라서 설치하기
필요한 스킬만 골라서 설치할 수 있습니다.

> [!IMPORTANT]
> Stitch Design Skills는 서로 의존하는 경우가 많습니다. 스킬을 골라서 설치한다면 필요한 의존 스킬도 모두 함께 설치하세요.

```bash
npx skills add google-labs-code/stitch-skills
```

다음 명령으로 플러그인과 스킬의 도움말을 볼 수 있습니다.

```bash
npx plugins --help

npx skills --help
```

## 사전 준비

이 스킬들을 쓰려면 에이전트 환경에 **Stitch MCP** 서버가 설정되어 실행 중이어야 합니다. [Stitch MCP 설정 가이드](https://stitch.withgoogle.com/docs/mcp/setup/)를 따라 서버를 등록하고 필요한 환경 변수와 인증 정보를 설정했는지 확인하세요.

> **문서 이동 팁:** [stitch.withgoogle.com/docs](https://stitch.withgoogle.com/docs/)의 링크가 엉뚱한 곳으로 리디렉션되면, 같은 호스트에서 목적지 경로를 직접 여세요(예: `https://stitch.withgoogle.com/docs/learn/device-types/`).

## 제공 플러그인

### 디자인 (`stitch-design`)

Stitch에서 디자인을 만들고, 관리하고, 다듬는 핵심 디자인 워크플로입니다.

| 스킬 | 설명 | 프롬프트 예시 |
|---|---|---|
| [stitch::code-to-design](plugins/stitch-design/skills/code-to-design/) | 프론트엔드 코드(React, Vue 등)를 HTML 추출 + 디자인 시스템 + 업로드 과정을 거쳐 Stitch 디자인으로 변환 | *"`/path/to/dashboard`에 있는 프론트엔드 코드를 'Dashboard-Migration-2026'이라는 Stitch 프로젝트에 업로드해 줘."* |
| [stitch::generate-design](plugins/stitch-design/skills/generate-design/) | 텍스트나 이미지로 새 화면을 생성하고, 기존 화면을 수정하고, 디자인 변형(variant)을 만듦 | · *"연애·데이트 아이디어 모바일 앱의 둘러보기 탭을 만들어 줘."*<br>· *"로그인 화면에 'Remember Me' 체크박스를 추가하고 버튼 색을 파란색으로 바꿔 줘."*<br>· *"홈 화면을 다크 모드와 고밀도 레이아웃으로 디자인 변형 3개 만들어 줘."* |
| [stitch::manage-design-system](plugins/stitch-design/skills/manage-design-system/) | Stitch의 디자인 시스템 관리 — DESIGN.md를 업로드하고 화면에 테마 적용 | *"`.stitch/DESIGN.md`에 있는 디자인 시스템을 업로드해서 모든 화면에 적용해 줘."* |
| [stitch::extract-design-md](plugins/stitch-design/skills/extract-design-md/) | 프론트엔드 소스 코드에서 바로 상세한 DESIGN.md를 추출 | *"`/src`를 분석해서 디자인 시스템을 `.stitch/DESIGN.md`로 추출해 줘."* |
| [stitch::extract-static-html](plugins/stitch-design/skills/extract-static-html/) | 실행 중인 웹앱에서 CSS와 이미지를 인라인으로 포함한 독립형 정적 HTML을 추출 | *"`http://localhost:3000/profile`의 정적 HTML 스냅샷을 추출해 줘."* |
| [stitch::upload-to-stitch](plugins/stitch-design/skills/upload-to-stitch/) | 로컬 에셋(이미지, 목업, HTML)을 Stitch 프로젝트에 업로드 | *"`.stitch/landing_page.html`을 Stitch 프로젝트 `projects/987654321`에 업로드해 줘."* |

---

### 빌드 (`stitch-build`)

Stitch 디자인을 바탕으로 코드를 생성하고, 프레임워크와 통합하고, 에셋을 만들어 냅니다.

| 스킬 | 설명 | 프롬프트 예시 |
|---|---|---|
| [stitch::react-components](plugins/stitch-build/skills/react-components/) | Stitch 화면을 React 컴포넌트 시스템으로 변환하고, 자동 검증과 디자인 토큰 일관성을 보장 | · *"Stitch 프로젝트 `projects/123`의 모든 화면을 React 컴포넌트로 변환해 줘."*<br>· *"앱을 Stitch 프로젝트 `13039335308618232534`의 최신 변경 사항에 맞춰 동기화해 줘."* |
| [stitch::react-native](plugins/stitch-build/skills/react-native/) | Stitch HTML 디자인을 StyleSheet와 플랫폼별 코드를 갖춘 프로덕션 수준의 React Native 컴포넌트로 변환 | · *"Stitch 디자인을 테마와 내비게이션을 제대로 갖춘 React Native 컴포넌트로 변환해 줘."*<br>· *"앱을 Stitch 프로젝트 `13039335308618232534`의 최신 변경 사항에 맞춰 동기화해 줘."* |
| [remotion](plugins/stitch-build/skills/remotion/) | Remotion으로 부드러운 전환과 확대 효과가 들어간 Stitch 프로젝트 소개 영상(walkthrough)을 생성 | *"Stitch 프로젝트 `projects/456`의 소개 영상을 만들어 줘."* |
| [shadcn-ui](plugins/stitch-build/skills/shadcn-ui/) | shadcn/ui 컴포넌트를 통합하고 이를 활용해 앱을 만드는 전문 가이드 | *"shadcn/ui를 설정하고 정렬·필터 기능이 있는 데이터 테이블을 만들어 줘."* |
| [react-vite-dashboard](plugins/stitch-build/skills/react-vite-dashboard/) | Stitch 화면을 TanStack Query, DESIGN.md 토큰, Web3 읽기 패턴을 사용하는 React + Vite 대시보드로 변환 | *"우리 DESIGN.md를 사용해서 이 Stitch 화면으로 DeFi 포트폴리오 대시보드를 만들어 줘."* |

---

### 유틸리티 (`stitch-utilities`)

프롬프트 개선, 디자인 명세 생성, 디자인 기준 준수를 돕는 보조 도구입니다.

| 스킬 | 설명 | 프롬프트 예시 |
|---|---|---|
| [design-md](plugins/stitch-utilities/skills/design-md/) | Stitch 프로젝트를 분석해 의미 중심 언어로 작성된 상세한 DESIGN.md 파일을 생성 | *"Stitch 프로젝트 `projects/123`을 분석해서 DESIGN.md를 만들어 줘."* |
| [enhance-prompt](plugins/stitch-utilities/skills/enhance-prompt/) | 막연한 UI 아이디어를 UI/UX 키워드를 담은 Stitch 최적화 프롬프트로 다듬음 | *"이 프롬프트를 개선해 줘: '설정 페이지 만들어 줘'."* |
| [stitch-loop](plugins/stitch-utilities/skills/stitch-loop/) | 프롬프트 하나로 자동 검증을 거친 다중 페이지 웹사이트 전체를 생성 | *"Stitch로 5페이지짜리 포트폴리오 웹사이트를 만들어 줘."* |
| [taste-design](plugins/stitch-utilities/skills/taste-design/) | 프리미엄급의 뻔하지 않은 UI 기준을 강제하는 DESIGN.md 파일을 생성 | *"엄격한 타이포그래피와 정교하게 맞춘 색상으로 프리미엄 DESIGN.md를 만들어 줘."* |

## 저장소 구조

```text
plugins/
├── stitch-design/          — 핵심 디자인 워크플로 플러그인
│   ├── plugin.json
│   └── skills/
│       ├── code-to-design/
│       ├── generate-design/
│       ├── manage-design-system/
│       ├── extract-design-md/
│       ├── extract-static-html/
│       └── upload-to-stitch/
├── stitch-build/           — 코드 생성 및 빌드 플러그인
│   ├── plugin.json
│   └── skills/
│       ├── react-components/    — stitch::react-components
│       ├── react-native/
│       ├── react-vite-dashboard/
│       ├── remotion/
│       └── shadcn-ui/
└── stitch-utilities/       — 디자인 유틸리티 및 보조 플러그인
    ├── plugin.json
    └── skills/
        ├── design-md/
        ├── enhance-prompt/
        ├── stitch-loop/
        └── taste-design/
```

각 스킬은 Agent Skills 표준을 따릅니다.

```text
skills/<skill-name>/
├── SKILL.md           — 에이전트의 "관제 센터(Mission Control)"
├── scripts/           — 실행 가능한 강제 도구 (검증 및 네트워킹)
├── resources/         — 지식 베이스 (체크리스트 및 스타일 가이드)
└── examples/          — 문법적으로 올바른 "모범 답안(Gold Standard)" 예제
```

## 새 스킬 추가하기

새 스킬은 모두 Agent Skills 오픈 표준을 구현하기 위해 위의 파일 구조를 따라야 합니다.

### 새 스킬로 만들면 좋은 아이디어
* **검증(Validation)**: Stitch HTML을 다른 UI 프레임워크로 변환하고 문법을 검증하는 스킬
* **데이터 분리(Decoupling Data)**: 디자인에 고정된 정적 콘텐츠를 외부 목(mock) 데이터 파일로 분리하는 스킬
* **디자인 생성(Generate Designs)**: 주어진 데이터를 바탕으로 Stitch에서 새 디자인 화면을 생성하는 스킬

이 프로젝트는 Google의 공식 지원 제품이 아닙니다. 또한 [Google 오픈소스 소프트웨어 취약점 보상 프로그램](https://bughunters.google.com/open-source-security)의 대상이 아닙니다.
