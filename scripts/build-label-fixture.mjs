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
* @name: Label Fixture Builder
* @file: scripts/build-label-fixture.mjs
* @type: Node script — `node scripts/build-label-fixture.mjs [--src dir] [--out dir]` → label-fixture/*.html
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

// 🏷️ 0.8.3: the theme's `label { position: absolute; left: 0; top: 0 }` made AbSlider's and AbInput's
//    labels escape to the nearest positioned ancestor. This builder renders both components, SSR, next to
//    the theme's REAL css/styles.css (from the installed ab-nextjs-theme devDependency), inside a
//    positioned card with a heading above them, so a leak is visible in a screenshot and measurable in
//    headless Chrome (see __tests__/label-position-0.8.3.visual.test.ts)
//
// 🧰 buildLabelFixture({ src, out, theme }) → { slider, input, control, both } absolute html paths
//    - src:   the package source to render (default: this repo; point it at an older checkout for a "before")
//    - out:   where the html + bundle go
//    - theme: also inline the theme css (default true, the whole point of the fixture)
export async function buildLabelFixture({ src = root, out, theme = true } = {}) {
  // ⚡ esbuild (explicit devDependency)
  const esbuild = (await import('esbuild')).default
  // 📤 output folder
  mkdirSync(out, { recursive: true })

  // 📦 bundle ONE SSR entry (react included, so it runs from any folder): the demo card of each component
  const bundle = join(out, 'label-fixture.bundle.cjs')
  await esbuild.build({
    stdin: {
      contents: `
        import { renderToStaticMarkup } from 'react-dom/server'
        import AbSlider from './ab-slider'
        import AbInput from './ab-input'
        // 🎚️ the slider, label shown (this is the one that jumped above the page title)
        export const slider = renderToStaticMarkup(<AbSlider label="Weight" showLabel showValue min={100} max={700} step={100} defaultValue={400} />)
        // ⌨️ the input: label + placeholder + leading icon (this is the one that covered its placeholder)
        export const input = renderToStaticMarkup(<AbInput id="email" name="email" type="text" label="Email" placeholder="you@example.com" hasIcon icon="search" value="" onChange={() => {}} />)
      `,
      resolveDir: resolve(src), // 📁 resolve the components from the requested checkout
      loader: 'tsx', // 🧩 TSX
    },
    bundle: true, // 📦
    platform: 'node', // 🖥️
    format: 'cjs', // 📜 (bundled React needs `require` for node builtins)
    jsx: 'automatic', // ⚛️
    loader: { '.module.css': 'local-css' }, // 🎨 CSS modules, hashed like a real build
    define: { 'process.env.NODE_ENV': '"production"' }, // 🏭
    nodePaths: [join(root, 'node_modules')], // 🔗 a bare checkout (no node_modules) still resolves our deps
    outfile: bundle, // 📤 (+ label-fixture.bundle.css next to it)
    logLevel: 'error', // 🔇
  })

  // 🖨️ the rendered markup + the compiled CSS modules
  const markup = createRequire(import.meta.url)(bundle)
  const modulesCss = readFileSync(join(out, 'label-fixture.bundle.css'), 'utf8')

  // 🎨 the theme, in the order the app imports it (colors → typography → styles), only when asked
  const themeDir = join(root, 'node_modules/ab-nextjs-theme/css')
  const themeCss = theme ? ['colors', 'typography', 'styles'].map((f) => readFileSync(join(themeDir, `${f}.css`), 'utf8')).join('\n') : ''

  // 📏 an in-page probe: writes where every <label> really is into <pre id="ab-label-report"> (read with --dump-dom)
  const probe = `
    addEventListener('load', () => {
      const card = document.querySelector('#card').getBoundingClientRect()
      const title = document.querySelector('#title').getBoundingClientRect()
      const rows = [...document.querySelectorAll('label')].map((el) => {
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el)
        const control = document.getElementById(el.htmlFor)?.getBoundingClientRect()
        return { text: el.textContent, position: cs.position, left: cs.left, top: cs.top, transform: cs.transform,
          pointerEvents: cs.pointerEvents, x: r.x, y: r.y, width: r.width, height: r.height,
          overlapsTitle: r.bottom > title.top && r.top < title.bottom,
          overlapsControl: !!control && r.bottom > control.top && r.top < control.bottom && r.right > control.left && r.left < control.right,
          aboveControl: !!control && r.bottom <= control.top + 0.5 }
      })
      // 🎯 0.8.3: when this page has an AbInput with a leading icon, also report how centred it is
      const field = document.querySelector('.AbInput input')
      const iconEl = document.querySelector('.AbInput .AbIconButton')
      let icon = null
      if (field && iconEl) {
        const f = field.getBoundingClientRect(), i = iconEl.getBoundingClientRect()
        icon = { inputCenterY: f.y + f.height / 2, iconCenterY: i.y + i.height / 2,
          deltaY: (i.y + i.height / 2) - (f.y + f.height / 2),
          fieldMarginBottom: getComputedStyle(field).marginBottom,
          rowPaddingBottom: getComputedStyle(field.parentElement).paddingBottom }
      }
      document.querySelector('#ab-label-report').textContent = JSON.stringify({ card: { x: card.x, y: card.y }, title: { top: title.top, bottom: title.bottom }, rows, icon })
    })`

  // 📄 one page per case: a POSITIONED card (so a leaking label has somewhere to escape to), a heading above
  const page = (name, heading, body) => {
    const file = join(out, `${name}.html`)
    writeFileSync(file, `<!doctype html><html class="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${themeCss}</style><style>${modulesCss}</style><style>body{margin:0;padding:24px;background:#fff8f5;color:#19120c;font:16px/1.4 system-ui,sans-serif}#card{position:relative;width:360px;padding:20px;background:#fff;border:1px solid #d9c2b0;border-radius:12px}#title{margin:0 0 16px;font-size:22px}</style></head><body><div id="card"><h2 id="title">${heading}</h2>${body}</div><pre id="ab-label-report" hidden></pre><script>${probe}</script></body></html>`)
    return file
  }

  // ✅ the pages (`control` = a PLAIN <label>, to prove the theme rule is loaded and the probe sees a leak)
  return {
    slider: page('slider', 'Variable font weight', markup.slider),
    input: page('input', 'Sign in', markup.input),
    control: page('control', 'Plain label', '<label for="raw">Raw label</label><input id="raw" type="text" placeholder="unstyled input">'),
    both: page('both', 'Page title', `${markup.slider}<div style="height:12px"></div>${markup.input}`),
  }
}

// 🖥️ CLI: node scripts/build-label-fixture.mjs [--src dir] [--out dir] [--no-theme]
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // 🧭 tiny flag reader
  const flag = (name) => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : undefined }
  // 🏗️ build
  const pages = await buildLabelFixture({ src: flag('--src') ?? root, out: resolve(flag('--out') ?? join(root, 'label-fixture')), theme: !process.argv.includes('--no-theme') })
  // 📣 where
  console.log(pages)
}
