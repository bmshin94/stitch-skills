# Stitch 프롬프트 개선 스킬

## 설치

```bash
npx skills add google-labs-code/stitch-skills --skill enhance-prompt --global
```

## 프롬프트 예시

```text
Enhance my prompt "make me a login page" for better Stitch generation results.
```

(한국어로는 "Stitch에서 더 좋은 결과가 나오도록 내 프롬프트 '로그인 페이지 만들어 줘'를 개선해 줘."처럼 요청하면 됩니다.)

## 스킬 구조

이 저장소는 **Agent Skills** 오픈 표준을 따릅니다. 각 스킬은 자체 로직, 워크플로, 참고 자료를 모두 갖춘 독립된 단위입니다.

```text
enhance-prompt/
├── SKILL.md           — 핵심 지침 & 워크플로
├── references/        — UI/UX 어휘와 형용사 팔레트
└── README.md          — 이 파일
```

## 동작 방식

스킬이 활성화되면 에이전트는 다음 프롬프트 개선 파이프라인을 따릅니다.

1. **평가(Assessment)**: 입력에서 빠진 요소(플랫폼, 구조, 시각 스타일, 색상)를 평가합니다.
2. **DESIGN.md 확인**: 넣을 수 있는 기존 디자인 시스템이 있는지 찾고, 없으면 새로 만들 것을 권장합니다.
3. **개선(Enhancement)**: UI/UX 키워드, 분위기 형용사, 구조화된 페이지 섹션을 적용합니다.
4. **형식 정리(Formatting)**: 디자인 시스템 블록과 번호 매긴 구조를 갖춘 Stitch 최적화 프롬프트를 출력합니다.
5. **전달(Delivery)**: 사용자가 검토할 수 있도록 개선한 텍스트를 반환하며, 원하면 파일로도 출력합니다.
