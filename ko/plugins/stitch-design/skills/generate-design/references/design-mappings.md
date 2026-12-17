# 디자인 매핑과 묘사어

이 매핑을 활용해 사용자의 모호한 요청을 정확하고 완성도 높은 디자인 지시로
바꿉니다. 표의 영문 표현은 Stitch 프롬프트에 그대로 쓰는 용어이므로 영어로
유지합니다.

## UI/UX 키워드 다듬기

| 모호한 표현 | 개선된 전문 용어 |
|:---|:---|
| "menu at the top" | "sticky navigation bar with logo and list items" |
| "big photo" | "high-impact hero section with full-width imagery" |
| "list of things" | "responsive card grid with hover states and subtle elevations" |
| "button" | "primary call-to-action button with micro-interactions" |
| "form" | "clean form with labeled input fields, validation states, and submit button" |
| "picture area" | "hero section with focal-point image or video background" |
| "sidebar" | "collapsible side navigation with icon-label pairings" |
| "popup" | "modal dialog with overlay and smooth entry animation" |

## 분위기와 "바이브(Vibe)" 묘사어

다음 형용사를 더해 분위기와 미적 방향을 정합니다.

| 기본 분위기 | 개선된 디자인 묘사 |
|:---|:---|
| "Modern" | "Clean, minimal, with generous whitespace and high-contrast typography." |
| "Professional" | "Sophisticated, trustworthy, utilizing subtle shadows and a restricted, premium palette." |
| "Fun / Playful" | "Vibrant, organic, with rounded corners, bold accent colors, and bouncy micro-animations." |
| "Dark Mode" | "Electric, high-contrast accents on deep slate or near-black backgrounds." |
| "Luxury" | "Elegant, spacious, with fine lines, serif headers, and a focus on high-fidelity photography." |
| "Tech / Cyber" | "Futuristic, neon accents, glassmorphism effects, and technological monospaced typography." |

## 형태와 모양 표현 바꾸기

기술적인 값을 Stitch가 이해하기 쉬운 물리적 묘사로 바꿉니다.

- **Pill-shaped**: `rounded-full` 요소(버튼, 태그)에 사용합니다.
- **Softly rounded**: `rounded-xl`(12px) 또는 `rounded-2xl`(16px) 컨테이너에 사용합니다.
- **Sharp/Precise**: `rounded-none` 또는 `rounded-sm` 요소에 사용합니다.
- **Glassmorphism**: 배경 블러와 얇은 테두리를 가진 반투명 표면입니다.

## 깊이와 높이감(Elevation)

- **Flat**: 그림자 없이 색면 구성과 테두리로 표현합니다.
- **Whisper-soft**: 은은하게 떠 보이도록 넓게 퍼지는 옅은 그림자를 씁니다.
- **Floating**: 표면 위로 높이 떠 보이는 요소에 오프셋이 큰 부드러운 그림자를 씁니다.
- **Inset**: 누를 수 있거나 안쪽에 들어간 요소에 안쪽 그림자를 씁니다.
