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
* @name: App Bar Overflow Fixture Builder (0.10.2)
* @file: scripts/build-app-bar-fixture.mjs
* @type: Node script — used by __tests__/app-bar-overflow-0.10.2.visual.test.ts
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 🗺️ fs + path helpers
// 🗺️ file and module helpers
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// 📁 package root
const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// ⚛️ browser-independent server rendering of the real components
const ENTRY = "\n  import { renderToStaticMarkup } from 'react-dom/server'\n  import AbAppBar from './ab-app-bar'\n  import AbSearchTrigger from './ab-search-trigger'\n\n  // 🌍 real long translations for the navigation, search and Sign in labels\n  const words = {\n    fr: { nav: ['Paquets', 'Guides', 'Icônes', 'Journal des modifications'], search: 'Rechercher dans la documentation…', sign: 'Se connecter' },\n    ru: { nav: ['Пакеты', 'Руководства', 'Иконки', 'Изменения'], search: 'Поиск по документации…', sign: 'Войти в аккаунт' },\n  }\n\n  // 🔘 deliberately no flex or white-space styles on the consumer's action: the package must protect it\n  export const cases = {}\n  for (const lang of ['fr', 'ru']) for (const density of ['compact', 'comfortable']) for (const wrapped of [true, false]) {\n    const w = words[lang]\n    const key = lang + '-' + density + '-' + (wrapped ? 'wrapped' : 'direct')\n    const trigger = <AbSearchTrigger variant=\"field\" label={w.search} shortcut hotkey={false} />\n    cases[key] = renderToStaticMarkup(\n      <AbAppBar\n        density={density}\n        divider\n        moreMenu={false}\n        brand={<span id=\"brand\">abElements</span>}\n        search={<>{wrapped ? <span style={{ display: 'contents' }}>{trigger}</span> : trigger}</>}\n        searchCompact={<AbSearchTrigger size=\"sm\" label={w.search} hotkey={false} />}\n        nav={w.nav.map((label, i) => ({ href: '/page-' + i, label }))}\n        activeHref=\"/none\"\n        actions={<>\n          <span id=\"leading-action\" style={{ display: 'inline-flex', width: 36, height: 36 }} />\n          <a id=\"action\" href=\"#login\" style={{ display: 'inline-flex', alignItems: 'center', padding: '0 14px', minHeight: 36 }}>{w.sign}</a>\n        </>}\n      />\n    )\n  }\n\n  // 🔎 a standalone trigger proves the new app-bar floor does not change the search field itself\n  cases.standalone = renderToStaticMarkup(<AbSearchTrigger variant=\"field\" label=\"Search\" hotkey={false} />)\n"

// 🧰 src can point at an older checkout to prove the regression tests fail there
export async function buildAppBarFixture({ src = root, out } = {}) {
  const esbuild = (await import('esbuild')).default // ⚡ bundler
  mkdirSync(out, { recursive: true }) // 📤 output directory
  const bundle = join(out, 'app-bar.bundle.cjs') // 📦 temporary SSR bundle
  await esbuild.build({
    stdin: { contents: ENTRY, resolveDir: resolve(src), loader: 'tsx' }, // 🧩 source under test
    bundle: true, // 📦 include dependencies
    platform: 'node', // 🖥️ render on the server
    format: 'cjs', // 📚 loadable with require
    jsx: 'automatic', // ⚛️ no React import needed
    loader: { '.module.css': 'local-css' }, // 🎨 compile CSS modules as a real build does
    define: { 'process.env.NODE_ENV': '"production"' }, // 🏭 production rendering
    nodePaths: [join(root, 'node_modules')], // 🔗 share dependencies with an older checkout
    outfile: bundle, // 📤
    logLevel: 'error', // 🤫 only report failures
  })
  const cases = createRequire(import.meta.url)(bundle).cases // 🖨️ rendered markup
  const components = readFileSync(join(out, 'app-bar.bundle.css'), 'utf8') // 🎨 component styles
  // 🎨 the REAL installed theme stylesheets, in the application's order
  const themeDir = join(root, 'node_modules', 'ab-nextjs-theme', 'css')
  const theme = ['colors', 'typography', 'styles'].map((f) => readFileSync(join(themeDir, f + '.css'), 'utf8')).join('\n')
  writeFileSync(join(out, 'theme.css'), theme) // 🎨
  writeFileSync(join(out, 'components.css'), components) // 🎨
  const pages = {} // 📄 theme + order → page
  for (const mode of ['light', 'dark']) for (const order of ['theme-first', 'theme-last']) {
    const key = mode + '-' + order // 🔑
    const t = '<link rel="stylesheet" href="theme.css" data-sheet="theme">' // 🎨 theme
    const c = '<link rel="stylesheet" href="components.css" data-sheet="components">' // 🧩 components
    const file = join(out, key + '.html') // 📄
    writeFileSync(file, '<!doctype html><html class="' + mode + '" data-theme="' + mode + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      (order === 'theme-first' ? t + c : c + t) +
      '<style>html,body{margin:0;padding:0}*,*::before,*::after{transition:none!important;animation:none!important}</style></head><body><div id="root"></div><pre id="ab-report" hidden>ready</pre><script>window.CASES=' +
      JSON.stringify(cases).replace(/</g, () => String.fromCharCode(92) + 'u003c') + '</script></body></html>')
    pages[key] = file // 🗂️ remember the page
  }
  return pages
}
