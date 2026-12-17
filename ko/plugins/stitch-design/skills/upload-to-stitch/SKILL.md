---
name: stitch::upload-to-stitch
description: >-
  로컬 에셋(이미지, 목업, 추출한 HTML, 디자인 마크다운)을 Stitch 프로젝트에 업로드합니다.
  시각 에셋, HTML 페이지, 디자인 문서를 Stitch에 업로드해야 할 때는 반드시 항상 이 스킬을
  사용하세요. 특히 base64 토큰 한도 때문에 MCP 도구를 직접 호출하면 실패하거나 잘리는
  경우에 사용합니다.
allowed-tools:
  - "stitch*:*"
  - "Bash"
  - "Read"
  - "Write"
  - "web_fetch"
---

# Stitch에 업로드

제공된 업로드 스크립트로 로컬 에셋(이미지, 목업, HTML, 마크다운 파일)을 Stitch 프로젝트에
업로드합니다. 이 스크립트는 MCP 도구의 base64 출력 토큰 한도를 우회합니다.

> [!NOTE]
> 아주 작은 파일이라도 base64로 인코딩하면 모델의 출력 토큰 한도(약 16K 토큰)를
> 넘기 때문에, AI 모델은 MCP 도구로 파일을 직접 업로드할 수 없습니다. 이 스크립트는
> 파일을 읽어 HTTP로 직접 전송합니다.

## 단계

### 1. 대상 프로젝트 확인

`list_projects`로 올바른 `projectId`를 찾습니다.

### 2. API 키 가져오기

현재 사용 중인 MCP 서버 설정 파일을 찾아 API 키를 꺼냅니다.
- **Antigravity**: `.gemini/antigravity/mcp_config.json` 또는 `.gemini/jetski/mcp_config.json`
- **Gemini CLI**: `~/.gemini/settings.json` 또는 `~/.gemini/extensions/Stitch/gemini-extension.json`
- **Claude Code**: `~/.claude.json`

꺼낼 항목:
- **API 키**: `X-Goog-Api-Key` 헤더 또는 인증 인자에서 가져옵니다.
- **MCP URL**(선택): `httpUrl` 또는 엔드포인트 인자에서 가져옵니다(기본값:
  `https://stitch.googleapis.com`).

> [!IMPORTANT]
> 위 위치 어디에서도 API 키를 찾을 수 없거나 이 파일들에 접근할 수 없다면, 반드시 사용자에게 Stitch API 키를 요청해야 합니다. 유효한 API 키 없이 절대 진행하지 마세요.

### 3. 업로드 스크립트 실행

> [!WARNING]
> **Checkpoint — 사용자 확인 필수.**
> 업로드 스크립트를 실행하기 전에 **반드시** 작업을 멈추고, 업로드할 파일(경로,
> 크기, 형식)을 사용자에게 보여준 뒤 명시적인 승인을 기다려야 합니다. 사용자가
> 확인하기 전에는 업로드 스크립트를 **절대** 실행하지 마세요.

`run_command`로 Python 스크립트를 실행합니다.

```bash
python3 <SKILL_DIR>/scripts/upload_to_stitch.py \
  --project-id <PROJECT_ID> \
  --file-path <PATH_TO_FILE> \
  --api-key <API_KEY> \
  [--api-url <STITCH_API_URL>] \
  [--title <SCREEN_TITLE>] \
  [--generated-by <GENERATED_BY>]
```

> [!TIP]
> **macOS / SSL 인증서 문제 해결:**
> 업로드가 `ssl.SSLCertVerificationError: [SSL: CERTIFICATE_VERIFY_FAILED] unable to get local issuer certificate` 오류로 실패한다면, 사용 중인 Python에 루트 인증 기관(CA)이 설정되어 있지 않다는 뜻입니다.
> 
> 스크립트는 Python 환경에 `certifi` 패키지가 설치되어 있으면 자동으로 이 패키지를 사용해 CA 번들을 불러옵니다. `certifi`가 설치되어 있지 않다면 설치(`pip install certifi`)하거나, 스크립트를 실행할 때 `SSL_CERT_FILE` 환경 변수를 직접 지정하면 됩니다.
> ```bash
> SSL_CERT_FILE=$(python3 -c "import certifi; print(certifi.where())") python3 <SKILL_DIR>/scripts/upload_to_stitch.py \
>   --project-id <PROJECT_ID> \
>   --file-path <PATH_TO_FILE> \
>   --api-key <API_KEY> \
>   [--api-url <STITCH_API_URL>] \
>   [--title <SCREEN_TITLE>] \
>   [--generated-by <GENERATED_BY>]
> ```

### 지원하는 파일 형식

| 확장자 | MIME 타입 |
|:---|:---|
| `.png` | `image/png` |
| `.jpg`, `.jpeg` | `image/jpeg` |
| `.webp` | `image/webp` |
| `.html`, `.htm` | `text/html` |
| `.md` | `text/markdown` |

스크립트는 파일 확장자로 MIME 타입을 자동 감지합니다.

### 스크립트 옵션

- `--project-id`: **필수**. Stitch 프로젝트 ID.
- `--file-path`: **필수**. 업로드할 로컬 파일 경로.
- `--api-key`: **필수**. Stitch 인증용 API 키.
- `--api-url`: 선택. Stitch API의 기본 URL. 기본값은 `https://stitch.googleapis.com`입니다.
- `--title`: 선택. 업로드한 화면의 제목. 웹 앱에서 추출한 HTML을 업로드할 때는 페이지의 **라우트 경로**(예: `'/dashboard'`, `'/settings/profile'`, `'/inbox'`)로 설정해, Stitch의 화면 이름/제목만 보고도 라우트를 알 수 있게 합니다.
- `--generated-by`: 선택. 업로드한 파일을 어떻게 생성했는지 지정합니다(예: 'stitch::extract-static-html' 스킬, 'Claude Code', 'Codex', 'Gemini' 등).