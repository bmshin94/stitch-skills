#!/bin/bash

# Google Cloud Storage URL을 올바르게 처리하며 Stitch 화면 에셋을 내려받습니다
# 사용법: ./download-stitch-asset.sh "https://storage.googleapis.com/..." "output-path.png"

set -e

if [ $# -ne 2 ]; then
  echo "Usage: $0 <download_url> <output_path>"
  echo "Example: $0 'https://storage.googleapis.com/stitch/screenshot.png' 'assets/screen.png'"
  exit 1
fi

DOWNLOAD_URL="$1"
OUTPUT_PATH="$2"

# 디렉터리가 없으면 생성
OUTPUT_DIR=$(dirname "$OUTPUT_PATH")
mkdir -p "$OUTPUT_DIR"

echo "Downloading from: $DOWNLOAD_URL"
echo "Saving to: $OUTPUT_PATH"

# 리디렉션을 따라가도록 curl을 사용합니다. -f는 HTTP 오류 시 실패하므로
# 오류 응답(예: 만료된 서명 URL)이 에셋으로 저장되지 않습니다
if curl -L -f -o "$OUTPUT_PATH" "$DOWNLOAD_URL"; then
  echo "✓ Successfully downloaded to $OUTPUT_PATH"

  # 확인용으로 파일 크기 출력
  if command -v stat &> /dev/null; then
    FILE_SIZE=$(stat -f%z "$OUTPUT_PATH" 2>/dev/null || stat -c%s "$OUTPUT_PATH" 2>/dev/null)
    echo "  File size: $FILE_SIZE bytes"
  fi
else
  echo "✗ Download failed"
  rm -f "$OUTPUT_PATH"
  exit 1
fi
