---
name: stitch::code-to-design
description: >-
  정적 HTML 추출, 디자인 시스템 추출, 파일 업로드를 차례로 연결해 프런트엔드 코드(Vite, React, Angular, Vue 등)를 Stitch 디자인으로 변환합니다. 사용자가 기존 웹 앱이나 React/Angular/Vue 컴포넌트를 Stitch로 옮기려는 경우(예: "저장", "마이그레이션", "업로드" 요청)에는 **반드시 항상** 이 스킬을 사용하세요. 디자인 시스템을 추출하고 에셋을 올바르게 연결할 수 있는 유일한 방법이므로, 단순한 "저장" 작업이라도 반드시 이 스킬을 사용해야 합니다.
allowed-tools:
  - "stitch*:*"
  - "Bash"
  - "Read"
  - "Write"
  - "web_fetch"
---

# 코드를 디자인으로

기존 프런트엔드 코드(React + Vite, Next.js, Angular, Vue 등)를 Stitch 디자인으로 변환해, Stitch에서 반복적으로 다듬고 개선할 수 있게 합니다.

이 스킬은 다른 세 스킬을 순서대로 조율합니다.
1. `extract-static-html`: 빌드 결과물이나 실행 중인 개발 서버(예: Vite 개발 서버, Angular CLI `ng serve`)에서 독립적으로 동작하는 단일 HTML 파일을 추출합니다.
2. `extract-design-md`: 소스 코드(Angular `angular.json`, 외부 `.html` 템플릿, 테마 파일, 컴포넌트 포함)를 분석해 디자인 시스템(DESIGN.md)을 만듭니다.
3. `upload-to-stitch`: 그 HTML 파일과 디자인 시스템을 Stitch 프로젝트에 업로드합니다.

## 워크플로

다음 단계를 따라 기존 코드를 변환합니다.

### 사전 준비

- 실행 중인 로컬 개발 서버(예: `npm run dev`, `ng serve`) 또는 `index.html`과 에셋이 들어 있는 빌드된 웹 애플리케이션 디렉터리.
- 대상 Stitch `projectId`(모르면 `list_projects` 사용).

### 단계

#### 1. 독립 실행형 HTML 추출

`extract-static-html` 스킬에 작업을 넘겨 독립 실행형 HTML 파일을 생성합니다.
자세한 방법과 스크립트 사용법은 [skills/extract-static-html/SKILL.md](../extract-static-html/SKILL.md)를 읽으세요.

예상 결과물: `/path/to/extracted/standalone.html` 같은 단일 파일.

#### 2. HTML 확인 (선택 — 사용자 판단)

추출이 끝나면 사용자가 원할 경우 브라우저에서 직접 확인할 수 있도록 결과 파일
경로를 알려줍니다. **확인을 기다리며 멈추지 마세요.** 곧바로 3단계로 넘어갑니다.

사용자가 확인 후 문제를 알려오면 계속 진행하기 전에 먼저 수정합니다.

#### 3. 디자인 시스템 추출 (파일)

`extract-design-md` 스킬에 작업을 넘겨 프로젝트 소스 파일(컴포넌트, 스타일시트,
테마 설정)을 분석하고 디자인 시스템을 만듭니다. 전체 분석 워크플로는
[skills/extract-design-md/SKILL.md](../extract-design-md/SKILL.md)를 읽으세요.

`extract-design-md` 스킬의 출력 구조에 맞춰 `.stitch/DESIGN.md`를 작성합니다.

#### 4. DESIGN.md 업로드 및 Stitch 디자인 시스템 생성

`manage-design-system` 스킬에 작업을 넘겨 `DESIGN.md`를 업로드하고 Stitch에
디자인 시스템을 만듭니다. 전체 워크플로(업로드 스크립트 사용법,
`create_design_system_from_design_md` 호출, 필수 스키마)는
[skills/manage-design-system/SKILL.md](../manage-design-system/SKILL.md)를
읽으세요. 업로드할 때 `--generated-by 'stitch::code-to-design'`을 전달합니다.

#### 5. HTML을 Stitch에 업로드

같은 `upload-to-stitch` 스킬의 스크립트로 추출한 HTML 파일을 업로드합니다.
자세한 방법과 스크립트 사용법은 [skills/upload-to-stitch/SKILL.md](../upload-to-stitch/SKILL.md)를 읽으세요.

필요한 항목:
- 1단계에서 생성한 독립 실행형 HTML 파일 경로.
- Stitch API 키(4단계에서 사용한 키와 동일).
- 대상 `projectId`.
- `'stitch::extract-static-html'`로 설정한 `--generated-by` 인자.
- 페이지의 **라우트 경로**(예: `'/dashboard'`, `'/settings/profile'`, `'/inbox'`)로 설정한 `--title` 인자. 이렇게 하면 Stitch의 화면 이름/제목만 보고도 애플리케이션의 어느 라우트인지 알 수 있습니다.