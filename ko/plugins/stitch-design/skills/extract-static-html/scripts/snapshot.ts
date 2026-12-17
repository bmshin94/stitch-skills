#!/usr/bin/env npx tsx
/**
 * snapshot.ts — 프로덕션 수준의 Puppeteer 기반 전체 페이지 HTML 스냅샷
 *
 * 실행 중인 웹 애플리케이션에서 완전히 렌더링된 DOM을 캡처해, 모든 CSS를
 * 인라인으로 넣고 이미지를 base64 data URI로 변환한 독립 실행형 HTML 파일을
 * 만듭니다. 어떤 프레임워크(React, Vue, Svelte, Angular, 순수 HTML 등)에서든
 * 동작하며 MockPage.jsx가 필요 없습니다.
 *
 * 사용법:
 *   npx tsx snapshot.ts --url http://localhost:5173 --output .stitch/home.html
 *   npx tsx snapshot.ts --url http://localhost:3000/pricing --output .stitch/pricing.html --html-class dark
 *   npx tsx snapshot.ts --url http://localhost:5173 --output .stitch/page.html --wait 5000 --viewport 1440x900
 *
 * 플래그:
 *   --url           캡처할 URL(필수)
 *   --output        출력 파일 경로(필수)
 *   --wait          네트워크 유휴 후 추가 대기 시간(ms, 기본값: 1000)
 *   --viewport      WIDTHxHEIGHT 형식의 뷰포트 크기(기본값: 1280x800)
 *   --html-class    <html> 요소에 추가할 클래스(예: "dark")
 *   --remove-fixed  fixed/sticky로 배치된 요소 제거(예: 쿠키 배너)
 *   --full-height   뷰포트를 scrollHeight로 조정해 스크롤 가능한 전체 콘텐츠 캡처
 *   --title         페이지 제목 재정의
 *   --timeout       전체 타임아웃(ms, 기본값: 60000)
 *   --concurrency   리소스 동시 요청 최대 개수(기본값: 6)
 *   --json          기계가 읽을 수 있는 JSON 통계를 stdout으로 출력
 */

import puppeteer, { type Browser } from 'puppeteer';
import path from 'node:path';
import fs from 'node:fs';

// ---------------------------------------------------------------------------
// 타입
// ---------------------------------------------------------------------------
interface Opts {
  url: string | null;
  output: string | null;
  wait: number;
  viewport: string;
  htmlClass: string | null;
  removeFixed: boolean;
  fullHeight: boolean;
  title: string | null;
  authScript: string | null;
  inlineCanvas: boolean;
  timeout: number;
  concurrency: number;
  json: boolean;
  inlineFonts: boolean;
  removeSelectors: string | null;
  click: string | null;
}

interface Stats {
  url: string | null;
  output: string | null;
  sizeBytes: number;
  stylesheets: number;
  images: number;
  cssUrls: number;
  svgImages: number;
  videoPoster: number;
  favicons: number;
  scriptsRemoved: number;
  warnings: string[];
  durationMs: number;
  error?: string;
}

// ---------------------------------------------------------------------------
// 인자 파싱
// ---------------------------------------------------------------------------
function parseArgs(): Opts {
  const args = process.argv.slice(2);
  const opts: Opts = {
    url: null,
    output: null,
    wait: 1000,
    viewport: '1280x800',
    htmlClass: null,
    removeFixed: false,
    fullHeight: false,
    title: null,
    authScript: null,
    inlineCanvas: false,
    timeout: 60000,
    concurrency: 6,
    json: false,
    inlineFonts: false,
    removeSelectors: null,
    click: null,
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--url':
        opts.url = args[++i];
        break;
      case '--output':
        opts.output = args[++i];
        break;
      case '--wait':
        opts.wait = parseInt(args[++i], 10);
        break;
      case '--viewport':
        opts.viewport = args[++i];
        break;
      case '--html-class':
        opts.htmlClass = args[++i];
        break;
      case '--remove-fixed':
        opts.removeFixed = true;
        break;
      case '--full-height':
        opts.fullHeight = true;
        break;
      case '--title':
        opts.title = args[++i];
        break;
      case '--auth-script':
        opts.authScript = args[++i];
        break;
      case '--inline-canvas':
        opts.inlineCanvas = true;
        break;
      case '--timeout':
        opts.timeout = parseInt(args[++i], 10);
        break;
      case '--concurrency':
        opts.concurrency = parseInt(args[++i], 10);
        break;
      case '--json':
        opts.json = true;
        break;
      case '--inline-fonts':
        opts.inlineFonts = true;
        break;
      case '--remove-selectors':
        opts.removeSelectors = args[++i];
        break;
      case '--click':
        opts.click = args[++i];
        break;
      case '--help':
        console.log(`
Usage: npx tsx snapshot.ts --url <URL> --output <FILE> [options]

Options:
  --url           URL to capture (required)
  --output        Output file path (required)
  --wait          Extra wait time in ms after network idle (default: 1000)
  --viewport      Viewport size as WIDTHxHEIGHT (default: 1280x800)
  --html-class    Class(es) to add to <html> element (e.g., "dark")
  --remove-fixed  Remove fixed/sticky positioned elements (cookie banners, etc.)
  --full-height   Resize viewport to capture full scrollable content
  --title         Override the page title
  --auth-script   Path to JS/TS script exporting an async function to authenticate before capture
  --inline-canvas Convert <canvas> elements (charts, graphs) to base64 images
  --timeout       Global timeout in ms (default: 60000)
  --concurrency   Max concurrent resource fetches (default: 6)
  --json          Output machine-readable JSON stats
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

  if (!opts.url) errors.push('--url is required');
  if (!opts.output) errors.push('--output is required');

  if (opts.url) {
    try {
      new URL(opts.url);
    } catch {
      errors.push(
        `Invalid URL: "${opts.url}". Must be a valid URL (e.g., http://localhost:5173)`,
      );
    }
  }

  if (opts.viewport) {
    const vpMatch = opts.viewport.match(/^(\d+)x(\d+)$/);
    if (!vpMatch) {
      errors.push(
        `Invalid viewport: "${opts.viewport}". Must be WIDTHxHEIGHT (e.g., 1280x800)`,
      );
    } else {
      const w = Number(vpMatch[1]);
      const h = Number(vpMatch[2]);
      if (w < 1 || h < 1) {
        errors.push('Viewport dimensions must be positive integers');
      }
      if (w > 7680 || h > 4320) {
        errors.push('Viewport too large: max 7680x4320');
      }
    }
  }

  if (isNaN(opts.wait) || opts.wait < 0) {
    errors.push('--wait must be a non-negative integer');
  }

  if (isNaN(opts.timeout) || opts.timeout < 1000) {
    errors.push('--timeout must be at least 1000ms');
  }

  if (isNaN(opts.concurrency) || opts.concurrency < 1 || opts.concurrency > 20) {
    errors.push('--concurrency must be between 1 and 20');
  }

  if (opts.output) {
    const outputDir = path.dirname(path.resolve(opts.output));
    try {
      fs.mkdirSync(outputDir, { recursive: true });
      fs.accessSync(outputDir, fs.constants.W_OK);
    } catch (e: unknown) {
      errors.push(`Cannot write to output directory: ${(e as Error).message}`);
    }
  }

  if (errors.length > 0) {
    console.error('❌ Validation errors:');
    errors.forEach((e) => console.error(`   • ${e}`));
    process.exit(1);
  }
}

// ---------------------------------------------------------------------------
// 핵심 스냅샷 로직
// ---------------------------------------------------------------------------
async function snapshot(opts: Opts): Promise<void> {
  const [, widthStr, heightStr] = opts.viewport.match(/^(\d+)x(\d+)$/)!;
  const width = Number(widthStr);
  const height = Number(heightStr);

  let browser: Browser | undefined;
  let globalTimer: ReturnType<typeof setTimeout> | undefined;

  // 통계 집계
  const stats: Stats = {
    url: opts.url,
    output: null,
    sizeBytes: 0,
    stylesheets: 0,
    images: 0,
    cssUrls: 0,
    svgImages: 0,
    videoPoster: 0,
    favicons: 0,
    scriptsRemoved: 0,
    warnings: [],
    durationMs: 0,
  };
  const startTime = Date.now();

  try {
    // 전체 타임아웃 안전장치 — 좀비 브라우저 프로세스 방지
    globalTimer = setTimeout(() => {
      const msg = `Global timeout of ${opts.timeout}ms exceeded — aborting`;
      console.error(`⏰ ${msg}`);
      stats.warnings.push(msg);
      if (browser) browser.close().catch(() => {});
      if (opts.json) {
        stats.durationMs = Date.now() - startTime;
        stats.error = msg;
        console.log(JSON.stringify(stats, null, 2));
      }
      process.exit(2);
    }, opts.timeout);

    // ----- 브라우저 실행 -----
    console.log('🚀 Launching browser...');
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        `--window-size=${width},${height}`,
      ],
    });

    const page = await browser.newPage();
    await page.setViewport({ width, height });

    // 브라우저 콘솔 로그를 Node.js로 전달
    page.on('console', (msg) => {
      const type = msg.type().toString();
      if (type === 'warning' || type === 'error') {
        console.log(`   [Browser ${type.toUpperCase()}] ${msg.text()}`);
      }
    });

    // ----- 페이지 이동 후 네트워크 유휴 상태까지 대기 -----
    console.log(`📄 Navigating to ${opts.url}...`);
    try {
      await page.goto(opts.url!, {
        waitUntil: 'networkidle0',
        timeout: 10000,
      });
    } catch {
      const msg = 'networkidle0 timed out, falling back to networkidle2';
      console.warn(`⚠️  ${msg}...`);
      stats.warnings.push(msg);
      try {
        await page.goto(opts.url!, {
          waitUntil: 'networkidle2',
          timeout: 10000,
        });
      } catch {
        const msg2 = 'networkidle2 timed out, falling back to domcontentloaded';
        console.warn(`⚠️  ${msg2}...`);
        stats.warnings.push(msg2);
        await page.goto(opts.url!, {
          waitUntil: 'domcontentloaded',
          timeout: 15000,
        });
      }
    }

    // JS로 렌더링되는 콘텐츠(애니메이션, 지연 로딩 등)를 위한 추가 대기
    if (opts.wait > 0) {
      console.log(`⏳ Waiting ${opts.wait}ms for rendering to settle...`);
      await new Promise((r) => setTimeout(r, opts.wait));
    }

    // 인증 스크립트가 지정되었으면 실행
    if (opts.authScript) {
      console.log(`🔐 Running authentication script from ${opts.authScript}...`);
      try {
        const path = await import('path');
        const authPath = path.resolve(process.cwd(), opts.authScript);
        const authModule = await import(authPath);
        const authFn = authModule.default || authModule;
        if (typeof authFn === 'function') {
          await authFn(page);
          console.log('   ✅ Auth script executed, re-navigating to target URL...');
          await page.goto(opts.url!, {
            waitUntil: 'networkidle2',
            timeout: Math.min(30000, opts.timeout),
          });
          if (opts.wait > 0) {
            await new Promise((r) => setTimeout(r, opts.wait));
          }
        } else {
          console.warn(`⚠️  --auth-script (${opts.authScript}) did not export a function`);
        }
      } catch (err: any) {
        console.warn(`⚠️  Failed to execute --auth-script: ${err.message}`);
        stats.warnings.push(`auth-script error: ${err.message}`);
      }
    }

    // 클릭 인터랙션이 지정되었으면 수행
    if (opts.click) {
      console.log(`🖱️ Clicking element "${opts.click}"...`);
      try {
        let element = await page.$(opts.click);
        if (!element) {
          // 하위 프레임까지 재귀적으로 검색!
          for (const frame of page.frames()) {
            const childElement = await frame.$(opts.click);
            if (childElement) {
              element = childElement;
              console.log(`   Found element inside child frame: ${frame.url()}`);
              break;
            }
          }
        }

        if (element) {
          await element.click();
          // 애니메이션이나 모달 로딩이 안정되도록 2초 더 대기
          console.log(`   Click succeeded! Waiting 2000ms for click action to settle...`);
          await new Promise((r) => setTimeout(r, 2000));
        } else {
          throw new Error(`Selector "${opts.click}" not found in main document or child frames.`);
        }
      } catch (clickErr: any) {
        console.error(`⚠️ Click action failed:`, clickErr);
        stats.warnings.push(`Click action failed: ${clickErr.message || clickErr}`);
      }
    }

    // ----- 전처리 옵션 -----

    // <html>에 클래스 추가(예: 다크 모드)
    if (opts.htmlClass) {
      console.log(`🎨 Adding class "${opts.htmlClass}" to <html>...`);
      await page.evaluate((cls: string) => {
        document.documentElement.classList.add(...cls.split(/\s+/));
        if (cls.includes('dark')) {
          document.documentElement.setAttribute('data-theme', 'dark');
        } else if (cls.includes('light')) {
          document.documentElement.setAttribute('data-theme', 'light');
        }
      }, opts.htmlClass);
      await new Promise((r) => setTimeout(r, 500));
    }

    // fixed/sticky 요소 제거
    if (opts.removeFixed) {
      console.log('🧹 Removing fixed/sticky positioned elements...');
      await page.evaluate(() => {
        const all = document.querySelectorAll('*');
        for (const el of all) {
          const style = getComputedStyle(el);
          if (style.position === 'fixed' || style.position === 'sticky') {
            const rect = el.getBoundingClientRect();
            if (rect.top > 100 || rect.height < 50) {
              el.remove();
            }
          }
        }
      });
    }

    // 사용자 지정 셀렉터 제거
    if (opts.removeSelectors) {
      console.log(`🧹 Removing custom selectors: "${opts.removeSelectors}"...`);
      await page.evaluate((selectors: string) => {
        const items = selectors.split(',').map((s) => s.trim()).filter(Boolean);
        for (const selector of items) {
          try {
            document.querySelectorAll(selector).forEach((el) => el.remove());
          } catch (e) {
            console.warn(`Invalid selector "${selector}":`, e);
          }
        }
      }, opts.removeSelectors);
    }



    // 제목 재정의
    if (opts.title) {
      await page.evaluate((t: string) => {
        document.title = t;
      }, opts.title);
    }

    // ----- 브라우저 측 공용 헬퍼 주입(중복 제거) -----
    // esbuild가 생성한 코드가 브라우저에서 실패하지 않도록 __name을 목(mock)으로 대체
    await page.evaluate(() => {
      (window as any).__name = (fn: any, name: string) => fn;
    });

    await page.evaluate((concurrency: number) => {
      (window as any).__snapshot = {
        CONCURRENCY: concurrency,

        toDataUri: async (url: string): Promise<string | null> => {
          try {
            const resp = await fetch(url, {
              mode: 'cors',
              credentials: 'same-origin',
            });
            if (!resp.ok) return null;
            const blob = await resp.blob();
            return new Promise((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.onerror = () => resolve(null);
              reader.readAsDataURL(blob);
            });
          } catch {
            return null;
          }
        },

        processInBatches: async <T, R>(
          items: T[],
          batchSize: number,
          fn: (item: T) => Promise<R>,
        ): Promise<(R | null)[]> => {
          const results: (R | null)[] = [];
          for (let i = 0; i < items.length; i += batchSize) {
            const batch = items.slice(i, i + batchSize);
            const batchResults = await Promise.allSettled(batch.map(fn));
            results.push(
              ...batchResults.map((r) =>
                r.status === 'fulfilled' ? r.value : null,
              ),
            );
          }
          return results;
        },

        /**
         * 견고한 CSS url() 파서 — 정규식 대신 한 글자씩 파싱합니다.
         * 처리 대상: 따옴표가 있거나 없는 값, 이스케이프 문자, 공백,
         * data URI, 형식이 잘못된 url() 토큰.
         *
         * 반환값: { url, fullMatch, start, end }의 배열
         */
        extractCssUrls: (cssText: string) => {
          const results: Array<{ url: string; fullMatch: string; start: number; end: number }> = [];
          let i = 0;
          const len = cssText.length;

          while (i < len) {
            // 'url(' 찾기 — 대소문자 구분 없음
            if (
              i + 3 < len &&
              cssText[i].toLowerCase() === 'u' &&
              cssText[i + 1].toLowerCase() === 'r' &&
              cssText[i + 2].toLowerCase() === 'l' &&
              cssText[i + 3] === '('
            ) {
              const urlStart = i;
              i += 4; // 'url(' 건너뛰기

              // 공백 건너뛰기
              while (
                i < len &&
                (cssText[i] === ' ' ||
                  cssText[i] === '\t' ||
                  cssText[i] === '\n' ||
                  cssText[i] === '\r')
              ) {
                i++;
              }

              // 따옴표 확인
              let quote: string | null = null;
              if (i < len && (cssText[i] === '"' || cssText[i] === "'")) {
                quote = cssText[i];
                i++;
              }

              // URL 값 읽기
              let url = '';
              if (quote) {
                // 따옴표 있음: 이스케이프되지 않은 짝 따옴표가 나올 때까지 읽기
                while (i < len && cssText[i] !== quote) {
                  if (cssText[i] === '\\' && i + 1 < len) {
                    i++; // 백슬래시 건너뛰기
                    url += cssText[i]; // 다음 문자는 그대로 포함
                  } else {
                    url += cssText[i];
                  }
                  i++;
                }
                if (i < len) i++; // 닫는 따옴표 건너뛰기
              } else {
                // 따옴표 없음: ) 또는 공백에서 멈춤(CSS 명세 기준)
                while (
                  i < len &&
                  cssText[i] !== ')' &&
                  cssText[i] !== ' ' &&
                  cssText[i] !== '\t' &&
                  cssText[i] !== '\n' &&
                  cssText[i] !== '\r'
                ) {
                  url += cssText[i];
                  i++;
                }
              }

              // ')' 앞의 뒤쪽 공백 건너뛰기
              while (
                i < len &&
                (cssText[i] === ' ' ||
                  cssText[i] === '\t' ||
                  cssText[i] === '\n' ||
                  cssText[i] === '\r')
              ) {
                i++;
              }

              if (i < len && cssText[i] === ')') {
                const fullMatch = cssText.substring(urlStart, i + 1);
                results.push({
                  url: url.trim(),
                  fullMatch,
                  start: urlStart,
                  end: i + 1,
                });
                i++;
              } else {
                // 형식이 잘못된 url() — 'url(' 다음으로 넘어가 다시 시도
                i = urlStart + 1;
              }
            } else {
              i++;
            }
          }

          return results;
        },

        /**
         * 미리 계산한 위치를 이용해 CSS url() 참조를 교체합니다.
         * 앞쪽 인덱스가 어긋나지 않도록 끝에서부터 교체합니다.
         */
        replaceCssUrls: (
          cssText: string,
          replacements: Array<{ start: number; end: number; dataUri: string }>,
        ): string => {
          const sorted = [...replacements].sort((a, b) => b.start - a.start);
          for (const r of sorted) {
            cssText =
              cssText.substring(0, r.start) +
              "url('" +
              r.dataUri +
              "')" +
              cssText.substring(r.end);
          }
          return cssText;
        },
      };
    }, opts.concurrency);

    // -----------------------------------------------------------------------
    // -2. 개발 오버레이 / screenshot-ignore 요소 제거(예: VeloUI)
    // -----------------------------------------------------------------------
    const removedCount = await page.evaluate(() => {
      let count = 0;
      // screenshot-ignore로 명시된 요소는 모두 제거
      document.querySelectorAll('[data-screenshot-ignore="true"]').forEach(el => {
        el.parentNode?.removeChild(el); count++;
      });
      // VeloUI 오버레이 요소 제거(일시정지 오버레이, 프로브, 루트 컨테이너 등)
      const veloSelectors = [
        '[data-veloui-pause-overlay]',
        '[data-veloui-probe]',
        '[data-veloui-extractor]',
        '[data-veloui-scan]',
        '.veloui-root',
        '.veloui-liquid-glass',
      ];
      for (const sel of veloSelectors) {
        document.querySelectorAll(sel).forEach(el => {
          el.parentNode?.removeChild(el); count++;
        });
      }
      return count;
    });
    if (removedCount > 0) {
      console.log(`🧹 Removed ${removedCount} dev-overlay / screenshot-ignore element(s) from the DOM.`);
    }

    // -----------------------------------------------------------------------
    // -1. 로컬 iframe 인라인 처리(예: companion-app 테스트 iframe)
    // -----------------------------------------------------------------------
    const iframesCount = await page.evaluate(() => document.querySelectorAll('iframe').length);
    if (iframesCount > 0) {
      console.log(`🔍 Found ${iframesCount} iframe(s) in the main page. Extracting content natively...`);

      // 먼저 브라우저 측에서 동일 출처 iframe과 srcDoc iframe을 모두 재귀적으로 인라인 처리
      console.log('🔍 Inlining same-origin and srcDoc iframes recursively...');
      await page.evaluate(() => {
        const inlineSameOriginIframes = (root: Document | HTMLElement) => {
          const iframes = Array.from(root.querySelectorAll('iframe'));
          for (const iframe of iframes) {
            if (
              iframe.getAttribute('data-screenshot-ignore') === 'true' ||
              iframe.getAttribute('data-veloui-scan') === 'true' ||
              iframe.getAttribute('data-veloui-probe') === 'true' ||
              iframe.hasAttribute('data-veloui-extractor')
            ) {
              // 숨겨진 크롤러/스캔용 iframe은 DOM에서 완전히 제거
              try { iframe.parentNode && iframe.parentNode.removeChild(iframe); } catch { }
              continue;
            }
            try {
              const doc = iframe.contentDocument || iframe.contentWindow?.document;
              if (doc && doc.body) {
                // 이 하위 프레임 안의 동일 출처 iframe부터 재귀적으로 인라인 처리
                inlineSameOriginIframes(doc);

                const bodyHtml = doc.body.innerHTML;

                const styles: string[] = [];
                doc.querySelectorAll('style').forEach(s => styles.push(s.outerHTML));
                doc.querySelectorAll('link[rel="stylesheet"]').forEach(l => styles.push((l as HTMLLinkElement).outerHTML));

                styles.forEach(styleHtml => {
                  const temp = document.createElement('div');
                  temp.innerHTML = styleHtml;
                  document.head.appendChild(temp.firstChild!);
                });

                const wrapper = document.createElement('div');
                wrapper.className = 'ac-iframe-inlined-wrapper';

                // 하위 body의 클래스와 속성을 동일 출처 래퍼에 적용
                for (const attr of Array.from(doc.body.attributes)) {
                  if (attr.name === 'class') {
                    wrapper.classList.add(...attr.value.split(/\s+/).filter(Boolean));
                  } else if (attr.name !== 'style') {
                    wrapper.setAttribute(attr.name, attr.value);
                  }
                }

                wrapper.style.position = 'absolute';
                wrapper.style.top = '0';
                wrapper.style.left = '0';
                wrapper.style.width = '100%';
                wrapper.style.height = '100%';
                wrapper.style.overflow = 'hidden';
                wrapper.innerHTML = bodyHtml;

                iframe.parentNode!.replaceChild(wrapper, iframe);
              }
            } catch (e) {
              // 교차 출처 iframe은 무시 — Puppeteer 프레임 루프에서 처리
            }
          }
        };
        inlineSameOriginIframes(document);
      });

      const childFrames = page.frames()
        .filter(f => f !== page.mainFrame())
        .map(f => {
          let depth = 0;
          let p = f.parentFrame();
          while (p) {
            depth++;
            p = p.parentFrame();
          }
          return { frame: f, depth };
        })
        .sort((a, b) => b.depth - a.depth);

      for (const { frame } of childFrames) {
        try {
          const frameUrl = frame.url();
          const cleanUrl = frameUrl.split('?')[0].split('#')[0];
          console.log(`📦 Extracting frame content from: ${cleanUrl} (depth: ${frame.parentFrame() ? 'nested' : 'root'})`);

          // 하위 프레임에서 esbuild 헬퍼 ReferenceError가 나지 않도록 __name 목 주입
          await frame.evaluate(() => {
            (window as any).__name = (fn: any) => fn;
          });

          // 프레임 안의 모든 상대 경로 에셋을 프레임 URL 기준의 절대 URL로 변환
          await frame.evaluate((base) => {
            const resolveAttr = (el: Element, attr: string) => {
              const val = el.getAttribute(attr);
              if (val && !val.startsWith('data:') && !val.startsWith('http:') && !val.startsWith('https:') && !val.startsWith('//')) {
                try {
                  const abs = new URL(val, base).href;
                  el.setAttribute(attr, abs);
                } catch (e) { }
              }
            };
            document.querySelectorAll('img[src]').forEach(img => resolveAttr(img, 'src'));
            document.querySelectorAll('img[srcset]').forEach(img => resolveAttr(img, 'srcset'));
            document.querySelectorAll('source[srcset]').forEach(src => resolveAttr(src, 'srcset'));
            document.querySelectorAll('link[rel="stylesheet"]').forEach(link => resolveAttr(link, 'href'));

            // 인라인 <style> 태그 안의 상대 경로 url() 참조 변환
            document.querySelectorAll('style').forEach((styleEl) => {
              if (styleEl.textContent) {
                styleEl.textContent = styleEl.textContent.replace(/url\(['"]?([^'")\s]+)['"]?\)/gi, (match, url) => {
                  if (
                    url.startsWith('data:') ||
                    url.startsWith('http:') ||
                    url.startsWith('https:') ||
                    url.startsWith('//')
                  ) {
                    return match;
                  }
                  try {
                    return `url('${new URL(url, base).href}')`;
                  } catch {
                    return match;
                  }
                });
              }
            });
          }, frameUrl);

          const frameStyles = await frame.evaluate(() => {
            const stylesList: string[] = [];
            document.querySelectorAll('style').forEach(s => stylesList.push(s.outerHTML));
            document.querySelectorAll('link[rel="stylesheet"]').forEach(l => stylesList.push((l as HTMLLinkElement).outerHTML));
            return stylesList;
          });

          const frameBodyHtml = await frame.evaluate(() => document.body.innerHTML);
          const frameBodyAttrs = await frame.evaluate(() => {
            const attrs: Record<string, string> = {};
            for (const attr of Array.from(document.body.attributes)) {
              attrs[attr.name] = attr.value;
            }
            return attrs;
          });
          const frameHtmlAttrs = await frame.evaluate(() => {
            const attrs: Record<string, string> = {};
            for (const attr of Array.from(document.documentElement.attributes)) {
              attrs[attr.name] = attr.value;
            }
            return attrs;
          });

          const parent = frame.parentFrame();
          if (parent) {
            await parent.evaluate((url, bodyHtml, styles, bodyAttrs, htmlAttrs) => {
              styles.forEach(styleHtml => {
                const temp = document.createElement('div');
                temp.innerHTML = styleHtml;
                document.head.appendChild(temp.firstChild!);
              });

              // 하위 html 속성을 상위 documentElement에 적용(예: data-theme)
              for (const [name, val] of Object.entries(htmlAttrs)) {
                if (name !== 'style') {
                  document.documentElement.setAttribute(name, val);
                }
              }

              const iframes = Array.from(document.querySelectorAll('iframe'));
              for (const iframe of iframes) {
                if (
                  iframe.getAttribute('data-screenshot-ignore') === 'true' ||
                  iframe.getAttribute('data-veloui-scan') === 'true' ||
                  iframe.getAttribute('data-veloui-probe') === 'true' ||
                  iframe.hasAttribute('data-veloui-extractor')
                ) {
                  try { iframe.parentNode && iframe.parentNode.removeChild(iframe); } catch { }
                  continue;
                }
                const cleanIframeSrc = iframe.src.split('?')[0].split('#')[0];
                if (cleanIframeSrc && (url.includes(cleanIframeSrc) || cleanIframeSrc.includes(url))) {
                  const wrapper = document.createElement('div');
                  wrapper.className = 'ac-iframe-inlined-wrapper';

                  // 하위 body의 클래스와 속성을 래퍼에 적용
                  for (const [name, val] of Object.entries(bodyAttrs)) {
                    if (name === 'class') {
                      wrapper.classList.add(...val.split(/\s+/).filter(Boolean));
                    } else if (name !== 'style') {
                      wrapper.setAttribute(name, val);
                    }
                  }

                  wrapper.style.position = 'absolute';
                  wrapper.style.top = '0';
                  wrapper.style.left = '0';
                  wrapper.style.width = '100%';
                  wrapper.style.height = '100%';
                  wrapper.style.overflow = 'hidden';
                  wrapper.innerHTML = bodyHtml;
                  iframe.parentNode!.replaceChild(wrapper, iframe);
                  break;
                }
              }
            }, cleanUrl, frameBodyHtml, frameStyles, frameBodyAttrs, frameHtmlAttrs);
          }

        } catch (frameErr) {
          console.warn('Failed to extract child frame content:', frameErr);
        }
      }
    }

    // 뷰포트를 전체 스크롤 높이로 조정(iframe 내용이 병합된 뒤 실행)
    if (opts.fullHeight) {
      console.log('📐 Scanning DOM for maximum scrollable container height...');

      const maxScrollHeight = await page.evaluate(() => {
        let maxVal = document.documentElement.scrollHeight;
        const all = document.querySelectorAll('*');
        for (const el of all) {
          const style = getComputedStyle(el);
          if (style.overflow === 'auto' || style.overflowY === 'auto' || style.overflow === 'scroll' || style.overflowY === 'scroll') {
            if (el.scrollHeight > maxVal) {
              maxVal = el.scrollHeight;
            }
          }
        }
        return maxVal;
      });

      // 뷰포트를 실제 최대 스크롤 높이로 조정(안전을 위해 120px 여유 추가)
      const finalViewportHeight = maxScrollHeight + 120;
      console.log(`📐 Resizing viewport to maximum content height: ${finalViewportHeight}px`);
      await page.setViewport({ width, height: finalViewportHeight });

      // 레이아웃 래퍼와 스크롤 컨테이너의 높이 제한을 강제로 해제
      await page.evaluate(() => {
        document.documentElement.style.setProperty('height', 'auto', 'important');
        document.documentElement.style.setProperty('overflow', 'visible', 'important');
        document.body.style.setProperty('height', 'auto', 'important');
        document.body.style.setProperty('overflow', 'visible', 'important');

        const elements = document.querySelectorAll('*');
        for (const el of elements) {
          const style = getComputedStyle(el);
          const hasViewportHeight = style.height.includes('vh') ||
            style.height.includes('svh') ||
            style.height === '100%' ||
            style.height === '100vh' ||
            style.height === '100svh' ||
            style.maxHeight.includes('vh') ||
            style.maxHeight.includes('svh') ||
            style.maxHeight === '100%' ||
            el.classList.contains('h-svh') ||
            el.classList.contains('h-screen') ||
            el.classList.contains('ac-iframe-inlined-wrapper') ||
            el.classList.contains('ac-iframe');

          if (hasViewportHeight) {
            (el as HTMLElement).style.setProperty('height', 'auto', 'important');
            (el as HTMLElement).style.setProperty('min-height', '0', 'important');
            (el as HTMLElement).style.setProperty('max-height', 'none', 'important');
          }

          if (style.overflow === 'auto' || style.overflowY === 'auto' || style.overflow === 'scroll' || style.overflowY === 'scroll') {
            (el as HTMLElement).style.setProperty('height', 'auto', 'important');
            (el as HTMLElement).style.setProperty('max-height', 'none', 'important');
            (el as HTMLElement).style.setProperty('overflow', 'visible', 'important');
            (el as HTMLElement).style.setProperty('position', 'relative', 'important');
          }
        }
      });

      await new Promise((r) => setTimeout(r, 1000));
    }



    if (opts.inlineCanvas) {
      console.log('📊 Converting <canvas> elements to base64 images...');
      const canvasCount = await page.evaluate(() => {
        let count = 0;
        document.querySelectorAll('canvas').forEach((canvas) => {
          try {
            const dataUrl = canvas.toDataURL('image/png');
            const img = document.createElement('img');
            img.src = dataUrl;
            img.className = canvas.className;
            img.style.cssText = canvas.style.cssText;
            if (canvas.id) img.id = canvas.id;
            canvas.replaceWith(img);
            count++;
          } catch (e) {
            // 오염된(tainted) 캔버스 또는 보안 오류
          }
        });
        return count;
      });
      console.log(`   ✅ Converted ${canvasCount} canvas element(s)`);
    }

    // -----------------------------------------------------------------------
    // 0. document.styleSheets의 모든 규칙을 DOM에 실체화
    // -----------------------------------------------------------------------
    // 최신 개발 서버(예: Tailwind를 쓰는 Vite 개발 모드)와 CSS-in-JS
    // 라이브러리는 스타일시트를 CSSOM에 동적으로 주입하므로, <style>의
    // textContent에 깔끔한 텍스트로 남지 않습니다. 또한 Vite HMR은
    // CSS 파서를 망가뜨리는 JS 클라이언트 import 구문이 담긴 <style> 태그를
    // 주입합니다. 이 단계에서는 모든 document.styleSheets의 규칙을 추출하고,
    // 개발용 HMR 스타일 태그를 정리한 뒤, 하나로 합친 스타일 번들을 주입합니다.
    console.log('🎨 Capturing all CSSOM rules from document.styleSheets...');
    const cssomCount = await page.evaluate(() => {
      let totalRules = 0;
      let extraCssText = '/* --- EXTRACTED CSSOM BUNDLE --- */\n';
      const extractedNodes = new Set<Node>();
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          let sheetCss = '';
          for (const rule of Array.from(sheet.cssRules)) {
            sheetCss += rule.cssText + '\n';
            totalRules++;
          }
          if (sheetCss.trim().length > 0) {
            extraCssText += sheetCss + '\n';
            if (sheet.ownerNode) {
              extractedNodes.add(sheet.ownerNode);
            }
          }
        } catch (e) {
          // 교차 출처 스타일시트의 보안 오류는 무시
        }
      }
      if (extraCssText.trim().length > 0) {
        // CSSOM 규칙을 성공적으로 캡처한 <style data-vite-dev-id>와 <link rel="stylesheet">만 제거
        document.querySelectorAll('style[data-vite-dev-id], link[rel="stylesheet"]').forEach(el => {
          if (extractedNodes.has(el) || el.hasAttribute('data-vite-dev-id')) {
            el.remove();
          }
        });
        // Vite HMR 클라이언트 구문(createHotContext / import.meta.hot)이 담긴 <style> 태그는 모두 제거
        document.querySelectorAll('style').forEach(el => {
          if (el.textContent && (el.textContent.includes('createHotContext') || el.textContent.includes('import.meta.hot'))) {
            el.remove();
          }
        });
        // 정적 뷰어에서 404 오류를 일으키는 상대 경로 폰트 preload 링크 제거
        document.querySelectorAll('link[rel="preload"][as="font"]').forEach(el => el.remove());
        const combinedStyle = document.createElement('style');
        combinedStyle.id = 'extracted-cssom-bundle';
        combinedStyle.textContent = extraCssText;
        document.head.appendChild(combinedStyle);
      }
      return totalRules;
    });
    console.log(`   ✅ Captured ${cssomCount} rules from document.styleSheets`);

    // -----------------------------------------------------------------------
    // 1. 모든 외부 스타일시트를 <style> 블록으로 인라인 처리
    // -----------------------------------------------------------------------
    console.log('🎨 Inlining external stylesheets...');
    stats.stylesheets = await page.evaluate(async () => {
      const { toDataUri, extractCssUrls, replaceCssUrls } = (window as any).__snapshot;
      let count = 0;
      const links = Array.from(
        document.querySelectorAll('link[rel="stylesheet"]'),
      ) as HTMLLinkElement[];

      for (const link of links) {
        try {
          const href = link.href;
          if (!href) continue;

          const resp = await fetch(href);
          if (!resp.ok) continue;

          let cssText = await resp.text();

          // 파서를 사용해 상대 경로 url() 참조를 절대 URL로 변환
          const baseUrl = new URL(href);
          const urlRefs = extractCssUrls(cssText);
          const replacements: Array<{ start: number; end: number; dataUri: string }> = [];

          for (const ref of urlRefs) {
            // 절대 URL, data URI, 프로토콜 상대 URL은 건너뜀
            if (
              ref.url.startsWith('data:') ||
              ref.url.startsWith('http:') ||
              ref.url.startsWith('https:') ||
              ref.url.startsWith('//')
            ) {
              continue;
            }
            try {
              const absUrl = new URL(ref.url, baseUrl).href;
              replacements.push({
                start: ref.start,
                end: ref.end,
                dataUri: absUrl, // 아직 data URI는 아님 — 절대 경로로 변환만 함
              });
            } catch {
              // 형식이 잘못된 URL — 건너뜀
            }
          }

          if (replacements.length > 0) {
            cssText = replaceCssUrls(cssText, replacements);
          }

          const style = document.createElement('style');
          style.textContent = cssText;
          if (link.media && link.media !== 'all') {
            style.setAttribute('media', link.media);
          }
          link.parentNode!.replaceChild(style, link);
          count++;
        } catch (e) {
          console.warn(`Failed to inline stylesheet: ${link.href}`, e);
        }
      }
      return count;
    });
    console.log(`   ✅ Inlined ${stats.stylesheets} stylesheets`);

    // -----------------------------------------------------------------------
    // 2. 이미지를 동시에 인라인 처리(img, srcset, source, background-image)
    // -----------------------------------------------------------------------
    console.log('🖼️  Inlining images as base64...');
    stats.images = await page.evaluate(async () => {
      const { toDataUri, processInBatches, CONCURRENCY } = (window as any).__snapshot;
      let count = 0;

      // --- <img src="..."> ---
      const images = Array.from(document.querySelectorAll('img[src]')) as HTMLImageElement[];
      await processInBatches(images, CONCURRENCY, async (img: HTMLImageElement) => {
        const src = img.src;
        if (!src || src.startsWith('data:')) return;
        const dataUri = await toDataUri(src);
        if (dataUri) {
          img.setAttribute('src', dataUri);
          count++;
        }
      });

      // --- <img srcset="..."> ---
      const imgsWithSrcset = Array.from(
        document.querySelectorAll('img[srcset]'),
      ) as HTMLImageElement[];
      for (const img of imgsWithSrcset) {
        const srcset = img.getAttribute('srcset');
        if (!srcset) continue;
        const parts = srcset.split(',').map((s: string) => s.trim());
        const newParts: string[] = [];

        await processInBatches(parts, CONCURRENCY, async (part: string) => {
          const [url, ...descriptors] = part.split(/\s+/);
          if (url.startsWith('data:')) {
            newParts.push(part);
            return;
          }
          const dataUri = await toDataUri(url);
          if (dataUri) {
            newParts.push([dataUri, ...descriptors].join(' '));
            count++;
          }
          // 가져오기에 실패하면 제거 — 인라인된 src가 대체 수단
        });

        if (newParts.length > 0) {
          img.setAttribute('srcset', newParts.join(', '));
        } else {
          img.removeAttribute('srcset');
        }
      }

      // --- <source srcset="..."> ---
      const sources = Array.from(
        document.querySelectorAll('source[srcset]'),
      ) as HTMLSourceElement[];
      for (const source of sources) {
        const srcset = source.getAttribute('srcset');
        if (!srcset || srcset.startsWith('data:')) continue;
        const parts = srcset.split(',').map((s: string) => s.trim());
        const newParts: string[] = [];

        await processInBatches(parts, CONCURRENCY, async (part: string) => {
          const [url, ...descriptors] = part.split(/\s+/);
          if (url.startsWith('data:')) {
            newParts.push(part);
            return;
          }
          const dataUri = await toDataUri(url);
          if (dataUri) {
            newParts.push([dataUri, ...descriptors].join(' '));
            count++;
          }
        });

        if (newParts.length > 0) {
          source.setAttribute('srcset', newParts.join(', '));
        } else {
          source.remove();
        }
      }

      // --- 인라인 스타일의 background-image url()을 모두 인라인 처리(여러 개 지원) ---
      const styledElements = Array.from(
        document.querySelectorAll('[style]'),
      ) as HTMLElement[];
      for (const el of styledElements) {
        const style = el.getAttribute('style');
        if (!style || !style.includes('url(')) continue;

        // 여러 url() 참조를 처리하기 위해 matchAll 사용
        const urlPattern =
          /url\(['"]?(https?:\/\/[^'"\)\s]+)['"]?\)/g;
        const matches = [...style.matchAll(urlPattern)];
        if (matches.length === 0) continue;

        let newStyle = style;
        // 문자열 위치가 어긋나지 않도록 역순으로 처리
        for (let i = matches.length - 1; i >= 0; i--) {
          const m = matches[i];
          const dataUri = await toDataUri(m[1]);
          if (dataUri) {
            newStyle =
              newStyle.substring(0, m.index!) +
              "url('" +
              dataUri +
              "')" +
              newStyle.substring(m.index! + m[0].length);
            count++;
          }
        }
        el.setAttribute('style', newStyle);
      }

      return count;
    });
    console.log(`   ✅ Inlined ${stats.images} images`);

    // -----------------------------------------------------------------------
    // 3. <style> 블록 안의 CSS url() 참조 인라인 처리(파서 사용)
    // -----------------------------------------------------------------------
    console.log('🔗 Inlining CSS url() references in <style> blocks...');
    stats.cssUrls = await page.evaluate(async (inlineFonts) => {
      const {
        toDataUri,
        processInBatches,
        extractCssUrls,
        replaceCssUrls,
        CONCURRENCY,
      } = (window as any).__snapshot;
      let count = 0;

      /** URL이 폰트 파일을 가리키는지 확인(외부 폰트는 건너뜀 — 너무 크고 시각 요소가 아님) */
      const isFontFile = (url: string): boolean => {
        const isSameOrigin = url.startsWith('/') || url.startsWith('./') || url.startsWith('../') || url.startsWith(window.location.origin);
        if (isSameOrigin) return false;
        return /\.(woff2?|ttf|eot|otf)(\?|$)/i.test(url);
      }

      const styles = Array.from(document.querySelectorAll('style')) as HTMLStyleElement[];
      for (const styleEl of styles) {
        let css = styleEl.textContent!;
        const urlRefs = extractCssUrls(css);

        // http(s), 동일 출처, 상대 경로 URL 중 외부 폰트가 아닌 것만 남김
        const toInline = urlRefs.filter(
          (ref: any) =>
            (ref.url.startsWith('http://') ||
              ref.url.startsWith('https://') ||
              ref.url.startsWith('/') ||
              ref.url.startsWith('./') ||
              ref.url.startsWith('../')) &&
            (!isFontFile(ref.url) || inlineFonts),
        );

        if (toInline.length === 0) continue;

        // 모든 URL을 동시에 가져오기
        const fetched: Array<{ start: number; end: number; dataUri: string }> = [];
        await processInBatches(toInline, CONCURRENCY, async (ref: any) => {
          const dataUri = await toDataUri(ref.url);
          if (dataUri) {
            fetched.push({ start: ref.start, end: ref.end, dataUri });
            count++;
          }
        });

        if (fetched.length > 0) {
          css = replaceCssUrls(css, fetched);
          styleEl.textContent = css;
        }
      }
      return count;
    }, opts.inlineFonts);
    console.log(`   ✅ Inlined ${stats.cssUrls} CSS url() references`);

    // -----------------------------------------------------------------------
    // 4. 기타 리소스 유형 인라인 처리(SVG, 비디오, 파비콘)
    // -----------------------------------------------------------------------
    console.log('🔗 Inlining additional resources (SVG, video, favicons)...');
    const additionalStats = await page.evaluate(async () => {
      const { toDataUri, processInBatches, CONCURRENCY } = (window as any).__snapshot;
      const stats = { svgImages: 0, videoPoster: 0, favicons: 0 };

      // --- SVG <image href="...">와 <image xlink:href="..."> ---
      const svgImages = Array.from(document.querySelectorAll('image')) as SVGImageElement[];
      await processInBatches(svgImages, CONCURRENCY, async (img: SVGImageElement) => {
        // href와 xlink:href를 모두 확인
        const href =
          img.getAttribute('href') ||
          img.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
        if (!href || href.startsWith('data:')) return;
        const dataUri = await toDataUri(href);
        if (dataUri) {
          // 호환성을 위해 둘 다 설정
          if (img.hasAttribute('href')) img.setAttribute('href', dataUri);
          if (
            img.hasAttributeNS('http://www.w3.org/1999/xlink', 'href')
          ) {
            img.setAttributeNS(
              'http://www.w3.org/1999/xlink',
              'href',
              dataUri,
            );
          }
          stats.svgImages++;
        }
      });

      // --- <video poster="..."> ---
      const videos = Array.from(
        document.querySelectorAll('video[poster]'),
      ) as HTMLVideoElement[];
      await processInBatches(videos, CONCURRENCY, async (video: HTMLVideoElement) => {
        const poster = video.getAttribute('poster');
        if (!poster || poster.startsWith('data:')) return;
        const dataUri = await toDataUri(poster);
        if (dataUri) {
          video.setAttribute('poster', dataUri);
          stats.videoPoster++;
        }
      });

      // --- <link rel="icon">과 <link rel="apple-touch-icon"> 파비콘 ---
      const favicons = Array.from(
        document.querySelectorAll(
          'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]',
        ),
      ) as HTMLLinkElement[];
      await processInBatches(favicons, CONCURRENCY, async (link: HTMLLinkElement) => {
        const href = link.href;
        if (!href || href.startsWith('data:')) return;
        const dataUri = await toDataUri(href);
        if (dataUri) {
          link.setAttribute('href', dataUri);
          stats.favicons++;
        }
      });

      // --- <object data="..."> ---
      const objects = Array.from(
        document.querySelectorAll('object[data]'),
      ) as HTMLObjectElement[];
      await processInBatches(objects, CONCURRENCY, async (obj: HTMLObjectElement) => {
        const data = obj.getAttribute('data');
        if (!data || data.startsWith('data:')) return;
        // 작은 객체(SVG 등)만 인라인 처리 — 큰 객체는 건너뜀
        try {
          const resp = await fetch(data);
          if (!resp.ok) return;
          const contentLength = resp.headers.get('content-length');
          if (contentLength && Number(contentLength) > 500000) return; // 500KB 초과는 건너뜀
          const blob = await resp.blob();
          const dataUri: string | null = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(blob);
          });
          if (dataUri) {
            obj.setAttribute('data', dataUri);
          }
        } catch {
          // 실패한 객체는 건너뜀
        }
      });

      return stats;
    });

    stats.svgImages = additionalStats.svgImages;
    stats.videoPoster = additionalStats.videoPoster;
    stats.favicons = additionalStats.favicons;

    const additionalTotal =
      stats.svgImages + stats.videoPoster + stats.favicons;
    console.log(
      `   ✅ Inlined ${additionalTotal} additional resources ` +
        `(${stats.svgImages} SVG, ${stats.videoPoster} video posters, ${stats.favicons} favicons)`,
    );

    // -----------------------------------------------------------------------
    // 5. 모든 <script> 태그와 개발 도구 오버레이 제거
    // -----------------------------------------------------------------------
    console.log('🗑️  Removing <script> tags and dev overlays...');
    stats.scriptsRemoved = await page.evaluate(() => {
      // 모든 스크립트 제거
      const scripts = Array.from(document.querySelectorAll('script'));
      scripts.forEach((s) => s.remove());

      // 프레임워크별 개발 오버레이 제거
      const devSelectors = [
        // Vite
        'vite-error-overlay',
        // Next.js
        '[data-nextjs-dialog-overlay]',
        'nextjs-portal',
        // Webpack/CRA
        '#webpack-dev-server-client-overlay',
        '#webpack-dev-server-client-overlay-div',
        // Parcel
        '[data-parcel-error-overlay]',
        // Nuxt
        '[data-v-inspector]',
      ];

      for (const selector of devSelectors) {
        document
          .querySelectorAll(selector)
          .forEach((el) => el.remove());
      }

      // noscript 태그 제거
      document.querySelectorAll('noscript').forEach((el) => el.remove());

      return scripts.length;
    });
    console.log(`   ✅ Removed ${stats.scriptsRemoved} scripts`);

    // -----------------------------------------------------------------------
    // 6. 주입한 헬퍼 정리
    // -----------------------------------------------------------------------
    await page.evaluate(() => {
      delete (window as any).__snapshot;
    });

    // -----------------------------------------------------------------------
    // 7. 최종 HTML 추출 후 결과 파일 작성
    // -----------------------------------------------------------------------
    console.log('📦 Extracting final HTML...');
    const html = await page.evaluate(
      () => '<!DOCTYPE html>\n' + document.documentElement.outerHTML,
    );

    // 결과 파일 작성
    const outputPath = path.resolve(opts.output!);
    const outputDir = path.dirname(outputPath);
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(outputPath, html, 'utf-8');

    stats.output = outputPath;
    stats.sizeBytes = Buffer.byteLength(html);
    stats.durationMs = Date.now() - startTime;

    const sizeKB = (stats.sizeBytes / 1024).toFixed(1);
    console.log(`\n✅ Snapshot saved to ${outputPath} (${sizeKB} KB)`);
    console.log(
      `   ${stats.stylesheets} stylesheets, ${stats.images} images, ${stats.cssUrls} CSS urls inlined`,
    );
    console.log(
      `   ${additionalTotal} additional resources (SVG/video/favicon)`,
    );
    console.log(`   ${stats.scriptsRemoved} scripts removed`);
    console.log(`   Completed in ${stats.durationMs}ms`);

    if (stats.warnings.length > 0) {
      console.log(`\n⚠️  ${stats.warnings.length} warning(s):`);
      stats.warnings.forEach((w) => console.log(`   • ${w}`));
    }

    // CI/CD 연동용 JSON 출력
    if (opts.json) {
      console.log('\n--- JSON Stats ---');
      console.log(JSON.stringify(stats, null, 2));
    }
  } finally {
    // 브라우저 정리 보장 — 좀비 Chrome 프로세스 방지
    if (globalTimer) clearTimeout(globalTimer);
    if (browser) {
      try {
        await browser.close();
      } catch {
        // 타임아웃 핸들러가 이미 브라우저를 닫았을 수 있음
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 진입점
// ---------------------------------------------------------------------------
const opts = parseArgs();
validateOpts(opts);

snapshot(opts).catch((err: Error) => {
  console.error('❌ Snapshot failed:', err.message);
  if (err.stack) console.error(err.stack);
  process.exit(1);
});