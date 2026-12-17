# 디자인 시스템 도구 스키마

다음 예시를 참고해 Stitch MCP 디자인 시스템 도구 호출 형식을 올바르게 맞춥니다.

---

## `DESIGN.md` 업로드 (`upload_to_stitch.py` 스크립트 사용)

`BatchCreateScreens` 엔드포인트를 통해 `DESIGN.md` 파일을 프로젝트에 업로드합니다.
마크다운 파일로 디자인 시스템을 만드는 첫 단계입니다.

> [!NOTE]
> `upload_design_md` MCP 도구 대신 `upload-to-stitch` 스킬의 스크립트를
> 사용하세요. 이 스크립트는 base64 인코딩을 프로세스 안에서 처리하므로 모델의
> 출력 토큰 한도에 걸리지 않습니다.

```bash
python3 <SKILL_DIR>/scripts/upload_to_stitch.py \
  --project-id <PROJECT_ID> \
  --file-path /path/to/DESIGN.md \
  --api-key <API_KEY>
```

---

## `create_design_system_from_design_md`

업로드한 `DESIGN.md` 파일로 프로젝트의 디자인 시스템을 만듭니다.

```json
{
  "projectId": "4044680601076201931",
  "selectedScreenInstance": {
    "id": "98b50e2ddc9943efb387052637738f61",
    "sourceScreen": "projects/4044680601076201931/screens/98b50e2ddc9943efb387052637738f61"
  },
  "deviceType": "DESKTOP"
}
```

> [!NOTE]
> 먼저 스크립트로 `DESIGN.md`를 업로드해 소스 화면 ID를 얻은 다음, `get_project`로 프로젝트 정보를 가져와 그에 해당하는 화면 인스턴스 ID를 찾아야 합니다. 이 ID를 `selectedScreenInstance`의 `id`로 전달합니다.

---

## `update_design_system`

프로젝트의 기존 디자인 시스템을 업데이트합니다. `create_design_system`을 호출한 직후에는 테마를 설정하고 UI에 디자인 시스템을 표시하기 위해 이 호출이 **필수**입니다.

> [!NOTE]
> 기본 `create_design_system` 호출 뒤에는 `update_design_system`이 필수지만, `create_design_system_from_design_md` 뒤에는 호출할 필요가 **없습니다**. `create_design_system_from_design_md`는 업로드한 `DESIGN.md`의 YAML 프런트매터를 파싱해 모든 테마 토큰을 자동으로 채우고 업데이트합니다.

```json
{
  "name": "assets/15996705518239280238",
  "projectId": "4044680601076201931",
  "designSystem": {
    "displayName": "My Design System",              // 선택. 디자인 시스템의 표시 이름
    "theme": {                                      // 필수. 디자인 테마 객체
      "colorMode": "LIGHT",                         // 필수. 선택지: LIGHT, DARK
      "headlineFont": "INTER",                      // 필수. 선택지: INTER, ROBOTO, OPEN_SANS, LATO, MONTSERRAT, NOTO_SANS, NOTO_SERIF 등
      "bodyFont": "INTER",                          // 필수. headlineFont와 같은 폰트 선택지
      "labelFont": "INTER",                         // 선택. headlineFont와 같은 폰트 선택지
      "roundness": "ROUND_EIGHT",                   // 필수. 선택지: ROUND_FOUR, ROUND_EIGHT, ROUND_TWELVE, ROUND_FULL
      "customColor": "#0EA5E9",                   // 필수. 기본 브랜드 색상 / 동적 색상 시스템의 시드 색상(hex)
      "colorVariant": "FIDELITY",                   // 선택. 선택지: FIDELITY, TONAL, VIBRANT, EXPRESSIVE, CONTENT, MONOCHROME, FRUIT_SALAD, RAINBOW
      "overridePrimaryColor": "#996e47",          // 선택. 기본(primary) 색상 재정의(hex)
      "overrideSecondaryColor": "#0EA5E9",        // 선택. 보조(secondary) 색상 재정의(hex)
      "overrideTertiaryColor": "#c4956a",         // 선택. 3차(tertiary) 색상 재정의(hex)
      "overrideNeutralColor": "#0D0D0D",          // 선택. 중립(neutral) 색상 재정의(hex)
      "designMd": "# Design System..."              // 선택. 상세 디자인 시스템 명세를 담은 마크다운 문자열
    }
  }
}
```

### 필드 참고 자료

#### 필수 필드

| Field | Type | Description |
|:------|:-----|:------------|
| `colorMode` | enum | `LIGHT` 또는 `DARK` |
| `headlineFont` | enum | 헤드라인과 디스플레이 텍스트용 폰트. 아래 폰트 옵션 참고. |
| `bodyFont` | enum | 본문 텍스트용 폰트. 아래 폰트 옵션 참고. |
| `roundness` | enum | `ROUND_FOUR`, `ROUND_EIGHT`, `ROUND_TWELVE`, `ROUND_FULL` |
| `customColor` | hex | 기본 브랜드 색상 / 동적 색상 시스템의 시드 색상(예: `#E8732A`) |

#### 선택 필드

| Field | Type | Description |
|:------|:-----|:------------|
| `displayName` | string | 사람이 읽기 쉬운 디자인 시스템 이름 |
| `labelFont` | enum | 레이블과 캡션용 폰트. 생략하면 `bodyFont`를 사용합니다. |
| `colorVariant` | enum | `FIDELITY`, `TONAL`, `VIBRANT`, `EXPRESSIVE`, `CONTENT`, `MONOCHROME`, `FRUIT_SALAD`, `RAINBOW` |
| `overridePrimaryColor` | hex | 기본(primary) 색상 재정의(예: `#E8732A`) |
| `overrideSecondaryColor` | hex | 보조(secondary) 색상 재정의(예: `#1B6B93`) |
| `overrideTertiaryColor` | hex | 3차(tertiary) 색상 재정의(예: `#F2A541`) |
| `overrideNeutralColor` | hex | 중립(neutral) 색상 재정의(예: `#FAF7F2`) |
| `spacingScale` | integer | 간격 배율(확인된 값: `3`) |
| `designMd` | string | 상세 디자인 시스템 명세를 담은 마크다운 문자열 |

#### 폰트 옵션

다음 폰트 enum 값은 정상 동작이 확인되었습니다(서버 검증 완료).

| 값 | 폰트 이름 |
|:------|:----------|
| `INTER` | Inter |
| `ROBOTO` | Roboto |
| `OPEN_SANS` | Open Sans |
| `LATO` | Lato |
| `MONTSERRAT` | Montserrat |
| `NOTO_SANS` | Noto Sans |
| `NOTO_SERIF` | Noto Serif |
| `PLUS_JAKARTA_SANS` | Plus Jakarta Sans |
| `BE_VIETNAM_PRO` | Be Vietnam Pro |

> [!WARNING]
> "invalid argument" 오류를 피하려면 디자인 시스템을 업데이트할 때 레거시 `font` 필드를 빼세요.


> [!NOTE]
> 위의 `namedColors` 객체는 축약된 것입니다. 전체 응답에는 container, fixed,
> inverse 변형을 모두 포함해 50개 이상의 Material 3 색상 토큰이 들어 있습니다.

---

## `apply_design_system`

프로젝트의 화면 하나 이상에 디자인 시스템을 적용합니다.

> [!IMPORTANT]
> `selectedScreenInstances`에는 `id`와 `sourceScreen`**만** 넣어야 합니다.
> 위치·크기 필드(`x`, `y`, `width`, `height`)를 절대 넣지 마세요. 넣으면 요청이
> "invalid argument" 오류로 실패합니다. 화면 인스턴스 ID는 `get_project`에서
> 얻습니다.

```json
{
  "projectId": "4044680601076201931",
  "assetId": "c277fcdfc1e04baf91b92d975ff4c54a",
  "selectedScreenInstances": [
    {
      "id": "98b50e2ddc9943efb387052637738f61",
      "sourceScreen": "projects/4044680601076201931/screens/98b50e2ddc9943efb387052637738f61"
    },
    {
      "id": "ab12cd34ef56789012345678abcdef01",
      "sourceScreen": "projects/4044680601076201931/screens/ab12cd34ef56789012345678abcdef01"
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