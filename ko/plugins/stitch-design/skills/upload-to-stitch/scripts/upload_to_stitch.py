#!/usr/bin/env python3
r"""BatchCreateScreens를 통해 이미지, HTML, 마크다운 파일을 Stitch 프로젝트에 업로드합니다.

이 스크립트가 필요한 이유:
    MCP 도구 호출 인자는 모델 *출력*의 일부이므로, AI 모델은 MCP 도구로 파일을
    직접 업로드할 수 없습니다. 모델이 base64로 인코딩한 파일 전체를 생성 텍스트로
    다시 내보내야 하는데, 출력 토큰 한도(약 16K 토큰)는 일반적인 파일의 base64
    인코딩보다 훨씬 작습니다(예: 53KB PNG는 base64로 약 71K자가 됩니다). 그 결과
    출력이 문자열 중간에서 잘리고, API가 거부하는 손상된 페이로드가 만들어집니다.

    이 스크립트는 모델을 완전히 우회합니다. 파일을 읽어 프로세스 안에서 인코딩한
    뒤, 토큰 한도 없이 전체 페이로드를 HTTP로 직접 전송합니다.

지원하는 파일 형식:
    - 이미지: .png, .jpg, .jpeg, .webp
    - HTML: .html, .htm
    - 마크다운: .md

사용법:
    python3 upload_to_stitch.py \
        --project-id <PROJECT_ID> \
        --file-path <PATH_TO_FILE> \
        [--api-url <STITCH_API_BASE_URL>] \
        [--api-key <API_KEY>] \
        [--title <SCREEN_TITLE>] \
        [--generated-by <GENERATED_BY>] \
        [--create-screen-instances]
"""

import argparse
import base64
import json
import pathlib
import sys
from typing import Any
import urllib.request

try:
  import ssl
  import certifi
  _SSL_CONTEXT = ssl.create_default_context(cafile=certifi.where())
except ImportError:
  _SSL_CONTEXT = None


# 파일 확장자를 MIME 타입에 매핑합니다.
_MIME_TYPES = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".html": "text/html",
    ".htm": "text/html",
    ".md": "text/markdown",
}


def encode_file(path: pathlib.Path) -> str:
  """파일을 읽어 base64로 인코딩합니다."""
  with open(path, "rb") as f:
    return base64.b64encode(f.read()).decode("utf-8")


def call_batch_create_screens(
    api_url: str,
    api_key: str,
    project_id: str,
    requests: list[dict[str, Any]],
    create_screen_instances: bool = False,
    urlopen: Any = urllib.request.urlopen,
) -> dict[str, Any]:
  """BatchCreateScreens REST API를 직접 호출합니다.

  엔드포인트: POST /v1/{parent=projects/*}/screens:batchCreate

  Args:
    api_url: Stitch API의 기본 URL(예: https://stitch.googleapis.com).
    api_key: 인증용 API 키.
    project_id: Stitch 프로젝트 ID.
    requests: 각각 화면 하나를 담은 CreateScreenRequest 딕셔너리의 리스트.
    create_screen_instances: 화면 표시용 화면 인스턴스를 만들지 여부.
    urlopen: 사용할 urlopen 함수(테스트용).

  Returns:
    파싱한 JSON 응답 딕셔너리.
  """
  url = f"{api_url.rstrip('/')}/v1/projects/{project_id}/screens:batchCreate"

  payload = {
      "parent": f"projects/{project_id}",
      "requests": requests,
      "createScreenInstances": create_screen_instances,
  }

  data = json.dumps(payload).encode("utf-8")
  req = urllib.request.Request(
      url,
      data=data,
      headers={
          "Content-Type": "application/json",
          "X-Goog-Api-Key": api_key,
      },
      method="POST",
  )

  try:
    print("Calling urlopen...")
    urlopen_kwargs = {"timeout": 120}
    if _SSL_CONTEXT is not None:
      urlopen_kwargs["context"] = _SSL_CONTEXT
    with urlopen(req, **urlopen_kwargs) as resp:
      print(f"urlopen returned. Status: {resp.getcode()}")
      body = resp.read().decode("utf-8")
      print(f"Response status: {resp.getcode()}")
      print(f"Response body (first 1000 chars): {body[:1000]}")
      if not body:
        print("Error: Empty response body")
        sys.exit(1)
      return json.loads(body)
  except urllib.error.HTTPError as e:
    error_body = e.read().decode("utf-8")
    print(f"HTTP Error {e.code}: {e.reason}")
    print(f"Response: {error_body}")
    sys.exit(1)


def build_screen_request(
    mime_type: str,
    b64_data: str,
    title: str | None = None,
    generated_by: str | None = None,
) -> dict[str, Any]:
  """파일로 CreateScreenRequest 딕셔너리를 만듭니다.

  이미지는 screenshot으로 설정합니다.
  HTML은 html_code로 설정합니다.

  Args:
    mime_type: 파일의 MIME 타입.
    b64_data: base64로 인코딩한 파일 내용.
    title: 화면 제목(선택).
    generated_by: generatedBy 필드 값(선택, HTML/마크다운 전용).

  Returns:
    CreateScreenRequest 형태의 딕셔너리.
  """
  file_obj = {
      "fileContentBase64": b64_data,
      "mimeType": mime_type,
  }

  if mime_type in ("text/html", "text/markdown"):
    screen = {
        "htmlCode": file_obj,
        "screenType": "DOCUMENT",
        "isCreatedByClient": True,
    }
    if not generated_by:
      if mime_type == "text/markdown":
        generated_by = "UserUploadedDesignMd"
      elif mime_type == "text/html":
        generated_by = "UserUploadedHtml"
    if generated_by:
      screen["generatedBy"] = generated_by
  else:
    screen = {
        "screenshot": file_obj,
        "screenType": "IMAGE",
        "isCreatedByClient": True,
    }

  if title:
    screen["title"] = title

  return {"screen": screen}


def parse_args():
  """명령줄 인자를 파싱합니다."""
  parser = argparse.ArgumentParser(
      description="BatchCreateScreens를 통해 파일을 Stitch 프로젝트에 업로드합니다."
  )
  parser.add_argument("--project-id", required=True, help="Stitch 프로젝트 ID")
  parser.add_argument(
      "--file-path",
      required=True,
      type=pathlib.Path,
      help=(
          "업로드할 파일 경로. 지원 형식:"
          f" {', '.join(sorted(_MIME_TYPES.keys()))}"
      ),
  )
  parser.add_argument(
      "--api-url",
      default="https://stitch.googleapis.com",
      help="Stitch API 기본 URL. 기본값은 https://stitch.googleapis.com입니다.",
  )
  parser.add_argument(
      "--api-key",
      required=True,
      help="Stitch API용 API 키.",
  )
  parser.add_argument(
      "--title",
      default=None,
      help="생성할 화면의 제목(선택)",
  )
  parser.add_argument(
      "--generated-by",
      default=None,
      help=(
          "화면 proto의 generatedBy 필드 값"
          " (HTML/마크다운 업로드 전용)."
      ),
  )
  return parser.parse_args()


def main():
  args = parse_args()

  file_path = args.file_path
  file_suffix = file_path.suffix.lower()
  mime_type = _MIME_TYPES.get(file_suffix)

  if mime_type is None:
    print(
        f"Error: Unsupported file type '{file_suffix}'. Supported types:"
        f" {', '.join(sorted(_MIME_TYPES.keys()))}"
    )
    sys.exit(1)

  if not file_path.exists():
    print(f"Error: File not found: {file_path}")
    sys.exit(1)

  if args.generated_by and mime_type not in ("text/html", "text/markdown"):
    print("Warning: --generated-by is ignored for image uploads.")

  print(f"File:      {file_path}")
  print(f"MIME type: {mime_type}")

  b64_data = encode_file(file_path)
  print(f"Base64:    {len(b64_data)} chars")

  screen_request = build_screen_request(
      mime_type, b64_data, title=args.title, generated_by=args.generated_by,
  )

  print(f"\nUploading to project: {args.project_id}")
  print(f"API URL:   {args.api_url}")

  result = call_batch_create_screens(
      api_url=args.api_url,
      api_key=args.api_key,
      project_id=args.project_id,
      requests=[screen_request],
      create_screen_instances=True,
  )

  print("\nResponse:")
  print(json.dumps(result, indent=2))


if __name__ == "__main__":
  main()
