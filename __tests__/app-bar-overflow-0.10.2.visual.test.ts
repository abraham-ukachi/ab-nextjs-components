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
* @name: App bar overflow: real-browser layout tests (0.10.2)
* @file: __tests__/app-bar-overflow-0.10.2.visual.test.ts
* @type: Vitest (node) — headless Chrome, real ab-nextjs-theme CSS
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 🧪 vitest
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
// 📁 temporary files and browser discovery
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// 🛡️ 0.10.2: happy-dom cannot lay out a header, so these tests use headless Chrome and the real theme CSS.
//    AB_APP_BAR_SRC renders another checkout (for example 0.10.1) to show that the regression tests catch the bug.
//    AB_APP_BAR_TEXT=wide or narrow runs every test with wider or narrower letter spacing, without needing specific fonts.

// 🔎 find Chrome / Chromium; no browser → the suite skips, as with the other visual tests
const findChrome = (): string | undefined => {
  for (const name of [process.env.AB_CHROME_BIN, process.env.CHROME_BIN, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    if (!name) continue // ⏭️ ignore unset environment variables
    const found = existsSync(name) ? name : spawnSync('which', [name], { encoding: 'utf8' }).stdout.trim()
    if (found) return found // ✅ first available browser
  }
  return undefined // 🚫 no browser installed
}
const chrome = findChrome()

// ⚙️ options sent to the page for one measurement
interface Options { key: string; min?: string; deficit?: number; rtl?: boolean; text?: 'wide' | 'narrow' }
// 📏 everything the test asserts about one rendered header
interface Report {
  search: number; slot: number; slotFlex: string; slotMin: string; searchMin: string;
  searchLeft: number; searchRight: number; slotOverflow: string;
  action: number; actionText: number; actionFlex: string; actionWhite: string; actionsWrap: string; actionsFlex: string;
  margin: number; overlaps: number; page: number; coarse: boolean; hitHeight: string; hitWidth: string;
  labelOverflow: string; focus: boolean; outline: string; order: string[]; brand: number; nav: number;
  deficit: number | null; contentExcess: number; actionLines: number;
}

// 🧮 runs inside Chrome: mount one header, optionally create an exact shortage of space, then measure it
function probe(o: Options): string {
  const w = window as unknown as { CASES: Record<string, string> }
  document.getElementById('root')!.style.overflowX = '' // ↩️ clear containment from the previous case
  document.getElementById('root')!.innerHTML = w.CASES[o.key] // 🧱 fresh markup for every case
  // 🔤 optional text-width override works with any installed font; default runs keep the real typography
  document.getElementById('ab-test-text')?.remove()
  if (o.text) {
    const style = document.createElement('style')
    style.id = 'ab-test-text'
    style.textContent = o.text === 'wide'
      ? '* , *::before, *::after { letter-spacing: 3px !important; word-spacing: 6px !important; }'
      : '* , *::before, *::after { letter-spacing: -0.5px !important; word-spacing: -1px !important; }'
    document.head.append(style)
  }
  document.documentElement.dir = o.rtl ? 'rtl' : 'ltr' // ↔️ writing direction
  const bar = document.querySelector<HTMLElement>('.AbAppBar')!
  if (!bar) {
    // 🔎 standalone search trigger: only its minimum matters
    const s = document.querySelector<HTMLElement>('.AbSearchTrigger')!
    return JSON.stringify({ searchMin: getComputedStyle(s).minWidth })
  }
  if (o.min !== undefined) bar.style.setProperty('--ab-search-trigger-min-width', o.min) // 📏 consumer's public variable
  const visible = (e: Element) => getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0
  const slot = Array.from(bar.children).find((e) => e.querySelector('.AbSearchTrigger') && visible(e)) as HTMLElement
  const search = slot.querySelector<HTMLElement>('.AbSearchTrigger')!
  const action = bar.querySelector<HTMLElement>('#action')!
  const actions = action.parentElement!.closest<HTMLElement>('div')!
  let deficit: number | null = null // 📐 actual difference between natural content and available header space
  if (!bar.matches('[data-density="comfortable"]') && window.innerWidth >= 768) {
    // 📐 measure every item at its natural width, then restore the stylesheet's layout
    const items = Array.from(bar.children).filter(visible) as HTMLElement[]
    const saved = items.map((e) => e.style.cssText)
    for (const e of items) e.style.flex = 'none' // 🧊 freeze natural sizes temporarily
    const bs = getComputedStyle(bar)
    const total = items.reduce((sum, e) => sum + e.getBoundingClientRect().width, 0) + (parseFloat(bs.columnGap) || 0) * (items.length - 1)
    const available = bar.getBoundingClientRect().width - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight)
    // 📦 difference between the outer border box and the content box; the component uses border-box
    const padding = parseFloat(bs.paddingLeft) + parseFloat(bs.paddingRight)
    const borders = (parseFloat(bs.borderLeftWidth) || 0) + (parseFloat(bs.borderRightWidth) || 0)
    items.forEach((e, i) => { e.style.cssText = saved[i] }) // ↩️ restore

    // 🎛️ size the fixture's header from the text actually rendered on this machine.
    //    The viewport stays at the requested width, so every media-query breakpoint is still tested.
    //    positive deficit = missing space; negative = spare space. The spacer keeps its original 36px.
    if (o.deficit !== undefined || total > available) {
      const requested = o.deficit ?? 0 // 😊 normal-width checks only grow the header when the content needs room
      bar.style.width = (bs.boxSizing === 'border-box' ? total - requested + padding + borders : total - requested) + 'px'
      bar.style.maxWidth = 'none' // ↔️ allow a wide font to need more space than the viewport
      // 📦 a header wider than the viewport is contained by the fixture; content escaping the header is measured below
      if (bar.getBoundingClientRect().width > document.documentElement.clientWidth) {
        document.getElementById('root')!.style.overflowX = 'clip'
      }
    }
    const finalStyle = getComputedStyle(bar)
    deficit = total - (bar.getBoundingClientRect().width - parseFloat(finalStyle.paddingLeft) - parseFloat(finalStyle.paddingRight))
  }
  const br = bar.getBoundingClientRect()
  const sr = search.getBoundingClientRect()
  const ar = action.getBoundingClientRect()
  // 🔤 measure the action text itself: a wrapped label produces more than one line
  const range = document.createRange()
  range.selectNodeContents(action)
  const textRects = Array.from(range.getClientRects()).filter((r) => r.width > 0)
  const as = getComputedStyle(action)
  const items = Array.from(bar.children).filter(visible) as HTMLElement[]
  let overlaps = 0 // 💥 count horizontal overlaps between neighbouring header items
  for (let i = 1; i < items.length; i++) {
    const a = items[i - 1].getBoundingClientRect(), b = items[i].getBoundingClientRect()
    if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5) overlaps++
  }
  // 🚧 detect header items escaping either edge of the actual header, including when the fixture contains a wide header
  let contentExcess = 0
  for (const e of items) {
    const r = e.getBoundingClientRect()
    const style = getComputedStyle(bar)
    const left = br.left + (parseFloat(style.borderLeftWidth) || 0) + parseFloat(style.paddingLeft)
    const right = br.right - (parseFloat(style.borderRightWidth) || 0) - parseFloat(style.paddingRight)
    contentExcess = Math.max(contentExcess, left - r.left, r.right - right)
  }
  // 🚧 include nested elements, because a direct child could itself contain overflowing content
  for (const e of Array.from(bar.querySelectorAll<HTMLElement>('a, button'))) {
    if (!visible(e)) continue
    const r = e.getBoundingClientRect()
    if (r.width <= 1 || r.height <= 1) continue // 🙈 ignore visually hidden controls
    contentExcess = Math.max(contentExcess, br.left - r.left, r.right - br.right)
  }
  contentExcess = Math.max(contentExcess, bar.scrollWidth - bar.clientWidth)
  search.focus() // ⌨️ keyboard focus is verified through the computed outline
  const ss = getComputedStyle(search)
  const label = search.querySelector<HTMLElement>('[data-ab-part="search-label"]')!
  const nav = bar.querySelector('nav')!
  return JSON.stringify({
    search: sr.width, slot: slot.getBoundingClientRect().width, // 🔎 actual field and surrounding slot
    slotFlex: getComputedStyle(slot).flex, slotMin: getComputedStyle(slot).minWidth, searchMin: ss.minWidth,
    searchLeft: sr.left, searchRight: sr.right, slotOverflow: getComputedStyle(slot).overflow,
    action: ar.width, actionText: textRects.length ? range.getBoundingClientRect().width : 0,
    actionFlex: as.flexShrink, actionWhite: as.whiteSpace,
    actionsWrap: getComputedStyle(actions).flexWrap, actionsFlex: getComputedStyle(actions).flexShrink,
    margin: o.rtl ? ar.left - br.left : br.right - ar.right, // 📏 distance to the trailing edge
    overlaps, page: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    coarse: matchMedia('(any-pointer: coarse)').matches,
    hitHeight: getComputedStyle(search, '::after').blockSize, hitWidth: getComputedStyle(search, '::after').inlineSize,
    labelOverflow: getComputedStyle(label).textOverflow,
    focus: document.activeElement === search, outline: ss.outlineStyle + ' ' + ss.outlineWidth,
    order: Array.from(document.querySelectorAll<HTMLElement>('link[data-sheet]')).map((l) => l.dataset.sheet!),
    deficit, contentExcess,
    actionLines: new Set(textRects.filter((r) => r.height > 0).map((r) => Math.round(r.top))).size, // 🔤 number of rendered lines in the action label
    brand: bar.querySelector('[data-ab-part="app-bar-brand"]')!.getBoundingClientRect().width,
    nav: visible(nav) ? nav.getBoundingClientRect().width : 0,
  })
}

// 🌐 the small part of the Chrome helper used here
type Page = { send: (m: string, p?: object) => Promise<unknown>; evaluate: (e: string) => Promise<unknown>; press: (k: string) => Promise<void>; close: () => Promise<void> }
type Browser = { open: (url: string, o?: { width?: number; height?: number; scale?: number; reducedMotion?: boolean }) => Promise<Page>; close: () => Promise<void> }

describe.skipIf(!chrome)('🔎 0.10.2: AbAppBar search shrinks before the trailing actions', () => {
  let dir = '' // 📂 temporary fixture directory
  let pages: Record<string, string> = {} // 📄 generated pages
  let browser: Browser // 🌐 shared browser
  const opened: Record<string, Page> = {} // 🗂️ one tab per theme and stylesheet order

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'ab-app-bar-fixture-')) // 📂 create scratch space
    const { buildAppBarFixture } = await import('../scripts/build-app-bar-fixture.mjs') as { buildAppBarFixture: (o: { src?: string; out: string }) => Promise<Record<string, string>> }
    const src = process.env.AB_APP_BAR_SRC // 🕰️ optional older source
    pages = await buildAppBarFixture(src ? { src, out: dir } : { out: dir })
    const { launchChrome } = await import('../scripts/cdp-chrome.mjs') as { launchChrome: (bin: string) => Promise<Browser> }
    browser = await launchChrome(chrome as string) // 🚀 start headless Chrome
  }, 90_000)

  afterAll(async () => {
    await browser?.close() // 🧹 close the browser
    if (dir) rmSync(dir, { recursive: true, force: true }) // 🧹 remove only our scratch files
  })

  // 📐 resize a tab and measure one case
  const measure = async (width: number, o: Options, pageKey = 'light-theme-first', coarse = false): Promise<Report> => {
    const id = pageKey + (coarse ? '-touch' : '') // 👆 touch gets its own tab
    if (!opened[id]) {
      opened[id] = await browser.open(pathToFileURL(pages[pageKey]).href, { width, height: 800, scale: 1, reducedMotion: true })
      if (coarse) { await opened[id].send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await new Promise((r) => setTimeout(r, 900)) } // 👆 media changes apply late
      await opened[id].evaluate('document.fonts.ready.then(() => 1)') // 🔤 wait for fonts
    }
        const p = opened[id]
    await p.send('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: false }) // 🖥️ viewport
    await p.evaluate('document.documentElement.getBoundingClientRect().width') // 📐 force layout after resizing
    if (coarse) await new Promise((r) => setTimeout(r, 100)) // 👆 touch emulation can apply slightly later
    const text = o.text ?? (process.env.AB_APP_BAR_TEXT as Options['text'] | undefined) // 🔤 optional wide or narrow text for the whole suite
    return JSON.parse(await p.evaluate('(' + probe.toString() + ')(' + JSON.stringify({ ...o, text: text || undefined }) + ')') as string) as Report
  }

  // ✅ every action remains complete, on one line, and clear of its neighbours
  const intact = (r: Report) => {
    expect(r.actionFlex).toBe('0') // 🔒 the control itself does not shrink
    expect(r.actionsFlex).toBe('0') // 🔒 neither does its group
    expect(r.actionWhite).toBe('nowrap') // 🔤 one line
    expect(r.actionsWrap).toBe('nowrap') // ↔️ one row
    expect(r.action).toBeGreaterThanOrEqual(r.actionText + 27.5) // 📦 text + 14px padding on each side
    expect(r.actionLines).toBe(1) // 🔤 the rendered action label itself occupies one line
    expect(r.overlaps).toBe(0) // 💥 no overlapping header items
  }

  // 🎯 prove the fixture created the requested space before checking the component's response
  const exact = (r: Report, deficit: number) => {
    expect(r.deficit).not.toBeNull()
    expect(r.deficit!).toBeCloseTo(deficit, 0)
  }

  it('loads the real theme typography', () => {
    const typo = readFileSync(join(__dirname, '..', 'node_modules', 'ab-nextjs-theme', 'css', 'typography.css'), 'utf8')
    expect(typo).toMatch(/letter-spacing:\s*1\.4px/) // 🎨 the real theme is present
  })

  for (const pageKey of ['light-theme-first', 'light-theme-last', 'dark-theme-first', 'dark-theme-last']) {
    describe('🌗 ' + pageKey, () => {
      for (const lang of ['fr', 'ru']) for (const min of [undefined, '200px']) {
        it(lang + ' search shrinks before actions' + (min ? ' with the public minimum' : ' with the package default'), async () => {
          const key = lang + '-compact-wrapped' // 🌍 application wraps its search in display: contents
          const expected = pageKey.endsWith('theme-first') ? ['theme', 'components'] : ['components', 'theme']
          // 😊 with spare space, nothing grows
          const roomy = await measure(1280, { key, min, deficit: -80 }, pageKey)
          exact(roomy, -80)
          expect(roomy.order).toEqual(expected) // 🔀 the requested stylesheet order
          expect(roomy.search).toBeCloseTo(300, 0)
          expect(roomy.margin).toBeCloseTo(16, 0)
          expect(roomy.overlaps).toBe(0) // 😊 the wide header already fits
          // ↔️ a moderate shortage is taken entirely by the search
          const tight = await measure(1280, { key, min, deficit: 60 }, pageKey)
          exact(tight, 60)
          expect(tight.search).toBeCloseTo(240, 0)
          expect(tight.margin).toBeCloseTo(16, 0)
          expect(tight.brand).toBeCloseTo(roomy.brand, 0) // 🏷️ brand column unchanged
          expect(tight.nav).toBeCloseTo(roomy.nav, 0) // 🧭 navigation unchanged
          expect(tight.page).toBe(0) // 📄 no horizontal page scroll
          expect(tight.contentExcess).toBeLessThanOrEqual(0.5) // 🚧 no item escapes the header either (subpixel rounding only)
          intact(tight)
          // 🛑 a larger shortage stops at 200px; the actions still keep their size
          const floor = await measure(1180, { key, min, deficit: 160 }, pageKey)
          exact(floor, 160)
          expect(floor.search).toBeCloseTo(200, 0)
          expect(floor.slot).toBeCloseTo(200, 0)
          expect(floor.action).toBeCloseTo(roomy.action, 0)
          expect(floor.labelOverflow).toBe('ellipsis') // ✂️ long search text ends cleanly
          intact(floor)
        }, 30_000)
      }
    })
  }

  for (const lang of ['fr', 'ru']) {
    it(lang + ': 767px keeps the phone layout', async () => {
      const r = await measure(767, { key: lang + '-compact-wrapped' })
      expect(r.slotFlex).toBe('0 0 auto') // 📱 original flex: none
      expect(r.slotMin).toBe('0px') // 📱 no desktop minimum leaks onto phones
      expect(r.search).toBeLessThan(200) // 📱 the compact mobile pill keeps its small size
      const direct = await measure(767, { key: lang + '-compact-direct', min: '240px' })
      expect(direct.slotFlex).toBe('0 0 auto') // 📱 custom desktop floors do not affect phones either
      expect(direct.search).toBeCloseTo(114, 0) // 📱 existing 114px compact pill
    }, 30_000)

    it(lang + ': 768px enables desktop search shrinking', async () => {
      const r = await measure(768, { key: lang + '-compact-direct', deficit: 60 })
      exact(r, 60)
      expect(r.slotFlex.startsWith('0 1 ')).toBe(true) // 🔎 shrinks, never grows
      expect(r.slotMin).toBe('200px')
      expect(r.search).toBeCloseTo(240, 0)
      intact(r)
      const direct = await measure(768, { key: lang + '-compact-direct', min: '250px', deficit: 100 })
      expect(direct.search).toBeCloseTo(250, 0) // 📏 consumer floor wins
    }, 30_000)

    for (const [width, expected] of [[1440, 300], [1920, 360]] as const) {
      it(lang + ': search keeps its normal ' + expected + 'px width at ' + width + 'px', async () => {
        const r = await measure(width, { key: lang + '-compact-wrapped' })
        expect(r.search).toBeCloseTo(expected, 0) // ↔️ never grows into spare space
        expect(r.margin).toBeCloseTo(width >= 1920 ? 12 : 16, 0) // 📏 existing padding at each breakpoint
        intact(r)
      }, 30_000)
    }

    it(lang + ': honours custom minimums in RTL', async () => {
      for (const min of ['180px', '240px']) {
        const r = await measure(1280, { key: lang + '-compact-wrapped', min, deficit: 180, rtl: true })
        exact(r, 180)
        expect(r.search).toBeCloseTo(parseFloat(min), 0) // 📏 both lower and higher consumer values
        expect(r.slotMin).toBe(min)
      }
      const r = await measure(1280, { key: lang + '-compact-wrapped', deficit: 50, rtl: true })
      exact(r, 50)
      expect(r.search).toBeCloseTo(250, 0)
      expect(r.margin).toBeCloseTo(22, 0) // ↔️ existing physical left padding is 22px
      intact(r)
    }, 30_000)
  }

  it('keeps focus visible and the search touch target at least 44px', async () => {
    const key = 'fr-compact-wrapped'
    const r = await measure(1280, { key, deficit: 160 }, 'light-theme-first', true)
    expect(r.coarse).toBe(true) // 👆 touch emulation is active
    expect(parseFloat(r.hitHeight)).toBeGreaterThanOrEqual(44) // 👆 invisible vertical hit area
    expect(parseFloat(r.hitWidth)).toBeGreaterThanOrEqual(44) // 👆 horizontal hit area
    const p = opened['light-theme-first-touch']
    await p.evaluate('document.activeElement && document.activeElement.blur()') // 🔄 clear focus
    await p.press('Tab') // ⌨️ start keyboard navigation
    // 🔎 move through the visible controls until the search field receives keyboard focus
    for (let i = 0; i < 10 && !(await p.evaluate("!!document.activeElement?.classList.contains('AbSearchTrigger')")); i++) await p.press('Tab')
    const focused = JSON.parse(await p.evaluate("JSON.stringify((()=>{const s=document.querySelector('.AbAppBar .AbSearchTrigger');const a=getComputedStyle(s);return {visible:s.matches(':focus-visible'),style:a.outlineStyle,width:a.outlineWidth,parent:getComputedStyle(s.parentElement.parentElement).overflow}})())") as string) as { visible: boolean; style: string; width: string; parent: string }
    expect(focused.visible).toBe(true) // ♿ keyboard focus is visible
    expect(focused.style).toBe('solid')
    expect(focused.width).toBe('2px')
    expect(r.slotOverflow).toBe('visible') // ♿ the slot does not clip the ring or touch area
  }, 30_000)

  // 🔤 always repeat the shrinking checks with wider and narrower text, using the machine's own fonts
  for (const text of ['wide', 'narrow'] as const) for (const lang of ['fr', 'ru']) {
    it(lang + ': search and actions adapt to ' + text + ' text', async () => {
      const key = lang + '-compact-wrapped'
      const roomy = await measure(1280, { key, deficit: -80, text })
      exact(roomy, -80)
      expect(roomy.search).toBeCloseTo(300, 0) // 😊 spare space does not enlarge search
      expect(roomy.margin).toBeCloseTo(16, 0)
      const tight = await measure(1280, { key, deficit: 60, text })
      exact(tight, 60)
      expect(tight.search).toBeCloseTo(240, 0) // 🔎 search absorbs the shortage
      expect(tight.margin).toBeCloseTo(16, 0)
      expect(tight.brand).toBeCloseTo(roomy.brand, 0)
      expect(tight.nav).toBeCloseTo(roomy.nav, 0)
      expect(tight.page).toBe(0)
      expect(tight.contentExcess).toBeLessThanOrEqual(0.5)
      intact(tight)
    }, 30_000)
  }

  it('leaves the standalone search trigger and the comfortable bar unchanged', async () => {
    const standalone = await measure(1280, { key: 'standalone' })
    expect(standalone.searchMin).toBe('160px') // 🔎 existing standalone default
    const comfortable = await measure(1440, { key: 'ru-comfortable-direct' })
    expect(comfortable.slotFlex).toBe('1 1 240px') // 🛋️ existing flexible layout
    expect(comfortable.slotMin).toBe('0px')
    expect(comfortable.searchMin).toBe('160px')
  }, 30_000)
})
