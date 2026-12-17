# 사이트 템플릿

빌드 루프용 새 프로젝트를 준비할 때 이 템플릿을 사용하세요.

## SITE.md 템플릿

```markdown
# 프로젝트 비전 & 헌법

> **에이전트 지침:** 매 반복 전에 이 파일을 읽으세요. 이 파일은 프로젝트의 "장기 기억" 역할을 합니다.

## 1. 핵심 정체성
* **프로젝트 이름:** [프로젝트 이름]
* **Stitch 프로젝트 ID:** [Stitch 프로젝트 ID]
* **미션:** [사이트가 달성하려는 목표]
* **대상 사용자:** [이 사이트를 쓰는 사람]
* **보이스:** [어조와 성격을 나타내는 표현]

## 2. 시각 언어
*Stitch에 프롬프트를 보낼 때 이 표현들을 참고하세요.*

* **"분위기(Vibe)" (형용사):**
    * *1순위:* [핵심 미적 키워드]
    * *2순위:* [보조 미적 키워드]
    * *3순위:* [추가 느낌]

## 3. 아키텍처 & 파일 구조
* **루트:** `site/public/`
* **에셋 흐름:** Stitch가 `queue/`에 생성 → 검증 → `site/public/`으로 이동
* **내비게이션 전략:** [내비게이션 동작 방식]

## 4. 라이브 사이트맵 (현재 상태)
*새 페이지가 성공적으로 병합되면 이 섹션을 업데이트하세요.*

* [x] `index.html` - [설명]
* [ ] `about.html` - [설명]

## 5. 로드맵 (백로그)
*가능하면 여기서 다음 작업을 고르세요.*

### 높은 우선순위
- [ ] [작업 설명]
- [ ] [작업 설명]

### 중간 우선순위
- [ ] [작업 설명]

## 6. 창작 자유 가이드라인
*백로그가 비어 있으면 이 가이드라인에 따라 새로운 것을 시도하세요.*

1. **브랜드 유지:** 새 페이지는 정해진 분위기에 맞아야 합니다
2. **핵심 강화:** 사이트의 미션을 뒷받침해야 합니다
3. **이름 규칙:** 소문자로 된, 내용을 알 수 있는 파일 이름을 사용합니다

### 시도해 볼 아이디어
*하나를 골라 만든 다음, 이 목록에서 삭제하세요.*

- [ ] `stats.html` - [설명]
- [ ] `settings.html` - [설명]

## 7. 행동 규칙
1. 섹션 4에 있는 페이지는 다시 만들지 않습니다
2. 작업을 마치기 전에 항상 `next-prompt.md`를 업데이트합니다
3. 섹션 6의 아이디어를 사용하면 목록에서 지웁니다
```

## DESIGN.md 템플릿

기존 Stitch 화면에서 `design-md` 스킬로 생성하거나 직접 작성하세요. 섹션 6의 블록은 그대로 Stitch 프롬프트에 들어가므로, Stitch가 가장 잘 이해하는 영어로 작성합니다(섹션 제목도 다른 스킬이 참조하므로 영어 그대로 둡니다).

```markdown
# Design System: [Project Name]
**Project ID:** [Stitch Project ID]

## 1. Visual Theme & Atmosphere
[Describe mood, density, aesthetic philosophy]

## 2. Color Palette & Roles
- **[Descriptive Name]** (#hexcode) – [Functional role]
- **[Descriptive Name]** (#hexcode) – [Functional role]

## 3. Typography Rules
[Font family, weights, sizes, spacing]

## 4. Component Stylings
* **Buttons:** [Shape, color, behavior]
* **Cards:** [Corners, background, shadows]
* **Inputs:** [Stroke, background, focus states]

## 5. Layout Principles
[Whitespace strategy, margins, grid alignment]

## 6. Design System Notes for Stitch Generation
**Copy this block into every baton prompt:**

**DESIGN SYSTEM (REQUIRED):**
- Platform: [Web/Mobile], [Desktop/Mobile]-first
- Theme: [Dark/Light], [descriptors]
- Background: [Description] (#hex)
- Primary Accent: [Description] (#hex)
- Text Primary: [Description] (#hex)
- Font: [Description]
- Layout: [Description]
```
