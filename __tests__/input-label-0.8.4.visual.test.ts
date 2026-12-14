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
* @name: AbInput Label, Real Chrome (0.8.4)
* @file: __tests__/input-label-0.8.4.visual.test.ts
* @type: Vitest (node) — headless Chrome over CDP, full theme loaded: label opacity, type, gap, hidden label's name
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

// 👀 0.8.4: the theme's typography.css fades EVERY <label> (`opacity: var(--opacity-text-inactive)`, 0.68 light /
//    0.54 dark) and capitalises it. This loads the fixture's `input` page (the installed ab-nextjs-theme linked
//    whole, real variables) in headless Chrome and checks the label is solid, in the designer's type, and that the
//    `hideLabel` variant is invisible yet still names its input in Chrome's own accessibility tree.
//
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

// 📏 one label, as the page probe reports it
interface Label { text: string; x: number; y: number; w: number; h: number; fontSize: number; fontWeight: number; color: string; opacity: string; lineHeight: string; textTransform: string; letterSpacing: string; position: string; clip: string; family: string; nextY: number; htmlFor: string; field: { labels: string[] } | null }
interface Page { report: () => Promise<{ labels: Label[]; dark: boolean }>; send: (m: string, p?: object) => Promise<unknown>; evaluate: (e: string) => Promise<unknown>; screenshot: (f: string) => Promise<string>; close: () => Promise<void> }
interface Browser { open: (url: string, o?: { width?: number; height?: number }) => Promise<Page>; close: () => Promise<void> }

// 🎨 the spec's muted, per theme
const MUTED = { light: 'rgb(107, 91, 80)', dark: 'rgb(181, 165, 151)' } as const

describe.skipIf(!chrome)('👀 AbInput label in real Chrome, theme loaded (0.8.4)', () => {
  let dir = '' // 📂
  let pages: Record<string, string> = {} // 📄
  let browser: Browser // 🌐
  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'ab-input-fixture-'))
    const { buildNavFixture } = await import('../scripts/build-nav-fixture.mjs') as { buildNavFixture: (o: { out: string }) => Promise<Record<string, string>> } // 🏗️
    pages = await buildNavFixture({ out: dir })
    const { launchChrome } = await import('../scripts/cdp-chrome.mjs') as { launchChrome: (bin: string) => Promise<Browser> } // 🚀
    browser = await launchChrome(chrome as string)
  }, 90_000)
  afterAll(async () => { await browser?.close(); if (dir) rmSync(dir, { recursive: true, force: true }) }) // 🧹

  for (const theme of ['light', 'dark'] as const) {
    describe(`🌗 ${theme}`, () => {
      it('the theme fades a plain <label> here (control: the rule is really loaded)', async () => {
        const p = await browser.open(pathToFileURL(pages[`input-${theme}`]).href, { width: 380, height: 240 })
        const o = await p.evaluate("(() => { const l = document.createElement('label'); document.body.append(l); return getComputedStyle(l).opacity })()"); await p.close()
        expect(o).toBe(theme === 'dark' ? '0.54' : '0.68') // 🌫️
      }, 30_000)

      it('visible label: opacity 1, Inter 600 13px / 1.4, solid muted, sentence case, 6px above the field', async () => {
        const p = await browser.open(pathToFileURL(pages[`input-${theme}`]).href, { width: 380, height: 240 })
        const { labels, dark } = await p.report(); await p.close()
        expect(dark).toBe(theme === 'dark') // 🌗
        const l = labels[0]
        expect(l.text).toBe('Email address') // 🏷️ as written (no capitalize)
        expect(l.opacity).toBe('1') // 👀
        expect([l.fontSize, l.fontWeight, l.lineHeight, l.textTransform, l.letterSpacing]).toEqual([13, 600, '18.2px', 'none', 'normal']) // 🔤
        expect(l.family.toLowerCase()).toContain('inter') // 🔤
        expect(l.color).toBe(MUTED[theme]) // 🎨
        expect(l.position).toBe('static') // 📌 in flow, no float
        expect(Math.round(l.nextY - (l.y + l.h))).toBe(6) // 📏 6px gap to the field row
      }, 30_000)

      it('hideLabel: 1×1 clipped, yet Chrome names the input by it', async () => {
        const p = await browser.open(pathToFileURL(pages[`input-${theme}`]).href, { width: 380, height: 240 })
        const { labels } = await p.report()
        const h = labels[1]
        expect(h.text).toBe('Search icons') // 🏷️
        expect([h.w, h.h, h.position, h.clip]).toEqual([1, 1, 'absolute', 'inset(50%)']) // 🙈
        expect(h.field?.labels).toEqual(['Search icons']) // 🔗 input.labels
        await p.send('Accessibility.enable')
        const { nodes } = await p.send('Accessibility.getFullAXTree') as { nodes: { role?: { value: string }; name?: { value: string } }[] }
        await p.close()
        const names = nodes.filter((n) => ['textbox', 'searchbox'].includes(n.role?.value ?? '')).map((n) => n.name?.value) // ♿
        expect(names).toEqual(['Email address', 'Search icons']) // ✅ both fields keep their names
      }, 30_000)

      it('takes a real screenshot (PNG, not blank)', async () => {
        const p = await browser.open(pathToFileURL(pages[`input-${theme}`]).href, { width: 380, height: 240 })
        const png = await p.screenshot(join(dir, `input-${theme}.png`)); await p.close() // 📸
        expect(readFileSync(png).subarray(1, 4).toString('latin1')).toBe('PNG') // 🔎
        expect(statSync(png).size).toBeGreaterThan(3000) // 🎨
      }, 30_000)
    })
  }
})
