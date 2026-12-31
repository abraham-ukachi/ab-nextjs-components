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
* @name: Collapsed AbSidebar strip visual tests (0.10.3)
* @file: __tests__/sidebar-collapsed-0.10.3.visual.test.ts
* @type: Vitest (node) — headless Chrome, real theme CSS and core layout CSS
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
*/


import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const findChrome = (): string | undefined => {
  for (const name of [process.env.AB_CHROME_BIN, process.env.CHROME_BIN, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    if (!name) continue
    const found = existsSync(name) ? name : spawnSync('which', [name], { encoding: 'utf8' }).stdout.trim()
    if (found) return found
  }
  return undefined
}
const chrome = findChrome()

type Page = { send: (m: string, p?: object) => Promise<unknown>; evaluate: (e: string) => Promise<unknown>; close: () => Promise<void> }
type Browser = { open: (url: string, o?: { width?: number; height?: number; scale?: number; reducedMotion?: boolean }) => Promise<Page>; close: () => Promise<void> }

interface Box { x: number; y: number; w: number; h: number; display: string }
interface Snap {
  rail: Box & { overflow: string; gutter: string; scrollHeight: number; clientHeight: number; clientWidth: number }
  logoRow: Box
  logoLink: Box & { radius: string; name: string | null; href: string | null }
  mark: Box
  wordDisplay: string
  versionDisplay: string
  header: Box
  toggle: Box & { name: string | null; expanded: string | null; controls: string | null; type: string | null }
  list: Box & { overflowY: string; scrollHeight: number; clientHeight: number; marginTop: string; padTop: string; scrollbar: string }
  icons: Box[]
  footer: Box
  originY: number
}

function readCase(id: string): string {
  const c = document.getElementById(id)!
  const origin = c.getBoundingClientRect()
  const box = (e: Element | null): Box => {
    if (!e) return { x: 0, y: 0, w: 0, h: 0, display: 'missing' }
    const r = e.getBoundingClientRect()
    return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height, display: getComputedStyle(e).display }
  }
  const rail = c.querySelector<HTMLElement>('[data-ab-part="rail"], [data-ab-part="sidebar"]')!
  const logoRow = c.querySelector('[data-ab-part="sidebar-logo"]')
  const logoLink = c.querySelector<HTMLAnchorElement>('[data-ab-part="sidebar-logo"] a')
  const mark = c.querySelector('.AbLogo--wordmark > span:first-child')
  const word = c.querySelector('.AbLogo--wordmark > span:last-child')
  const version = c.querySelector('[data-ab-part="version-switcher"]')
  const toggle = c.querySelector<HTMLButtonElement>('[data-ab-part="collapse"]')
  const header = toggle?.closest('div') ?? null
  const list = c.querySelector<HTMLElement>('#ab-sidebar-list')!
  const icons = Array.from(c.querySelectorAll('[data-ab-part="item"]')).map(box)
  const rs = getComputedStyle(rail)
  const ls = getComputedStyle(list)
  return JSON.stringify({
    originY: origin.top,
    rail: { ...box(rail), overflow: rs.overflow, gutter: rs.scrollbarGutter, scrollHeight: rail.scrollHeight, clientHeight: rail.clientHeight, clientWidth: rail.clientWidth },
    logoRow: box(logoRow),
    logoLink: { ...box(logoLink), radius: logoLink ? getComputedStyle(logoLink).borderRadius : '', name: logoLink?.getAttribute('aria-label') ?? null, href: logoLink?.getAttribute('href') ?? null },
    mark: box(mark),
    wordDisplay: word ? getComputedStyle(word).display : 'missing',
    versionDisplay: version ? getComputedStyle(version).display : 'missing',
    header: box(header),
    toggle: { ...box(toggle), name: toggle?.getAttribute('aria-label') ?? null, expanded: toggle?.getAttribute('aria-expanded') ?? null, controls: toggle?.getAttribute('aria-controls') ?? null, type: toggle?.getAttribute('type') ?? null },
    list: { ...box(list), overflowY: ls.overflowY, scrollHeight: list.scrollHeight, clientHeight: list.clientHeight, marginTop: ls.marginTop, padTop: ls.paddingTop, scrollbar: ls.scrollbarWidth },
    icons,
    footer: box(c.querySelector('[data-ab-part="sidebar-footer"]')),
  })
}

interface Glyph { small: boolean; font: boolean; w: number; h: number; fontSize: string; rowW: number; rowH: number }

function readGlyphs(id: string): string {
  return JSON.stringify(Array.from(document.getElementById(id)!.querySelectorAll('nav.AbSidebar [data-ab-part="item"]')).map((link) => {
    const icon = link.querySelector<HTMLElement>('.AbIcon')!
    const glyph = icon.querySelector('svg') ?? icon
    const r = glyph.getBoundingClientRect()
    const l = link.getBoundingClientRect()
    return { small: link.getAttribute('data-size') === 'sm', font: icon.getAttribute('data-ab-icon-fallback') === 'font',
      w: r.width, h: r.height, fontSize: getComputedStyle(icon).fontSize, rowW: l.width, rowH: l.height } satisfies Glyph
  }))
}

function compareWithoutStripRules(): string {
  const names = ['pill-outlined', 'rounded-plain', 'pill-plain', 'comfortable', 'defaults']
  const props = ['display', 'position', 'overflow-x', 'overflow-y', 'scrollbar-gutter', 'align-items', 'justify-content', 'flex-grow', 'flex-shrink',
    'flex-basis', 'padding', 'margin', 'width', 'height', 'box-sizing', 'border-radius', 'font-size', 'color', 'background-color', 'border-color']
  const read = (id: string): string[] => {
    const c = document.getElementById(id)!
    const nav = c.querySelector('nav.AbSidebar')!
    return [nav, ...Array.from(nav.querySelectorAll('*'))].filter((e) => !e.parentElement?.closest('svg')).map((e) => {
      const r = e.getBoundingClientRect()
      const cs = getComputedStyle(e)
      return [e.tagName, r.x, r.y - c.getBoundingClientRect().y, r.width, r.height, ...props.map((k) => cs.getPropertyValue(k))].join('|')
    })
  }
  const ids = [...names, 'strip'].flatMap((n) => ['variant-' + n + '-collapsed', 'variant-' + n + '-open'])
  const current = Object.fromEntries(ids.map((id) => [id, read(id)]))
  // Removing the 0.10.3 strip rules leaves the previous stylesheet.
  const removed: { parent: CSSMediaRule; i: number; text: string }[] = []
  let previous: Record<string, string[]>
  try {
    for (const sheet of Array.from(document.styleSheets)) {
      for (const rule of Array.from(sheet.cssRules)) {
        if (!(rule instanceof CSSMediaRule)) continue
        for (let i = rule.cssRules.length - 1; i >= 0; i--) {
          const inner = rule.cssRules[i] as CSSStyleRule
          if (inner.selectorText?.includes('data-collapse-button-variant')) {
            removed.push({ parent: rule, i, text: inner.cssText })
            rule.deleteRule(i)
          }
        }
      }
    }
    previous = Object.fromEntries(ids.map((id) => [id, read(id)]))
  } finally {
    for (const r of [...removed].reverse()) r.parent.insertRule(r.text, r.i)
  }
  const legacy = Object.fromEntries(names.map((n) => {
    const c = document.getElementById('variant-' + n + '-collapsed')!
    const btn = c.querySelector('[data-ab-part="collapse"]')!
    return [n, {
      version: getComputedStyle(c.querySelector('[data-ab-part="version-switcher"]')!).display,
      word: getComputedStyle(c.querySelector('.AbLogo--wordmark > span:last-child')!).display,
      tooltip: btn.parentElement?.classList.contains('AbBalloon') ? btn.parentElement.getAttribute('data-strategy') : null,
    }]
  }))
  return JSON.stringify({ names, ids, current, previous, removed: removed.length, legacy,
    restored: JSON.stringify(read('variant-strip-collapsed')) === JSON.stringify(current['variant-strip-collapsed']) })
}

async function prepareExpandTooltip(id: string): Promise<string> {
  ;(document.activeElement as HTMLElement | null)?.blur()
  await new Promise((r) => setTimeout(r, 30))
  const btn = document.getElementById(id)!.querySelector<HTMLButtonElement>('[data-ab-part="collapse"]')!
  btn.scrollIntoView({ block: 'center' })
  const r = btn.getBoundingClientRect()
  return JSON.stringify({ x: r.x + r.width / 2, y: r.y + r.height / 2 })
}

const near = (a: number, b: number, tol = 0.6) => Math.abs(a - b) <= tol
const LANGS = ['en', 'fr', 'es', 'ru'] as const
const WIDTHS = [768, 1024, 1179, 1180, 1280, 1920]

describe.skipIf(!chrome)('🧷 collapsed AbSidebar strip (0.10.3)', () => {
  let dir = ''
  let pages: Record<string, string> = {}
  let browser: Browser
  const opened: Record<string, Page> = {}

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'ab-sidebar-collapsed-'))
    const fixture = await import('../scripts/build-sidebar-collapsed-fixture.mjs') as { buildSidebarCollapsedFixture: (o: { src?: string; out: string }) => Promise<Record<string, string>> }
    const src = process.env.AB_SIDEBAR_SRC
    pages = await fixture.buildSidebarCollapsedFixture(src ? { src, out: dir } : { out: dir })
    const { launchChrome } = await import('../scripts/cdp-chrome.mjs') as { launchChrome: (bin: string) => Promise<Browser> }
    browser = await launchChrome(chrome as string)
  }, 90_000)

  afterAll(async () => {
    await browser?.close()
    if (dir) rmSync(dir, { recursive: true, force: true })
  })

  const page = async (theme: string, width: number, height: number, touch = false, wide = false): Promise<Page> => {
    const key = [theme, width, height, touch ? 'touch' : 'mouse'].join('-')
    if (!opened[key]) {
      opened[key] = await browser.open(pathToFileURL(pages[theme]).href, { width, height, scale: 1, reducedMotion: true })
      if (touch) {
        await opened[key].send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
        await new Promise((r) => setTimeout(r, 900))
      }
      await opened[key].evaluate('document.fonts.ready.then(() => 1)')
    }
    const p = opened[key]
    const spacing = wide || process.env.AB_SIDEBAR_TEXT === 'wide'
    await p.evaluate('(() => { document.getElementById("wide-text")?.remove(); if (' + spacing + ') { const s = document.createElement("style"); s.id = "wide-text"; s.textContent = "*, *::before, *::after { letter-spacing: 2px !important; word-spacing: 4px !important; }"; document.head.append(s); } return 1; })()')
    return p
  }

  const snap = async (p: Page, id: string): Promise<Snap> =>
    JSON.parse(await p.evaluate('(' + readCase.toString() + ')(' + JSON.stringify(id) + ')') as string) as Snap


  for (const theme of ['light', 'dark']) for (const width of WIDTHS) for (const lang of LANGS) {
    it(theme + ' ' + width + ' ' + lang + ': collapsed strip geometry', async () => {
      const p = await page(theme, width, 800)
      const s = await snap(p, lang + '-collapsed')
      const tablet = width < 1180
      const widePane = width >= 1920
      const railTop = s.rail.y
      expect(near(s.rail.w, 64), 'rail width ' + s.rail.w).toBe(true)
      expect(s.rail.overflow.startsWith('hidden'), 'rail overflow ' + s.rail.overflow).toBe(true)
      expect(s.rail.scrollHeight, 'rail does not scroll').toBeLessThanOrEqual(s.rail.clientHeight + 1)
      expect(s.rail.gutter).toBe('auto')

      if (tablet) {
        expect(s.logoRow.display).not.toBe('none')
        expect(near(s.logoRow.h, 60)).toBe(true)
        expect(near(s.logoRow.y - railTop, 0)).toBe(true)
        expect(near(s.logoLink.w, 44) && near(s.logoLink.h, 44), 'logo link ' + s.logoLink.w + 'x' + s.logoLink.h).toBe(true)
        expect(near(s.logoLink.x - s.rail.x, 10), 'logo link x ' + (s.logoLink.x - s.rail.x)).toBe(true)
        expect(near(s.logoLink.y - railTop, 8)).toBe(true)
        expect(s.logoLink.radius).toBe('8px')
        expect(s.logoLink.name).toBeTruthy()
        expect(near(s.mark.w, 25.3, 0.2) && near(s.mark.h, 25.3, 0.2), 'mark ' + s.mark.w).toBe(true)
        expect(near(s.mark.x + s.mark.w / 2 - s.rail.x, 32), 'mark centre x').toBe(true)
        expect(near(s.mark.y - railTop + s.mark.h / 2, 30), 'mark centre y').toBe(true)
        expect(s.wordDisplay).toBe('none')
      } else {
        expect(s.logoRow.display).toBe('none')
      }
      expect(s.versionDisplay).toBe('none')

      expect(near(s.header.h, 56), 'expand row ' + s.header.h).toBe(true)
      expect(near(s.toggle.w, 32) && near(s.toggle.h, 32)).toBe(true)
      expect(near(s.toggle.x - s.rail.x, widePane ? 16 : 16), 'toggle x ' + (s.toggle.x - s.rail.x)).toBe(true)
      // centre y from the window: tablet/1280 = 88, 1920 = 92. railTop relative to the case equals the header offset on desktop.
      const centre = s.toggle.y + s.toggle.h / 2 - (s.rail.y - (tablet ? 0 : (widePane ? 64 : 60)))
      expect(near(centre, widePane ? 92 : 88), 'toggle centre y ' + centre).toBe(true)
      expect(s.toggle.type).toBe('button')
      expect(s.toggle.expanded).toBe('false')
      expect(s.toggle.controls).toBe('ab-sidebar-list')

      const firstY = (tablet ? 116 : (widePane ? 120 : 116))
      const icon0 = s.icons[0]
      const windowOffset = s.rail.y - (tablet ? 0 : (widePane ? 64 : 60))
      expect(near(icon0.y - windowOffset, firstY), 'first icon y ' + (icon0.y - windowOffset)).toBe(true)
      expect(near(icon0.w, 40) && near(icon0.h, 40)).toBe(true)
      expect(near(icon0.x + icon0.w / 2 - s.rail.x, widePane ? 32 : 32), 'icon centre x ' + (icon0.x + icon0.w / 2 - s.rail.x)).toBe(true)
      expect(near(icon0.x - s.rail.x, 12), 'icon x ' + (icon0.x - s.rail.x)).toBe(true)
      for (let n = 1; n < s.icons.length; n++) {
        const gap = s.icons[n].y - (s.icons[n - 1].y + s.icons[n - 1].h)
        // section boundary adds the same 1px
        expect(gap, 'gap before icon ' + n + ' = ' + gap).toBeGreaterThanOrEqual(0.5)
        expect(gap).toBeLessThanOrEqual(1.6)
        expect(near(s.icons[n].x, icon0.x)).toBe(true)
      }
      expect(s.list.overflowY).toBe('auto')
      expect(s.footer.h).toBeGreaterThanOrEqual(60)
      expect(near(s.footer.y + s.footer.h, s.rail.y + s.rail.h, 1), 'footer at bottom').toBe(true)
    })
  }

  for (const theme of ['light', 'dark']) for (const width of [768, 1280]) {
    it(theme + ' ' + width + ': toggle stays at the same y when the sidebar opens', async () => {
      const p = await page(theme, width, 1600)
      const closed = await snap(p, 'fr-collapsed')
      const open = await snap(p, 'fr-open')
      const cy = (s: Snap) => s.toggle.y + s.toggle.h / 2 // already relative to the case
      expect(near(cy(closed), cy(open)), 'closed ' + cy(closed) + ' open ' + cy(open)).toBe(true)
      expect(open.wordDisplay).not.toBe('none')
      expect(open.versionDisplay).not.toBe('none')
    })
  }

  it('short window: only the icon list scrolls, and the last icon can be reached', async () => {
    const p = await page('light', 1024, 420)
    const s = await snap(p, 'en-collapsed')
    expect(s.rail.scrollHeight).toBeLessThanOrEqual(s.rail.clientHeight + 1)
    expect(s.list.scrollHeight).toBeGreaterThan(s.list.clientHeight + 20)
    const moved = JSON.parse(await p.evaluate(`(() => {
      const c = document.getElementById('en-collapsed')
      const list = c.querySelector('#ab-sidebar-list')
      const rail = c.querySelector('[data-ab-part=rail]')
      const logo = c.querySelector('[data-ab-part=sidebar-logo]').getBoundingClientRect().top
      const toggle = c.querySelector('[data-ab-part=collapse]').getBoundingClientRect().top
      const footer = c.querySelector('[data-ab-part=sidebar-footer]').getBoundingClientRect().top
      list.scrollTop = list.scrollHeight
      const icons = c.querySelectorAll('[data-ab-part=item]')
      const last = icons[icons.length - 1].getBoundingClientRect()
      const lr = list.getBoundingClientRect()
      return JSON.stringify({ railScroll: rail.scrollTop, logo: c.querySelector('[data-ab-part=sidebar-logo]').getBoundingClientRect().top - logo, toggle: c.querySelector('[data-ab-part=collapse]').getBoundingClientRect().top - toggle, footer: c.querySelector('[data-ab-part=sidebar-footer]').getBoundingClientRect().top - footer, lastBottom: last.bottom, listBottom: lr.bottom, lastTop: last.top, listTop: lr.top })
    })()`) as string) as { railScroll: number; logo: number; toggle: number; footer: number; lastBottom: number; listBottom: number; lastTop: number; listTop: number }
    expect(moved.railScroll).toBe(0)
    expect(moved.logo).toBe(0)
    expect(moved.toggle).toBe(0)
    expect(moved.footer).toBe(0)
    expect(moved.lastBottom).toBeLessThanOrEqual(moved.listBottom + 0.5)
    expect(moved.lastTop).toBeGreaterThanOrEqual(moved.listTop - 0.5)
  })

  it('keyboard focus draws an outer 2px ring on the logo, expand button and a page icon', async () => {
    const p = await page('light', 768, 800)
    await p.evaluate("document.activeElement && document.activeElement.blur()")
    const seen: Record<string, { offset: string; width: string; style: string; left: number; right: number }> = {}
    for (let i = 0; i < 8; i++) {
      await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
      await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
      const cur = JSON.parse(await p.evaluate("(() => { const c = document.getElementById('en-collapsed'); const el = document.activeElement; if (!c.contains(el)) return JSON.stringify(null); const s = getComputedStyle(el); const r = el.getBoundingClientRect(); const rail = c.querySelector('[data-ab-part=rail]').getBoundingClientRect(); const kind = el.closest('[data-ab-part=sidebar-logo]') ? 'logo' : el.getAttribute('data-ab-part') === 'collapse' ? 'toggle' : el.getAttribute('data-ab-part') === 'item' ? 'icon' : 'other'; return JSON.stringify({ kind, fv: el.matches(':focus-visible'), offset: s.outlineOffset, width: s.outlineWidth, style: s.outlineStyle, left: r.left - rail.left, right: r.right - rail.left }); })()") as string) as null | { kind: string; fv: boolean; offset: string; width: string; style: string; left: number; right: number }
      if (cur && cur.fv && !seen[cur.kind]) seen[cur.kind] = cur
    }
    for (const key of ['logo', 'toggle', 'icon']) {
      expect(seen[key], key + ' reached by Tab').toBeTruthy()
      expect(seen[key].style, key).toBe('solid')
      expect(seen[key].width, key).toBe('2px')
      expect(seen[key].offset, key + ' offset ' + seen[key].offset).toBe('2px')
    }
    expect(seen.logo.left - 4, 'logo ring left').toBeGreaterThanOrEqual(5.5)
    expect(seen.logo.right + 4, 'logo ring right').toBeLessThanOrEqual(58.5)
    expect(seen.toggle.left - 4, 'expand ring left').toBeGreaterThanOrEqual(11.5)
    expect(seen.toggle.right + 4, 'expand ring right').toBeLessThanOrEqual(52.5)
    expect(seen.icon.left - 4, 'icon ring left').toBeGreaterThanOrEqual(7.5)
    expect(seen.icon.right + 4, 'icon ring right').toBeLessThanOrEqual(56.5)
  })

  it('collapsed expand button has a fixed end tooltip with its label', async () => {
    const p = await page('light', 768, 800)
    await p.evaluate("(() => { const items = document.querySelectorAll('#en-collapsed [data-ab-part=item]'); const last = items[items.length - 1]; last.focus(); })()")
    let found = false
    for (let i = 0; i < 80 && !found; i++) {
      await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
      await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
      await new Promise((r) => setTimeout(r, 120))
      const tip = JSON.parse(await p.evaluate("(() => { const c = document.getElementById('fr-collapsed'); const btn = c.querySelector('[data-ab-part=collapse]'); const active = document.activeElement === btn; const tips = [...document.querySelectorAll('[role=tooltip]')].filter(t => t.getAttribute('data-open') === 'true').map(t => ({ text: t.textContent, left: t.getBoundingClientRect().left })); return JSON.stringify({ active, label: btn.getAttribute('aria-label'), wrap: btn.parentElement.className, tips, buttonRight: btn.getBoundingClientRect().right }); })()") as string) as { active: boolean; label: string; wrap: string; tips: { text: string; left: number }[]; buttonRight: number }
      if (tip.active) {
        expect(tip.wrap).toContain('AbBalloon')
        expect(tip.label).toBe('Développer la barre latérale')
        expect(tip.tips.some((t) => t.text === 'Développer la barre latérale' && t.left >= tip.buttonRight + 5), JSON.stringify(tip)).toBe(true)
        found = true
      }
    }
    expect(found, 'expand button focused').toBe(true)
  }, 20_000)

  it('touch: expand button keeps a 44px hit area', async () => {
    const p = await page('light', 768, 800, true)
    const hit = JSON.parse(await p.evaluate(`(() => {
      const btn = document.querySelector('#en-collapsed [data-ab-part=collapse]')
      const a = getComputedStyle(btn, '::after')
      const link = document.querySelector('#en-collapsed [data-ab-part=sidebar-logo] a').getBoundingClientRect()
      return JSON.stringify({ w: parseFloat(a.width), h: parseFloat(a.height), coarse: matchMedia('(any-pointer: coarse)').matches, link: [link.width, link.height] })
    })()`) as string) as { w: number; h: number; coarse: boolean; link: number[] }
    expect(hit.coarse).toBe(true)
    expect(hit.w).toBeGreaterThanOrEqual(44)
    expect(hit.h).toBeGreaterThanOrEqual(44)
    expect(hit.link[0]).toBeGreaterThanOrEqual(44)
  })
  for (const width of [768, 1280, 1920]) {
    it(width + ': sm glyphs are 18px only in the collapsed strip from 768px', async () => {
      const p = await page('light', width, 900)
      const glyphs = async (id: string): Promise<Glyph[]> =>
        JSON.parse(await p.evaluate('(' + readGlyphs.toString() + ')(' + JSON.stringify(id) + ')') as string) as Glyph[]
      for (const closed of [true, false]) {
        const list = await glyphs(closed ? 'variant-strip-collapsed' : 'variant-strip-open')
        expect(list.length).toBe(3)
        expect(list[2].font).toBe(true)
        expect(list[0].font).toBe(false)
        expect(list[1].font).toBe(false)
        for (const g of list) {
          const expected = g.small && !(closed && width >= 768) ? 16 : 18
          if (g.font) expect(g.fontSize, JSON.stringify({ closed, g })).toBe(expected + 'px')
          else {
            expect(near(g.w, expected), JSON.stringify({ closed, g })).toBe(true)
            expect(near(g.h, expected), JSON.stringify({ closed, g })).toBe(true)
          }
          if (closed) expect([g.rowW, g.rowH]).toEqual([40, 40])
        }
      }
      if (width >= 768) {
        const other = await glyphs('variant-pill-outlined-collapsed')
        expect(other[1].w).toBe(16)
        expect(other[2].fontSize).toBe('16px')
      }
    })
  }

  for (const width of [768, 1280, 1920]) {
    it(width + ': other shapes and densities keep the previous layout and the expand tooltip', async () => {
      const p = await page('light', width, 900)
      const data = JSON.parse(await p.evaluate('(' + compareWithoutStripRules.toString() + ')()') as string) as {
        names: string[]; ids: string[]; current: Record<string, string[]>; previous: Record<string, string[]>; removed: number; restored: boolean
        legacy: Record<string, { version: string; word: string; tooltip: string | null }>
      }
      expect(data.removed).toBeGreaterThan(0)
      expect(data.restored).toBe(true)
      // The comparison must detect the new layout on the matching sidebar.
      expect(data.current['variant-strip-collapsed']).not.toEqual(data.previous['variant-strip-collapsed'])
      for (const id of data.ids.filter((id) => id !== 'variant-strip-collapsed')) {
        expect(data.current[id], id).toEqual(data.previous[id])
      }
      await p.send('Page.bringToFront')
      for (const n of data.names) {
        expect(data.legacy[n].version, n).not.toBe('none')
        expect(data.legacy[n].word, n).not.toBe('none')
        expect(data.legacy[n].tooltip, n).toBe('fixed')
        await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: width - 10, y: 10 })
        const pos = JSON.parse(await p.evaluate('(' + prepareExpandTooltip.toString() + ')(' + JSON.stringify('variant-' + n + '-collapsed') + ')') as string) as { x: number; y: number }
        await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pos.x, y: pos.y })
        let tips: string[] = []
        for (let i = 0; i < 20 && !tips.includes('Expand sidebar'); i++) {
          await new Promise((r) => setTimeout(r, 100))
          tips = await p.evaluate("Array.from(document.querySelectorAll('[role=tooltip]')).filter((t) => t.getAttribute('data-open') === 'true').map((t) => t.textContent)") as string[]
        }
        expect(tips, n).toContain('Expand sidebar')
        await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: width - 10, y: 10 })
        await new Promise((r) => setTimeout(r, 50))
      }
    }, 30_000)
  }

})
