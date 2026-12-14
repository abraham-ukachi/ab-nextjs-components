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
* @name: Collapsible Nav Groups, Real Chrome (0.8.4)
* @file: __tests__/nav-groups-0.8.4.visual.test.ts
* @type: Vitest (node) — headless Chrome over CDP: dimensions, states, keyboard, light + dark
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 🧪 vitest (node environment: the browser is a real Chrome)
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
// 📁 fs / os / path / process helpers
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// 🗂️ 0.8.4: happy-dom has no layout, no :focus-visible and no real keyboard, so THIS file drives a real headless
//    Chrome over the DevTools protocol (scripts/cdp-chrome.mjs) against scripts/build-nav-fixture.mjs: the CLIENT
//    AbSidebar / AbNavDrawer, with the installed ab-nextjs-theme linked, in light AND dark. It checks the
//    designer's pixels, the one-tinted-row rule, and that Enter / Space / Tab behave like a person expects.
//
// 🔎 find a Chrome / Chromium (AB_CHROME_BIN wins); no browser → the suite SKIPS (it never silently passes a lie)
const findChrome = (): string | undefined => {
  const names = [process.env.AB_CHROME_BIN, process.env.CHROME_BIN, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'] // 🧭
  for (const name of names) {
    if (!name) continue // 🤷
    const found = existsSync(name) ? name : spawnSync('which', [name], { encoding: 'utf8' }).stdout.trim() // ✅
    if (found) return found // 🎯
  }
  return undefined
}
const chrome = findChrome()

// 📏 what the page probe reports (scripts/build-nav-fixture.mjs)
interface Box { x: number; y: number; w: number; h: number; fontSize: number; fontWeight: number; color: string; background: string; gap: string; radius: string; padL: number; marginL: number; border: string; transform: string; transition: string; outline: string; outlineOffset: string; family: string }
interface Report {
  row: (Box & { expanded: string; controls: string; tag: string; containsActive: string; focusVisible: boolean }) | null
  glyph: Box | null; chevron: Box | null; meta: Box | null
  tree: (Box & { hidden: boolean; id: string }) | null
  leaves: (Box & { text: string; current: string | null; glyph: Box | null })[]
  current: string[]; tinted: string[]; dark: boolean
  flat: { text: string; color: string; current: string | null }[]
  focus: (Box & { text: string; tag: string; focusVisible: boolean }) | null
}
interface Page { report: () => Promise<Report>; press: (k: 'Enter' | 'Space' | 'Tab' | 'ShiftTab') => Promise<void>; evaluate: (e: string) => Promise<unknown>; send: (m: string, p?: object) => Promise<unknown>; screenshot: (f: string) => Promise<string>; close: () => Promise<void> }
interface Browser { open: (url: string, o?: { width?: number; height?: number; scale?: number; reducedMotion?: boolean }) => Promise<Page>; close: () => Promise<void> }

// 🎨 the designer's colours, per theme (computed-style form). 🧑‍🎨 review: `link` is the theme's
//    --ab-color-accent-text (#88603D light, #D8B085 dark), and a resting child takes the flat-row colour
//    (muted in the compact sidebar, the text colour in the drawer).
const SPEC = {
  light: { text: 'rgb(33, 26, 22)', muted: 'rgb(107, 91, 80)', link: 'rgb(136, 96, 61)', tint: 'rgb(247, 237, 228)', hover: 'rgba(92, 64, 48, 0.06)', div: 'rgba(92, 64, 48, 0.11)' },
  dark: { text: 'rgb(244, 236, 229)', muted: 'rgb(181, 165, 151)', link: 'rgb(216, 176, 133)', tint: 'rgb(58, 42, 28)', hover: 'rgba(255, 232, 210, 0.05)', div: 'rgba(255, 232, 210, 0.08)' },
} as const
const CLEAR = 'rgba(0, 0, 0, 0)' // 🫥 no fill

describe.skipIf(!chrome)('🗂️ collapsible nav groups in real Chrome, theme loaded (0.8.4)', () => {
  let dir = '' // 📂 scratch
  let pages: Record<string, string> = {} // 📄 `${case}-${theme}` → html
  let browser: Browser // 🌐
  const open = (key: string, o?: Parameters<Browser['open']>[1]) => browser.open(pathToFileURL(pages[key]).href, { width: 320, height: 460, ...o }) // 📄
  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'ab-nav-fixture-'))
    const { buildNavFixture } = await import('../scripts/build-nav-fixture.mjs') as { buildNavFixture: (o: { out: string }) => Promise<Record<string, string>> } // 🏗️
    pages = await buildNavFixture({ out: dir })
    const { launchChrome } = await import('../scripts/cdp-chrome.mjs') as { launchChrome: (bin: string) => Promise<Browser> } // 🚀
    browser = await launchChrome(chrome as string)
  }, 90_000)
  afterAll(async () => { await browser?.close(); if (dir) rmSync(dir, { recursive: true, force: true }) }) // 🧹

  for (const theme of ['light', 'dark'] as const) {
    const c = SPEC[theme] // 🎨
    describe(`🌗 ${theme}`, () => {
      it('the theme is really loaded (the dark class and token colours apply)', async () => {
        const p = await open(`sidebar-expanded-${theme}`)
        const r = await p.report(); await p.close()
        expect(r.dark).toBe(theme === 'dark') // 🌗
        expect(r.row?.color).toBe(c.text) // 🎨 --ab-color-text resolved
      }, 30_000)

      it('expanded with an active child: parent row 34px / 10px / 8px / 10px gap, Inter 14px, bold, NO fill', async () => {
        const p = await open(`sidebar-expanded-${theme}`)
        const r = await p.report(); await p.close()
        const row = r.row as NonNullable<Report['row']>
        expect(row.tag).toBe('BUTTON') // 🔘
        expect(row.expanded).toBe('true') // 📂 auto-expanded
        expect(row.controls).toBe(r.tree?.id) // 🎯 aria-controls
        expect([row.h, row.padL, row.radius, row.gap, row.fontSize]).toEqual([34, 10, '8px', '10px', 14]) // 📏
        expect(row.family.toLowerCase()).toContain('inter') // 🔤
        expect(row.fontWeight).toBe(650) // 💪
        expect(row.background).toBe(CLEAR) // 🚫 no fill
        expect(r.glyph?.w).toBe(18); expect(r.glyph?.color).toBe(c.muted) // 🔣 18px muted
        expect(r.meta?.fontSize).toBe(11.5); expect(r.meta?.fontWeight).toBe(500); expect(r.meta?.color).toBe(c.muted) // 🏷️
        expect(r.meta?.family).toContain('Roboto Mono') // 🔤
        expect(r.chevron?.w).toBe(16); expect(r.chevron?.color).toBe(c.muted) // 🔽 16px muted
        expect(r.chevron?.transform).toBe('none') // 0deg open
        expect(Math.round((r.chevron as Box).x - ((r.meta as Box).x + (r.meta as Box).w))).toBe(4) // 📏 4px after the meta
      }, 30_000)

      it('subtree + child rows: 19px indent, 8px pad, 1px divider; rows 32px / 13.5px / 8px gap; ONE tinted row', async () => {
        const p = await open(`sidebar-expanded-${theme}`)
        const r = await p.report(); await p.close()
        const tree = r.tree as NonNullable<Report['tree']>
        expect([tree.marginL, tree.padL, tree.border]).toEqual([19, 8, `1px solid ${c.div}`]) // 🌿
        expect(tree.hidden).toBe(false) // 👀
        for (const leaf of r.leaves) {
          expect([leaf.h, leaf.padL, leaf.radius, leaf.gap, leaf.fontSize], leaf.text).toEqual([32, 10, '8px', '8px', 13.5]) // 📏
          expect(leaf.glyph?.w, leaf.text).toBe(16) // 🔣
        }
        const [overview, all] = r.leaves
        expect([overview.background, overview.color, overview.fontWeight, overview.glyph?.color]).toEqual([CLEAR, c.muted, 400, c.muted]) // 🙂 muted, like the flat rows
        const flat = r.flat.filter((f) => !f.current && /^(Fonts|Home)/.test(f.text)) // 🧭 the resting flat rows
        expect(flat.length).toBeGreaterThan(0) // 🔎
        for (const f of flat) expect(overview.color, `Overview vs ${f.text}`).toBe(f.color) // 🍃 same colour
        expect([all.background, all.color, all.fontWeight, all.glyph?.color, all.current]).toEqual([c.tint, c.link, 650, c.link, 'page']) // 🎯
        expect(r.current).toEqual(['All icons']) // ☝️ one aria-current
        expect(r.tinted).toEqual(['All icons']) // ☝️ one tinted row on the whole nav
      }, 30_000)

      it('collapsed by default when the group does not hold the page: chevron at -90deg, subtree hidden; a top-level active row keeps its tint', async () => {
        const p = await open(`sidebar-collapsed-${theme}`)
        const r = await p.report(); await p.close()
        expect(r.row?.expanded).toBe('false') // 📁
        expect(r.row?.fontWeight).toBe(400) // 🙂 not bold
        expect(r.chevron?.transform).toBe('matrix(0, -1, 1, 0, 0, 0)') // ↪️ rotate(-90deg)
        expect(r.tree?.hidden).toBe(true) // 🙈
        expect(r.leaves.every((l) => l.h === 0)).toBe(true) // 🫥 display: none
        expect(r.current).toHaveLength(1); expect(r.current[0]).toMatch(/^Theme/) // 🎯
        expect(r.tinted).toEqual(r.current) // ☝️
      }, 30_000)

      it('keyboard: Tab reaches the row, Enter collapses, Tab then skips the hidden children, Space re-opens', async () => {
        const p = await open(`sidebar-expanded-${theme}`)
        const order: string[] = []
        for (let i = 0; i < 6; i++) { await p.press('Tab'); order.push(((await p.report()).focus as NonNullable<Report['focus']>).text) } // ⌨️
        expect(order.slice(0, 5).map((t) => t.replace(/\s?v0\.\d\.x$/, ''))).toEqual(['Home', 'Fonts', 'Icons', 'Overview', 'All icons']) // 📂 children are in the order
        await p.press('ShiftTab'); await p.press('ShiftTab'); await p.press('ShiftTab') // ⬅️ back to the row
        let r = await p.report()
        expect(r.focus?.tag).toBe('BUTTON') // 🔘
        await p.press('Enter') // ⏎
        r = await p.report()
        expect(r.row?.expanded).toBe('false'); expect(r.tree?.hidden).toBe(true) // 📁
        await p.press('Tab') // ⌨️ skips Overview + All icons
        r = await p.report()
        expect(r.focus?.text).toMatch(/^Theme/) // ⏭️
        await p.press('ShiftTab') // ⬅️ back on the row
        await p.press('Space') // ␣
        r = await p.report(); await p.close()
        expect(r.row?.expanded).toBe('true'); expect(r.tree?.hidden).toBe(false) // 📂
      }, 30_000)

      it('focus-visible on the parent row: a 2px ring in the link colour, 2px offset', async () => {
        const p = await open(`sidebar-expanded-${theme}`)
        for (let i = 0; i < 3; i++) await p.press('Tab') // ⌨️ Home → Fonts → Icons
        const r = await p.report(); await p.close()
        expect(r.focus?.tag).toBe('BUTTON') // 🔘
        expect(r.row?.focusVisible).toBe(true) // ♿
        expect(r.row?.outline).toBe(`solid 2px ${c.link}`) // 💍
        expect(r.row?.outlineOffset).toBe('2px') // 📏
      }, 30_000)

      it('hover tints a row with the spec hover colour', async () => {
        const p = await open(`sidebar-expanded-${theme}`)
        const r0 = await p.report()
        const ov = r0.leaves[0] // 🎯 Overview (not active)
        await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: ov.x + 20, y: ov.y + ov.h / 2 }) // 🖱️
        const bg = await p.evaluate("getComputedStyle(document.querySelector('[data-ab-part=\"group-children\"] a')).backgroundColor"); await p.close()
        expect(bg).toBe(c.hover) // 🖱️
      }, 30_000)

      it('motion: the chevron turns in 150ms, and not at all under prefers-reduced-motion', async () => {
        const moving = await open(`sidebar-expanded-${theme}`)
        expect((await moving.report()).chevron?.transition).toBe('transform 0.15s'); await moving.close() // 🐢
        const still = await open(`sidebar-expanded-${theme}`, { reducedMotion: true })
        expect((await still.report()).chevron?.transition).toBe('all 0s'); await still.close() // 🧘
      }, 30_000)

      it('two rows sharing an href: only ONE is the page and only one is tinted', async () => {
        const p = await open(`sidebar-dupes-${theme}`)
        const r = await p.report(); await p.close()
        expect(r.current).toEqual(['Overview']) // 🥇 the first in document order
        expect(r.tinted).toEqual(['Overview']) // ☝️
      }, 30_000)

      it('drawer at 390px: same structure, 44px rows, 15px parent and 14.5px children, one tinted row', async () => {
        const p = await open(`drawer-${theme}`, { width: 390, height: 760, reducedMotion: true })
        const r = await p.report(); await p.close()
        expect([r.row?.h, r.row?.fontSize, r.row?.fontWeight, r.row?.background, r.row?.expanded]).toEqual([44, 15, 650, CLEAR, 'true']) // 📱
        for (const leaf of r.leaves) expect([leaf.h, leaf.fontSize], leaf.text).toEqual([44, 14.5]) // 📏
        expect(r.tree?.border).toBe(`1px solid ${c.div}`) // 🌿
        expect(r.current).toEqual(['All icons']); expect(r.tinted).toEqual(['All icons']) // ☝️
        const [overview, all] = r.leaves
        const flat = r.flat.filter((f) => !f.current && /^(Fonts|Home|Theme)/.test(f.text)) // 🧭
        expect(flat.length).toBeGreaterThan(0) // 🔎
        for (const f of flat) expect(overview.color, `Overview vs ${f.text}`).toBe(f.color) // 🍃 same colour as the drawer's flat rows
        expect([all.color, all.glyph?.color]).toEqual([c.link, c.link]) // 🔗 the accent-text token
      }, 30_000)

      it('takes a real screenshot (PNG, not blank)', async () => {
        const p = await open(`sidebar-expanded-${theme}`)
        const png = await p.screenshot(join(dir, `sidebar-${theme}.png`)); await p.close() // 📸
        expect(readFileSync(png).subarray(1, 4).toString('latin1')).toBe('PNG') // 🔎
        expect(statSync(png).size).toBeGreaterThan(5000) // 🎨 something was painted
      }, 30_000)
    })
  }
})
