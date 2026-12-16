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
* @name: Focus Pass Tests (0.8.5)
* @file: __tests__/focus-pass-0.8.5.test.ts
* @type: Vitest — P1 search input fills the field, P2 handle hit pad, P4 coarse sizing + hover gating
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 🧪 vitest
import { describe, expect, it } from 'vitest'
// 📁 the CSS modules are read as text (happy-dom has no layout; pixels are measured in the .visual test)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const css = (p: string): string => readFileSync(join(__dirname, '..', p), 'utf8') // 📖
const strip = (s: string): string => s.replace(/\/\*[\s\S]*?\*\//g, '') // 🧹 comments out
// ✂️ the declarations of the rule whose selector list is exactly `sel`
const rule = (src: string, sel: string): string => {
  const re = new RegExp(`(^|[}\\n])\\s*${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{`)
  const m = strip(src).match(re)
  expect(m, sel).toBeTruthy()
  const i = (m as RegExpMatchArray).index as number + (m as RegExpMatchArray)[0].length
  return strip(src).slice(i, strip(src).indexOf('}', i))
}
// 📦 the body of every `@media <query>` block (brace-matched)
const mediaBlocks = (src: string, query: string): string[] => {
  const s = strip(src); const out: string[] = []; let from = 0
  for (;;) {
    const at = s.indexOf(`@media ${query}`, from); if (at < 0) break
    const open = s.indexOf('{', at); let depth = 1, i = open + 1
    while (depth && i < s.length) { if (s[i] === '{') depth++; if (s[i] === '}') depth--; i++ }
    out.push(s.slice(open + 1, i - 1)); from = i
  }
  return out
}
// 🖱️ every style rule OUTSIDE any @media, as [selector, declarations]; and inside a given media
const rulesOutsideMedia = (src: string): [string, string][] => {
  let s = strip(src)
  // drop media blocks
  for (;;) {
    const at = s.search(/@media[^{]*\{/); if (at < 0) break
    const open = s.indexOf('{', at); let depth = 1, i = open + 1
    while (depth && i < s.length) { if (s[i] === '{') depth++; if (s[i] === '}') depth--; i++ }
    s = s.slice(0, at) + s.slice(i)
  }
  return [...s.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]] as [string, string])
}

describe('🔎 P1: the search drawer input fills its 48px field (0.8.5)', () => {
  const kit = css('ab-drawer/kit.module.css')
  it('the field is still 48px with its 2px accent border (the visible focus cue)', () => {
    const f = rule(kit, '.field')
    expect(f).toContain('block-size: 48px') // 📏
    expect(f).toContain('border: 2px solid var(--ab-color-accent') // 💍
  })
  it('the input stretches over the field and drops the theme bottom margin', () => {
    const i = rule(kit, '.input')
    expect(i).toContain('align-self: stretch') // ↕️
    expect(i).toContain('margin: 0') // 🧹 no theme `margin-bottom: 8px` offset
    expect(i).toContain('outline: none') // ♿ focus look unchanged
  })
})

describe('➖ P2: the Settings expand handle has a symmetric ≥ 44px hit pad (0.8.5)', () => {
  const dr = css('ab-drawer/styles.module.css')
  it('the strip stays 24px and the bar is unchanged (no visual change)', () => {
    expect(rule(dr, '.abDrawerHandle')).toContain('block-size: 24px') // 👀
    expect(rule(dr, '.abDrawerHandle::before')).toContain('block-size: 4px') // ➖ the 40×4 bar
  })
  it('::after extends equally above and below, for at least 44px in total', () => {
    const a = rule(dr, '.abDrawerHandle::after')
    const m = a.match(/inset:\s*(-?[\d.]+)px\s+0(?:px)?\s*;?/) ?? a.match(/inset-block:\s*(-?[\d.]+)px/)
    expect(m, a).toBeTruthy() // 📐 symmetric shorthand
    const ext = Number((m as RegExpMatchArray)[1])
    expect(ext).toBeLessThan(0) // ⬆️ outward
    expect(24 - 2 * ext).toBeGreaterThanOrEqual(44) // 👆
  })
})

