# 바통 파일 스키마

바통 파일(`next-prompt.md`)은 루프의 반복과 반복 사이를 잇는 소통 수단입니다. 다음 에이전트에게 무엇을 만들어야 하는지 알려 줍니다.

## 형식

```yaml
---
page: <filename-without-extension>
---
<prompt-content>
```

## 필드

### 프론트매터 (YAML)

| 필드 | 타입 | 필수 | 설명 |
|-------|------|----------|-------------|
| `page` | string | 예 | 출력 파일 이름(`.html` 확장자 제외) |

### 본문 (Markdown)

본문에는 Stitch에 보낼 전체 프롬프트가 들어가며, 반드시 다음을 포함해야 합니다.

1. 분위기(vibe/atmosphere) 키워드를 담은 **한 줄 설명**
2. **디자인 시스템 블록**(필수) — `DESIGN.md` 섹션 6에서 복사
3. **페이지 구조** — 섹션/컴포넌트를 번호 목록으로 나열

## 예시

Stitch는 영어 프롬프트에서 가장 잘 동작하므로 바통 본문은 영어로 작성합니다.

```markdown
---
page: achievements
---
A competitive, gamified achievements page with terminal aesthetics.

**DESIGN SYSTEM (REQUIRED):**
- Platform: Web, Desktop-first
- Theme: Dark, minimal, data-focused
- Background: Deep charcoal/near-black (#0f1419)
- Primary Accent: Teal/Cyan (#2dd4bf)
- Text Primary: White (#ffffff)
- Font: Clean sans-serif (Inter, SF Pro, or system default)
- Layout: Centered content, max-width container

**Page Structure:**
1. Header with title "Achievements" and navigation
2. Badge grid showing locked/unlocked states with icons
3. Progress section with milestone bars
4. Footer with links to other pages
```

## 검증 규칙

반복을 마치기 전에 바통을 검증합니다.

- [ ] `page` 프론트매터 필드가 있고 유효한 파일 이름인가
- [ ] 프롬프트에 디자인 시스템 블록이 들어 있는가
- [ ] 프롬프트가 `SITE.md` 사이트맵에 아직 없는 페이지를 설명하는가
- [ ] 프롬프트에 구체적인 페이지 구조가 들어 있는가
