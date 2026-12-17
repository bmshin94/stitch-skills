# Stitch Skills 완전 분석 가이드 (한국어)

> 정리일: 2026-12-17
> 원본 저장소: https://github.com/google-labs-code/stitch-skills
> 내 포크: https://github.com/bmshin94/stitch-skills
> Google Stitch 서비스: https://stitch.withgoogle.com
> Stitch MCP 설정 가이드: https://stitch.withgoogle.com/docs/mcp/setup/

이 문서는 저장소 전체 파일(91개, 약 1만 4천 줄)을 하나씩 확인하고 나눈 대화를 정리한 것입니다.

---

## 1. 이게 뭐야? (전수조사 결과)

### 한 줄 정의
**구글의 AI 디자인 툴 "Stitch"를 AI 코딩 에이전트(Claude Code, Codex, Gemini CLI, Cursor 등)가 잘 다루도록 가르치는 "업무 매뉴얼 모음집"**입니다.

- **Google Stitch**: 구글 랩스의 실험 서비스로, 글이나 이미지를 주면 AI가 웹/앱 UI 화면을 디자인하고 HTML 코드까지 만들어 줍니다.
- **이 저장소**: 에이전트에게 "Stitch는 이렇게 호출하고, 결과물은 이렇게 받아서, 이런 순서로 코드로 바꿔라"를 알려주는 `SKILL.md` 문서와 보조 스크립트 모음입니다.
- 라이선스는 **Apache-2.0**이라 상업적으로 써도 됩니다. 다만 구글이 공식 지원하는 제품은 아닙니다.
- 루트의 `CLAUDE.md`는 큐레이터 봇이 자동으로 쓴 소개글이라 조금 과장돼 있습니다. 실제로는 **Stitch와 함께 쓰는 도구**입니다.

### 전체 구조

```text
stitch-skills/
├── README.md, CONTRIBUTING.md, SECURITY.md, LICENSE  ← 설명서, 기여 규칙, 보안 정책, 라이선스
├── .agents/plugins/marketplace.json  ← "플러그인 3개가 있다"는 마켓플레이스 목록
├── .github/workflows/validate-skills.yml  ← 예제 컴포넌트가 규칙을 지키는지 자동 검사 (CI)
└── plugins/
    ├── stitch-design/     ← 🎨 디자인 만들기·관리 (스킬 6개)
    ├── stitch-build/      ← 🔨 디자인을 코드로 바꾸기 (스킬 5개)
    └── stitch-utilities/  ← 🧰 보조 도구 (스킬 5개)
```

각 스킬 폴더 안의 공통 구성:

| 폴더/파일 | 역할 | 비유 |
|---|---|---|
| `SKILL.md` | 에이전트가 읽는 작업 지시서 | 업무 매뉴얼 |
| `scripts/` | 실제로 실행되는 프로그램 (다운로드, 업로드, 검증) | 업무 도구 |
| `resources/`, `references/` | 체크리스트, 키워드 사전, 템플릿 | 참고 자료 |
| `examples/` | "이렇게 만들면 100점"인 모범 답안 | 정답 예시 |

### 플러그인 1: `stitch-design` (디자인 만들기·관리)

| 스킬 | 하는 일 | 핵심 파일 |
|---|---|---|
| `generate-design` | 글이나 이미지로 새 화면 만들기, 기존 화면 수정, 변형 버전(다크모드 등) 생성. 생성 전에 프롬프트를 전문 용어로 자동 보강 | `references/design-mappings.md`, `prompt-keywords.md` |
| `code-to-design` | 이미 만든 React/Vue/Angular 앱을 거꾸로 Stitch 디자인으로 옮기기. 아래 3개 스킬을 순서대로 묶어 실행 | `SKILL.md` |
| `extract-static-html` | 실행 중인 웹앱(localhost)을 Puppeteer(헤드리스 크롬)로 찍어서 CSS·이미지까지 들어간 HTML 한 파일로 저장 | `scripts/snapshot.ts` (1,469줄), `extract_inline_html.ts`, `post_process.ts` |
| `extract-design-md` | 소스코드만 읽고 색상·폰트·간격 규칙을 `DESIGN.md`로 뽑기. 앱을 실행할 필요 없음 | `references/` 안에 React+Tailwind, Vue, Svelte, Angular, 순수 CSS 가이드 |
| `manage-design-system` | `DESIGN.md`를 Stitch에 올려 디자인 시스템으로 등록하고 모든 화면에 테마 적용 | `reference/tool-schema.md` |
| `upload-to-stitch` | 이미지·HTML·마크다운 파일을 Stitch 프로젝트에 업로드 | `scripts/upload_to_stitch.py` |

> 💡 `upload_to_stitch.py`가 따로 있는 이유: AI가 파일을 직접 올리려면 파일 전체를 base64 글자로 "말해야" 하는데, AI 출력 한도(약 16K 토큰)를 넘어 잘려버립니다. 그래서 스크립트가 직접 HTTP로 전송합니다.

### 플러그인 2: `stitch-build` (디자인 → 코드)

| 스킬 | 하는 일 | 핵심 파일 |
|---|---|---|
| `react-components` | Stitch 화면을 Vite + React + TypeScript 컴포넌트로 변환. 디자인이 바뀌면 동기화도 가능 | `scripts/fetch-stitch.sh` (다운로드), `scripts/validate.js` (AST 검사: Props 인터페이스 유무, 하드코딩 색상 검출), `resources/style-guide.json` |
| `react-native` | 같은 과정을 모바일 앱(React Native, StyleSheet)용으로 | `scripts/validate.js`, `examples/gold-standard-card.tsx` |
| `react-vite-dashboard` | 데이터가 많은 대시보드용 (TanStack Query, React Router, 선택적으로 ethers/viem 같은 Web3) | `SKILL.md` |
| `shadcn-ui` | shadcn/ui 컴포넌트 설치·커스터마이징 가이드. Stitch 없이도 사용 가능 | `resources/` 안 4개 가이드(설치, 카탈로그, 커스터마이징, 마이그레이션), `examples/` 폼·로그인·데이터테이블 |
| `remotion` | Stitch 화면들을 이어 붙여 줌·전환 효과가 들어간 앱 소개 영상 자동 제작 | `examples/WalkthroughComposition.tsx`, `resources/screen-slide-template.tsx` |

### 플러그인 3: `stitch-utilities` (보조 도구)

| 스킬 | 하는 일 | Stitch 필요? |
|---|---|---|
| `enhance-prompt` | "설정 페이지 만들어줘" 같은 대충 쓴 요청을 플랫폼·페이지 구조·분위기·컴포넌트 용어가 들어간 정교한 프롬프트로 다듬기 | ❌ 없이 가능 |
| `taste-design` | "AI가 만든 티 나는 디자인"을 금지하는 고급 `DESIGN.md` 생성 | ⭕ 문서만 써도 효과 있음 |
| `design-md` | 기존 Stitch 프로젝트 화면을 분석해 디자인 규칙 문서 작성 | ✅ 필요 |
| `site-md` | 사이트 비전, 페이지 목록, 로드맵을 담은 `SITE.md`(프로젝트 헌법) 작성 | ❌ 없이 가능 |
| `stitch-loop` | "바통 넘기기" 방식으로 페이지를 하나씩 자동 생성해 여러 페이지짜리 사이트 완성 | ✅ 필요 |

**`taste-design`의 실제 규칙 예시**
- ❌ 보라·파랑 네온 그라데이션 금지 (전형적인 AI 느낌)
- ❌ 순수 검정 `#000000` 금지, 대신 Zinc-950 같은 오프블랙
- ❌ Inter 폰트 금지, Geist·Outfit·Satoshi 사용
- ❌ "Scroll to explore" 문구나 통통 튀는 화살표 금지
- ❌ 흔한 세리프 폰트(Times New Roman, Georgia) 금지
- ✅ 무채색 베이스 + 강조색 하나, 본문 한 줄 최대 65자, 메인 버튼(CTA)은 하나만

### 핵심 작업 흐름 3가지

```text
[흐름 A: 새로 만들기]
아이디어 → enhance-prompt → generate-design → react-components → 완성된 React 앱

[흐름 B: 기존 앱 개선]
내 React 앱 → code-to-design (HTML 추출 + DESIGN.md 추출 + 업로드) → Stitch에서 수정 → react-components로 동기화

[흐름 C: 사이트 자동 제작]
site-md(SITE.md) + taste-design(DESIGN.md) → stitch-loop 반복 → 여러 페이지 사이트 → remotion으로 소개 영상
```

### 언제 쓰면 좋을까?
- 디자인 감각이 부족한 1인 개발자가 사이드 프로젝트 UI를 만들 때
- 이미 만든 앱이 촌스러워서 다시 다듬고 싶을 때
- 랜딩페이지·포트폴리오를 빠르게 여러 페이지로 만들고 싶을 때
- AI에게 UI를 시키면 매번 결과물이 뻔하고 비슷할 때 (`taste-design`)
- 앱 소개 영상이 필요할 때 (`remotion`)

---

## 2. 더 쉬운 설명 (비유 버전)

**식당에 비유하면**
- **Google Stitch** = 그림 실력이 뛰어난 **디자이너 셰프**. "깔끔한 로그인 화면" 하고 주문하면 예쁜 화면을 그려줍니다.
- **Claude Code 같은 AI 에이전트** = 주문받고 음식을 손님 식탁(내 프로젝트)까지 옮기는 **매니저**.
- **이 저장소** = 매니저가 셰프와 일하는 법을 적은 **업무 매뉴얼**. "주문은 이렇게 넣고, 완성된 요리는 이 그릇(React)에 이렇게 담아라."

**3개 플러그인을 쉽게 말하면**
1. 🎨 `stitch-design` = **"그려줘"** 담당. 화면을 그리고, 고치고, 내 코드를 디자인으로 바꿔 올립니다.
2. 🔨 `stitch-build` = **"코드로 바꿔줘"** 담당. 그린 화면을 React, 모바일 앱, 대시보드, 영상으로 만듭니다.
3. 🧰 `stitch-utilities` = **"잘 시키는 법"** 담당. 요청을 다듬고, 디자인 규칙과 사이트 계획서를 씁니다.

**`DESIGN.md`와 `SITE.md`는?**
- `DESIGN.md` = 우리 브랜드의 **옷장 규칙**. "우리는 이 색, 이 폰트, 이 둥글기만 입는다." 이게 있으면 화면 10장을 만들어도 통일감이 유지됩니다.
- `SITE.md` = 사이트의 **설계도이자 할 일 목록**. 어떤 페이지가 있고, 다음엔 뭘 만들지 적혀 있습니다.

**나한테 주는 도움 3가지**
1. 디자인 고민 시간 대폭 단축 (아이디어 → 화면 → 코드)
2. "AI가 만든 티" 안 나는 세련된 결과물
3. 매번 설명할 필요 없이 매뉴얼대로 일관되게 작업

---

## 3. 자주 묻는 질문

### Q1. 설치 및 사용법은?

**사전 준비 (필수)**
1. Google 계정으로 https://stitch.withgoogle.com 접속해서 Stitch 사용 시작
2. Stitch 설정에서 **API 키 발급**
3. 사용하는 AI 에이전트에 **Stitch MCP 서버 등록** (https://stitch.withgoogle.com/docs/mcp/setup/ 참고)

Claude Code에 MCP를 등록하는 예시 (공식 가이드의 정확한 URL과 방식을 우선 확인하세요):
```bash
claude mcp add stitch --transport http https://stitch.googleapis.com/mcp --header "X-Goog-Api-Key: 발급받은_API_키"
```

**스킬·플러그인 설치**

방법 1: 플러그인 전체 설치 (추천, Claude Code, 현재 프로젝트에 설치)
```bash
npx plugins add google-labs-code/stitch-skills --scope project --target claude-code
```

방법 2: 원하는 스킬만 골라 설치 (스킬끼리 서로 의존하니 필요한 것은 함께 설치)
```bash
npx skills add google-labs-code/stitch-skills
```

방법 3: 수동 복사 (가장 단순)
```bash
mkdir -p .claude/skills && cp -R plugins/stitch-utilities/skills/taste-design .claude/skills/
```

**사용법**: 설치 후 그냥 말로 시키면 됩니다.
- "모바일 데이트 코스 추천 앱 탐색 화면 만들어줘" → `generate-design`
- "`projects/123` Stitch 프로젝트를 React 컴포넌트로 바꿔줘" → `react-components`
- "설정 페이지 만들어줘 라는 프롬프트 다듬어줘" → `enhance-prompt`
- "프리미엄 느낌의 DESIGN.md 만들어줘" → `taste-design`

### Q2. 이거 플러그인이야? 스킬이야? MCP야?

**정답: 플러그인 3개 안에 스킬 16개가 들어 있는 구조이고, MCP는 따로 연결해야 합니다.**

| 개념 | 정체 | 이 저장소에서 |
|---|---|---|
| **스킬 (Skill)** | AI가 읽는 업무 매뉴얼 (`SKILL.md`) | ✅ 16개 포함 (핵심) |
| **플러그인 (Plugin)** | 스킬 여러 개를 묶은 설치 패키지 (`plugin.json`) | ✅ 3개 포함 |
| **MCP 서버** | AI가 외부 서비스를 실제로 조작하게 해주는 연결 통로 | ❌ 포함 안 됨. 구글이 운영하는 Stitch MCP를 별도 연결 |

비유: **MCP = 손과 발**(Stitch를 실제로 조작), **스킬 = 머리 속 지식**(어떻게 조작할지), **플러그인 = 지식을 담은 책 묶음**.

### Q3. API 토큰을 사용해야 돼?

**네, Stitch 기능을 쓰려면 Stitch API 키가 필요합니다.**
- Stitch MCP 연결 시 `X-Goog-Api-Key` 헤더로 사용
- `upload_to_stitch.py` 스크립트도 같은 키 사용 (`--api-key` 인자)
- 스킬 문서는 키를 `~/.claude.json` 등 MCP 설정 파일에서 찾도록 안내합니다.

**키 없이 쓸 수 있는 것**: `enhance-prompt`, `site-md`, `taste-design`(문서 생성), `shadcn-ui`, `extract-design-md`(소스에서 `DESIGN.md` 뽑기까지)

**주의**
- 키는 절대 깃허브에 커밋하지 마세요.
- `remotion`은 Remotion MCP 또는 CLI가, `shadcn-ui`는 선택적으로 shadcn MCP가 추가로 필요합니다.
- Stitch는 현재 구글 랩스 실험 서비스로 월 생성 횟수 제한이 있는 무료 형태로 알려져 있지만, 요금·한도 정책은 바뀔 수 있으니 공식 사이트에서 확인하세요.

### Q4. AI 에이전트를 구축하는 데 도움이 될까?

**매우 도움이 됩니다. "잘 만든 스킬의 교과서"로 쓸 수 있습니다.**
1. **스킬 작성 패턴 학습**: GATE(이 단계 끝나야 다음으로), Checkpoint(사용자 확인 필수), Anti-patterns(하지 말 것 목록) 같은 구조가 잘 정리돼 있습니다.
2. **스크립트로 AI 한계 보완**: 출력 토큰 한도 문제를 파이썬 스크립트로 우회하는 `upload_to_stitch.py`가 좋은 예입니다.
3. **자동 검증**: `validate.js`가 AST로 코드를 검사하고, GitHub Actions(CI)에서 자동 실행됩니다.
4. **자율 반복 에이전트**: `stitch-loop`의 "바통 파일" 방식은 장기 작업 에이전트 설계에 그대로 응용할 수 있습니다.
5. **스킬 조합(오케스트레이션)**: `code-to-design`처럼 작은 스킬 여러 개를 묶어 큰 작업을 처리하는 설계를 배울 수 있습니다.

### Q5. 수익화할 만한 아이디어가 있어?
→ 4장에서 자세히 다룹니다.

### Q6. 우리가 React나 PHP로 만들 수 있어?

**React: ⭐ 매우 잘 맞습니다.** 이 저장소의 주력 출력물이 React입니다.
- `react-components`: Vite + React + TypeScript + Tailwind
- `react-vite-dashboard`: 관리자 대시보드
- `react-native`: 모바일 앱
- `shadcn-ui`: React UI 컴포넌트

**PHP: ⭕ 가능하지만 전용 스킬은 없습니다.**
- Stitch가 만든 결과물은 **HTML + Tailwind CSS**라서 PHP 템플릿(Laravel Blade, 워드프레스 테마 등)에 붙여 넣어 쓸 수 있습니다.
- 추천 구조: **화면(프론트)은 React, 서버(API·DB)는 PHP/Laravel**
- 직접 `stitch::laravel-blade` 같은 스킬을 만들어 기여할 수도 있습니다. README가 "다른 프레임워크로 변환하는 스킬"을 환영한다고 명시합니다.

**스킬 자체를 만드는 것**: 스킬은 마크다운 문서라서 언어 상관없이 누구나 만들 수 있습니다.

### Q7. 유튜브 강의 영상으로 제작 가능할까?

**충분히 가능하고, 지금 타이밍이 좋습니다.** (한국어 자료가 거의 없음)
- 라이선스가 Apache-2.0이라 소개·시연에 문제가 없습니다. (출처 표기 권장)
- `remotion` 스킬로 결과물 소개 영상을 자동으로 만들어 강의 자료로 쓸 수 있습니다.

**추천 시리즈 구성 (8편)**
1. 구글 Stitch란? 디자이너 없이 앱 디자인하기 (개념)
2. Stitch MCP + Claude Code 연결하기 (설치)
3. 프롬프트 한 줄로 앱 화면 만들기 (`enhance-prompt` + `generate-design`)
4. AI 티 안 나는 디자인 만들기 (`taste-design`)
5. 디자인을 React 코드로 자동 변환 (`react-components`)
6. 내 기존 앱을 Stitch로 업그레이드 (`code-to-design`)
7. 프롬프트 하나로 5페이지 사이트 완성 (`stitch-loop`)
8. 앱 소개 영상 자동 제작 (`remotion`)

**썸네일 문구 예시**: "디자이너 해고각?", "구글이 만든 AI 디자이너 써봄", "코딩 몰라도 앱 디자인 10분 컷"

---

## 4. 수익화 아이디어 상세

> 공통 원칙: Stitch 자체를 되파는 게 아니라, **Stitch + 스킬로 빨라진 작업 속도**와 **내 전문성**을 파는 구조입니다. Stitch 이용약관과 요금 정책은 사업 전에 꼭 확인하세요.

### 💰 A. 바로 시작 가능 (초기 비용 거의 0)

**1) 랜딩페이지·웹사이트 제작 대행**
- 대상: 소상공인, 스타트업, 프리랜서, 병원·학원
- 방법: 크몽·숨고·위시켓에 등록 → `site-md` + `taste-design` + `stitch-loop`로 초안 → React로 마감
- 가격 예시: 랜딩 1페이지 30~80만 원 / 5페이지 사이트 100~300만 원
- 강점: 기존 대비 제작 시간 절반 이하 → 같은 시간에 더 많은 건 처리

**2) 기존 사이트 리디자인 서비스**
- 대상: "사이트가 촌스럽다"는 기존 고객
- 방법: `code-to-design`으로 기존 사이트를 Stitch에 올림 → 개선안 3개 변형 생성 → 선택안을 React로 구현
- 영업 팁: 무료로 "개선안 미리보기 이미지"를 보내주면 계약률이 높아집니다.

**3) 디자인 시스템(DESIGN.md) 패키지 판매**
- 방법: 업종별(카페, 핀테크, 병원, 쇼핑몰 등) 고급 `DESIGN.md` + 예시 화면 세트를 만들어 판매
- 판매처: Gumroad, 크몽 전자책, 자체 사이트
- 가격 예시: 개당 1~3만 원, 10종 번들 9~15만 원

### 📚 B. 콘텐츠·교육형 (중기)

**4) 유튜브 채널** (3장 Q7 참고)
- 수익원: 광고 + 협찬 + 아래 강의·템플릿으로 유입

**5) 유료 온라인 강의**
- 플랫폼: 인프런, 클래스101, 패스트캠퍼스, 유데미
- 주제 예시: "AI로 디자이너 없이 SaaS 화면 만들기 (Stitch + Claude Code)"
- 가격 예시: 5~15만 원. 유튜브 무료 1~3편을 맛보기로 활용

**6) 전자책·노션 가이드**
- "1인 개발자를 위한 AI 디자인 자동화 실전 가이드" 형태로 2~3만 원 판매
- 이 문서 같은 정리 자료를 확장하면 바로 원고가 됩니다.

**7) 기업·부트캠프 출강, 워크숍**
- 스타트업 개발팀 대상 "AI 디자인 워크플로 도입" 반나절 워크숍

### 🛠 C. 제품형 (장기, 확장성 큼)

**8) 업종별 React 템플릿 마켓**
- `react-components`·`shadcn-ui`로 만든 고품질 템플릿(대시보드, 예약, 쇼핑몰)을 판매
- 판매처: ThemeForest, Gumroad, 자체 스토어
- 한 번 만들어 계속 팔리는 구조

**9) 맞춤 스킬 제작·판매**
- 이 저장소에 없는 스킬을 만들어 판매하거나 오픈소스로 공개해 브랜딩
- 예: `stitch::laravel-blade`, `stitch::nextjs-app-router`, `stitch::wordpress-theme`, 한국형 쇼핑몰(카페24) 변환 스킬

**10) 마이크로 SaaS**
- 예: "업종과 분위기를 고르면 `DESIGN.md`와 랜딩 시안을 만들어주는 웹 서비스"
- 구현: React 프론트 + PHP/Laravel 또는 Node 백엔드, 월 구독 9,900~29,000원
- 주의: Stitch API를 서비스에 직접 붙여 재판매하는 경우 약관 확인이 필수입니다.

**11) 앱 소개 영상 제작 대행**
- `remotion` 스킬로 앱 스토어·크라우드펀딩용 워크스루 영상 제작
- 가격 예시: 건당 20~50만 원

### 🚀 추천 로드맵

| 단계 | 기간 | 할 일 | 목표 |
|---|---|---|---|
| 1단계 | 1개월 | 내 포트폴리오 사이트를 직접 만들며 숙련 + 유튜브 1~2편 업로드 | 실력 + 포트폴리오 |
| 2단계 | 2~3개월 | 크몽 등에서 랜딩페이지 대행 시작 + `DESIGN.md` 패키지 판매 | 첫 매출 |
| 3단계 | 4~6개월 | 쌓인 노하우로 유료 강의·전자책 출시 | 반복 수익 |
| 4단계 | 6개월 이후 | 템플릿 마켓 또는 마이크로 SaaS | 확장형 수익 |

**가장 먼저 할 일**: 1번(제작 대행)과 4번(유튜브)을 동시에 시작하세요. 대행 작업 과정이 곧 영상 콘텐츠가 되고, 영상이 다시 고객을 데려옵니다. 🔁

---

## 5. 참고 링크

- 원본 저장소: https://github.com/google-labs-code/stitch-skills
- 내 포크: https://github.com/bmshin94/stitch-skills
- Google Stitch: https://stitch.withgoogle.com
- Stitch MCP 설정: https://stitch.withgoogle.com/docs/mcp/setup/
- Stitch 프롬프트 가이드: https://stitch.withgoogle.com/docs/learn/prompting/
- Agent Skills 표준: https://agentskills.io
