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
* @name: AbLocaleSwitcher icon centring fixture builder
* @file: scripts/build-locale-switcher-centring-fixture.mjs
* @type: Node script — used by __tests__/locale-switcher-centring-0.10.3.visual.test.ts
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 🗺️ file and module helpers
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// 📁 package root
const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// ⚛️ browser-independent server rendering of the real components
const ENTRY = "\nimport { renderToStaticMarkup as render } from 'react-dom/server'\nimport AbLocaleSwitcher from './ab-locale-switcher'\nconst locales = [{ code: 'en', label: 'English' }, { code: 'fr', label: 'Français' }] // 🌍 real locale labels\nconst cases = {}\nfor (const variant of ['icon', 'menu']) for (const custom of [false, true]) for (const noJs of [false, true]) {\n  // 🌐 cover both variants, the custom icon prop and the native no-JS fallback\n  const id = 'locale-' + variant + (custom ? '-custom' : '') + (noJs ? '-nojs' : '')\n  const icon = custom ? <svg data-custom=\"1\" width=\"20\" height=\"20\" viewBox=\"0 0 20 20\"><circle cx=\"10\" cy=\"10\" r=\"8\" fill=\"currentColor\" /></svg> : undefined\n  cases[id] = <AbLocaleSwitcher locales={locales} current=\"en\" label=\"Language\" variant={variant} icon={icon} getHref={noJs ? (c) => '/' + c : undefined} />\n}\nexport const html = render(<div>{Object.entries(cases).map(([id, el]) => <div className=\"case\" id={id} key={id}>{el}</div>)}</div>)\n"

// 🧰 src can point at another checkout to prove that these tests catch the original offset
export async function buildLocaleCentringFixture({ src = root, out }) {
  const esbuild = (await import('esbuild')).default // ⚡ bundler
  mkdirSync(out, { recursive: true }) // 📤 output directory
  const bundle = join(out, 'fixture.cjs') // 📦 temporary SSR bundle
  await esbuild.build({
    stdin: { contents: ENTRY, resolveDir: resolve(src), loader: 'tsx' }, // 🧩 source under test
    bundle: true, // 📦 include dependencies
    platform: 'node', // 🖥️ render on the server
    format: 'cjs', // 📚 loadable with require
    jsx: 'automatic', // ⚛️ no React import needed
    loader: { '.module.css': 'local-css', '.svg': 'dataurl', '.png': 'dataurl' }, // 🎨 compile CSS modules as a real build does
    define: { 'process.env.NODE_ENV': '"production"' }, // 🏭 production rendering
    nodePaths: [join(root, 'node_modules')], // 🔗 share dependencies with another checkout
    outfile: bundle, // 📤
    logLevel: 'error', // 🤫 only report failures
  })
  const html = createRequire(import.meta.url)(bundle).html // 🖨️ rendered markup
  const components = readFileSync(join(out, 'fixture.css'), 'utf8') // 🎨 component styles
  // 🎨 the REAL installed theme stylesheets, in the application's order
  const themeDir = join(root, 'node_modules', 'ab-nextjs-theme', 'css')
  // 🎨 inline the palette files imported by colors.css; copying colors.css alone would lose light and dark tokens
  const colors = readFileSync(join(themeDir, 'colors.css'), 'utf8').replace(/^@import\s+['"](\.\/[^'"]+)['"]\s*;/gm,
    (_, file) => readFileSync(join(themeDir, file), 'utf8'))
  const theme = [colors, readFileSync(join(themeDir, 'typography.css'), 'utf8'), readFileSync(join(themeDir, 'styles.css'), 'utf8')].join('\n')
  writeFileSync(join(out, 'theme.css'), theme) // 🎨
  writeFileSync(join(out, 'components.css'), components) // 🎨
  const pages = {} // 📄 theme + order → page
  for (const mode of ['light', 'dark']) for (const order of ['theme-first', 'theme-last', 'no-theme']) {
    const key = mode + '-' + order // 🔑
    const t = '<link rel="stylesheet" href="theme.css" data-sheet="theme">' // 🎨 theme
    const c = '<link rel="stylesheet" href="components.css" data-sheet="components">' // 🧩 components
    const consumer = '<style>.consumer-hide { display: none; }</style>' // 🧩 a consumer class with specificity (0,1,0)
    const file = join(out, key + '.html') // 📄
    writeFileSync(file, '<!doctype html><html class="' + mode + '" data-theme="' + mode + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      (order === 'no-theme' ? c : order === 'theme-first' ? t + c : c + t) + consumer +
      '<style>html,body{margin:0;padding:0}*,*::before,*::after{transition:none!important;animation:none!important}.case{display:flex;align-items:center;padding:12px;width:640px;box-sizing:content-box}</style></head><body><div id="root">' +
      html + '</div><pre id="ab-report" hidden>ready</pre></body></html>')
    pages[key] = file // 🗂️ remember the page
  }
  return pages
}
