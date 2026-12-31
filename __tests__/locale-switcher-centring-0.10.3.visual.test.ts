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
* @name: AbLocaleSwitcher icon centring visual tests (0.10.3)
* @file: __tests__/locale-switcher-centring-0.10.3.visual.test.ts
* @type: Vitest (node) — headless Chrome, real ab-nextjs-theme CSS
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 📁 temporary files and browser discovery
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// 🛡️ real layout needs headless Chrome and the real theme CSS; assertions use geometry, not text widths
//    AB_ICON_CENTRING_SRC renders another checkout; AB_ICON_CENTRING_TEXT=wide makes all text wider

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

// 🌐 the small part of the Chrome helper used here
type Page = { send: (m: string, p?: object) => Promise<unknown>; evaluate: (e: string) => Promise<unknown>; close: () => Promise<void> }
type Browser = { open: (url: string, o?: { width?: number; height?: number; scale?: number; reducedMotion?: boolean }) => Promise<Page>; close: () => Promise<void> }

// 📏 geometry and appearance of one rendered control
interface Measure {
  tag: string; visible: boolean; order: string[]; coarse: boolean;
  x: number; y: number; width: number; height: number;
  iconX: number; iconY: number; iconWidth: number; iconHeight: number;
  dx: number; dy: number; wrapperDy: number; labelDy: number | null; gap: number | null;
  padding: string; color: string; opacity: string; background: string; border: string; radius: string;
  outline: string; cursor: string; display: string; disabled: boolean; busy: boolean; spinner: boolean;
  hitWidth: number; hitHeight: number;
  expected: Record<string, string>;
}

// 🧮 runs inside Chrome: read one control by case id
function read(id: string, index: number): string {
  const c = document.getElementById(id)! // 🧱 fixture case
  const locale = id.startsWith('locale-')
  let e: HTMLElement
  if (locale && id.endsWith('-nojs')) {
    // 🚫 mirror the scripting: none rules, because the measurement itself needs JavaScript
    const root = c.firstElementChild as HTMLElement
    for (const child of Array.from(root.children) as HTMLElement[]) {
      child.style.display = child.dataset.abPart === 'locale-switcher-nojs' ? 'block' : 'none'
    }
    e = c.querySelector<HTMLElement>('summary')!
  } else if (locale) {
    e = c.querySelector<HTMLElement>('button')!
  } else {
    e = c.querySelectorAll<HTMLElement>('.icon-button')[index]
  }
  const wrapper = locale ? e.firstElementChild as HTMLElement : e
  const icon = (locale ? wrapper.querySelector('svg, .AbIcon') ?? wrapper.firstElementChild : e.querySelector('[class*="spinner"]') ?? e.querySelector('svg, .AbIcon')) as Element
  const b = e.getBoundingClientRect(), i = icon.getBoundingClientRect(), w = wrapper.getBoundingClientRect(), origin = c.getBoundingClientRect()
  const s = getComputedStyle(e), after = getComputedStyle(e, '::after')
  const label = locale ? e.querySelector('span[lang]')?.getBoundingClientRect() : undefined
  const centerY = (r: DOMRect) => r.top + r.height / 2 // 🎯 vertical centre

  // 🎨 resolve theme tokens on a separate probe, so expected colours come from the real theme
  const probe = document.createElement('span')
  probe.style.display = 'none'
  document.body.append(probe)
  const resolve = (property: 'color' | 'opacity' | 'backgroundColor', value: string) => {
    probe.style[property] = value // 🎨 assign the token expression
    return getComputedStyle(probe)[property]
  }
  const expected = {
    color: resolve('color', 'var(--on-background-color)'),
    focus: resolve('color', 'var(--tertiary-color)'),
    active: resolve('color', 'var(--primary-color)'),
    inactiveOpacity: resolve('opacity', 'var(--opacity-md-icon-inactive)'),
    activeOpacity: resolve('opacity', 'var(--opacity-md-active)'),
  }
  probe.remove() // 🧹 remove only the probe

  return JSON.stringify({
    tag: e.tagName.toLowerCase(), visible: e.getClientRects().length > 0,
    order: Array.from(document.querySelectorAll<HTMLElement>('link[data-sheet]')).map((l) => l.dataset.sheet!),
    coarse: matchMedia('(any-pointer: coarse)').matches,
    x: b.left - origin.left, y: b.top - origin.top, width: b.width, height: b.height,
    iconX: i.left - origin.left, iconY: i.top - origin.top, iconWidth: i.width, iconHeight: i.height,
    dx: i.left + i.width / 2 - (b.left + b.width / 2), dy: centerY(i) - centerY(b),
    wrapperDy: centerY(i) - centerY(w),
    labelDy: label ? centerY(i) - centerY(label) : null,
    gap: label ? label.left - w.right : null,
    padding: s.padding, color: s.color, opacity: s.opacity, background: s.backgroundColor + ' ' + s.backgroundImage,
    border: s.borderTopWidth + ' ' + s.borderTopStyle, radius: s.borderRadius,
    outline: s.outlineStyle, cursor: s.cursor, display: s.display,
    disabled: (e as HTMLButtonElement).disabled || e.getAttribute('aria-disabled') === 'true',
    busy: e.getAttribute('aria-busy') === 'true', spinner: !!e.querySelector('.spinner'),
    hitWidth: parseFloat(after.width) || 0, hitHeight: parseFloat(after.height) || 0,
    expected,
  })
}

describe.skipIf(!chrome)('🎯 AbLocaleSwitcher icon centring', () => {
  let dir = '' // 📂 temporary fixture directory
  let pages: Record<string, string> = {} // 📄 generated pages
  let browser: Browser // 🌐 shared browser
  const opened: Record<string, Page> = {} // 🗂️ one tab per theme, stylesheet order and pointer

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'ab-icon-centring-')) // 📂 create scratch space
    const fixture = await import('../scripts/build-locale-switcher-centring-fixture.mjs') as Record<string, (o: { src?: string; out: string }) => Promise<Record<string, string>>>
    const src = process.env.AB_ICON_CENTRING_SRC // 🕰️ optional alternative source
    pages = await fixture.buildLocaleCentringFixture(src ? { src, out: dir } : { out: dir })
    const { launchChrome } = await import('../scripts/cdp-chrome.mjs') as { launchChrome: (bin: string) => Promise<Browser> }
    browser = await launchChrome(chrome as string) // 🚀 start headless Chrome
  }, 90_000)

  afterAll(async () => {
    await browser?.close() // 🧹 close the browser
    if (dir) rmSync(dir, { recursive: true, force: true }) // 🧹 remove only our scratch files
  })

  // 🪟 open or reuse a tab, then apply the requested text width
  const page = async (theme: string, order: string, touch = false, wide = false): Promise<Page> => {
    const key = theme + '-' + order
    const id = key + (touch ? '-touch' : '')
    if (!opened[id]) {
      opened[id] = await browser.open(pathToFileURL(pages[key]).href, { width: 1280, height: 1000, scale: 1, reducedMotion: true })
      if (touch) {
        await opened[id].send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }) // 👆 coarse pointer
        await new Promise((r) => setTimeout(r, 900)) // ⏳ media changes apply late
      }
      await opened[id].send('DOM.enable')
      await opened[id].send('CSS.enable')
      await opened[id].evaluate('document.fonts.ready.then(() => 1)') // 🔤 wait for fonts
    }
    const p = opened[id]
    const spacing = wide || process.env.AB_ICON_CENTRING_TEXT === 'wide'
    await p.evaluate('(() => { document.getElementById("wide-text")?.remove(); if (' + spacing + ') { const s = document.createElement("style"); s.id = "wide-text"; s.textContent = "*, *::before, *::after { letter-spacing: 2px !important; word-spacing: 4px !important; }"; document.head.append(s); } document.body.getBoundingClientRect(); return 1; })()') // 🔤 wider text without requiring a particular font
    return p
  }

  // 📐 measure one control
  const measure = async (p: Page, id: string, index = 0): Promise<Measure> =>
    JSON.parse(await p.evaluate('(' + read.toString() + ')(' + JSON.stringify(id) + ',' + index + ')') as string) as Measure

  for (const theme of ['light', 'dark']) for (const order of ['theme-first', 'theme-last']) {
    describe('🌗 ' + theme + ' · ' + order, () => {
      for (const wide of [false, true]) {
        it('centres default and custom icons in both variants and the no-JS fallback' + (wide ? ' with wide text' : ''), async () => {
          const p = await page(theme, order, false, wide)
          for (const variant of ['icon', 'menu']) for (const custom of [false, true]) for (const noJs of [false, true]) {
            const id = 'locale-' + variant + (custom ? '-custom' : '') + (noJs ? '-nojs' : '')
            const m = await measure(p, id)
            expect(m.order).toEqual(order === 'theme-first' ? ['theme', 'components'] : ['components', 'theme']) // 🔀 requested load order
            expect(m.visible, id).toBe(true)
            expect(Math.abs(m.dy), id + ' vertical offset ' + m.dy).toBeLessThanOrEqual(0.5) // ↕️ globe centred in the trigger
            expect(Math.abs(m.wrapperDy), id).toBeLessThanOrEqual(0.5) // 🎯 and in its wrapper
            expect(m.height).toBe(40) // 📏 trigger height unchanged
            expect([m.iconWidth, m.iconHeight]).toEqual([20, 20]) // 🌐 icon size unchanged
            if (variant === 'icon' && !noJs) {
              expect(Math.abs(m.dx), id).toBeLessThanOrEqual(0.5) // ↔️ icon-only trigger stays horizontally centred
              expect(m.width).toBe(40) // 🔵 round trigger unchanged
            } else {
              expect(m.gap).toBeCloseTo(6, 1) // 🧱 existing 0.375rem gap
              expect(Math.abs(m.labelDy!)).toBeLessThanOrEqual(0.5) // 🔤 icon aligned with the language name
            }
          }
        }, 30_000)
      }

      it('keeps the 44px touch trigger with a centred icon', async () => {
        const p = await page(theme, order, true)
        for (const id of ['locale-icon', 'locale-menu', 'locale-icon-custom', 'locale-menu-nojs']) {
          const m = await measure(p, id)
          expect(m.coarse).toBe(true) // 👆 touch emulation is active
          expect(m.height).toBe(44) // 👆 existing touch size
          if (id === 'locale-icon' || id === 'locale-icon-custom') expect(m.width).toBe(44)
          expect(Math.abs(m.dy), id).toBeLessThanOrEqual(0.5) // 🎯 centred on touch too
        }
      }, 30_000)
    })
  }
})
