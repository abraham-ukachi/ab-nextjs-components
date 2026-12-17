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
* @name: Icon Specificity Fixture Builder (0.8.6)
* @file: scripts/build-icon-fixture.mjs
* @type: Node script — builds the 0.8.6 icon-sizing review pages (theme before OR after the components' CSS)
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

// 📁 package root
const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// 🗂️ 0.8.6 icon specificity: real-browser pages (client render) for every 0.8.5 coarse 44px button that draws a
//    smaller icon: the install snippet Copy (terminal + card), AbIconButton, the app bar + sidebar toggle, every
//    drawer close (side, settings, search sheet, bottom, nav), the search clear button and the handle.
//    🎨 The installed ab-nextjs-theme is linked whole. Each page is built TWICE: `theme-first` (theme, then the
//    components' CSS) and `theme-last` (the components' CSS, then the theme). A specificity TIE is decided by
//    load order, so only `theme-last` shows a rule that merely ties the theme's `button.icon-button .icon`.

export const ICON_FIXTURE_CASES = ['drawer-search', 'drawer-settings-handle', 'iconbutton-coarse', 'install', 'drawer-close', 'drawer-close-settings', 'header-sidebar', 'drawer-sheet-close', 'drawer-bottom-close', 'install-card', 'code-input', 'nav-drawer']
export const ICON_FIXTURE_THEMES = ['light', 'dark']

const ENTRY = `
  import { createRoot } from 'react-dom/client'
  import { AbLinkProvider } from './ab-link'
  import AbSearchDrawer from './ab-search-drawer'
  import AbSettingsDrawer from './ab-settings-drawer'
  import AbIconButton from './ab-icon-button'
  import AbButton from './ab-button'
  import AbSidebar from './ab-sidebar'
  import AbBreadcrumbs from './ab-breadcrumbs'
  import AbToc from './ab-toc'
  import AbLocaleSwitcher from './ab-locale-switcher'
  import AbAppBar from './ab-app-bar'
  import AbMenu from './ab-menu'
  import AbSlider from './ab-slider'
  import AbInstallSnippet from './ab-install-snippet'
  import AbDrawer from './ab-drawer'
  import AbBottomDrawer from './ab-bottom-drawer'
  import AbCodeBlock from './ab-code-block'
  import AbInput from './ab-input'
  import AbNavDrawer from './ab-nav-drawer'
  import { registerAbIcons } from './ab-icon/helpers'
  import search from 'ab-nextjs-icons/ab-icons/icons/search'
  import settings from 'ab-nextjs-icons/ab-icons/icons/settings'
  import star from 'ab-nextjs-icons/ab-icons/icons/star'
  import home from 'ab-nextjs-icons/ab-icons/icons/home'
  registerAbIcons({ search, settings, star, home }) // 🔣 the app registers its icons; without this they fall back to ligature text

  const A = ({ href, prefetch, replace, scroll, ...rest }) => <a href={href} {...rest} />
  const results = () => [{ id: 'g', label: 'Packages', items: [
    { href: '/icons', title: 'ab-nextjs-icons', description: 'The icon set' },
    { href: '/theme', title: 'ab-nextjs-theme', description: 'The theme' },
  ] }]
  const scenarios = {
    'drawer-search': () => <AbSearchDrawer open onClose={() => {}} search={results} defaultQuery="ab" recentKey={null} />,
    'drawer-settings-handle': () => <AbSettingsDrawer open onClose={() => {}} theme="light" onThemeChange={() => {}} locales={[{ code: 'en', label: 'English' }, { code: 'fr', label: 'Français' }]} locale="en" onLocaleChange={() => {}} />,
    'iconbutton-coarse': () => (
      <div id="stage" style={{ display: 'flex', gap: 24, alignItems: 'center', padding: 24 }}>
        <AbIconButton icon="search" label="Search" />
        <AbIconButton icon="close" label="Close" />
        <AbButton size="md" shape="rounded">Medium</AbButton>
      </div>
    ),
    // 📦 the install snippet
    'install': () => <div id="stage" style={{ width: 'calc(100vw - 32px)', maxWidth: 640, padding: 16 }}><AbInstallSnippet pkg="ab-nextjs-icons" variant="terminal" labels={{ group: 'Install ab-nextjs-icons', copy: 'Copy command', copied: 'Copied' }} /></div>,
    // 🗄️ a side drawer with its close button
    'drawer-close': () => <AbDrawer open onClose={() => {}} side="right" title="Filters"><p>Drawer body</p></AbDrawer>,
    // ✖️ the settings drawer, whose close button passes the close AbIcon at 24px
    'drawer-close-settings': () => <AbSettingsDrawer open onClose={() => {}} theme="light" onThemeChange={() => {}} locales={[{ code: 'en', label: 'English' }, { code: 'fr', label: 'Français' }]} locale="en" onLocaleChange={() => {}} />,
    // 🧭 the header (app bar) and the sidebar with its collapse toggle and links
    'header-sidebar': () => (
      <div id="stage">
        <AbAppBar brand={<b style={{ padding: '0 12px' }}>abElements</b>} nav={[{ href: '/', label: 'Home' }, { href: '/icons', label: 'Icons' }, { href: '/theme', label: 'Theme' }]} activeHref="/icons" actions={<><AbIconButton icon="search" label="Search" /><AbIconButton icon="settings" label="Settings" /></>} />
        <div style={{ width: 280, paddingTop: 16 }}>
          <AbSidebar density="compact" sections={[{ id: 's', items: [{ href: '/', icon: 'home', label: 'Home' }, { href: '/icons', icon: 'star', label: 'Icons' }, { href: '/theme', icon: 'settings', label: 'Theme' }] }]} activeHref="/icons" />
        </div>
      </div>
    ),
    // ✖️ the sheet-style search drawer close (same kit sheet close as the settings drawer)
    'drawer-sheet-close': () => <AbSearchDrawer open onClose={() => {}} search={results} defaultQuery="ab" recentKey={null} />,
    // ✖️ the bottom drawer's close button
    'drawer-bottom-close': () => <AbBottomDrawer open onClose={() => {}} title="Language"><p>English</p><p>Français</p></AbBottomDrawer>,
    'install-card': () => <div id="stage" style={{ width: 'calc(100vw - 32px)', maxWidth: 640, padding: 16 }}><AbInstallSnippet pkg="ab-nextjs-icons" labels={{ group: 'Install ab-nextjs-icons', copy: 'Copy command', copied: 'Copied' }} /></div>,
    'code-input': () => (<div id="stage" style={{ display: 'grid', gap: 24, padding: 16 }}><AbCodeBlock code="pnpm add ab-nextjs-icons" lang="bash" /><AbInput type="password" label="Password" togglePasswordEnabled defaultValue="secret" /></div>),
    // 🧭 the mobile nav drawer and its close button
    'nav-drawer': () => <AbNavDrawer open onClose={() => {}} logo={<b>abElements</b>} sections={[{ id: 'top', items: [{ href: '/', icon: 'home', label: 'Home' }, { href: '/icons', icon: 'star', label: 'Icons' }] }]} activeHref="/icons" />,
  }
  const name = document.documentElement.dataset.case
  createRoot(document.getElementById('root')).render(<AbLinkProvider component={A}>{scenarios[name]()}</AbLinkProvider>)
`

const PROBE = `
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: +b.x.toFixed(2), y: +b.y.toFixed(2), w: +b.width.toFixed(2), h: +b.height.toFixed(2) } }
  const cs = (el, pseudo) => el ? getComputedStyle(el, pseudo) : null
  const report = () => {
    const field = document.querySelector('input[type="search"]')?.parentElement
    const input = document.querySelector('input[type="search"]')
    const handle = document.querySelector('[data-ab-part="drawer-handle"]')
    const after = cs(handle, '::after')
    const hb = r(handle)
    const out = {
      field: field && { ...r(field), border: cs(field).borderTopWidth + ' ' + cs(field).borderTopColor, shadow: cs(field).boxShadow, outline: cs(field).outlineStyle + ' ' + cs(field).outlineWidth },
      input: input && { ...r(input), outline: cs(input).outlineStyle + ' ' + cs(input).outlineWidth + ' ' + cs(input).outlineColor, margin: cs(input).margin, focused: document.activeElement === input, focusVisible: input.matches(':focus-visible') },
      handle: handle && { ...hb, before: (() => { const b = cs(handle, '::before'); return b.insetBlockStart + ' ' + b.inlineSize + 'x' + b.blockSize + ' ' + b.backgroundColor })() },
      handleAfter: handle && { top: after.top, bottom: after.bottom, position: after.position, hitTop: hb.y + parseFloat(after.top), hitBottom: hb.y + hb.h - parseFloat(after.bottom) },
      iconButtons: [...document.querySelectorAll('.AbIconButton')].map((b) => ({ ...r(b), overflow: cs(b).overflow, after: (() => { const a = cs(b, '::after'); return a.content + ' ' + a.inlineSize + 'x' + a.blockSize })() })),
      mdButton: (() => { const b = document.querySelector('[data-size="md"]'); return b && { ...r(b), fontSize: cs(b).fontSize } })(),
      slider: (() => { const root = document.querySelector('.AbSlider'); if (!root) return null; const inp = root.querySelector('input'); const head = root.querySelector('label')?.parentElement; const ib = r(inp); const tb = inp.getBoundingClientRect(); return { root: r(root), head: r(head), input: ib, flex: cs(inp).flex, margin: cs(inp).margin, gapHeadToInput: head ? +(tb.top - head.getBoundingClientRect().bottom).toFixed(2) : null, trackH: cs(inp, '::-webkit-slider-runnable-track').blockSize } })(),
      install: (() => { const root = document.querySelector('[data-ab-part="install-snippet"]'); if (!root) return null; const tabs = [...root.querySelectorAll('[role="tab"]')]; const copy = root.querySelector('button[aria-label*="opy" i], [data-ab-part*="copy"]'); const row = tabs[0]?.parentElement; const header = row?.parentElement; return { tabs: tabs.map((t) => ({ text: t.textContent.trim(), ...r(t), minW: cs(t).minInlineSize, pad: cs(t).padding, shrink: cs(t).flexShrink })), row: row && { ...r(row), overflowX: cs(row).overflowX, wrap: cs(row).flexWrap, scrollW: row.scrollWidth, clientW: row.clientWidth, cls: row.className }, header: header && { ...r(header), align: cs(header).alignItems, wrap: cs(header).flexWrap, cls: header.className }, copy: copy && { ...r(copy), label: copy.getAttribute('aria-label'), glyph: (() => { const g = copy.querySelector('svg, .AbIcon'); return g && r(g) })() }, html: root.outerHTML.slice(0, 1500) } })(),
      close: (() => { const c = document.querySelector('[data-ab-part="drawer-close"]'); if (!c) return null; const header = c.parentElement; return { ...r(c), radius: cs(c).borderRadius, margin: cs(c).margin, glyph: (() => { const g = c.querySelector('svg, .AbIcon'); return g ? { ...r(g), icon: g.getAttribute('data-icon') } : { text: c.textContent } })(), header: { ...r(header), pad: cs(header).padding, padRight: cs(header).paddingRight }, bg: cs(c).backgroundColor } })(),
      coarse: matchMedia('(any-pointer: coarse)').matches,
      hoverable: matchMedia('(hover: hover)').matches,
    }
    document.getElementById('ab-report').textContent = JSON.stringify(out)
  }
  window.__abReport = () => { report(); return document.getElementById('ab-report').textContent }
  const ready = () => document.querySelector('#root *') && document.querySelector('input, button, a') ? setTimeout(report, 600) : setTimeout(ready, 50)
  addEventListener('load', ready)
`

export async function buildIconFixture({ src = root, out } = {}) {
  const esbuild = (await import('esbuild')).default
  mkdirSync(out, { recursive: true })
  const nextStub = {
    name: 'ab-next-stub',
    setup(build) {
      build.onResolve({ filter: /^next\/(link|navigation)$/ }, (a) => ({ path: a.path, namespace: 'ab-next-stub' }))
      build.onLoad({ filter: /.*/, namespace: 'ab-next-stub' }, (a) => ({
        contents: a.path === 'next/link'
          ? "import { createElement } from 'react'; export default function Link({ href, prefetch, replace, scroll, ...p }) { return createElement('a', { href, ...p }) }"
          : "export const usePathname = () => null; export const useRouter = () => ({ push() {}, replace() {}, back() {}, prefetch() {} }); export const useSearchParams = () => new URLSearchParams()",
        loader: 'js', resolveDir: root,
      }))
    },
  }
  await esbuild.build({
    stdin: { contents: ENTRY, resolveDir: resolve(src), loader: 'jsx' },
    bundle: true, platform: 'browser', format: 'iife', jsx: 'automatic',
    loader: { '.module.css': 'local-css', '.css': 'css' }, 
    define: { 'process.env.NODE_ENV': '"production"' },
    nodePaths: [join(resolve(src), 'node_modules')],
    plugins: [nextStub],
    outfile: join(out, 'icon-fixture.js'),
    logLevel: 'error',
  })
  const theme = pathToFileURL(join(root, 'node_modules/ab-nextjs-theme/index.css')).href
  const pages = {}
  for (const name of ICON_FIXTURE_CASES) for (const mode of ICON_FIXTURE_THEMES) for (const order of ['theme-first', 'theme-last']) {
    const file = join(out, `${name}-${mode}-${order}.html`)
    const bg = mode === 'dark' ? '#19120c' : '#fff8f5' // 🎨 page background
    const t = `<link rel="stylesheet" href="${theme}">` // 🎨 the theme
    const c = '<link rel="stylesheet" href="icon-fixture.css">' // 🧩 the components' CSS modules
    const links = order === 'theme-last' ? c + t : t + c // 🔀 load order decides specificity ties
    writeFileSync(file, `<!doctype html><html class="${mode}" data-theme="${mode}" data-case="${name}" data-order="${order}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${links}<style>body{margin:0;background:${bg};font-family:Inter,system-ui,sans-serif;min-height:100vh}</style></head><body><div id="root"></div><pre id="ab-report" hidden></pre><script src="icon-fixture.js"></script><script>${PROBE}</script></body></html>`)
    pages[`${name}-${mode}-${order}`] = file
  }
  return pages
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const flag = (n) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined }
  console.log(await buildIconFixture({ src: flag('--src') ?? root, out: resolve(flag('--out') ?? join(root, 'icon-fixture')) }))
}
