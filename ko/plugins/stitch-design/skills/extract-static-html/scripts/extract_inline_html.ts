#!/usr/bin/env npx tsx
/**
 * extract_inline_html.ts — JSX/React 목업 파일을 독립 실행형 HTML로 변환합니다.
 *
 * 깨지기 쉬운 정규식 대신 @babel/parser로 JSX를 제대로 파싱합니다.
 * 이전의 extract_inline_html.py 스크립트를 대체합니다.
 *
 * 사용법:
 *   npx tsx extract_inline_html.ts \
 *     --page src/MockPage.jsx:home.html:"Home Page" \
 *     --index-css src/index.css \
 *     --extra-css index.html \
 *     --outdir .stitch
 *
 * 플래그:
 *   --page            src_file:dst_filename:title 형식의 페이지 지정(여러 번 사용 가능)
 *   --tailwind-config  tailwind.config.js 경로(생략하면 자동 감지)
 *   --no-tailwind     Tailwind CDN 주입 건너뛰기
 *   --index-css       메인 CSS 파일 경로
 *   --css-files       추가 CSS 파일(여러 번 사용 가능)
 *   --extra-css       <style>/<link>를 추출할 index.html 경로
 *   --html-class      <html> 요소에 넣을 클래스(예: "dark")
 *   --outdir          출력 디렉터리(기본값: .stitch)
 *   --exclude-pattern body HTML에서 제외할 리터럴 문자열
 *   --concurrency     이미지 동시 요청 최대 개수(기본값: 6)
 *   --timeout         HTTP 요청 타임아웃(ms, 기본값: 15000)
 *   --json            기계가 읽을 수 있는 JSON 통계 출력
 */

import * as parser from '@babel/parser';
import traverse from '@babel/traverse';
import generate from '@babel/generator';
import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import http from 'node:http';
import type { Node } from '@babel/types';

// ---------------------------------------------------------------------------
// 타입
// ---------------------------------------------------------------------------
interface Opts {
  pages: string[];
  tailwindConfig: string | null;
  noTailwind: boolean;
  indexCss: string | null;
  cssFiles: string[];
  extraCss: string | null;
  htmlClass: string | null;
  outdir: string;
  excludePattern: RegExp | null;
  concurrency: number;
  timeout: number;
  json: boolean;
}

interface CssUrlRef {
  url: string;
  fullMatch: string;
  start: number;
  end: number;
}

interface PageStats {
  src: string;
  dst: string;
  sizeBytes: number;
  imagesEmbedded: number;
}

interface AllStats {
  pages: PageStats[];
  totalImages: number;
  durationMs: number;
  warnings: string[];
}

// ---------------------------------------------------------------------------
// 인자 파싱
// ---------------------------------------------------------------------------
// 사용자 입력의 정규식 메타문자를 모두 이스케이프해, new RegExp()에서 사용할 때
// 리터럴 문자열로 매칭되게 합니다. 정규식 주입(ReDoS)을 막습니다.
function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseArgs(): Opts {
  const args = process.argv.slice(2);
  const opts: Opts = {
    pages: [],
    tailwindConfig: null,
    noTailwind: false,
    indexCss: null,
    cssFiles: [],
    extraCss: null,
    htmlClass: null,
    outdir: '.stitch',
    excludePattern: null,
    concurrency: 6,
    timeout: 15000,
    json: false,
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--page': opts.pages.push(args[++i]); break;
      case '--tailwind-config': opts.tailwindConfig = args[++i]; break;
      case '--no-tailwind': opts.noTailwind = true; break;
      case '--index-css': opts.indexCss = args[++i]; break;
      case '--css-files': opts.cssFiles.push(args[++i]); break;
      case '--extra-css': opts.extraCss = args[++i]; break;
      case '--html-class': opts.htmlClass = args[++i]; break;
      case '--outdir': opts.outdir = args[++i]; break;
      case '--exclude-pattern': {
        const rawPattern = args[++i];
        // 사용자 입력이 리터럴 문자열로 취급되도록 메타문자 이스케이프
        opts.excludePattern = new RegExp(escapeRegExp(rawPattern), 'gs');
        break;
      }
      case '--concurrency': opts.concurrency = parseInt(args[++i], 10); break;
      case '--timeout': opts.timeout = parseInt(args[++i], 10); break;
      case '--json': opts.json = true; break;
      case '--help':
        console.log(`
Usage: npx tsx extract_inline_html.ts --page <spec> [options]

Options:
  --page             src_file:dst_filename:title (repeatable)
  --tailwind-config  Path to tailwind.config.js (auto-detected)
  --no-tailwind      Skip Tailwind CDN injection
  --index-css        Path to main CSS file
  --css-files        Additional CSS files (repeatable)
  --extra-css        Path to index.html for <style>/<link> extraction
  --html-class       Class for <html> element (e.g., "dark")
  --outdir           Output directory (default: .stitch)
  --exclude-pattern  Literal string to exclude from body
  --concurrency      Max concurrent image fetches (default: 6)
  --timeout          HTTP request timeout in ms (default: 15000)
  --json             Output machine-readable JSON stats
`);
        process.exit(0);
      default:
        console.error(`Unknown argument: ${args[i]}`);
        process.exit(1);
    }
  }

  return opts;
}

// ---------------------------------------------------------------------------
// 입력 검증
// ---------------------------------------------------------------------------
function validateOpts(opts: Opts): void {
  const errors: string[] = [];

  if (opts.pages.length === 0) {
    errors.push('No pages specified. Use --page src:dst:title');
  }

  for (const spec of opts.pages) {
    const parts = spec.split(':');
    if (parts.length !== 3) {
      errors.push(`Invalid page spec '${spec}'. Must be src:dst:title`);
    } else {
      const [src] = parts;
      if (!fs.existsSync(src)) {
        errors.push(`Source file not found: ${src}`);
      }
    }
  }

  if (opts.indexCss && !fs.existsSync(opts.indexCss)) {
    errors.push(`CSS file not found: ${opts.indexCss}`);
  }

  for (const f of opts.cssFiles) {
    if (!fs.existsSync(f)) {
      errors.push(`CSS file not found: ${f}`);
    }
  }

  if (opts.extraCss && !fs.existsSync(opts.extraCss)) {
    errors.push(`Extra CSS file not found: ${opts.extraCss}`);
  }

  if (isNaN(opts.concurrency) || opts.concurrency < 1 || opts.concurrency > 20) {
    errors.push('--concurrency must be between 1 and 20');
  }

  if (isNaN(opts.timeout) || opts.timeout < 1000) {
    errors.push('--timeout must be at least 1000ms');
  }

  if (errors.length > 0) {
    console.error('❌ Validation errors:');
    errors.forEach((e) => console.error(`   • ${e}`));
    process.exit(1);
  }
}

// ---------------------------------------------------------------------------
// 동시 실행 제한기
// ---------------------------------------------------------------------------
function createLimiter(concurrency: number): <T>(fn: () => Promise<T>) => Promise<T> {
  let active = 0;
  const queue: Array<() => void> = [];

  return function limit<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      const run = async () => {
        active++;
        try {
          resolve(await fn());
        } catch (e) {
          reject(e);
        } finally {
          active--;
          if (queue.length > 0) queue.shift()!();
        }
      };

      if (active < concurrency) {
        run();
      } else {
        queue.push(run);
      }
    });
  };
}

// ---------------------------------------------------------------------------
// 이미지 임베딩(동시 처리, 리다이렉트 루프 방지, 타임아웃 포함)
// ---------------------------------------------------------------------------
const imgCache = new Map<string, string>();
const MAX_REDIRECTS = 5;

function isImageUrl(url: string): boolean {
  const skip = ['cdn.tailwindcss.com', 'fonts.googleapis.com', '.js', '.css'];
  return !skip.some((s) => url.includes(s));
}



/**
 * URL이 외부 요청에 안전한지 검증합니다(SSRF 방어).
 * 사설/내부 네트워크 주소와 HTTP가 아닌 프로토콜을 차단합니다.
 * HTML 파일에서 파싱한 URL은 공격자가 조작했을 수 있으므로, 공개 인터넷
 * 호스트만 대상으로 하는지 반드시 확인해야 합니다.
 */
function isSafeUrl(parsed: URL): boolean {
  // http와 https 프로토콜만 허용
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return false;
  }

  const hostname = parsed.hostname.toLowerCase();

  // localhost 변형 차단
  if (hostname === 'localhost' || hostname === '[::1]') {
    return false;
  }

  // 사설/예약 IPv4 대역 차단
  const ipv4Match = hostname.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (
      a === 127 ||          // 127.0.0.0/8  (루프백)
      a === 10 ||           // 10.0.0.0/8   (사설)
      a === 0 ||            // 0.0.0.0/8    (미지정)
      (a === 172 && b >= 16 && b <= 31) || // 172.16.0.0/12 (사설)
      (a === 192 && b === 168) ||          // 192.168.0.0/16 (사설)
      (a === 169 && b === 254)             // 169.254.0.0/16 (링크 로컬)
    ) {
      return false;
    }
  }

  return true;
}

// 의도된 외부 요청: 이 함수는 독립 실행형 HTML 스냅샷을 만들기 위해 HTML
// 소스 파일에서 참조하는 원격 이미지를 가져와 base64 data URI로 넣습니다.
// 사설/내부 네트워크를 대상으로 한 SSRF를 막기 위해 isSafeUrl()로
// URL을 검증합니다.  [CodeQL js/file-access-to-http]
function fetchAndEncode(url: string, timeout: number, redirectCount = 0): Promise<string> {
  if (imgCache.has(url)) return Promise.resolve(imgCache.get(url)!);
  if (!isImageUrl(url)) {
    imgCache.set(url, url);
    return Promise.resolve(url);
  }

  // 리다이렉트 루프 방지
  if (redirectCount >= MAX_REDIRECTS) {
    const fallback =
      'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    console.warn(`  WARN: Too many redirects (${MAX_REDIRECTS}) <- ${url.slice(0, 70).replace(/\n|\r/g, '')}...`);
    imgCache.set(url, fallback);
    return Promise.resolve(fallback);
  }

  return new Promise((resolve) => {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      const fallback =
        'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      console.warn(`  WARN: Invalid URL: ${url.slice(0, 70).replace(/\n|\r/g, '')}...`);
      imgCache.set(url, fallback);
      resolve(fallback);
      return;
    }

    // SSRF 방어: 사설/내부 네트워크로 가는 요청 차단
    if (!isSafeUrl(parsedUrl)) {
      const fallback =
        'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      console.warn(`  WARN: Blocked request to non-public URL: ${url.slice(0, 70).replace(/\n|\r/g, '')}...`);
      imgCache.set(url, fallback);
      resolve(fallback);
      return;
    }

    const client = parsedUrl.protocol === 'https:' ? https : http;
    const req = client.get(
      url,
      {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SnapshotBot/2.0)' },
        timeout,
      },
      (resp) => {
        if (
          resp.statusCode! >= 300 &&
          resp.statusCode! < 400 &&
          resp.headers.location
        ) {
          // 상대 경로 리다이렉트 URL 해석
          let redirectUrl: string;
          try {
            redirectUrl = new URL(resp.headers.location, url).href;
          } catch {
            redirectUrl = resp.headers.location;
          }
          // 소켓을 해제하기 위해 응답 본문 소비
          resp.resume();
          fetchAndEncode(redirectUrl, timeout, redirectCount + 1).then(resolve);
          return;
        }

        if (resp.statusCode! >= 400) {
          const fallback =
            'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
          console.warn(
            `  WARN: HTTP ${resp.statusCode} <- ${url.slice(0, 70).replace(/\n|\r/g, '')}...`,
          );
          resp.resume();
          imgCache.set(url, fallback);
          resolve(fallback);
          return;
        }

        const chunks: Buffer[] = [];
        resp.on('data', (d: Buffer) => chunks.push(d));
        resp.on('end', () => {
          const buf = Buffer.concat(chunks);
          const ct = resp.headers['content-type'] || 'image/jpeg';
          const result = `data:${ct};base64,${buf.toString('base64')}`;
          imgCache.set(url, result);
          console.log(
            `  Embedded ${buf.length.toLocaleString()} bytes <- ${url.slice(0, 70).replace(/\n|\r/g, '')}...`,
          );
          resolve(result);
        });
        resp.on('error', (e: Error) => {
          const fallback =
            'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
          console.warn(`  WARN: Stream error: ${e.message.replace(/\n|\r/g, '')} <- ${url.slice(0, 70).replace(/\n|\r/g, '')}...`);
          imgCache.set(url, fallback);
          resolve(fallback);
        });
      },
    );

    req.on('error', (e: Error) => {
      const fallback =
        'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      console.warn(`  WARN: ${e.message.replace(/\n|\r/g, '')} <- ${url.slice(0, 70).replace(/\n|\r/g, '')}...`);
      imgCache.set(url, fallback);
      resolve(fallback);
    });

    req.on('timeout', () => {
      req.destroy();
      const fallback =
        'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      console.warn(`  WARN: Timeout after ${timeout}ms <- ${url.slice(0, 70).replace(/\n|\r/g, '')}...`);
      imgCache.set(url, fallback);
      resolve(fallback);
    });
  });
}

// ---------------------------------------------------------------------------
// 견고한 CSS url() 파서 — 한 글자씩 읽음(정규식 미사용)
// ---------------------------------------------------------------------------
function extractCssUrls(text: string): CssUrlRef[] {
  const results: CssUrlRef[] = [];
  let i = 0;
  const len = text.length;

  while (i < len) {
    // 'url(' 찾기 — 대소문자 구분 없음
    if (
      i + 3 < len &&
      text[i].toLowerCase() === 'u' &&
      text[i + 1].toLowerCase() === 'r' &&
      text[i + 2].toLowerCase() === 'l' &&
      text[i + 3] === '('
    ) {
      const urlStart = i;
      i += 4;

      // 공백 건너뛰기
      while (i < len && (text[i] === ' ' || text[i] === '\t' || text[i] === '\n' || text[i] === '\r')) i++;

      // 따옴표 확인
      let quote: string | null = null;
      if (i < len && (text[i] === '"' || text[i] === "'")) {
        quote = text[i];
        i++;
      }

      // URL 값 읽기
      let url = '';
      if (quote) {
        while (i < len && text[i] !== quote) {
          if (text[i] === '\\' && i + 1 < len) {
            i++;
            url += text[i];
          } else {
            url += text[i];
          }
          i++;
        }
        if (i < len) i++; // 닫는 따옴표
      } else {
        while (i < len && text[i] !== ')' && text[i] !== ' ' && text[i] !== '\t' && text[i] !== '\n') {
          url += text[i];
          i++;
        }
      }

      // ')' 앞의 뒤쪽 공백 건너뛰기
      while (i < len && (text[i] === ' ' || text[i] === '\t' || text[i] === '\n' || text[i] === '\r')) i++;

      if (i < len && text[i] === ')') {
        const fullMatch = text.substring(urlStart, i + 1);
        results.push({ url: url.trim(), fullMatch, start: urlStart, end: i + 1 });
        i++;
      } else {
        i = urlStart + 1;
      }
    } else {
      i++;
    }
  }

  return results;
}

/**
 * 미리 계산한 위치를 이용해 CSS url() 참조를 교체합니다.
 * 앞쪽 인덱스가 어긋나지 않도록 끝에서부터 교체합니다.
 */
function replaceCssUrlsInText(
  text: string,
  replacements: Array<{ start: number; end: number; dataUri: string }>,
): string {
  const sorted = [...replacements].sort((a, b) => b.start - a.start);
  for (const r of sorted) {
    text = text.substring(0, r.start) + "url('" + r.dataUri + "')" + text.substring(r.end);
  }
  return text;
}

// ---------------------------------------------------------------------------
// 이미지와 CSS url() 임베딩(동시 처리)
// ---------------------------------------------------------------------------
async function embedImages(html: string, concurrency: number, timeout: number): Promise<string> {
  const limit = createLimiter(concurrency);

  // --- <img src="https://..."> 임베딩 ---
  const srcMatches = [...html.matchAll(/src="(https?:\/\/[^"]+)"/g)];
  const srcImageMatches = srcMatches.filter((m) => isImageUrl(m[1]));

  // 모든 URL을 동시에 미리 가져오기
  await Promise.all(
    srcImageMatches.map((m) => limit(() => fetchAndEncode(m[1], timeout))),
  );

  // 교체(캐시가 채워졌으므로 동기 조회)
  for (const m of srcImageMatches) {
    const encoded = imgCache.get(m[1]);
    if (encoded && encoded !== m[1]) {
      html = html.replace(m[0], `src="${encoded}"`);
    }
  }

  // --- 견고한 파서로 CSS url("https://...") 임베딩 ---
  const cssUrlRefs = extractCssUrls(html);
  const httpUrlRefs = cssUrlRefs.filter(
    (ref) =>
      (ref.url.startsWith('http://') || ref.url.startsWith('https://')) &&
      isImageUrl(ref.url),
  );

  // 모든 CSS url() 참조를 동시에 미리 가져오기
  await Promise.all(
    httpUrlRefs.map((ref) => limit(() => fetchAndEncode(ref.url, timeout))),
  );

  // 인덱스가 어긋나지 않도록 끝에서부터 교체
  const replacements: Array<{ start: number; end: number; dataUri: string }> = [];
  for (const ref of httpUrlRefs) {
    const encoded = imgCache.get(ref.url);
    if (encoded && encoded !== ref.url) {
      replacements.push({ start: ref.start, end: ref.end, dataUri: encoded });
    }
  }
  if (replacements.length > 0) {
    html = replaceCssUrlsInText(html, replacements);
  }

  // --- <video poster="https://..."> 임베딩 ---
  const posterMatches = [...html.matchAll(/poster="(https?:\/\/[^"]+)"/g)];
  await Promise.all(
    posterMatches.map((m) => limit(() => fetchAndEncode(m[1], timeout))),
  );
  for (const m of posterMatches) {
    const encoded = imgCache.get(m[1]);
    if (encoded && encoded !== m[1]) {
      html = html.replace(m[0], `poster="${encoded}"`);
    }
  }

  return html;
}

// ---------------------------------------------------------------------------
// Babel AST를 이용한 JSX → HTML 변환
// ---------------------------------------------------------------------------

// camelCase를 kebab-case로 변환
function camelToKebab(str: string): string {
  return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}

// SVG 속성 매핑
const SVG_ATTRS: Record<string, string> = {
  strokeLinecap: 'stroke-linecap', strokeLinejoin: 'stroke-linejoin',
  strokeWidth: 'stroke-width', strokeDasharray: 'stroke-dasharray',
  strokeDashoffset: 'stroke-dashoffset', strokeMiterlimit: 'stroke-miterlimit',
  strokeOpacity: 'stroke-opacity', stopColor: 'stop-color',
  stopOpacity: 'stop-opacity', fillRule: 'fill-rule', fillOpacity: 'fill-opacity',
  clipRule: 'clip-rule', clipPath: 'clip-path', viewBox: 'viewBox',
  xlinkHref: 'xlink:href', xmlSpace: 'xml:space', xmlLang: 'xml:lang',
};

// React 속성 매핑
const REACT_ATTRS: Record<string, string> = {
  className: 'class', htmlFor: 'for', defaultValue: 'value',
  defaultChecked: 'checked', tabIndex: 'tabindex', autoFocus: 'autofocus',
  autoComplete: 'autocomplete', crossOrigin: 'crossorigin',
};

// HTML void 요소(자체 닫힘)
const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

function jsxToHtml(jsxSource: string): string | null {
  let ast;
  try {
    ast = parser.parse(jsxSource, {
      sourceType: 'module',
      plugins: ['jsx', 'typescript', 'optionalChaining', 'nullishCoalescingOperator'],
    });
  } catch (e: unknown) {
    console.error(`  Babel parse error: ${(e as Error).message}`);
    return null;
  }

  // 전략 1: default로 내보낸 함수 안의 JSX return을 우선 사용합니다.
  // 대부분의 React 파일에서는 그것이 메인 컴포넌트이기 때문입니다.
  let returnedJSX: Node | null = null;

  traverse(ast, {
    ExportDefaultDeclaration(path) {
      const decl = path.node.declaration;

      // 처리 대상: export default function Component() { return <JSX/> }
      if (decl.type === 'FunctionDeclaration') {
        path.traverse({
          ReturnStatement(retPath) {
            const arg = retPath.node.argument;
            if (arg && (arg.type === 'JSXElement' || arg.type === 'JSXFragment')) {
              returnedJSX = arg;
              retPath.stop();
            }
          },
        });
        if (returnedJSX) path.stop();
      }

      // 처리 대상: export default () => <JSX/> 또는 export default () => { return <JSX/> }
      if (decl.type === 'ArrowFunctionExpression') {
        if (decl.body.type === 'JSXElement' || decl.body.type === 'JSXFragment') {
          returnedJSX = decl.body;
          path.stop();
        } else {
          path.traverse({
            ReturnStatement(retPath) {
              const arg = retPath.node.argument;
              if (arg && (arg.type === 'JSXElement' || arg.type === 'JSXFragment')) {
                returnedJSX = arg;
                retPath.stop();
              }
            },
          });
          if (returnedJSX) path.stop();
        }
      }
    },
  });

  // 전략 2: 대체 방법 — JSX 트리가 가장 큰 return을 찾습니다.
  // 파일 맨 아래에서 `export default ComponentName`(식별자)을 쓰는 파일이나
  // default export가 전혀 없는 파일을 처리합니다.
  if (!returnedJSX) {
    let maxLen = -1;
    traverse(ast, {
      ReturnStatement(path) {
        const arg = path.node.argument;
        if (arg && (arg.type === 'JSXElement' || arg.type === 'JSXFragment')) {
          const len = (arg.end || 0) - (arg.start || 0);
          if (len > maxLen) {
            maxLen = len;
            returnedJSX = arg;
          }
        }
      },
    });
  }

  if (!returnedJSX) {
    console.error('  No JSX return statement found');
    return null;
  }

  return renderNode(returnedJSX);
}

function renderNode(node: any): string {
  if (!node) return '';

  switch (node.type) {
    case 'JSXElement':
      return renderElement(node);
    case 'JSXFragment':
      return node.children.map(renderNode).join('');
    case 'JSXText':
      return node.value;
    case 'JSXExpressionContainer':
      return renderExpression(node.expression);
    case 'StringLiteral':
      return node.value;
    default:
      return '';
  }
}

function renderExpression(expr: any): string {
  if (!expr) return '';
  switch (expr.type) {
    case 'JSXEmptyExpression':
      return '';
    case 'StringLiteral':
      return expr.value;
    case 'NumericLiteral':
      return String(expr.value);
    case 'TemplateLiteral':
      // 템플릿 리터럴 평탄화 — quasis를 이어 붙이기만 함
      return expr.quasis.map((q: any) => q.value.raw).join('');
    default:
      console.warn(`  WARN: Unhandled JSX expression of type "${expr.type}" inside child node.`);
      return '';
  }
}

function renderElement(node: any): string {
  const tagName = getTagName(node.openingElement);

  // <Link>는 건너뜀 — 자식을 <div> 안에 렌더링
  if (tagName === 'Link') {
    const attrs = renderAttributes(node.openingElement.attributes, 'div');
    const children = node.children.map(renderNode).join('');
    return `<div${attrs}>${children}</div>`;
  }

  // 알 수 없는 컴포넌트(대문자 시작)는 건너뜀 — 자식만 렌더링
  if (tagName[0] === tagName[0].toUpperCase() && tagName[0] !== tagName[0].toLowerCase()) {
    return node.children.map(renderNode).join('');
  }

  const attrs = renderAttributes(node.openingElement.attributes, tagName);
  const selfClosing = node.openingElement.selfClosing;

  if (selfClosing && VOID_ELEMENTS.has(tagName)) {
    return `<${tagName}${attrs}/>`;
  }

  const children = node.children.map(renderNode).join('');

  if (selfClosing && !VOID_ELEMENTS.has(tagName)) {
    return `<${tagName}${attrs}></${tagName}>`;
  }

  return `<${tagName}${attrs}>${children}</${tagName}>`;
}

function getTagName(openingElement: any): string {
  if (openingElement.name.type === 'JSXIdentifier') {
    return openingElement.name.name;
  }
  if (openingElement.name.type === 'JSXMemberExpression') {
    return `${openingElement.name.object.name}.${openingElement.name.property.name}`;
  }
  return 'div';
}

function renderAttributes(attrs: any[], tagName: string): string {
  if (!attrs || attrs.length === 0) return '';

  const parts: string[] = [];
  for (const attr of attrs) {
    if (attr.type === 'JSXSpreadAttribute') continue; // {...props} 건너뛰기

    let name: string = attr.name?.name || '';

    // 이벤트 핸들러와 React 전용 prop 건너뛰기
    if (name.startsWith('on') && name[2] === name[2]?.toUpperCase()) continue;
    if (['key', 'ref', 'dangerouslySetInnerHTML'].includes(name)) continue;

    // React 속성 매핑
    if (REACT_ATTRS[name]) name = REACT_ATTRS[name];
    else if (SVG_ATTRS[name]) name = SVG_ATTRS[name];

    // 값 처리
    if (!attr.value) {
      // `checked` 같은 불리언 속성
      parts.push(name);
      continue;
    }

    if (attr.value.type === 'StringLiteral') {
      // Link의 `to` 속성 건너뛰기(이미 처리됨)
      if (name === 'to') continue;
      parts.push(`${name}="${attr.value.value}"`);
    } else if (attr.value.type === 'JSXExpressionContainer') {
      const expr = attr.value.expression;
      if (name === 'style' && expr.type === 'ObjectExpression') {
        // style={{...}}를 style="..."로 변환
        const styleStr = renderStyleObject(expr);
        if (styleStr) parts.push(`style="${styleStr}"`);
      } else if (expr.type === 'StringLiteral') {
        parts.push(`${name}="${expr.value}"`);
      } else if (expr.type === 'NumericLiteral') {
        parts.push(`${name}="${expr.value}"`);
      } else if (expr.type === 'TemplateLiteral') {
        const val = expr.quasis.map((q: any) => q.value.raw).join('');
        parts.push(`${name}="${val}"`);
      } else {
        console.warn(`  WARN: Unhandled JSX expression of type "${expr.type}" inside attribute "${name}".`);
      }
    }
  }

  return parts.length > 0 ? ' ' + parts.join(' ') : '';
}

function renderStyleObject(objExpr: any): string {
  const pairs: string[] = [];
  for (const prop of objExpr.properties) {
    if (prop.type !== 'ObjectProperty') continue;
    const key = prop.key.name || prop.key.value;
    if (!key) continue;
    const cssKey = camelToKebab(key);

    let val: string | undefined;
    if (prop.value.type === 'StringLiteral') val = prop.value.value;
    else if (prop.value.type === 'NumericLiteral') val = prop.value.value === 0 ? '0' : `${prop.value.value}px`;
    else if (prop.value.type === 'TemplateLiteral') val = prop.value.quasis.map((q: any) => q.value.raw).join('');
    else continue;

    pairs.push(`${cssKey}: ${val}`);
  }
  return pairs.join('; ');
}

// ---------------------------------------------------------------------------
// Tailwind와 CSS 헬퍼
// ---------------------------------------------------------------------------

function autoDetectTailwind(dir = '.'): string | null {
  for (const name of ['tailwind.config.js', 'tailwind.config.ts', 'tailwind.config.mjs', 'tailwind.config.cjs']) {
    const p = path.join(dir, name);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function readCssFile(filePath: string | null): { imports: string[]; css: string; hasApply: boolean } {
  if (!filePath || !fs.existsSync(filePath)) return { imports: [], css: '', hasApply: false };
  const content = fs.readFileSync(filePath, 'utf-8');
  const imports: string[] = [];
  const cssLines: string[] = [];
  for (const line of content.split('\n')) {
    if (line.trim().startsWith('@import')) imports.push(line.trim());
    else if (!line.trim().startsWith('@tailwind')) cssLines.push(line);
  }
  const css = cssLines.join('\n');
  return { imports, css, hasApply: /@apply\s+/.test(css) };
}

function extractFromHtml(htmlPath: string | null): { styles: string; links: string[] } {
  if (!htmlPath || !fs.existsSync(htmlPath)) return { styles: '', links: [] };
  const html = fs.readFileSync(htmlPath, 'utf-8');
  const styles: string[] = [];
  const links: string[] = [];
  // <style> 블록 추출
  for (const m of html.matchAll(/<style[^>]*>(.*?)<\/style>/gs)) {
    styles.push(m[1].trim());
  }
  // http URL을 가진 스타일시트 <link> 태그 추출
  for (const m of html.matchAll(/<link[^>]+href="([^"]+)"[^>]*rel="stylesheet"[^>]*\/?>|<link[^>]+rel="stylesheet"[^>]*href="([^"]+)"[^>]*\/?>/g)) {
    const href = m[1] || m[2];
    if (href?.startsWith('http')) links.push(href);
  }
  return { styles: styles.join('\n'), links };
}

// ---------------------------------------------------------------------------
// 파서를 이용한 견고한 @import URL 추출(정규식 미사용)
// ---------------------------------------------------------------------------
function extractImportUrl(importLine: string): string | null {
  // 처리 대상: @import url("..."), @import url('...'), @import url(...)
  const urlRefs = extractCssUrls(importLine);
  if (urlRefs.length > 0) return urlRefs[0].url;

  // 처리 대상: @import "..."와 @import '...'
  const quoteMatch = importLine.match(/@import\s+['"]([^'"]+)['"]/);
  if (quoteMatch) return quoteMatch[1];

  return null;
}

// ---------------------------------------------------------------------------
// head 템플릿 구성
// ---------------------------------------------------------------------------
function buildHead(opts: Opts): string {
  let useTailwind = !opts.noTailwind;
  let tailwindConfig = opts.tailwindConfig;

  if (useTailwind && !tailwindConfig) {
    tailwindConfig = autoDetectTailwind();
    if (tailwindConfig) console.log(`Auto-detected Tailwind config: ${tailwindConfig}`);
    else { useTailwind = false; console.log('No Tailwind config found — skipping CDN.'); }
  }

  // CSS 읽기
  const indexCss = readCssFile(opts.indexCss);
  let hasApply = indexCss.hasApply;

  let extraCssContent = '';
  for (const f of opts.cssFiles) {
    if (fs.existsSync(f)) {
      const content = fs.readFileSync(f, 'utf-8');
      extraCssContent += `/* --- ${path.basename(f)} --- */\n${content}\n`;
      if (/@apply\s+/.test(content)) hasApply = true;
      console.log(`Included CSS: ${f}`);
    }
  }

  const htmlExtra = extractFromHtml(opts.extraCss);

  // head 구성
  const htmlAttrs = opts.htmlClass ? ` lang="en" class="${opts.htmlClass}"` : ' lang="en"';
  let head = `<!DOCTYPE html>\n<html${htmlAttrs}><head>\n<meta charset="utf-8"/>\n<meta content="width=device-width, initial-scale=1.0" name="viewport"/>\n`;

  if (useTailwind) {
    head += '<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>\n';
  }

  // @import → <link>(견고한 파서 사용)
  for (const imp of indexCss.imports) {
    const href = extractImportUrl(imp);
    if (href) head += `<link href="${href}" rel="stylesheet"/>\n`;
  }

  // index.html의 추가 폰트 링크
  for (const href of htmlExtra.links) {
    head += `<link href="${href}" rel="stylesheet"/>\n`;
  }

  // Tailwind 설정
  if (useTailwind && tailwindConfig && fs.existsSync(tailwindConfig)) {
    let tw = fs.readFileSync(tailwindConfig, 'utf-8');
    tw = tw.replace(/export\s+default\s+/, 'tailwind.config = ');
    tw = tw.replace(/module\.exports\s*=\s*/, 'tailwind.config = ');
    tw = tw.replace(/.*require\(['"]tailwindcss\/colors['"]\).*\n?/g, '');
    head += `<script>\n${tw}\n</script>\n`;
  }

  // 합친 CSS
  const allCss = `body {\n  min-height: 100dvh;\n}\n${indexCss.css}\n${extraCssContent}\n${htmlExtra.styles}`;
  const styleType = hasApply && useTailwind ? ' type="text/tailwindcss"' : '';
  if (hasApply && useTailwind) {
    console.log('Detected @apply — using <style type="text/tailwindcss">');
  }
  head += `<style${styleType}>\n${allCss}</style>\n</head>\n`;

  return head;
}

// ---------------------------------------------------------------------------
// 메인
// ---------------------------------------------------------------------------
async function main(): Promise<void> {
  const opts = parseArgs();
  validateOpts(opts);

  const startTime = Date.now();
  const head = buildHead(opts);
  const stats: AllStats = {
    pages: [],
    totalImages: 0,
    durationMs: 0,
    warnings: [],
  };

  fs.mkdirSync(opts.outdir, { recursive: true });

  for (const spec of opts.pages) {
    const parts = spec.split(':');
    const [src, dstName, title] = parts;
    const dst = path.join(opts.outdir, dstName);

    console.log(`\n${'='.repeat(60)}`);
    console.log(`Converting ${src} -> ${dstName}...`);
    console.log(`${'='.repeat(60)}`);

    const jsx = fs.readFileSync(src, 'utf-8');
    let body = jsxToHtml(jsx);

    if (!body) {
      const msg = `Failed to parse JSX from ${src}`;
      console.error(`  ${msg}`);
      stats.warnings.push(msg);
      continue;
    }

    // 제외 패턴 적용(인자 파싱 단계에서 미리 검증됨)
    if (opts.excludePattern) {
      body = body.replace(opts.excludePattern, '');
    }

    // 바깥 래퍼 div에서 body 클래스 추출
    const outerMatch = body.match(/^<div\s+class="([^"]*)"[^>]*>([\s\S]*)<\/div>$/);
    let fullHtml: string;
    if (outerMatch) {
      fullHtml = head.replace('{{title}}', title) +
        `<body class="${outerMatch[1]}">\n${outerMatch[2].trim()}\n</body></html>\n`;
    } else {
      fullHtml = head.replace('{{title}}', title) +
        `<body>\n${body}\n</body></html>\n`;
    }

    // 원격 이미지를 동시에 임베딩
    const cacheCountBefore = imgCache.size;
    fullHtml = await embedImages(fullHtml, opts.concurrency, opts.timeout);
    const imagesEmbedded = imgCache.size - cacheCountBefore;

    fs.writeFileSync(dst, fullHtml, 'utf-8');
    const fileSize = fs.statSync(dst).size;
    console.log(`=> ${dst} (${fileSize.toLocaleString()} bytes)`);

    stats.pages.push({
      src,
      dst,
      sizeBytes: fileSize,
      imagesEmbedded,
    });
  }

  stats.totalImages = imgCache.size;
  stats.durationMs = Date.now() - startTime;

  console.log(
    `\nDONE: ${imgCache.size} unique images embedded in ${stats.durationMs}ms.`,
  );

  if (opts.json) {
    console.log('\n--- JSON Stats ---');
    console.log(JSON.stringify(stats, null, 2));
  }
}

main().catch((err: Error) => {
  console.error('❌ Error:', err.message);
  if (err.stack) console.error(err.stack);
  process.exit(1);
});
