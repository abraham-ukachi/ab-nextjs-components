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
import { readdirSync, readFileSync, statSync } from 'node:fs'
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

describe('👆 P4: touch sizing follows any-pointer: coarse (0.8.5)', () => {
  it('AbButton size md is 44px under any-pointer: coarse, not max-width 767px', () => {
    const b = css('ab-button/styles.module.css')
    expect(strip(b)).not.toMatch(/@media \(max-width: 767px\)/) // 🚫 no width gate
    const blocks = mediaBlocks(b, '(any-pointer: coarse)').join('\n')
    expect(blocks).toMatch(/\.abButton\.abButton\[data-size="md"\]\s*\{[^}]*height: var\(--ab-button-height-touch, 44px\)/) // 📏
  })
  it('AbIconButton gets a centred ≥ 44×44 hit pad under any-pointer: coarse, same drawn size', () => {
    const b = css('ab-icon-button/styles.module.css')
    const blocks = mediaBlocks(b, '(any-pointer: coarse)').join('\n')
    expect(blocks).toMatch(/::after\s*\{[^}]*inline-size: max\(100%, 44px\)[^}]*block-size: max\(100%, 44px\)/) // 👆
    expect(blocks).toMatch(/overflow: visible/) // 🫥 the pad may stick out of the 40px circle
  })
})

describe('🖱️ P4: hover styles only on devices that can hover (0.8.5)', () => {
  const files = ['ab-sidebar/styles.module.css', 'ab-app-bar/styles.module.css', 'ab-menu/styles.module.css', 'ab-toc/styles.module.css', 'ab-breadcrumbs/styles.module.css', 'ab-locale-switcher/styles.module.css']
  it.each(files)('%s has no bare :hover outside @media (hover: hover)', (f) => {
    const bare = rulesOutsideMedia(css(f)).filter(([sel]) => sel.includes(':hover')).map(([sel]) => sel)
    expect(bare).toEqual([]) // ✅
  })
  it.each(files)('%s keeps :focus-visible and selected states outside the hover query', (f) => {
    const inside = mediaBlocks(css(f), '(hover: hover)').join('\n')
    expect(inside).not.toContain(':focus-visible') // ♿
    expect(inside).not.toMatch(/\[aria-current|\[data-active|\[aria-expanded='true'\]|\[aria-selected/) // 🎯
  })
  it('the locale item keeps its focus-visible background when hover is unavailable', () => {
    expect(rulesOutsideMedia(css('ab-locale-switcher/styles.module.css')).some(([sel]) => sel.includes('.item:focus-visible') || /^\.item:focus-visible/.test(sel))).toBe(true) // ♿
  })
})

describe('🖱️ 0.8.5: no bare :hover left anywhere in the package', () => {
  // 📁 every stylesheet the package ships or uses (components, server components, shared css)
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    if (n === 'node_modules' || n.startsWith('.')) return []
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.css') ? [p] : []
  })
  const files = walk(join(__dirname, '..')).map((p) => p.slice(join(__dirname, '..').length + 1)).sort() // 🗂️
  // 🖱️ every :hover rule whose enclosing @media chain has no (hover: hover), with its line
  const bareHovers = (src: string): string[] => {
    const s = strip(src); const stack: string[] = []; const out: string[] = []
    const re = /([^{}]+)\{|\}/g; let m: RegExpExecArray | null
    while ((m = re.exec(s))) {
      if (m[0] === '}') { stack.pop(); continue }
      const sel = m[1].trim(); stack.push(sel)
      if (sel.startsWith('@') || !sel.includes(':hover')) continue
      if (!stack.some((x) => x.startsWith('@') && /hover:\s*hover/.test(x))) out.push(`${s.slice(0, m.index).split('\n').length}: ${sel.replace(/\s+/g, ' ')}`)
    }
    return out
  }
  it('finds the package stylesheets', () => {
    expect(files.length).toBeGreaterThan(50) // 📁
    expect(files).toContain('css/dialog.css')
  })
  it.each(files)('%s gates every :hover under (hover: hover)', (f) => {
    expect(bareHovers(css(f))).toEqual([]) // ✅ no justified exceptions
  })
  it('the scanner does catch a bare :hover, also inside another @media', () => {
    expect(bareHovers('.a:hover { color: red }')).toHaveLength(1) // 🧪
    expect(bareHovers('@media (scripting: none) { .a:hover { color: red } }')).toHaveLength(1)
    expect(bareHovers('@media (hover: hover) { .a:hover { color: red } }')).toHaveLength(0)
  })
  const gated = ['ab-icon-button/styles.module.css', 'ab-drawer/styles.module.css', 'ab-install-snippet/styles.module.css', 'css/dialog.css', 'ab-tab/styles.module.css', 'ab-theme-toggle/styles.module.css', 'ab-button/styles.module.css', 'ab-balloon/styles.module.css']
  it.each(gated)('%s keeps :focus-visible, :active and selected states outside the hover query', (f) => {
    const inside = mediaBlocks(css(f), '(hover: hover)').join('\n')
    expect(inside).not.toContain(':focus-visible') // ♿
    expect(inside).not.toContain(':active') // 👇
    expect(inside).not.toMatch(/\[aria-selected='true'\](?!:hover)|\[aria-checked='true'\]|\[aria-pressed='true'\]|\[data-active/) // 🎯
  })
  it('shared selectors were split: the selected install tab and the outlined button focus keep their look everywhere', () => {
    const inst = css('ab-install-snippet/styles.module.css') // 📦
    expect(rulesOutsideMedia(inst).some(([sel, d]) => sel === ".tab[aria-selected='true']" && /primary-container/.test(d))).toBe(true)
    expect(rulesOutsideMedia(inst).some(([sel, d]) => sel === ".terminal .tab[aria-selected='true']" && /#e7c8a5/.test(d))).toBe(true)
    const btn = css('ab-button/styles.module.css') // 👀
    expect(rulesOutsideMedia(btn).some(([sel, d]) => sel.includes('[data-type="outlined"]') && sel.includes(':focus-visible') && /opacity:\s*1/.test(d))).toBe(true)
    const balloon = css('ab-balloon/styles.module.css') // 🎈 JS off: keyboard focus still shows the tip
    expect(strip(balloon)).toMatch(/\.abBalloon:focus-within \.abBalloonTip \{ display: block; \}/)
  })
})
