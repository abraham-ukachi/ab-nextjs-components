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
* @name: Icon Specificity, Real Chrome (0.8.6)
* @file: __tests__/icon-specificity-0.8.6.visual.test.ts
* @type: Vitest (node) — headless Chrome over CDP at 390px, coarse pointer, theme loaded before AND after the components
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
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// 🔣 0.8.6: the theme's `button.icon-button .icon { width/height: 100% }` is (0,2,1). The 0.8.5 Copy glyph rule
//    `button.copy .icon` was also (0,2,1), so it only won when the components' CSS loaded AFTER the theme. An app
//    that loads the theme last stretched the glyph to the 44×44 coarse button. These pages load the real theme in
//    BOTH orders, at 390px with a coarse pointer, and measure the rendered icon box of every touch button.

// 🔎 find a Chrome / Chromium (AB_CHROME_BIN wins); no browser → the suite SKIPS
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

interface Page { send: (m: string, p?: object) => Promise<unknown>; evaluate: (e: string) => Promise<unknown>; close: () => Promise<void> }
interface Browser { open: (url: string, o?: { width?: number; height?: number; reducedMotion?: boolean }) => Promise<Page>; close: () => Promise<void> }

// 📏 one button: its box, its icon box (the .AbIcon span), and whether the icon carries the theme's global `.icon`
interface Btn { label: string; cls: string; part: string; btn: [number, number]; icon: [number, number] | null; isIcon: boolean }
const PROBE = `(() => { const out = []; for (const btn of document.querySelectorAll('button, [role="tab"]')) { const r = btn.getBoundingClientRect(); if (!r.width) continue; const ic = btn.querySelector('.AbIcon'); const ir = ic && ic.getBoundingClientRect(); out.push({ label: (btn.getAttribute('aria-label') || btn.textContent.trim()).slice(0, 24), cls: btn.className, part: btn.getAttribute('data-ab-part') || '', btn: [+r.width.toFixed(1), +r.height.toFixed(1)], icon: ir ? [+ir.width.toFixed(1), +ir.height.toFixed(1)] : null, isIcon: ic ? ic.classList.contains('icon') : false }) } return JSON.stringify({ coarse: matchMedia('(any-pointer: coarse)').matches, order: [...document.styleSheets].map((s) => (s.href || '').split('/').pop()).filter((h) => h === 'index.css' || h === 'icon-fixture.css'), out }) })()`

// 📋 the audited buttons: [case, label matcher, expected button box, expected icon box]
const AUDIT: [string, (b: Btn) => boolean, [number, number] | null, [number, number]][] = [
  ['install', (b) => b.label === 'Copy command', [44, 44], [20, 20]], // 📋 terminal Copy
  ['install-card', (b) => b.label === 'Copy command', [44, 44], [20, 20]], // 📋 card Copy
  ['iconbutton-coarse', (b) => b.cls.includes('AbIconButton'), [40, 40], [24, 24]], // 🔘 AbIconButton
  ['header-sidebar', (b) => b.part === 'collapse', [40, 40], [20, 20]], // 🚪 sidebar collapse toggle
  ['header-sidebar', (b) => b.cls.includes('abAppBarMoreButton'), [40, 40], [24, 24]], // ⋯ app bar More
  ['drawer-close', (b) => b.part === 'drawer-close', [44, 44], [20, 20]], // ✖️ side drawer close
  ['drawer-close-settings', (b) => b.part === 'drawer-close', [44, 44], [20, 20]], // ✖️ settings close
  ['drawer-sheet-close', (b) => b.part === 'drawer-close', [44, 44], [20, 20]], // ✖️ search sheet close
  ['drawer-sheet-close', (b) => b.cls.includes('iconSm'), [44, 44], [20, 20]], // 🧹 search clear
  ['drawer-bottom-close', (b) => b.part === 'drawer-close', [44, 44], [20, 20]], // ✖️ bottom drawer close
  ['nav-drawer', (b) => b.part === 'drawer-close', [44, 44], [20, 20]], // ✖️ nav drawer close
  ['code-input', (b) => b.label === 'Copy code', [40, 40], [24, 24]], // 📋 code block copy
  ['code-input', (b) => /password/i.test(b.label), [40, 40], [24, 24]], // 👁️ password toggle
]

describe.skipIf(!chrome)('🔣 0.8.6: icon boxes hold their size whichever stylesheet loads last (390px, coarse)', () => {
  let dir = '' // 📂
  let pages: Record<string, string> = {} // 📄
  let browser: Browser // 🌐
  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'ab-icon-fixture-'))
    const { buildIconFixture } = await import('../scripts/build-icon-fixture.mjs') as { buildIconFixture: (o: { out: string }) => Promise<Record<string, string>> } // 🏗️
    pages = await buildIconFixture({ out: dir })
    const { launchChrome } = await import('../scripts/cdp-chrome.mjs') as { launchChrome: (bin: string) => Promise<Browser> } // 🚀
    browser = await launchChrome(chrome as string)
  }, 90_000)
  afterAll(async () => { await browser?.close(); if (dir) rmSync(dir, { recursive: true, force: true }) }) // 🧹

  // 📱 open a page at 390px, turn on touch emulation (→ any-pointer: coarse) and let the media change settle
  const load = async (key: string): Promise<{ coarse: boolean; order: string[]; out: Btn[] }> => {
    const p = await browser.open(pathToFileURL(pages[key]).href, { width: 390, height: 844, reducedMotion: true })
    await p.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }) // 👆
    await new Promise((r) => setTimeout(r, 900)) // ⏳ media changes apply late
    const r = JSON.parse(await p.evaluate(PROBE) as string)
    await p.close()
    return r
  }

  it('the dev theme really carries `button.icon-button .icon { width: 100%; height: 100% }`', () => {
    const theme = readFileSync(join(__dirname, '..', 'node_modules/ab-nextjs-theme/css/styles.css'), 'utf8') // 🎨
    expect(theme).toMatch(/button\.icon-button \.icon[^{]*\{[^}]*width:\s*100%;[^}]*height:\s*100%/) // 🎯
  })

  for (const theme of ['light', 'dark'] as const) for (const order of ['theme-first', 'theme-last'] as const) {
    describe(`🌗 ${theme} · 🔀 ${order}`, () => {
      it('runs at 390px with a coarse pointer, in the requested load order', async () => {
        const r = await load(`install-${theme}-${order}`)
        expect(r.coarse).toBe(true) // 👆
        expect(r.order).toEqual(order === 'theme-last' ? ['icon-fixture.css', 'index.css'] : ['index.css', 'icon-fixture.css']) // 🔀
      }, 30_000)

      for (const [cse, match, btnBox, iconBox] of AUDIT) {
        it(`${cse}: the icon box is ${iconBox[0]}×${iconBox[1]}${btnBox ? ` in a ${btnBox[0]}×${btnBox[1]} button` : ''}`, async () => {
          const r = await load(`${cse}-${theme}-${order}`)
          const hits = r.out.filter(match)
          expect(hits.length, `${cse}: button found`).toBeGreaterThan(0) // 🔎
          for (const h of hits) {
            if (btnBox) expect(h.btn, `${cse} ${h.label} button`).toEqual(btnBox) // 📦
            expect(h.icon, `${cse} ${h.label} icon`).toEqual(iconBox) // 🔣
          }
        }, 30_000)
      }

      it('install tabs are text-only ≥ 44px targets (no icon to stretch)', async () => {
        const r = await load(`install-${theme}-${order}`)
        const tabs = r.out.filter((b) => !b.cls.includes('copy') && b.cls.includes('tab'))
        expect(tabs.length).toBe(4) // 🗂️
        for (const t of tabs) { expect(t.btn[1]).toBe(44); expect(t.icon).toBeNull() } // 👆
      }, 30_000)
    })
  }
})
