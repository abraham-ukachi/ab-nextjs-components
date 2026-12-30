/* 
* @license MIT
* ~~~~~~~~~~~~
* ab-nextjs-components
* ~~~~~~~~~~~~ 
* Copyright (c) 2026 Abraham Ukachi. The abElements Project.
*
* Permission is hereby granted, free of charge, to any person obtaining a copy
* of this software and associated documentation files (the 'Software'), to deal
* in the Software without restriction, including without limitation the rights
* to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
* copies of the Software, and to permit persons to whom the Software is
* furnished to do so, subject to the following conditions: 
*  
* The above copyright notice and this permission notice shall be included in all 
* copies or substantial portions of the Software. 
*
* THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
* IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
* FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
* AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER 
* LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, 
* OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
* SOFTWARE.
*
* @project: ab-nextjs-components
* @name: Form Theme-Leak Fixture Builder (0.10.1)
* @file: scripts/build-form-theme-fixture.mjs
* @type: Node script — `node scripts/build-form-theme-fixture.mjs [--src dir] [--out dir]` → form-theme-fixture/*.html
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 🗺️ fs + path helpers
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// 📁 package root (this script lives in <root>/scripts)
const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// 🛡️ 0.10.1: ab-nextjs-theme 0.3.12 ships global element rules that leak into the form primitives:
//    - css/typography.css 212-243 (@layer base): `input, label, textarea` 16px/28px + 1.4px tracking,
//      `label` capitalize + 0.68 opacity + nowrap + overflow hidden + ellipsis + width 100%,
//      `input[type="password"]` 4px tracking, `button[type="submit"]` capitalize + bold + 18px
//    - css/styles.css 1059 (unlayered): `label` user-select none; 1070: `label span` font-weight bold
//    - css/typography.css 196-199 (@layer base): `form[data-ab-part="form"]` 1.2px tracking (inherited)
//    - css/typography.css 115-120 (@layer base): narrow screens (< 460px) give `body, p` word-spacing: 1.5px
//      and letter-spacing: 0.2px, which child elements inherit; from 460px (line 317) both are normal
//    This builder renders a register-style form (SSR) with the REAL installed theme CSS, loaded BEFORE and
//    AFTER the compiled component CSS, in light and dark, so __tests__/form-theme-leak-0.10.1.visual.test.ts
//    can read computed styles in headless Chrome.

// ⚛️ the register-style form: text fields, password hidden + revealed, helper + error, checkbox with two legal links
const ENTRY = `
  import { renderToStaticMarkup } from 'react-dom/server'
  import AbTextField from './ab-text-field'
  import AbCheckbox from './ab-checkbox'
  import AbButton from './ab-button'
  import AbSegmentedControl from './ab-segmented-control'

  // 🔘 every AbButton variant, each as type="submit" next to the same button as type="button"
  const variants = ['contained', 'filled', 'outlined', 'text', 'secondary']

  export const html = renderToStaticMarkup(
    <form className="form" data-ab-part="form" id="form">
      {/* ✏️ empty text field with placeholder */}
      <div data-case="name"><AbTextField label="Display name" required placeholder="Your name" leadingIcon="person" /></div>
      {/* ✏️ filled email + helper text */}
      <div data-case="email"><AbTextField label="Email" required type="email" defaultValue="name@example.com" placeholder="name@example.com" leadingIcon="mail" helperText="We will send a magic link to this address." /></div>
      {/* 🔐 password hidden (filled) + helper text */}
      <div data-case="password"><AbTextField label="Password" required type="password" defaultValue="correct horse" leadingIcon="lock" helperText="At least 12 characters" /></div>
      {/* 🔐 password empty (placeholder) */}
      <div data-case="password-empty"><AbTextField label="Confirm password" required type="password" placeholder="Re-enter your password" leadingIcon="lock" /></div>
      {/* 👁️ password revealed (type becomes text) + error text */}
      <div data-case="revealed"><AbTextField label="Revealed password" required type="password" passwordVisible defaultValue="correct horse" leadingIcon="lock" error="Passwords do not match." /></div>
      {/* ☑️ terms checkbox with two legal links */}
      <div data-case="terms"><AbCheckbox label={<>I agree to the <a href="#terms">Terms of Service</a> and <a href="#privacy">Privacy Policy</a></>} /></div>
      {/* ☑️ checkbox with a description */}
      <div data-case="remember"><AbCheckbox label="Remember this device" description="Stay signed in for 30 days" /></div>
      {variants.map((v) => (
        <div key={v} data-case={'button-' + v}>
          <AbButton type={v} htmlType="submit" label="Create account" />
          <AbButton type={v} htmlType="button" label="Create account" />
        </div>
      ))}
      {/* 🔘 the auth submit look: filled · rounded · md */}
      <div data-case="button-rounded">
        <AbButton type="filled" shape="rounded" size="md" htmlType="submit" label="Create account" />
        <AbButton type="filled" shape="rounded" size="md" htmlType="button" label="Create account" />
      </div>
      {/* ☑️ checkbox error, to check the inherited spacing of the error row too */}
      <div data-case="terms-error"><AbCheckbox label="Remember me" error="Accept the Terms and Privacy Policy to continue." /></div>
      {/* 🔗 AbButton link mode renders an <a>, which inherits from the body like any other text */}
      <div data-case="link-button"><AbButton type="filled" href="#next" label="Create account" /></div>
      {/* 🎛️ segmented control (segments are type="button") */}
      <div data-case="segmented"><AbSegmentedControl aria-label="View" options={[{ value: 'a', label: 'Sign in' }, { value: 'b', label: 'Create account' }]} defaultValue="b" /></div>
      {/* 🧪 controls: plain elements prove the theme rules are really loaded */}
      <label id="plain-label" htmlFor="plain-input">Plain label</label>
      <input id="plain-input" type="password" placeholder="plain" />
      <button id="plain-submit" type="submit">plain submit</button>
    </form>
  )
`

// 🧰 buildFormThemeFixture({ src, out }) → { '<theme>-<order>': absolute html path }
//    - src: the package source to render (default: this repo; point it at a 0.10.0 checkout for a "before")
//    - out: where the html + bundles go
export async function buildFormThemeFixture({ src = root, out } = {}) {
  const esbuild = (await import('esbuild')).default // ⚡
  mkdirSync(out, { recursive: true }) // 📤

  // 📦 bundle the SSR entry; CSS modules are compiled (hashed) like a real build
  const bundle = join(out, 'form-theme-fixture.bundle.cjs')
  await esbuild.build({
    stdin: { contents: ENTRY, resolveDir: resolve(src), loader: 'tsx' },
    bundle: true,
    platform: 'node',
    format: 'cjs',
    jsx: 'automatic',
    loader: { '.module.css': 'local-css' },
    define: { 'process.env.NODE_ENV': '"production"' },
    nodePaths: [join(root, 'node_modules')], // 🔗 an older checkout without node_modules still resolves deps
    outfile: bundle,
    logLevel: 'error',
  })
  const markup = createRequire(import.meta.url)(bundle).html // 🖨️
  const modulesCss = readFileSync(join(out, 'form-theme-fixture.bundle.css'), 'utf8') // 🎨

  // 🎨 the REAL installed theme, in the order the app imports it (colors → typography → styles)
  const themeDir = join(root, 'node_modules/ab-nextjs-theme/css')
  const themeCss = ['colors', 'typography', 'styles'].map((f) => readFileSync(join(themeDir, `${f}.css`), 'utf8')).join('\n')

  const pages = {}
  for (const theme of ['light', 'dark']) {
    for (const order of ['theme-first', 'theme-last']) {
      // 🔀 stylesheet order: the theme before, or after, the components
      const themeTag = `<link rel="stylesheet" href="theme.css" data-sheet="theme">`
      const compTag = `<link rel="stylesheet" href="components.css" data-sheet="components">`
      const links = order === 'theme-first' ? themeTag + compTag : compTag + themeTag
      const key = `${theme}-${order}`
      const file = join(out, `${key}.html`)
      writeFileSync(file, `<!doctype html><html class="${theme}" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;padding:16px;background:var(--ab-color-bg,#fff8f5)}#form{display:flex;flex-direction:column;gap:16px;max-width:420px}#form a{color:var(--ab-color-accent-text,#88603d);text-decoration:underline}[data-case^="button-"]{display:flex;gap:8px}</style>${links}<script>window.__abReady=true</script></head><body>${markup}<pre id="ab-report">ready</pre></body></html>`)
      pages[key] = file
    }
  }
  writeFileSync(join(out, 'theme.css'), themeCss) // 🎨
  writeFileSync(join(out, 'components.css'), modulesCss) // 🎨
  return pages
}

// 🖥️ CLI: node scripts/build-form-theme-fixture.mjs [--src dir] [--out dir]
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const flag = (name) => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : undefined } // 🧭
  const pages = await buildFormThemeFixture({ src: flag('--src') ?? root, out: resolve(flag('--out') ?? join(root, 'form-theme-fixture')) })
  console.log(pages) // 📣
}
