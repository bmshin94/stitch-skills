---
name: stitch::extract-static-html
description: >-
  CSS와 이미지를 인라인으로 넣어, 빌드된 웹 애플리케이션이나 React 컴포넌트에서 독립적으로 동작하는 정적 HTML을 추출합니다. 특정 UI 상태를 캡처하거나, 페이지의 정적 버전을 공유하거나, Stitch 업로드용 에셋을 준비해야 할 때는 언제든 이 스킬을 사용하세요. 사용자가 단순히 'HTML 저장'이나 '화면 목업'만 요청하더라도 마찬가지입니다.
allowed-tools:
  - "stitch*:*"
  - "Bash"
  - "Read"
  - "Write"
  - "web_fetch"
---

# 정적 HTML 추출

어떤 웹 애플리케이션에서든 독립적으로 동작하는 정적 HTML 파일을 추출합니다.

## 어떤 전략을 쓸지 정하기

진행하기 전에 반드시 사용자에게 어떤 전략을 쓸지 선택하도록 요청해야 합니다. 선택지를 명확하게 보여주고, 기본값으로 **전략 A를 권장**하며, 사용자가 충분히 알고 결정할 수 있도록 각 선택지의 **장단점을 간단히 요약**해 주세요.

| | 전략 A (Puppeteer) | 전략 B (브라우저 서브에이전트) |
| :--- | :--- | :--- |
| **사용 시점** | 앱이 로컬에서 실행되고 로그인 장벽이 없을 때 | 캡처 전에 페이지와 상호작용(클릭, 폼 입력)해야 할 때 |
| **재현도** | **최고 — 계산된 스타일까지 반영** | 높음 — 렌더링된 DOM |
| **준비 작업** | **없음 — 목업 불필요** | 없음 — 목업 불필요 |
| **프레임워크** | **모두 가능** | 모두 가능 |
| **출력** | **파일로 저장 — 크기 제한 없음** | 에이전트 컨텍스트에서 잘릴 수 있음 |

> [!WARNING]
> **Checkpoint — 사용자 확인 필수.**
> 진행하기 전에 **반드시** 사용자에게 어떤 전략을 원하는지 물어봐야 합니다.
> 위 비교표를 보여주고 기본값으로 전략 A를 권장한 뒤, 명시적인 승인을
> 기다리세요. 사용자가 확인하기 전에는 **절대** 직접 결정하거나 진행하지 마세요.

***

## 전략 A: Puppeteer 스냅샷 (권장)

헤드리스 Chrome을 실행해 완전히 렌더링된 DOM을 캡처하고, 모든 CSS를 인라인으로 넣고 이미지를 base64로 변환한 독립 실행형 HTML 파일을 만듭니다. **어떤 프레임워크**에서든 동작하며 MockPage.jsx가 필요 없습니다.

### 사전 준비

- 로컬에서 실행 중인 앱(예: `npm run dev`)
- `puppeteer`를 사용할 수 있는 Node.js(확인: `node -e "require('puppeteer')"`)

### 워크플로

1.  **앱을 실행**하고 포트 번호를 확인합니다.

    > [!WARNING]
    > **Checkpoint — 사용자 확인 필수.**
    > 로컬 서버를 실행한 뒤에는 스냅샷 스크립트를 실행하거나 브라우저
    > 서브에이전트를 띄우기 전에 **반드시** 작업을 멈추고 사용자에게 확인을
    > 받아야 합니다. 앱이 실행 중이고 제대로 렌더링되는지 사용자가 확인할 수
    > 있도록 URL과 포트를 알려주세요. 사용자가 확인하기 전에는 스냅샷 단계로
    > **절대** 넘어가지 마세요.

2.  **스냅샷 스크립트 실행**:
    ```bash
    npx tsx <SKILL_DIR>/scripts/snapshot.ts \
      --url http://localhost:5173 \
      --output .stitch/home.html \
      --wait 2000
    ```

3.  **여러 페이지** — 라우트마다 한 번씩 실행합니다.
    ```bash
    npx tsx <SKILL_DIR>/scripts/snapshot.ts \
      --url http://localhost:5173 --output .stitch/home.html --wait 2000
    npx tsx <SKILL_DIR>/scripts/snapshot.ts \
      --url http://localhost:5173/pricing --output .stitch/pricing.html --wait 2000
    npx tsx <SKILL_DIR>/scripts/snapshot.ts \
      --url http://localhost:5173/dashboard --output .stitch/dashboard.html --wait 2000 --html-class dark
    ```

4.  **개발 서버 정리**:
    스냅샷 추출만을 위해 로컬 개발 서버를 실행했다면, 추출이 끝난 뒤 반드시 서버 프로세스를 중지하거나 백그라운드 작업을 종료하세요.


### 스크립트 플래그

| 플래그 | 기본값 | 설명 |
| :--- | :--- | :--- |
| `--url` | *(필수)* | 캡처할 URL |
| `--output` | *(필수)* | 출력 파일 경로 |
| `--wait` | `1000` | 네트워크가 유휴 상태가 된 뒤 추가로 기다릴 시간(ms). 지연 로딩하는 앱이라면 늘리세요. |
| `--viewport` | `1280x800` | `WIDTHxHEIGHT` 형식의 뷰포트 크기 |
| `--html-class` | — | `<html>` 요소에 넣을 클래스(예: `dark`) |
| `--remove-fixed` | `false` | fixed/sticky 요소 제거(쿠키 배너, 채팅 위젯) |
| `--full-height` | `false` | 뷰포트를 전체 스크롤 높이로 조정 |
| `--title` | — | 페이지 제목 재정의(라우트 경로로 설정, 예: `/dashboard`, `/settings/profile`) |
| `--auth-script` | — | 인증용 `async (page) => void` 함수를 default로 내보내는 JS/TS 모듈 경로 |
| `--inline-canvas` | `false` | `<canvas>` 요소(ECharts, Chart.js, D3)를 base64 `<img>` 태그로 변환 |

### 자동으로 처리하는 작업

- `document.styleSheets`에서 모든 CSSOM 규칙을 캡처합니다(동적으로 생성되는 Vite/Tailwind 개발 스타일과 CSS-in-JS 보존)
- 모든 `<link rel="stylesheet">`를 `<style>` 블록으로 인라인 처리합니다
- `<img>`의 `src` **와 `srcset`** 을 base64 data URI로 변환합니다(외부 폰트는 건너뜀)
- 동일 출처 및 상대 경로의 아이콘 폰트 파일(`@font-face`)을 base64 data URI로 인라인 처리해, 합자(ligature)가 ASCII 텍스트로 표시되지 않게 합니다
- `<source srcset>` URL을 base64로 인라인 처리합니다
- 실패하거나 끊긴 `srcset` 항목을 제거해 브라우저가 인라인된 `src`를 대신 사용하게 합니다
- `<script>` 태그, Vite HMR 개발용 스타일 블록(`createHotContext`, `import.meta.hot`), 개발 오버레이를 제거합니다
- 인라인 처리 전에 CSS의 상대 경로 `url()`을 절대 경로로 변환합니다

### 프레임워크별 참고 사항

| 프레임워크 | 참고 사항 |
| :--- | :--- |
| **React + Vite** | 별도 설정 없이 동작합니다. `--wait 1000`. |
| **Next.js** | SSR 하이드레이션을 위해 `--wait 3000`. URL: `http://localhost:3000`. `/_next/image`에서 오는 `<img srcset>`은 자동으로 base64 인라인 처리됩니다. |
| **Angular (@angular/cli / v17+)** | `ng serve`로 별도 설정 없이 동작합니다(기본 URL: `http://localhost:4200`). Angular Material / PrimeNG 애니메이션 하이드레이션과 지연 로딩 라우트를 위해 `--wait 2000`. |
| **Vue / Nuxt** | 별도 설정 없이 동작합니다. |
| **Svelte / SvelteKit** | 별도 설정 없이 동작합니다. |
| **Storybook** | 스토리 URL 사용: `--url http://localhost:6006/?path=/story/...` |
| **SSR (Webpack)** | `--wait`를 더 길게 잡아야 할 수 있습니다. |

### 문제 해결

| 문제 | 해결 방법 |
| :--- | :--- |
| 이미지가 빠짐 | `--wait`를 늘리세요 |
| 서버를 끄면 이미지가 깨짐 | `srcset`이 인라인 처리됐는지 확인하세요. 로그에서 "Inlined N images"를 찾아보세요. `srcset` URL을 가져오지 못했다면 자동으로 제거되어 인라인된 `src`가 사용됩니다. |
| 아이콘이 텍스트로 표시됨 / 스타일 없는 세리프 폰트 | `snapshot.ts`가 `document.styleSheets`에서 CSSOM을 캡처하는지(0단계), 동일 출처 아이콘 폰트(`@font-face`)가 base64 data URI로 인라인 처리됐는지 확인하세요. |
| Next.js `/_next/image`가 인라인 처리되지 않음 | 스냅샷을 실행할 때 개발 서버가 켜져 있는지 확인하세요. 스크립트는 실행 중인 서버에서 최적화된 이미지를 가져옵니다. |
| 다크 모드가 적용되지 않음 | `--html-class dark` |
| 결과물에 쿠키 배너가 포함됨 | `--remove-fixed` |
| 페이지에 로그인이 필요함 | `--auth-script ./auth.ts` 사용(아래 "로그인이 필요한 페이지" 참고) |
| 차트/그래프가 빈 상자로 표시됨 | `--inline-canvas`로 `<canvas>`를 base64 `<img>`로 직렬화하세요 |
| `Cannot find module 'puppeteer'` | `npm install -g puppeteer` |

### 로그인이 필요한 페이지

로그인 가드(Vue Router `beforeEach`, React `ProtectedRoute` 등)가 있는 앱이라면, Puppeteer 세션에서 실행할 작은 인증 스크립트를 만듭니다.

```ts
// auth-myapp.ts
import type { Page } from 'puppeteer';

export default async function authenticate(page: Page) {
  // 예시 1: 로그인 폼을 채우고 제출
  await page.type('#username', 'admin');
  await page.type('#password', 'password123');
  await page.click('#login-button');
  await page.waitForNavigation({ waitUntil: 'networkidle2' });

  // 예시 2: 쿠키/localStorage를 직접 주입
  // await page.evaluate(() => {
  //   localStorage.setItem('token', 'mock-jwt-token');
  // });

  // 예시 3: 모듈 주입으로 앱 자체의 로그인 API 호출(Vue/Vite)
  // await page.evaluate(() => {
  //   return new Promise((resolve) => {
  //     const script = document.createElement('script');
  //     script.type = 'module';
  //     script.textContent = `
  //       import { useUserStore } from '/src/store/modules/user.ts';
  //       import { fetchLogin } from '/src/api/auth.ts';
  //       const res = await fetchLogin({ userName: 'Admin', password: '123456' });
  //       useUserStore().setToken(res.token, res.refreshToken);
  //       window.dispatchEvent(new CustomEvent('auth-done'));
  //     `;
  //     document.head.appendChild(script);
  //     window.addEventListener('auth-done', () => resolve(true), { once: true });
  //   });
  // });
}
```

그런 다음 이렇게 사용합니다.
```bash
npx tsx <SKILL_DIR>/scripts/snapshot.ts \
  --url http://localhost:5173/#/dashboard \
  --output .stitch/dashboard.html \
  --auth-script ./auth-myapp.ts \
  --inline-canvas \
  --wait 5000
```

스크립트는 먼저 `--url`로 이동하고(로그인 페이지로 리다이렉트될 수 있음), 인증 함수를 실행한 다음, 인증된 세션으로 원래 `--url`에 **다시 이동**합니다.

***

## 전략 B: 브라우저 서브에이전트 캡처

캡처하기 전에 **페이지와 상호작용**(버튼 클릭, 폼 입력, 탭 이동)해야 할 때 사용합니다. 브라우저 서브에이전트로 모든 것을 직접 제어할 수 있지만, 페이지가 크면 출력이 잘릴 수 있습니다.

### Workflow

1.  로컬에서 **앱을 실행**합니다.
2.  브라우저 서브에이전트로 **페이지에 이동**합니다.
3.  필요에 따라 **상호작용**합니다(클릭, 스크롤, 폼 입력).
4.  **DOM 추출**: `document.documentElement.outerHTML`

    > [!WARNING]
    > 페이지가 크면 잘릴 수 있습니다. 다음과 같이 대응하세요.
    > - 추출 전에 `<style>` 태그 제거: `document.querySelectorAll('style').forEach(el => el.remove())`
    > - 스타일을 정적으로 다시 추가(Tailwind CDN 링크, 소스 CSS)
5.  파일로 **저장**합니다.

***

## 부록: 정적 대체 방법 (MockPage.jsx)

> [!NOTE]
> 이 방법은 앱을 로컬에서 실행할 수 없을 때(의존성 오류, 백엔드 없음, 우회할 수 없는 로그인 장벽) 쓰는 **최후의 수단**입니다. React 컴포넌트를 직접 하나의 JSX 파일로 펼쳐야 합니다. **가능하면 항상 전략 A를 우선 사용하세요.**

### 사용 시점

- 앱을 로컬에서 전혀 실행할 수 없을 때
- 페이지에 인증이 필요한데 목업이나 우회 방법이 없을 때
- 페이지 이동으로는 도달할 수 없는 특정 UI 상태(오류 화면, 빈 상태)가 필요할 때

### 빠른 참고

```bash
npx tsx <SKILL_DIR>/scripts/extract_inline_html.ts \
  --index-css src/css/App.css \
  --extra-css index.html \
  --outdir .stitch \
  --page src/MockPage.jsx:Page.html:"Page Title"
```

**주요 플래그**: `--no-tailwind`(Tailwind를 쓰지 않는 앱), `--html-class dark`(다크 모드), `--css-files`(추가 CSS 파일).

**자동 감지**: Tailwind 설정은 자동으로 감지됩니다. `@apply` 지시어는 자동으로 `<style type="text/tailwindcss">`를 사용합니다.

### MockPage.jsx 규칙

1. **전체 레이아웃 포함** — 헤더, 사이드바, 푸터(먼저 `App.js`를 읽으세요)
2. **모든 조건문 펼치기** — 상태 하나를 골라 삼항 연산자와 `&&` 조건을 모두 제거
3. **모든 데이터 하드코딩** — `{variable}`을 구체적인 값으로 바꾸고 `.map()` 반복을 풀어 쓰기
4. **로고 유지** — 로컬 경로의 `<img>` 사용(후처리 단계에서 인라인 처리됨)
5. **떠 있는 요소 제거** — 쿠키 배너, 채팅 위젯, 피드백 버튼

### 후처리

로컬 이미지를 인라인 처리합니다.
```bash
npx tsx <SKILL_DIR>/scripts/post_process.ts \
  .stitch/Page.html --base-dir <app-directory>
```
