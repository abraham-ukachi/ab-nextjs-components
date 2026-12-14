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
* @name: Nav + Input Fixture Builder (0.8.4)
* @file: scripts/build-nav-fixture.mjs
* @type: Node script — `node scripts/build-nav-fixture.mjs [--src dir] [--out dir]` → nav-fixture/<case>-<theme>.html
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 🗺️ fs + path helpers
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

// 📁 package root (this script lives in <root>/scripts)
const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// 🗂️ 0.8.4: real-browser pages for the collapsible nav groups (AbSidebar + AbNavDrawer), the one-active-item
//    rule, and the AbInput label. Unlike the 0.8.3 SSR fixture these pages run the CLIENT components (React
//    renders in the page), so a test can click, press Enter / Space and Tab through them.
//    🎨 The theme is linked from the installed ab-nextjs-theme devDependency (index.css, so its relative
//    @imports, ab-tokens.css included, resolve), in light or dark.
//
// 🧰 buildNavFixture({ src, out }) → { [`${case}-${theme}`]: absolute html path }
//    - src: the package source to render (default: this repo; point it at an older checkout for a "before")
//    - out: where the html + bundle go

/** 📋 the cases (one page each, per theme) */
export const NAV_FIXTURE_CASES = ['sidebar-expanded', 'sidebar-collapsed', 'sidebar-focus', 'sidebar-dupes', 'drawer', 'input']
/** 🌗 the themes */
export const NAV_FIXTURE_THEMES = ['light', 'dark']

// ⚛️ the page app: one scenario per case (read from <html data-case>), rendered with createRoot
const ENTRY = `
  import { createRoot } from 'react-dom/client'
  import { AbLinkProvider } from './ab-link'
  import AbSidebar from './ab-sidebar'
  import AbNavDrawer from './ab-nav-drawer'
  import AbInput from './ab-input'
  // 🔣 the mock's glyphs as real AbIcons SVGs (only a few are built in; the rest would fall back to the font)
  import { registerAbIcons } from './ab-icon/helpers'
  import home from 'ab-nextjs-icons/ab-icons/icons/home'
  import matchCase from 'ab-nextjs-icons/ab-icons/icons/match_case'
  import interests from 'ab-nextjs-icons/ab-icons/icons/interests'
  import description from 'ab-nextjs-icons/ab-icons/icons/description'
  import widgets from 'ab-nextjs-icons/ab-icons/icons/widgets'
  import palette from 'ab-nextjs-icons/ab-icons/icons/palette'
  import mail from 'ab-nextjs-icons/ab-icons/icons/mail'
  registerAbIcons({ home, match_case: matchCase, interests, description, widgets, palette, mail })

  // 🔗 a plain <a> instead of next/link (no Next router in a static page)
  const A = ({ href, prefetch, replace, scroll, ...rest }) => <a href={href} {...rest} />

  // 🗂️ the mock's PACKAGES section: an Icons group (Overview + All icons) between two plain rows
  const packages = (extra = {}) => ({ id: 'pk', label: 'Packages', items: [
    { href: '/fonts', icon: 'match_case', label: 'Fonts', badge: 'v0.2.x' },
    { id: 'icons', href: '/icons', icon: 'interests', label: 'Icons', meta: 'v0.3.x', ...extra, items: [
      { id: 'icons-overview', href: '/icons/overview', icon: 'description', label: 'Overview' },
      { id: 'icons-all', href: '/icons/all', icon: 'widgets', label: 'All icons' },
    ] },
    { href: '/theme', icon: 'palette', label: 'Theme', badge: 'v0.3.x' },
  ] })
  const top = { id: 'top', items: [{ href: '/', icon: 'home', label: 'Home' }] }
  const sidebar = (props) => <div id="stage" style={{ width: 272, height: 420 }}><AbSidebar density="compact" activeShape="rounded" badgeVariant="text" collapsible={false} {...props} /></div>

  const scenarios = {
    // 📂 the group holds the current page: open, bold parent, ONE tinted child
    'sidebar-expanded': () => sidebar({ sections: [top, packages()], activeHref: '/icons/all' }),
    // 📁 the group does NOT hold the page: closed by default (the active row is Theme)
    'sidebar-collapsed': () => sidebar({ sections: [top, packages()], activeHref: '/theme' }),
    // ♿ keyboard focus on the group row (the page script focuses it)
    'sidebar-focus': () => sidebar({ sections: [top, packages()], activeHref: '/icons/all' }),
    // 🥇 two rows share /icons: only ONE lights
    'sidebar-dupes': () => sidebar({ sections: [top, { id: 'pk', label: 'Packages', items: [
      { id: 'overview', href: '/icons', icon: 'description', label: 'Overview' },
      { id: 'icons', href: '/icons', icon: 'interests', label: 'Icons' },
      { href: '/theme', icon: 'palette', label: 'Theme' },
    ] }], activeHref: '/icons' }),
    // 📱 the mobile drawer, open, with the group holding the page
    'drawer': () => <AbNavDrawer open onClose={() => {}} logo={<b>abElements</b>} sections={[top, packages()]} activeHref="/icons/all" />,
    // ⌨️ AbInput: a visible label, and the visually hidden variant (still the input's name)
    'input': () => (
      <div id="stage" style={{ width: 340, display: 'grid', gap: 24 }}>
        <AbInput id="email" name="email" label="Email address" placeholder="you@example.com" hasIcon icon="mail" value="" onChange={() => {}} />
        <AbInput id="q" name="q" label="Search icons" hideLabel placeholder="Search 300+ icons" hasIcon icon="search" value="" onChange={() => {}} />
      </div>
    ),
  }
  const name = document.documentElement.dataset.case
  createRoot(document.getElementById('root')).render(<AbLinkProvider component={A}>{scenarios[name]()}</AbLinkProvider>)
`

// 📏 the in-page probe: after React has rendered, write the facts a test needs into <pre id="ab-report">
const PROBE = `
  const px = (v) => parseFloat(v)
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return {
    x: r.x, y: r.y, w: r.width, h: r.height, fontSize: px(cs.fontSize), fontWeight: Number(cs.fontWeight), color: cs.color,
    background: cs.backgroundColor, opacity: cs.opacity, gap: cs.columnGap, radius: cs.borderTopLeftRadius,
    padL: px(cs.paddingLeft), padR: px(cs.paddingRight), marginL: px(cs.marginLeft), border: cs.borderLeftWidth + ' ' + cs.borderLeftStyle + ' ' + cs.borderLeftColor,
    transform: cs.transform, transition: cs.transitionProperty + ' ' + cs.transitionDuration, outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor,
    outlineOffset: cs.outlineOffset, textTransform: cs.textTransform, lineHeight: cs.lineHeight, position: cs.position, display: cs.display, family: cs.fontFamily } }
  // 🏷️ an element's visible name: its text without aria-hidden glyphs (an icon-font ligature or an SVG <title>)
  const name = (el) => { const c = el.cloneNode(true); c.querySelectorAll('[aria-hidden="true"], svg').forEach((n) => n.remove()); return c.textContent.replace(/\\s+/g, ' ').trim() }
  const report = () => {
    if (document.documentElement.dataset.case === 'sidebar-focus') document.querySelector('[data-ab-part="group-row"]')?.focus()
    const row = document.querySelector('[data-ab-part="group-row"]')
    const tree = row && document.getElementById(row.getAttribute('aria-controls'))
    const out = {
      row: row && { ...box(row), expanded: row.getAttribute('aria-expanded'), controls: row.getAttribute('aria-controls'), tag: row.tagName, containsActive: row.dataset.containsActive, focused: document.activeElement === row, focusVisible: row.matches(':focus-visible') },
      glyph: box(row?.querySelector('svg, .AbIcon')), chevron: box(row?.querySelector('[class*="chevron"]')), meta: box(row?.querySelector('[data-ab-part="group-meta"]')),
      tree: tree && { ...box(tree), hidden: tree.hidden, id: tree.id },
      leaves: [...(tree?.querySelectorAll('a') ?? [])].map((a) => ({ ...box(a), text: name(a), current: a.getAttribute('aria-current'), glyph: box(a.querySelector('svg, .AbIcon')) })),
      current: [...document.querySelectorAll('[aria-current="page"]')].map(name),
      tinted: [...document.querySelectorAll('a, button')].filter((el) => { const b = getComputedStyle(el).backgroundColor; return b !== 'rgba(0, 0, 0, 0)' && b !== 'transparent' && el.closest('nav') }).map(name),
      labels: [...document.querySelectorAll('.AbInput label')].map((l) => ({ ...box(l), text: l.textContent, htmlFor: l.htmlFor, clip: getComputedStyle(l).clipPath, letterSpacing: getComputedStyle(l).letterSpacing, nextY: l.nextElementSibling?.getBoundingClientRect().y, field: (() => { const f = document.getElementById(l.htmlFor); return f && { labels: [...(f.labels ?? [])].map((x) => x.textContent), y: f.getBoundingClientRect().y } })() })),
      focus: document.activeElement && document.activeElement !== document.body ? { ...box(document.activeElement), text: name(document.activeElement), tag: document.activeElement.tagName, focusVisible: document.activeElement.matches(':focus-visible') } : null, // ⌨️ where Tab landed
      // 🎨 designer review: the flat rows beside the group (Fonts / Theme / Home), so a test can compare colours
      flat: [...document.querySelectorAll('nav a')].filter((a) => !a.closest('[data-ab-part="group"]')).map((a) => ({ text: name(a), color: getComputedStyle(a).color, current: a.getAttribute('aria-current') })),
      dark: document.documentElement.classList.contains('dark'),
    }
    document.getElementById('ab-report').textContent = JSON.stringify(out)
  }
  // ⏱️ timers only (rAF can stall under headless virtual time): wait for React's first paint, then report.
  //    window.__abReport lets a CDP-driven test re-measure after a key press.
  window.__abReport = () => { report(); return document.getElementById('ab-report').textContent }
  const ready = () => document.querySelector('#root *') ? setTimeout(report, 300) : setTimeout(ready, 50)
  addEventListener('load', ready)
`

/** 🏗️ build the bundle + one page per case and theme */
export async function buildNavFixture({ src = root, out } = {}) {
  // ⚡ esbuild (explicit devDependency)
  const esbuild = (await import('esbuild')).default
  mkdirSync(out, { recursive: true }) // 📤
  // 🔌 the Next-only modules a static page can't run: a tiny stand-in for next/link and next/navigation
  const nextStub = {
    name: 'ab-next-stub',
    setup(build) {
      build.onResolve({ filter: /^next\/(link|navigation)$/ }, (a) => ({ path: a.path, namespace: 'ab-next-stub' })) // 🎯
      build.onLoad({ filter: /.*/, namespace: 'ab-next-stub' }, (a) => ({
        contents: a.path === 'next/link'
          ? "import { createElement } from 'react'; export default function Link({ href, prefetch, replace, scroll, ...p }) { return createElement('a', { href, ...p }) }"
          : "export const usePathname = () => null; export const useRouter = () => ({ push() {}, replace() {}, back() {}, prefetch() {} }); export const useSearchParams = () => new URLSearchParams()",
        loader: 'js', resolveDir: root,
      }))
    },
  }
  await esbuild.build({
    stdin: { contents: ENTRY, resolveDir: resolve(src), loader: 'jsx' }, // 📁 components from the requested checkout
    bundle: true, platform: 'browser', format: 'iife', jsx: 'automatic', // 🌐
    loader: { '.module.css': 'local-css', '.css': 'css' }, // 🎨
    define: { 'process.env.NODE_ENV': '"production"' }, // 🏭
    nodePaths: [join(root, 'node_modules')], // 🔗 a bare checkout still resolves our deps
    plugins: [nextStub], // 🔌
    outfile: join(out, 'nav-fixture.js'), // 📤 (+ nav-fixture.css)
    logLevel: 'error', // 🔇
  })
  // 🎨 the theme entry (relative @imports resolve from a file:// link), then the components' CSS
  const theme = pathToFileURL(join(root, 'node_modules/ab-nextjs-theme/index.css')).href
  const pages = {}
  for (const name of NAV_FIXTURE_CASES) {
    for (const mode of NAV_FIXTURE_THEMES) {
      const file = join(out, `${name}-${mode}.html`)
      const bg = mode === 'dark' ? '#19120c' : '#fff8f5' // 🎨 page bg (mock --bg)
      writeFileSync(file, `<!doctype html><html class="${mode}" data-theme="${mode}" data-case="${name}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="${theme}"><link rel="stylesheet" href="nav-fixture.css"><style>body{margin:0;padding:16px;background:${bg};font-family:Inter,system-ui,sans-serif}</style></head><body><div id="root"></div><pre id="ab-report" hidden></pre><script src="nav-fixture.js"></script><script>${PROBE}</script></body></html>`)
      pages[`${name}-${mode}`] = file
    }
  }
  return pages
}

// 🖥️ CLI: node scripts/build-nav-fixture.mjs [--src dir] [--out dir]
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const flag = (n) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined } // 🧭
  console.log(await buildNavFixture({ src: flag('--src') ?? root, out: resolve(flag('--out') ?? join(root, 'nav-fixture')) })) // 📣
}
