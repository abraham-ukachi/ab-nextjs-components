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
* @name: Touch and Drawer Targets Tests (0.8.5, P3 / V3 / V4)
* @file: __tests__/touch-targets-0.8.5.test.ts
* @type: Vitest — P3 slider hit box, V3 install snippet coarse tabs + copy, V4 drawer close button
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


describe('🎚️ P3: the AbSlider input keeps a real hit box (0.8.5)', () => {
  const src = css('ab-slider/styles.module.css') // 📖
  it('overrides the theme `input { flex: 1 }`, which collapsed the range to its 4px track', () => {
    expect(rule(src, '.input')).toMatch(/flex:\s*none/) // 🧱
  })
  it('is 36px tall with a fine pointer and 44px under any-pointer: coarse', () => {
    expect(rule(src, '.input')).toMatch(/block-size:\s*36px/) // 🖱️
    const coarse = mediaBlocks(src, '(any-pointer: coarse)').find((b) => /\.input\s*\{/.test(b)) // 👆
    expect(coarse).toBeTruthy()
    expect(coarse).toMatch(/\.input\s*\{[^}]*block-size:\s*44px/)
  })
  it('the coarse height comes after the base rule, so it wins the cascade', () => {
    const s = strip(src)
    const base = s.search(/\.input\s*\{[^}]*block-size:\s*36px/)
    const touch = s.search(/\.input\s*\{[^}]*block-size:\s*44px/)
    expect(base).toBeGreaterThan(0)
    expect(touch).toBeGreaterThan(base)
  })
  it('the 4px track stays centred in the input (native range centres its runnable track)', () => {
    expect(rule(src, '.input::-webkit-slider-runnable-track')).toMatch(/block-size:\s*var\(--_track\)/)
    expect(rule(src, '.abSlider')).toMatch(/--_track:\s*4px/)
    expect(rule(src, '.input')).toMatch(/padding:\s*0/) // 📦 no padding that would push the track off centre
  })
  it('the gap between the label row and the slider box is 4-6px', () => {
    const gap = Number.parseFloat(rule(src, '.abSlider').match(/gap:\s*([\d.]+)px/)?.[1] ?? 'NaN') // 📏
    expect(gap).toBeGreaterThanOrEqual(4)
    expect(gap).toBeLessThanOrEqual(6)
  })
})

describe('📦 V3: the install snippet gets 44px touch targets under any-pointer: coarse (0.8.5)', () => {
  const src = css('ab-install-snippet/styles.module.css') // 📖
  const coarse = mediaBlocks(src, '(any-pointer: coarse)').join('\n') // 👆
  it('fine pointers keep the original tab and copy sizes (nothing outside the coarse query)', () => {
    expect(rule(src, '.tab')).toMatch(/min-height:\s*28px/) // 🖱️
    expect(rule(src, '.tab')).not.toMatch(/min-width:\s*44px/)
    expect(rulesOutsideMedia(src).some(([sel, d]) => /copy/.test(sel) && /width:\s*44px/.test(d))).toBe(false)
  })
  it('tabs are min 44×44, padding 0 12px, no shrink', () => {
    const tab = coarse.match(/(^|\})\s*\.tab,\s*\.terminal \.tab\s*\{([^}]*)\}/)?.[2] ?? '' // 🔘
    expect(tab).toMatch(/min-width:\s*44px/)
    expect(tab).toMatch(/min-height:\s*44px/)
    expect(tab).toMatch(/padding:\s*0 12px/)
    expect(tab).toMatch(/flex-shrink:\s*0/)
  })
  it('the tab row scrolls sideways and does not wrap; the header stays one centred line', () => {
    const row = coarse.match(/(^|\})\s*\.tabs\s*\{([^}]*)\}/)?.[2] ?? '' // 🗂️
    expect(row).toMatch(/overflow-x:\s*auto/)
    expect(row).toMatch(/flex-wrap:\s*nowrap/)
    const head = coarse.match(/\.termHead\s*\{([^}]*)\}/)?.[1] ?? '' // 💻
    expect(head).toMatch(/align-items:\s*center/)
    expect(head).toMatch(/flex-wrap:\s*nowrap/)
  })
  it('the copy button is 44×44 with no padding, and its glyph is a centred 20px (18-20)', () => {
    const copy = coarse.match(/\.terminal \.copy\.copy\s*\{([^}]*)\}/)?.[1] ?? '' // 📋 beats `.terminal .copy.copy` padding
    expect(copy).toMatch(/width:\s*44px/)
    expect(copy).toMatch(/height:\s*44px/)
    expect(copy).toMatch(/padding:\s*0;/)
    expect(copy).toMatch(/align-items:\s*center/)
    expect(copy).toMatch(/justify-content:\s*center/)
    const icon = coarse.match(/button\.copy :global\(\.icon\)\s*\{([^}]*)\}/)?.[1] ?? '' // 🔣 global class, beats the theme
    const size = Number.parseFloat(icon.match(/width:\s*([\d.]+)px/)?.[1] ?? 'NaN')
    expect(size).toBeGreaterThanOrEqual(18)
    expect(size).toBeLessThanOrEqual(20)
    expect(icon).toMatch(new RegExp(`height:\\s*${size}px`))
  })
  it('no width-based media query is used for the touch sizing', () => {
    expect(strip(src)).not.toMatch(/max-width:\s*767px\)\s*\{[^}]*44px/) // 👆
  })
})

describe('✖️ V4: the drawer close button is a 44×44 circle with a 20px close glyph (0.8.5)', () => {
  const src = css('ab-drawer/styles.module.css') // 📖
  const tsx = readFileSync(join(__dirname, '..', 'ab-drawer/index.tsx'), 'utf8') // 📖
  it('the button is a 44×44 painted circle that centres its glyph', () => {
    const b = rule(src, '.abDrawerClose') // 🟢
    expect(b).toMatch(/inline-size:\s*44px/)
    expect(b).toMatch(/block-size:\s*44px/)
    expect(b).toMatch(/border-radius:\s*999px/)
    expect(b).toMatch(/display:\s*inline-flex/)
    expect(b).toMatch(/align-items:\s*center/)
    expect(b).toMatch(/justify-content:\s*center/)
    expect(b).not.toMatch(/margin/) // ↔️ the right edge stays on the 8px header padding, no nudge needed
  })
  it('the focus ring hugs the 44×44 bounding box', () => {
    expect(rule(src, '.abDrawerClose:focus-visible')).toMatch(/outline-offset:\s*0;/) // ♿
  })
  it('the default glyph is the `close` AbIcon, not the text ✕', () => {
    expect(tsx).toMatch(/closeIcon \?\? <AbIcon name="close" size=\{20\} \/>/) // ✖️
    expect(tsx).not.toMatch(/>✕</) // 🚫 no text ✕ rendered
  })
  it('any `close` icon inside (presets pass 24px) is drawn at 20px (20-22)', () => {
    const g = rule(src, ".abDrawerClose > :global(.AbIcon)") // 🔣
    const size = Number.parseFloat(g.match(/inline-size:\s*([\d.]+)px/)?.[1] ?? 'NaN')
    expect(size).toBeGreaterThanOrEqual(20)
    expect(size).toBeLessThanOrEqual(22)
    expect(g).toMatch(new RegExp(`block-size:\\s*${size}px`))
  })
})

describe('🔘 Sidebar collapse toggle: a ≥ 44×44 touch target under any-pointer: coarse (0.8.5)', () => {
  const src = css('ab-sidebar/styles.module.css') // 📖
  it('stays 40×40 (plain) and 32×32 (outlined) as drawn', () => {
    const t = rule(src, '.abSidebarToggle') // 🔘
    expect(t).toMatch(/width:\s*40px/)
    expect(t).toMatch(/height:\s*40px/)
    expect(rule(src, ".abSidebarToggle[data-variant='outlined']")).toMatch(/width:\s*32px;\s*height:\s*32px/)
    expect(rulesOutsideMedia(src).some(([sel]) => /abSidebarToggle/.test(sel) && /::after/.test(sel))).toBe(false) // 🖱️ no pad on fine pointers
  })
  it('gets a centred invisible ::after pad of max(100%, 44px) under any-pointer: coarse', () => {
    const coarse = mediaBlocks(src, '(any-pointer: coarse)').find((b) => /abSidebarToggle::after/.test(b)) // 👆
    expect(coarse).toBeTruthy()
    expect(coarse).toMatch(/\.abSidebarToggle\s*\{[^}]*position:\s*relative/)
    const pad = coarse!.match(/\.abSidebarToggle::after\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(pad).toMatch(/content:\s*''/)
    expect(pad).toMatch(/inline-size:\s*max\(100%,\s*44px\)/)
    expect(pad).toMatch(/block-size:\s*max\(100%,\s*44px\)/)
    expect(pad).toMatch(/translate\(-50%,\s*-50%\)/)
  })
})

describe('✖️ Sheet drawer close (settings, search, nav, TOC): a 44×44 circle (0.8.5)', () => {
  const kit = css('ab-drawer/kit.module.css') // 📖
  const sel = ".sheet [data-ab-part='drawer-close']" // ✖️
  it('is 44×44 with a circular radius, like the side drawer close', () => {
    const c = rule(kit, sel)
    expect(c).toMatch(/inline-size:\s*44px/)
    expect(c).toMatch(/block-size:\s*44px/)
    expect(c).toMatch(/border-radius:\s*9999px/)
    expect(c).not.toMatch(/border-radius:\s*8px/)
  })
  it('the focus ring hugs the circle (outline-offset 0)', () => {
    expect(rule(kit, `${sel}:focus-visible`)).toMatch(/outline-offset:\s*0;/) // ♿
  })
  it('the side drawer close is still a 44×44 circle with a hugging ring', () => {
    const side = css('ab-drawer/styles.module.css') // 📖
    expect(rule(side, '.abDrawerClose')).toMatch(/border-radius:\s*999px/)
    expect(rule(side, '.abDrawerClose:focus-visible')).toMatch(/outline-offset:\s*0;/)
  })
})
