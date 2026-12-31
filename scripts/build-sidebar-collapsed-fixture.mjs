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
* @name: Collapsed AbSidebar strip fixture builder (0.10.3)
* @file: scripts/build-sidebar-collapsed-fixture.mjs
* @type: Node script — used by __tests__/sidebar-collapsed-0.10.3.visual.test.ts
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
*/


import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// 🌍 labels as the app localizes them
const LANGS = {
  en: { brand: 'AbElements home', expand: 'Expand sidebar', collapse: 'Collapse sidebar', nav: 'Documentation', signin: 'Sign in' },
  fr: { brand: 'Accueil AbElements', expand: 'Développer la barre latérale', collapse: 'Réduire la barre latérale', nav: 'Documentation', signin: 'Se connecter' },
  es: { brand: 'Inicio de AbElements', expand: 'Expandir la barra lateral', collapse: 'Contraer la barra lateral', nav: 'Documentación', signin: 'Iniciar sesión' },
  ru: { brand: 'Главная AbElements', expand: 'Развернуть боковую панель', collapse: 'Свернуть боковую панель', nav: 'Документация', signin: 'Войти' },
}

const ENTRY = `
import { renderToStaticMarkup as render } from 'react-dom/server'
import AbAppLayout from '${'CORE'}/server/ab-app-layout'
import AbSidebar from './ab-sidebar'
import AbLink from './ab-link'
import AbLogo from './ab-logo'
import AbVersionSwitcher from './ab-version-switcher'
const LANGS = ${JSON.stringify(LANGS)}
const icons = ['home', 'menu_book', 'widgets', 'palette', 'code', 'settings', 'info', 'star', 'search', 'person', 'lock', 'mail', 'folder', 'image', 'build', 'cloud', 'bolt', 'flag', 'key', 'public']
const sections = [
  { id: 'a', label: 'Guide', items: icons.slice(0, 8).map((n, i) => ({ href: '/a' + i, icon: n, label: 'Page ' + i })) },
  { id: 'b', label: 'Packages', itemSize: 'sm', items: icons.slice(8).map((n, i) => ({ href: '/b' + i, icon: n, label: 'pkg-' + i })) },
]
const cases = []
for (const lang of Object.keys(LANGS)) for (const collapsed of [true, false]) {
  const L = LANGS[lang]
  const id = lang + (collapsed ? '-collapsed' : '-open')
  cases.push(<div key={id} id={id} lang={lang} data-case={id}>
    <AbAppLayout variant="panes" orientation="vertical" tabletHeader="main" mobileHeader="main" railCollapsed={collapsed}
      header={<div style={{ height: '100%' }} data-app-header="" />}
      sideBar={<AbSidebar sections={sections} collapsed={collapsed} density="compact" activeShape="rounded" badgeVariant="text" collapseButtonVariant="outlined"
        logo={<AbLink href="/" aria-label={L.brand}><AbLogo wordmark alt="" size={22} /></AbLink>}
        header={<AbVersionSwitcher version="v0.2.x" />}
        footer={<a href="/signin" aria-label={L.signin} data-footer-link="" style={{ display: 'inline-flex', width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>in</a>}
        labels={{ nav: L.nav, collapse: L.collapse, expand: L.expand }} />}
      content={<main data-ab-part="main">main</main>} />
  </div>)
}
import { registerAbIcons as registerVariantIcons } from './ab-icon/helpers'
import variantSvg from 'ab-nextjs-icons/ab-icons/icons/widgets'
registerVariantIcons({ zz_variant_svg: variantSvg })
// Additional variants: every combination except compact + rounded + outlined, plus glyphs with a font fallback.
const fallbackSections = [
  { id: 'a', label: 'Guide', items: [{ href: '/a', icon: 'zz_variant_svg', label: 'Home' }] },
  { id: 'b', label: 'Packages', itemSize: 'sm', items: [
    { href: '/b0', icon: 'zz_variant_svg', label: 'SVG package' },
    { href: '/b1', icon: 'zz_font_fallback', label: 'Font package' },
  ] },
]
const variants = [
  { name: 'strip', props: { density: 'compact', activeShape: 'rounded', collapseButtonVariant: 'outlined' } },
  { name: 'pill-outlined', props: { density: 'compact', activeShape: 'pill', collapseButtonVariant: 'outlined' } },
  { name: 'rounded-plain', props: { density: 'compact', activeShape: 'rounded', collapseButtonVariant: 'plain' } },
  { name: 'pill-plain', props: { density: 'compact', activeShape: 'pill', collapseButtonVariant: 'plain' } },
  { name: 'comfortable', props: { density: 'comfortable', activeShape: 'rounded', collapseButtonVariant: 'outlined' } },
  { name: 'defaults', props: {} },
]
for (const v of variants) for (const collapsed of [true, false]) {
  const id = 'variant-' + v.name + (collapsed ? '-collapsed' : '-open')
  cases.push(<div key={id} id={id} data-case={id}>
    <AbAppLayout variant="panes" orientation="vertical" tabletHeader="main" mobileHeader="main" railCollapsed={collapsed}
      header={<div style={{ height: '100%' }} data-app-header="" />}
      sideBar={<AbSidebar sections={fallbackSections} collapsed={collapsed} {...v.props}
        logo={<AbLink href="/" aria-label="AbElements home"><AbLogo wordmark alt="" size={22} /></AbLink>}
        header={<AbVersionSwitcher version="v0.2.x" />}
        footer={<a href="/signin">in</a>} />}
      content={<main data-ab-part="main">main</main>} />
  </div>)
}
export const html = render(<div>{cases}</div>)
`

// 🧭 explicit option, then AB_CORE_SRC, then the installed devDependency (GitHub and other checkouts)
function resolveCore(explicit) {
  let source, core
  if (explicit) {
    source = 'the core option'
    core = resolve(explicit)
  } else if (process.env.AB_CORE_SRC) {
    source = 'AB_CORE_SRC'
    core = resolve(process.env.AB_CORE_SRC)
  } else {
    source = 'the installed ab-nextjs-core package'
    try {
      core = dirname(createRequire(join(root, 'package.json')).resolve('ab-nextjs-core/package.json'))
    } catch (error) {
      if (error?.code !== 'MODULE_NOT_FOUND') throw error
      throw new Error('AbSidebar fixture: cannot find ab-nextjs-core. Install it as an exact devDependency after it is published ' +
        '(pnpm add -D --save-exact ab-nextjs-core@0.2.5), or set AB_CORE_SRC to a local ab-nextjs-core checkout.')
    }
  }
  const required = ['server/ab-app-layout/index.tsx', 'server/ab-app-layout/styles.module.css', 'ab-app-layout/styles.module.css']
  const missing = required.filter((file) => !existsSync(join(core, file)))
  if (missing.length) {
    throw new Error('AbSidebar fixture: ab-nextjs-core from ' + source + ' at ' + core + ' is missing ' + missing.join(', ') + '. ' +
      'Unset AB_CORE_SRC and install the ab-nextjs-core@0.2.5 devDependency, or set AB_CORE_SRC to a complete ab-nextjs-core checkout.')
  }
  return core
}

export async function buildSidebarCollapsedFixture({ src = root, core: explicitCore, out }) {
  const core = resolveCore(explicitCore)
  const esbuild = (await import('esbuild')).default
  mkdirSync(out, { recursive: true })
  
  const clientEntry = ENTRY.replace('CORE', core).replace("import { renderToStaticMarkup as render } from 'react-dom/server'", "import { hydrateRoot } from 'react-dom/client'").replace("export const html = render(<div>{cases}</div>)", "hydrateRoot(document.getElementById('root'), <div>{cases}</div>)")
  await esbuild.build({
    stdin: { contents: clientEntry, resolveDir: resolve(src), loader: 'tsx' },
    bundle: true, platform: 'browser', format: 'iife', jsx: 'automatic',
    loader: { '.module.css': 'local-css', '.svg': 'dataurl', '.png': 'dataurl' },
    define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' },
    nodePaths: [join(root, 'node_modules')],
    outfile: join(out, 'client.js'), logLevel: 'error', banner: { js: 'var process = { env: { NODE_ENV: "production" } };' },
  })

  const bundle = join(out, 'fixture.cjs')
  await esbuild.build({
    stdin: { contents: ENTRY.replace('CORE', core), resolveDir: resolve(src), loader: 'tsx' },
    bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic',
    loader: { '.module.css': 'local-css', '.svg': 'dataurl', '.png': 'dataurl' },
    define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' },
    nodePaths: [join(root, 'node_modules')],
    outfile: bundle, logLevel: 'error',
    alias: {},
  })
  const html = createRequire(import.meta.url)(bundle).html
  const components = readFileSync(join(out, 'fixture.css'), 'utf8')
  const themeDir = join(root, 'node_modules', 'ab-nextjs-theme', 'css')
  const colors = readFileSync(join(themeDir, 'colors.css'), 'utf8').replace(/^@import\s+['"](\.\/[^'"]+)['"]\s*;/gm,
    (_, file) => readFileSync(join(themeDir, file), 'utf8'))
  const theme = [colors, readFileSync(join(themeDir, 'typography.css'), 'utf8'), readFileSync(join(themeDir, 'styles.css'), 'utf8')].join('\n')
  writeFileSync(join(out, 'theme.css'), theme)
  writeFileSync(join(out, 'components.css'), components)
  const pages = {}
  for (const mode of ['light', 'dark']) {
    const file = join(out, mode + '.html')
    writeFileSync(file, '<!doctype html><html class="' + mode + '" data-theme="' + mode + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<link rel="stylesheet" href="theme.css"><link rel="stylesheet" href="components.css">' +
      '<style>html,body{margin:0;padding:0;height:100%}*,*::before,*::after{transition:none!important;animation:none!important}[data-case]{height:100vh}[data-case] .AbAppLayout{height:100vh}[data-ab-part="sidebar"]{height:100%;min-height:0;overflow:hidden}[data-ab-part="sidebar"] #ab-sidebar-list{flex:1 1 auto;min-height:0;overflow:auto}</style></head><body>' +
      '<div id="root">' + html + '</div><pre id="ab-report" hidden>ready</pre><script src="client.js"></script></body></html>')
    pages[mode] = file
  }
  return pages
}
