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
* @name: AbIconButton icon centring visual tests (0.10.3)
* @file: __tests__/icon-button-centring-0.10.3.visual.test.ts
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

// 🧱 heights and positions of the surrounding components and the wrappers around their icon buttons
interface Layout { total: number; wrapper: number; button: number; baselineTotal: number; baselineWrapper: number; wrappers: [number, number][]; moved: string[]; checked: number }

// 🔎 compare with the original block layout and inherited line-height, under the same fonts
function readLayout(wide: boolean): string {
  const spacing = document.createElement('style')
  if (wide) {
    spacing.textContent = '*, *::before, *::after { letter-spacing: 2px !important; word-spacing: 4px !important; }'
    document.head.append(spacing)
  }
  const terminal = document.querySelector('#install-terminal .AbInstallSnippet')!
  const button = terminal.querySelector('.icon-button')!
  const wrapper = button.parentElement!
  const controls = Array.from(document.querySelectorAll<HTMLElement>('#install-card .icon-button, #install-terminal .icon-button, #code .icon-button, #code-header .icon-button, #input .icon-button'))

  // 📐 all visible elements outside the icons themselves, relative to their fixture case
  const snapshot = () => {
    const values = new Map<string, number[]>()
    for (const id of ['install-card', 'install-terminal', 'code', 'code-header', 'input']) {
      const c = document.getElementById(id)!
      const origin = c.getBoundingClientRect()
      Array.from(c.querySelectorAll('*')).forEach((e, i) => {
        if (e.parentElement?.closest('.AbIcon') || e.closest('.AbIcon')) return // 🎯 icons may move inside their buttons
        const r = e.getBoundingClientRect()
        if (!r.width && !r.height) return // 🫥 ignore hidden zero-size elements
        values.set(id + ' #' + i + ' ' + e.tagName.toLowerCase(), [r.left - origin.left, r.top - origin.top, r.width, r.height])
      })
    }
    return values
  }
  const current = snapshot()
  const total = terminal.getBoundingClientRect().height
  const wrappers = controls.map((e) => [e.parentElement!.getBoundingClientRect().height, e.getBoundingClientRect().height] as [number, number])
  const wrapperHeight = wrapper.getBoundingClientRect().height
  const buttonHeight = button.getBoundingClientRect().height

  // 🕰️ original reference: themed buttons are blocks; ordinary links are inline-flex; both inherit 30px
  const saved = controls.map((e) => e.getAttribute('style'))
  for (const e of controls) {
    e.style.setProperty('display', e.tagName === 'BUTTON' ? 'block' : 'inline-flex', 'important')
    e.style.setProperty('line-height', '30px', 'important')
  }
  const baseline = snapshot()
  const baselineTotal = terminal.getBoundingClientRect().height
  const baselineWrapper = wrapper.getBoundingClientRect().height
  controls.forEach((e, i) => {
    if (saved[i] === null) e.removeAttribute('style')
    else e.setAttribute('style', saved[i]!)
  })
  spacing.remove() // 🧹 restore the page
  const moved: string[] = []
  for (const [key, values] of current) {
    const original = baseline.get(key)
    if (!original || values.some((v, i) => Math.abs(v - original[i]) > 0.01)) {
      moved.push(key + ': ' + JSON.stringify(values) + ' vs original ' + JSON.stringify(original))
    }
  }
  return JSON.stringify({ total, wrapper: wrapperHeight, button: buttonHeight, baselineTotal, baselineWrapper, wrappers, moved, checked: current.size })
}

describe.skipIf(!chrome)('🎯 AbIconButton icon centring', () => {
  let dir = '' // 📂 temporary fixture directory
  let pages: Record<string, string> = {} // 📄 generated pages
  let browser: Browser // 🌐 shared browser
  const opened: Record<string, Page> = {} // 🗂️ one tab per theme, stylesheet order and pointer

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'ab-icon-centring-')) // 📂 create scratch space
    const fixture = await import('../scripts/build-icon-button-centring-fixture.mjs') as Record<string, (o: { src?: string; out: string }) => Promise<Record<string, string>>>
    const src = process.env.AB_ICON_CENTRING_SRC // 🕰️ optional alternative source
    pages = await fixture.buildIconButtonCentringFixture(src ? { src, out: dir } : { out: dir })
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

  // 🎯 both axes must be centred within half a pixel
  const centred = (m: Measure, name: string) => {
    expect(m.visible, name).toBe(true)
    expect(Math.abs(m.dx), name + ' horizontal offset ' + m.dx).toBeLessThanOrEqual(0.5)
    expect(Math.abs(m.dy), name + ' vertical offset ' + m.dy).toBeLessThanOrEqual(0.5)
  }

  // 🖱️ hover or keyboard-focus state through Chrome's own CSS engine
  const force = async (p: Page, id: string, state: string[]) => {
    const { root } = await p.send('DOM.getDocument') as { root: { nodeId: number } }
    const { nodeId } = await p.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#' + id + ' .icon-button' }) as { nodeId: number }
    await p.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: state })
  }

  // 🧭 links rendered by AbIconButton have no role; assigning the theme's role also exercises themed links
  const themeLinks = async (p: Page, enabled: boolean) => {
    await p.evaluate('document.querySelectorAll("a.AbIconButton").forEach((a) => { if (' + enabled + ') a.setAttribute("role", "icon-button"); else a.removeAttribute("role"); });')
  }

  for (const theme of ['light', 'dark']) for (const order of ['theme-first', 'theme-last']) {
    describe('🌗 ' + theme + ' · ' + order, () => {
      for (const kind of ['button', 'link']) {
        it('centres ' + kind + ' icons at 32, 36, 40 and 44px', async () => {
          const p = await page(theme, order)
          for (const size of [32, 36, 40, 44]) {
            const id = kind + '-' + size
            const m = await measure(p, id)
            expect(m.order).toEqual(order === 'theme-first' ? ['theme', 'components'] : ['components', 'theme'])
            expect(m.tag).toBe(kind === 'button' ? 'button' : 'a')
            centred(m, id)
            // 📏 the theme sizes buttons; links only receive its rules when they have the theme's role
            expect([m.width, m.height]).toEqual(kind === 'button' ? [size, size] : [40, 40])
            expect(m.padding).toBe('8px') // 📦 theme padding for buttons, component padding for links
            if (kind === 'link') {
              try {
                await themeLinks(p, true)
                const themed = await measure(p, id)
                expect([themed.width, themed.height]).toEqual([size, size]) // 📏 themed link at the requested size
                centred(themed, id + ' with role=icon-button')
              } finally {
                await themeLinks(p, false) // ↩️ restore the rendered link
              }
            }
          }
        }, 30_000)
      }

      for (const touch of [false, true]) {
        it('keeps box, colours and interactive styles; touch target ' + (touch ? 'on' : 'off'), async () => {
          const p = await page(theme, order, touch)
          for (const kind of ['button', 'link']) for (const size of [32, 36, 40, 44]) {
            const id = kind + '-' + size
            const m = await measure(p, id)
            expect(m.coarse).toBe(touch)
            expect([m.width, m.height]).toEqual(kind === 'button' ? [size, size] : [40, 40]) // 📏 unchanged box
            expect(m.padding).toBe('8px')
            expect(m.border).toBe('0px none')
            expect(m.radius).toBe('9999px')
            expect(m.background).toBe('rgba(0, 0, 0, 0) none') // 🪟 transparent at rest
            expect(m.opacity).toBe(kind === 'button' ? m.expected.inactiveOpacity : '1')
            if (kind === 'button') expect(m.color).toBe(m.expected.color)

            if (touch) {
              expect(m.hitWidth).toBeGreaterThanOrEqual(44) // 👆 invisible touch target
              expect(m.hitHeight).toBeGreaterThanOrEqual(44)
            } else {
              expect([m.hitWidth, m.hitHeight]).toEqual([0, 0]) // 🖱️ mouse has no extra hit layer
              try {
                await force(p, id, ['hover'])
                const h = await measure(p, id)
                expect(h.opacity).toBe(kind === 'button' ? h.expected.activeOpacity : '1') // 🖱️ theme hover opacity
                expect(h.background).not.toBe(m.background) // 🎨 component hover background
                await force(p, id, ['focus', 'focus-visible'])
                const f = await measure(p, id)
                expect(f.opacity).toBe(kind === 'button' ? f.expected.activeOpacity : '1')
                if (kind === 'button') {
                  expect(f.color).toBe(f.expected.focus) // ⌨️ theme focus colour
                  expect(f.outline).toBe('none') // ⌨️ theme focus outline
                }
              } finally {
                await force(p, id, []) // ↩️ clear states
              }
            }

            const disabled = await measure(p, id + '-disabled')
            expect(disabled.disabled).toBe(true) // 🚫 still disabled
            centred(disabled, id + '-disabled')
            if (kind === 'button') expect(disabled.opacity).toBe('0.5')
            const hidden = await measure(p, id + '-hidden')
            expect(hidden.visible, id + '-hidden').toBe(false) // 🙈 hidden stays hidden
          }
          const active = await measure(p, 'active')
          expect(active.opacity).toBe('1')
          expect(active.color).toBe(active.expected.active) // ✨ active colour still comes from the theme
        }, 30_000)
      }

      it('keeps loading spinners at their original size and the loading button disabled', async () => {
        const p = await page(theme, order)
        for (const size of [32, 36, 40, 44]) {
          const m = await measure(p, 'load-' + size)
          expect(m.spinner).toBe(true)
          expect(m.busy).toBe(true)
          expect(m.disabled).toBe(true)
          expect([m.iconWidth, m.iconHeight], 'spinner ' + size).toEqual([20, 20]) // 🔄 spinner keeps its original size
          if (size === 32) {
            // 📏 the 20px spinner overflows the 16px content box of a 32px button; the original offset was (2, 5)
            expect(m.dx).toBe(2)
            expect(m.dy).toBe(2)
          } else {
            centred(m, 'loading ' + size)
          }
        }
      }, 30_000)

      it('centres buttons, links and Material fallbacks on mouse and touch with wide text', async () => {
        for (const touch of [false, true]) {
          const p = await page(theme, order, touch, true)
          for (const role of [false, true]) {
            try {
              await themeLinks(p, role)
              for (const kind of ['button', 'link']) for (const size of [32, 36, 40, 44]) {
                const id = kind + '-' + size
                const m = await measure(p, id)
                expect(m.coarse).toBe(touch)
                centred(m, id + (role && kind === 'link' ? ' with role' : ''))
                if (kind === 'button' || role) {
                  expect(m.display, id).toBe('block') // 🧱 keep the theme's block-level outer display
                  expect([m.width, m.height]).toEqual([size, size])
                } else {
                  expect(m.display, id).toBe('inline-flex') // 🔗 ordinary links keep their original layout
                }
                const fallbackId = 'fallback-' + id
                centred(await measure(p, fallbackId), fallbackId)
                const selector = '#' + fallbackId + ' .icon-button'
                const lh = JSON.parse(await p.evaluate('(() => { const e = document.querySelector(' + JSON.stringify(selector) + '); const i = e.querySelector("[data-ab-icon-fallback=font]"); return JSON.stringify(i ? [getComputedStyle(e).lineHeight, parseFloat(getComputedStyle(i).lineHeight), parseFloat(getComputedStyle(i).fontSize)] : null); })()') as string) as [string, number, number] | null
                expect(lh, fallbackId).not.toBeNull()
                expect(lh![0]).toBe('0px') // 🎯 button itself has no text line box
                expect(lh![1]).toBe(lh![2]) // 🔤 fallback keeps its own line-height: 1
              }
            } finally {
              await themeLinks(p, false) // ↩️ restore ordinary links
            }
          }
        }
      }, 30_000)

      it('keeps the surrounding layout of install snippets, code blocks and inputs', async () => {
        for (const width of [768, 1280]) {
          const p = await browser.open(pathToFileURL(pages[theme + '-' + order]).href, { width, height: 1000, scale: 1, reducedMotion: true })
          try {
            await p.evaluate('document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(1)))))') // ⏳ fonts and CSS are ready
            for (const wide of [false, true]) {
              const layout = JSON.parse(await p.evaluate('(' + readLayout.toString() + ')(' + wide + ')') as string) as Layout
              const name = width + (wide ? ' wide text' : ' normal text')
              expect(layout.button, name + ' terminal button').toBe(48)
              expect(layout.wrapper, name + ' terminal wrapper').toBe(48) // 🧱 no extra 1px from an inline line box
              expect(layout.wrapper, name + ' terminal wrapper baseline').toBe(layout.baselineWrapper)
              expect(layout.total, name + ' terminal total').toBe(layout.baselineTotal) // 📦 original terminal height for these fonts (120px with Inter)
              expect(layout.wrappers.length).toBe(6)
              for (const [wrapper, button] of layout.wrappers) {
                expect(Math.abs(wrapper - button), name + ' extra wrapper height').toBeLessThanOrEqual(0.5)
              }
              expect(layout.checked).toBeGreaterThan(30)
              expect(layout.moved, name + ' surrounding elements').toEqual([]) // 🧱 nothing outside the icons moves
            }
          } finally {
            await p.close() // 🧹 close the separate viewport
          }
        }
      }, 30_000)

      it('keeps install snippet, code block and input icons in their existing positions', async () => {
        const p = await page(theme, order)
        for (const id of ['install-card', 'install-terminal', 'code', 'code-header', 'input']) {
          const count = await p.evaluate('document.querySelectorAll(' + JSON.stringify('#' + id + ' .icon-button') + ').length') as number
          expect(count, id).toBeGreaterThan(0) // 🔎 the component really rendered its controls
          for (let i = 0; i < count; i++) {
            const m = await measure(p, id, i)
            expect([m.width, m.height], id).toEqual([48, 48]) // 📏 default theme size at 1280px
            if (id === 'install-terminal') {
              expect(m.padding).toBe('4px 4px 6px') // 💻 terminal keeps its asymmetric padding
              expect(m.dy).toBeCloseTo(-1, 1) // 📐 its existing one-pixel offset is preserved
              expect(Math.abs(m.dx)).toBeLessThanOrEqual(0.5)
            } else {
              expect(m.padding).toBe('8px')
              centred(m, id)
            }
          }
        }
      }, 30_000)
    })
  }

  it('keeps existing consumer display override behaviour for buttons and links with and without the theme', async () => {
    for (const order of ['theme-first', 'theme-last', 'no-theme']) {
      const p = await page('light', order)
      const button = await measure(p, 'button-32-consumer')
      const link = await measure(p, 'link-32-consumer')
      expect(link.visible, order + ' link').toBe(false) // 🙈 a single consumer class can still hide an ordinary link
      if (order !== 'no-theme') {
        expect(button.visible, order + ' button').toBe(true) // 🔒 previously the theme's (0,1,1) rule already beat this consumer class
        expect(button.display).toBe('block') // 🧱 display still comes from the theme
      } else {
        expect(button.visible, 'no-theme consumer button').toBe(false) // 🙈 without the theme, the consumer class still hides the button
        expect(button.display).toBe('none')
      }
      // 🧩 a more specific consumer selector can still hide buttons, with or without the theme
      await p.evaluate('(() => { const s = document.createElement("style"); s.id = "strong-consumer"; s.textContent = ".case .consumer-hide.consumer-hide { display: none; }"; document.head.append(s); })()')
      try {
        expect((await measure(p, 'button-32-consumer')).visible, order + ' stronger consumer').toBe(false)
      } finally {
        await p.evaluate('document.getElementById("strong-consumer")?.remove()') // 🧹 remove only this test style
      }
    }
  }, 30_000)
})
