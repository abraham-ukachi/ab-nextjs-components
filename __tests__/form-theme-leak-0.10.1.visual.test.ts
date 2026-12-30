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
* @name: Form theme leaks: real-browser computed-style tests (0.10.1)
* @file: __tests__/form-theme-leak-0.10.1.visual.test.ts
* @type: Vitest (node) — headless Chrome, real ab-nextjs-theme CSS, theme before AND after the components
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

// 🛡️ 0.10.1: happy-dom has no cascade layers and no layout, so THIS file asks headless Chrome. It builds
//    scripts/build-form-theme-fixture.mjs (register-style form, SSR, plus the installed theme's REAL CSS in
//    both load orders) and asserts the computed styles of AbTextField, AbCheckbox and AbButton match the
//    G13 spec instead of the theme's global element rules.

// 🔎 find a Chrome / Chromium (AB_CHROME_BIN wins); no browser → the suite SKIPS
const findChrome = (): string | undefined => {
  const names = [process.env.AB_CHROME_BIN, process.env.CHROME_BIN, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']
  for (const name of names) {
    if (!name) continue
    const found = existsSync(name) ? name : spawnSync('which', [name], { encoding: 'utf8' }).stdout.trim()
    if (found) return found
  }
  return undefined
}
const chrome = findChrome()

// 📏 the computed properties under test
interface Style { fontSize: string; lineHeight: string; letterSpacing: string; textTransform: string; opacity: string; whiteSpace: string; overflow: string; width: string; fontWeight: string; userSelect: string; left: number; right: number; top: number; bottom: number; h: number }
interface Field { case: string; type: string; label: Style; labelText: Style; input: Style; placeholder: Style; message: Style | null; shellLeft: number }
interface Check { case: string; row: Style; label: Style | null; boxLeft: number; rowLeft: number; rowRight: number; scrollWidth: number; clientWidth: number; links: { text: string; left: number; right: number; top: number; bottom: number }[] }
interface Button { case: string; type: string; variant: string; fontSize: string; fontWeight: string; textTransform: string; letterSpacing: string; lineHeight: string }
interface WordItem { name: string; wordSpacing: string; letterSpacing: string }
interface Report { words: WordItem[]; bodyWordSpacing: string; buttonWords: WordItem[]; coarse: boolean; order: string[]; fields: Field[]; checks: Check[]; buttons: Button[]; segments: { fontSize: string; letterSpacing: string; textTransform: string }[]; plain: { label: Style; password: Style; submit: { textTransform: string; fontWeight: string } } }

// 🧮 in-page probe: computed styles + boxes of every part
const PROBE = `(() => {
  const props = ['fontSize','lineHeight','letterSpacing','textTransform','opacity','whiteSpace','overflow','width','fontWeight','userSelect']
  const cs = (el, pseudo) => { const s = getComputedStyle(el, pseudo); const o = {}; for (const k of props) o[k] = s[k]; const r = el.getBoundingClientRect(); o.left = +r.left.toFixed(1); o.right = +r.right.toFixed(1); o.top = +r.top.toFixed(1); o.bottom = +r.bottom.toFixed(1); o.h = +r.height.toFixed(1); return o }
  const fields = [...document.querySelectorAll('[data-case] .AbTextField')].map((f) => {
    const input = f.querySelector('input'); const msg = f.querySelector('[data-ab-part="helper-message"], [data-ab-part="error-message"]')
    return { case: f.parentElement.dataset.case, type: input.type, label: cs(f.querySelector('label')), labelText: cs(f.querySelector('label span')), input: cs(input), placeholder: cs(input, '::placeholder'), message: msg ? cs(msg) : null, shellLeft: +f.querySelector('[data-ab-part="text-field-shell"]').getBoundingClientRect().left.toFixed(1) }
  })
  const checks = [...document.querySelectorAll('[data-case] .AbCheckbox')].map((c) => {
    const row = c.querySelector('label'); const rr = row.getBoundingClientRect()
    return { case: c.parentElement.dataset.case, row: cs(row), label: cs(c.querySelector('[data-ab-part="checkbox-box"] + span > span')), boxLeft: +c.querySelector('[data-ab-part="checkbox-box"]').getBoundingClientRect().left.toFixed(1), rowLeft: +rr.left.toFixed(1), rowRight: +rr.right.toFixed(1), scrollWidth: row.scrollWidth, clientWidth: row.clientWidth, links: [...row.querySelectorAll('a')].map((a) => { const r = a.getBoundingClientRect(); return { text: a.textContent, left: +r.left.toFixed(1), right: +r.right.toFixed(1), top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1) } }) }
  })
  const buttons = [...document.querySelectorAll('[data-case^="button-"] button')].map((b) => { const s = getComputedStyle(b); return { case: b.parentElement.dataset.case, type: b.type, variant: b.dataset.type, fontSize: s.fontSize, fontWeight: s.fontWeight, textTransform: s.textTransform, letterSpacing: s.letterSpacing, lineHeight: s.lineHeight } })
  const segments = [...document.querySelectorAll('.AbSegmentedControl button')].map((b) => { const s = getComputedStyle(b); return { fontSize: s.fontSize, letterSpacing: s.letterSpacing, textTransform: s.textTransform } })
  const plain = { label: cs(document.getElementById('plain-label')), password: cs(document.getElementById('plain-input')), submit: ((s) => ({ textTransform: s.textTransform, fontWeight: s.fontWeight }))(getComputedStyle(document.getElementById('plain-submit'))) }
  // ↔️ every text-bearing part of AbTextField and AbCheckbox: labels, inputs, placeholders, messages, links, errors
  const words = []
  const item = (name, el, pseudo) => { const s = getComputedStyle(el, pseudo); return { name, wordSpacing: s.wordSpacing, letterSpacing: s.letterSpacing } }
  for (const f of document.querySelectorAll('[data-case] .AbTextField')) {
    const c = f.parentElement.dataset.case
    const label = f.querySelector('label'); const input = f.querySelector('input')
    words.push(item(c + ' label', label))
    for (const sp of label.querySelectorAll('span')) words.push(item(c + ' label span', sp))
    words.push(item(c + ' input', input))
    words.push(item(c + ' placeholder', input, '::placeholder'))
    const msg = f.querySelector('[data-ab-part="helper-message"], [data-ab-part="error-message"]')
    if (msg) { words.push(item(c + ' ' + msg.dataset.abPart, msg)); for (const sp of msg.querySelectorAll('span:not([aria-hidden])')) words.push(item(c + ' message text', sp)) }
  }
  for (const cb of document.querySelectorAll('[data-case] .AbCheckbox')) {
    const c = cb.parentElement.dataset.case
    words.push(item(c + ' checkbox row', cb.querySelector('label')))
    words.push(item(c + ' checkbox label', cb.querySelector('[data-ab-part="checkbox-box"] + span > span')))
    for (const a of cb.querySelectorAll('a')) words.push(item(c + ' link ' + a.textContent, a))
    for (const e of cb.querySelectorAll('[data-ab-part="checkbox-description"], [data-ab-part="checkbox-error"], [data-ab-part="checkbox-error"] > span:not([aria-hidden])')) words.push(item(c + ' ' + (e.dataset.abPart || 'error text'), e))
  }
  // 🔘 AbButton renders as <button> or (link mode) as <a>; AbSegmentedControl segments + their labels
  const buttonWords = [...document.querySelectorAll('.AbButton, .AbSegmentedControl button, .AbSegmentedControl [data-ab-part="segmented-label"]')].map((b) => item(b.tagName.toLowerCase() + ' ' + b.textContent.trim() + (b.closest('.AbSegmentedControl') ? ' (segment)' : ' (button)'), b))
  const bodyWordSpacing = getComputedStyle(document.body).wordSpacing
  const order = [...document.querySelectorAll('link[data-sheet]')].map((l) => l.dataset.sheet)
  return JSON.stringify({ words, bodyWordSpacing, buttonWords, coarse: matchMedia('(any-pointer: coarse)').matches, order, fields, checks, buttons, segments, plain })
})()`

type Browser = { open: (url: string, o?: { width?: number; height?: number; scale?: number; reducedMotion?: boolean }) => Promise<{ send: (m: string, p?: object) => Promise<unknown>; evaluate: (e: string) => Promise<unknown>; close: () => Promise<void> }>; close: () => Promise<void> }

describe.skipIf(!chrome)('🛡️ 0.10.1: theme typography no longer leaks into the form primitives', () => {
  let dir = '' // 📂
  let pages: Record<string, string> = {} // 📄
  let browser: Browser // 🌐
  const cache = new Map<string, Report>() // 🗃️ one load per page + viewport

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'ab-form-theme-fixture-'))
    const { buildFormThemeFixture } = await import('../scripts/build-form-theme-fixture.mjs') as { buildFormThemeFixture: (o: { out: string }) => Promise<Record<string, string>> }
    pages = await buildFormThemeFixture({ out: dir })
    const { launchChrome } = await import('../scripts/cdp-chrome.mjs') as { launchChrome: (bin: string) => Promise<Browser> }
    browser = await launchChrome(chrome as string)
  }, 90_000)
  afterAll(async () => { await browser?.close(); if (dir) rmSync(dir, { recursive: true, force: true }) }) // 🧹

  // 📱 390px = coarse pointer (touch emulation), 🖥️ 1280px = fine pointer
  const load = async (key: string, vp: '390' | '1280'): Promise<Report> => {
    const id = key + '@' + vp
    if (cache.has(id)) return cache.get(id) as Report
    const p = await browser.open(pathToFileURL(pages[key]).href, { width: vp === '390' ? 390 : 1280, height: 900, scale: 1, reducedMotion: true })
    if (vp === '390') {
      await p.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }) // 👆 any-pointer: coarse
      await new Promise((r) => setTimeout(r, 900)) // ⏳ media changes apply late
    }
    const r = JSON.parse(await p.evaluate(PROBE) as string) as Report
    await p.close()
    cache.set(id, r)
    return r
  }
  const field = (r: Report, c: string): Field => r.fields.find((f) => f.case === c) as Field

  // 🌍 the theme really carries the leaking rules (otherwise these tests would prove nothing)
  it('the installed theme still ships the global label / input / password / submit rules', () => {
    const typo = readFileSync(join(__dirname, '..', 'node_modules/ab-nextjs-theme/css/typography.css'), 'utf8')
    expect(typo).toMatch(/input, label, textarea \{[^}]*letter-spacing: 1\.4px/)
    expect(typo).toMatch(/label \{[^}]*text-transform: capitalize[^}]*white-space: nowrap/)
    expect(typo).toMatch(/input\[type="password"\] \{[^}]*letter-spacing: 4px/)
    expect(typo).toMatch(/button\[type="submit"\] \{[^}]*text-transform: capitalize/)
  })

  for (const theme of ['light', 'dark'] as const) for (const order of ['theme-first', 'theme-last'] as const) for (const vp of ['390', '1280'] as const) {
    describe(`🌗 ${theme} · 🔀 ${order} · 📐 ${vp}px`, () => {
      const key = `${theme}-${order}`
      const coarse = vp === '390'

      it('loads the real theme in the requested order, with the requested pointer', async () => {
        const r = await load(key, vp)
        expect(r.order).toEqual(order === 'theme-first' ? ['theme', 'components'] : ['components', 'theme']) // 🔀
        expect(r.coarse).toBe(coarse) // 👆
        expect(r.plain.label.textTransform).toBe('capitalize') // 🧪 a plain <label> still gets the theme rule
        expect(r.plain.password.letterSpacing).toBe('4px') // 🧪 a plain password input still gets 4px
        expect(r.plain.submit.textTransform).toBe('capitalize') // 🧪 a plain submit still gets capitalize
      }, 60_000)

      it('AbTextField labels: 13.5px/600, no tracking, no capitalize, full opacity, wrapping', async () => {
        const r = await load(key, vp)
        for (const f of r.fields) {
          const l = f.label
          expect(l.fontSize, f.case).toBe('13.5px') // 🔤
          expect(l.fontWeight, f.case).toBe('600') // 💪
          expect(l.lineHeight, f.case).toBe('20px') // 📏
          expect(l.letterSpacing, f.case).toBe('normal') // 🔤 not 1.4px
          expect(l.textTransform, f.case).toBe('none') // 🔡 not capitalize
          expect(l.opacity, f.case).toBe('1') // 💯 not 0.68
          expect(l.whiteSpace, f.case).toBe('normal') // ↩️
          expect(l.overflow, f.case).toBe('visible') // 👀
          expect(f.labelText.fontWeight, f.case + ' label text').toBe('600') // 💪 not the theme's `label span` bold
          expect(f.labelText.letterSpacing, f.case + ' label text').toBe('normal')
        }
      }, 60_000)

      it('AbTextField inputs: spec size, no tracking, password hidden / empty / revealed alike', async () => {
        const r = await load(key, vp)
        expect(field(r, 'password').type).toBe('password') // 🔐 hidden
        expect(field(r, 'revealed').type).toBe('text') // 👁️ revealed
        for (const f of r.fields) {
          expect(f.input.fontSize, f.case).toBe(coarse ? '16px' : '14px') // 🔤
          expect(f.input.lineHeight, f.case).toBe(coarse ? '24px' : '20px') // 📏
          expect(f.input.fontWeight, f.case).toBe('400') // 🔤
          expect(f.input.letterSpacing, f.case).toBe('normal') // 🔤 not 1.4px / 4px
          expect(f.placeholder.letterSpacing, f.case + ' placeholder').toBe('normal') // 💬 placeholder not stretched
        }
      }, 60_000)

      it('AbTextField helper and error text do not inherit the form tracking', async () => {
        const r = await load(key, vp)
        for (const c of ['email', 'password', 'revealed']) {
          const m = field(r, c).message as Style
          expect(m, c).toBeTruthy()
          expect(m.fontSize, c).toBe('13px') // 🔤
          expect(m.lineHeight, c).toBe('18px') // 📏
          expect(m.letterSpacing, c).toBe('normal') // 🔤 not the form's 1.2px
        }
      }, 60_000)

      it('AbCheckbox row: no capitalize, no fade, wraps, no ellipsis, 14px/500 label', async () => {
        const r = await load(key, vp)
        for (const c of r.checks) {
          expect(c.row.textTransform, c.case).toBe('none') // 🔡
          expect(c.row.opacity, c.case).toBe('1') // 💯
          expect(c.row.whiteSpace, c.case).toBe('normal') // ↩️
          expect(c.row.overflow, c.case).toBe('visible') // 👀
          expect(c.row.letterSpacing, c.case).toBe('normal') // 🔤
          expect(c.scrollWidth, c.case + ' not clipped').toBeLessThanOrEqual(c.clientWidth + 1) // 📏
          expect((c.label as Style).fontSize, c.case).toBe('14px') // 🔤
          expect((c.label as Style).fontWeight, c.case).toBe('500') // 💪
          expect((c.label as Style).lineHeight, c.case).toBe('20px') // 📏
          expect((c.label as Style).letterSpacing, c.case).toBe('normal') // 🔤
        }
      }, 60_000)

      it('AbCheckbox legal links: both fully inside the row at 390px (and on desktop)', async () => {
        const r = await load(key, vp)
        const terms = r.checks.find((c) => c.case === 'terms') as Check
        expect(terms.links.map((l) => l.text)).toEqual(['Terms of Service', 'Privacy Policy']) // 🔗
        for (const l of terms.links) {
          expect(l.left, l.text + ' left').toBeGreaterThanOrEqual(terms.rowLeft - 0.5) // ⬅️
          expect(l.right, l.text + ' right').toBeLessThanOrEqual(terms.rowRight + 0.5) // ➡️
          expect(l.right - l.left, l.text + ' width').toBeGreaterThan(20) // 📏 rendered
        }
        if (coarse) expect((terms.label as Style).h, 'terms label wraps').toBeGreaterThan(24) // ↩️ wraps to line 2 at 390px
      }, 60_000)

      it('AbCheckbox box lines up with the text-field left edge', async () => {
        const r = await load(key, vp)
        const shellLeft = r.fields[0].shellLeft
        for (const c of r.checks) expect(Math.abs(c.boxLeft - shellLeft), c.case).toBeLessThanOrEqual(0.5) // 📐
      }, 60_000)

      it('AbButton type="submit" looks exactly like the same button type="button"', async () => {
        const r = await load(key, vp)
        const cases = [...new Set(r.buttons.map((b) => b.case))]
        expect(cases.length).toBe(6) // 🔘 5 variants + rounded
        for (const c of cases) {
          const submit = r.buttons.find((b) => b.case === c && b.type === 'submit') as Button
          const button = r.buttons.find((b) => b.case === c && b.type === 'button') as Button
          expect(submit.textTransform, c).toBe('none') // 🔡 not capitalize
          const pick = ({ fontSize, fontWeight, textTransform, letterSpacing, lineHeight }: Button) => ({ fontSize, fontWeight, textTransform, letterSpacing, lineHeight })
          expect(pick(submit), c).toEqual(pick(button)) // 🟰
        }
      }, 60_000)

      it('word-spacing: AbTextField and AbCheckbox do not inherit the narrow-screen body spacing', async () => {
        const r = await load(key, vp)
        // 🌍 the theme's own body value: 1.5px below 460px (typography.css 115-120), normal from 460px (line 317)
        //    Chrome reports a resolved word-spacing of `normal` as 0px
        expect(['normal', '0px'].includes(r.bodyWordSpacing) ? 'normal' : r.bodyWordSpacing).toBe(vp === '390' ? '1.5px' : 'normal')
        const normal = (v: string): string => (v === '0px' ? 'normal' : v) // 🔁 one spelling for the default gap
        // 🔎 every kind of part was actually measured
        for (const part of ['label', 'input', 'placeholder', 'helper-message', 'error-message', 'message text', 'checkbox row', 'checkbox label', 'link', 'checkbox-description', 'checkbox-error', 'error text']) {
          expect(r.words.some((w) => w.name.includes(part)), part).toBe(true)
        }
        const spacing = Object.fromEntries(r.words.map((w, i) => [i + ' ' + w.name, normal(w.wordSpacing)])) // 📋
        const expected = Object.fromEntries(r.words.map((w, i) => [i + ' ' + w.name, 'normal'])) // 🎯
        expect(spacing).toEqual(expected) // ↔️ natural gaps between words
        for (const w of r.words) expect(w.letterSpacing, w.name).toBe('normal') // 🔤 not the body's 0.2px or the form's 1.2px
      }, 60_000)

      it('word-spacing: AbButton and AbSegmentedControl keep natural word gaps', async () => {
        const r = await load(key, vp)
        expect(r.buttonWords.some((w) => w.name.startsWith('a ')), 'link-mode AbButton rendered').toBe(true) // 🔗
        expect(r.buttonWords.length).toBeGreaterThan(0) // 🔎
        for (const w of r.buttonWords) {
          expect(['normal', '0px'], w.name).toContain(w.wordSpacing) // ↔️ native buttons, link mode and segments
          expect(w.letterSpacing, w.name).toBe('normal') // 🔤
        }
      }, 60_000)

      it('AbSegmentedControl segments keep their own type (reported, unchanged)', async () => {
        const r = await load(key, vp)
        for (const s of r.segments) {
          expect(s.fontSize).toBe('14px') // 🔤
          expect(s.letterSpacing).toBe('normal') // 🔤
          expect(s.textTransform).toBe('none') // 🔡
        }
      }, 60_000)
    })
  }
})
