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
* @name: Label position: real-browser layout tests (0.8.3)
* @file: __tests__/label-position-0.8.3.visual.test.ts
* @type: Vitest (headless Chrome)
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 🧪 vitest
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
// 📁 fs / os / path / process helpers
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// 🏷️ 0.8.3: happy-dom has no layout, so THIS file asks a real browser. It builds scripts/build-label-fixture.mjs
//    (the components, SSR, plus the installed ab-nextjs-theme's css/styles.css) and loads each page in headless
//    Chrome, where a probe reports where every <label> really is. The theme's `label { position: absolute }`
//    must NOT move AbSlider's or AbInput's label out of the flow anymore.
//
// 🔎 find a Chrome / Chromium (AB_CHROME_BIN wins); no browser → the suite SKIPS (it never silently passes a lie)
const findChrome = (): string | undefined => {
  const names = [process.env.AB_CHROME_BIN, process.env.CHROME_BIN, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'] // 🧭
  for (const name of names) {
    if (!name) continue // 🤷
    // ✅ an explicit path, or a name `which` can resolve
    const found = existsSync(name) ? name : spawnSync('which', [name], { encoding: 'utf8' }).stdout.trim()
    if (found) return found // 🎯
  }
  return undefined
}
const chrome = findChrome()

// 📏 what the in-page probe reports for one <label>
interface LabelRow { text: string; position: string; left: string; top: string; transform: string; pointerEvents: string; overlapsTitle: boolean; overlapsControl: boolean; aboveControl: boolean; x: number; y: number }
interface IconAlign { inputCenterY: number; iconCenterY: number; deltaY: number; fieldMarginBottom: string; rowPaddingBottom: string }
interface Report { card: { x: number; y: number }; title: { top: number; bottom: number }; rows: LabelRow[]; icon: IconAlign | null }

// 🌐 headless Chrome flags shared by the DOM dump and the screenshot
const flags = ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars']
// 📏 load a page, wait for `load`, and read the probe's report out of the dumped DOM
const measure = (file: string): Report => {
  const dom = spawnSync(chrome as string, [...flags, '--virtual-time-budget=2000', '--dump-dom', pathToFileURL(file).href], { encoding: 'utf8', timeout: 30_000 }).stdout
  const json = dom.match(/<pre id="ab-label-report"[^>]*>([^<]*)<\/pre>/)?.[1] // 🔎
  expect(json, 'the probe wrote a report').toBeTruthy()
  return JSON.parse((json as string).replace(/&quot;/g, '"').replace(/&amp;/g, '&')) as Report
}

describe.skipIf(!chrome)('🏷️ AbSlider + AbInput labels, with the theme css loaded, in real Chrome', () => {
  // 📂 scratch folder + the built pages (themed, and a copy without the theme for the icon check)
  let dir = ''
  let pages: Record<'slider' | 'input' | 'control' | 'both', string>
  let unthemed: typeof pages
  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'ab-label-fixture-')) // 📂
    const { buildLabelFixture } = await import('../scripts/build-label-fixture.mjs') as { buildLabelFixture: (o: { out: string; theme?: boolean }) => Promise<typeof pages> } // 🏗️
    pages = await buildLabelFixture({ out: join(dir, 'themed'), theme: true }) // 📄 + theme css
    unthemed = await buildLabelFixture({ out: join(dir, 'unthemed'), theme: false }) // 📄 components only
  }, 60_000)
  afterAll(() => { if (dir) rmSync(dir, { recursive: true, force: true }) }) // 🧹

  it('control: a plain <label> IS thrown to the card corner by the theme (so the probe can see a leak)', () => {
    const [label] = measure(pages.control).rows
    expect(label.position).toBe('absolute') // 🛰️ the theme rule is really loaded
    expect(label.left).toBe('0px') // ⬅️
    expect(label.top).toBe('0px') // ⬆️
    expect(label.overlapsTitle).toBe(true) // 💥 it lands on the heading, like the bug report
  }, 40_000)

  it('AbSlider: the "Weight" label sits in the head row, under the title, above the range', () => {
    const report = measure(pages.slider)
    const [label] = report.rows
    expect(label.text).toBe('Weight') // 🏷️
    expect(label.position).toBe('static') // 📌 in flow
    expect(label.left).toBe('auto') // 🧹
    expect(label.top).toBe('auto') // 🧹
    expect(label.pointerEvents).toBe('auto') // 👆 a click on it focuses the range
    expect(label.overlapsTitle).toBe(false) // 🚫 not above the page title
    expect(label.y).toBeGreaterThan(report.title.bottom - 1) // ⬇️ below the heading
    expect(label.aboveControl).toBe(true) // 🎚️ and above the range
  }, 40_000)

  it('AbInput: the "Email" label stacks above the field and does not cover the placeholder', () => {
    const report = measure(pages.input)
    const [label] = report.rows
    expect(label.text).toBe('Email') // 🏷️
    expect(label.position).toBe('static') // 📌 in flow
    expect(label.left).toBe('auto') // 🧹
    expect(label.top).toBe('auto') // 🧹
    expect(label.transform).toBe('none') // 🧹 no theme lift
    expect(label.pointerEvents).toBe('auto') // 👆 a click on it focuses the input
    expect(label.overlapsTitle).toBe(false) // 🚫
    expect(label.overlapsControl).toBe(false) // 🚫 not on the placeholder
    expect(label.aboveControl).toBe(true) // ⌨️
  }, 40_000)

  it('both together: no label overlaps the title or its control, and none escapes the card', () => {
    const { rows, card } = measure(pages.both)
    expect(rows).toHaveLength(2) // 🏷️🏷️
    for (const row of rows) {
      expect(row.position, row.text).toBe('static') // 📌
      expect(row.overlapsTitle, row.text).toBe(false) // 🚫
      expect(row.overlapsControl, row.text).toBe(false) // 🚫
      expect(row.x, row.text).toBeGreaterThan(card.x) // ➡️ inside the card, not at its very corner
      expect(row.y, row.text).toBeGreaterThan(card.y) // ⬇️
    }
  }, 40_000)

  it("AbInput's leading icon is centred on the field, with and without the theme (within 1px)", () => {
    for (const [name, file] of [['with the theme', pages.input], ['without the theme', unthemed.input]] as const) {
      const { icon } = measure(file) // 📏
      expect(icon, name).toBeTruthy() // 🔣 the fixture renders a leading icon
      expect(Math.abs((icon as IconAlign).deltaY), `${name} deltaY=${(icon as IconAlign).deltaY}`).toBeLessThanOrEqual(1) // 🎯
    }
  }, 40_000)

  it('takes a real screenshot of each case (PNG, not blank)', () => {
    for (const name of ['slider', 'input'] as const) {
      const png = join(dir, `${name}.png`) // 📸
      spawnSync(chrome as string, [...flags, '--window-size=440,300', `--screenshot=${png}`, pathToFileURL(pages[name]).href], { timeout: 30_000 })
      expect(existsSync(png), name).toBe(true) // 🖼️ written
      expect(readFileSync(png).subarray(1, 4).toString('latin1'), name).toBe('PNG') // 🔎 a real PNG
      expect(statSync(png).size, name).toBeGreaterThan(3000) // 🎨 something was painted
    }
  }, 60_000)
})
