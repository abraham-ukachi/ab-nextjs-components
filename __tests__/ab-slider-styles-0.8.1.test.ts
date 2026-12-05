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
* @name: AbSlider stylesheet tests (0.8.1)
* @file: __tests__/ab-slider-styles-0.8.1.test.ts
* @type: Vitest
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 🧪 vitest
import { describe, expect, it } from 'vitest'
// 📁 fs + path: the CSS is read as text (happy-dom has no layout)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// 📖 files
const root = join(__dirname, '..')
const read = (f: string): string => readFileSync(join(root, f), 'utf8') // 📄
const strip = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '') // 🧹 comments out
// 🎨 the slider stylesheet (with and without comments)
const raw = read('ab-slider/styles.module.css')
const src = strip(raw)
// ✂️ the declarations of the first rule whose selector starts at `sel` (optionally after `from`)
const rule = (sel: string, from = 0): string => { const i = src.indexOf(`${sel} {`, from); expect(i, sel).toBeGreaterThanOrEqual(0); return src.slice(i, src.indexOf('}', i)) }
// 🔢 a px custom property / declaration value
const px = (decls: string, prop: string): number => Number(decls.match(new RegExp(`${prop.replace(/[-]/g, '\\-')}:\\s*(-?[\\d.]+)px`))?.[1])

describe('🎚️ AbSlider stylesheet', () => {
  it('has NO transitions or animations (house rule)', () => {
    expect(src).not.toMatch(/\btransition\s*:(?!\s*none\b)|\banimation\s*:|@keyframes/) // 🚫 (`transition: none` is a RESET of the theme's label transition, not a transition: 0.8.3)
  })
  it('the touch thumb box is at least 44×44 (20px dot + 12px hit border each side)', () => {
    const base = rule('.abSlider') // 🧱
    expect(px(base, '--_dot')).toBe(20) // 🔵 the drawn dot
    expect(px(base, '--_hit')).toBe(0) // 🖱️ no extra reach for a mouse
    const coarse = src.indexOf('@media (any-pointer: coarse)') // 📱
    expect(coarse, 'any-pointer: coarse block').toBeGreaterThan(0)
    const hit = px(rule('.abSlider', coarse), '--_hit') // 👆
    expect(px(base, '--_dot') + 2 * hit).toBeGreaterThanOrEqual(44) // 📏
    expect(rule('.input')).toContain('block-size: max(var(--_thumb), 24px)') // ↕️ the row grows with the thumb
  })
  it('uses any-pointer (touch laptops) and never the primary-only pointer: coarse', () => {
    expect(src).not.toMatch(/\(pointer:\s*coarse\)/) // 💻👆 a hybrid's primary pointer is fine, so that query would miss it
  })
  it('both engines get a thumb with the transparent hit border, clipped to the dot', () => {
    for (const sel of ['.input::-webkit-slider-thumb', '.input::-moz-range-thumb']) {
      const t = rule(sel)
      expect(t, sel).toContain('border: var(--_hit) solid transparent') // 👆
      expect(t, sel).toContain('background-clip: padding-box') // ✂️
      expect(t, sel).toContain('inline-size: var(--_thumb)') // ↔️
      expect(t, sel).toContain('block-size: var(--_thumb)') // ↕️
    }
  })
  it('sideways drags move the thumb but vertical swipes still scroll (touch-action: pan-y)', () => {
    expect(rule('.input')).toContain('touch-action: pan-y') // 👆
  })
  it('shows a keyboard focus ring (:focus-visible) and no hover-only cue', () => {
    expect(rule('.input:focus-visible')).toMatch(/outline:\s*2px solid/) // 💍
    const hover = src.indexOf('@media (hover: hover)') // 🖱️
    expect(hover).toBeGreaterThan(0)
    expect(src.slice(0, hover)).not.toMatch(/:hover/) // 🚫 :hover only inside the media query
  })
  it('the filled track follows the writing direction (:dir(rtl) and [dir=rtl])', () => {
    expect(rule('.input:dir(rtl)')).toContain('linear-gradient(to left') // 🌍
    expect(rule(":global([dir='rtl']) .input")).toContain('linear-gradient(to left') // 🌍 fallback
    expect(rule('.input')).toContain('linear-gradient(to right') // ➡️ default
  })
  it('keeps a disabled look and a forced-colors mapping', () => {
    expect(rule(".abSlider[data-disabled='true']")).toContain('opacity') // 🌫️
    expect(src).toContain('@media (forced-colors: active)') // 🪟
    expect(src).toMatch(/Highlight/) // 🎨 system colours
  })
})

// 🎨 AA colours: the theme tokens the slider falls back to must give ≥ 3:1 (WCAG 1.4.11 non-text contrast) on the card
type Rgb = [number, number, number]
const lum = (c: Rgb): number => { const [r, g, b] = c.map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b } // 📐
const contrast = (a: Rgb, b: Rgb): number => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) } // 📐
const hex = (h: string): Rgb => { const f = h.length === 4 ? `#${[...h.slice(1)].map((c) => c + c).join('')}` : h; return [0, 2, 4].map((i) => parseInt(f.slice(1 + i, 3 + i), 16)) as Rgb } // #rgb / #rrggbb → rgb
const mix = (a: Rgb, b: Rgb, w: number): Rgb => a.map((c, i) => c * w + b[i] * (1 - w)) as Rgb // 🧪 color-mix(in srgb, a w%, b)
// 🎨 the live theme tokens for one mode (the first ab-tokens.css block whose selector list names that mode)
const tokens = (mode: 'light' | 'dark'): Record<string, string> => {
  const css = strip(read('node_modules/ab-nextjs-theme/css/ab-tokens.css'))
  const out: Record<string, string> = {}
  for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!sel.includes(`[data-theme='${mode}']`) || sel.includes('@media')) continue // 📍 not this mode (or a media wrapper)
    for (const [, k, v] of body.matchAll(/--ab-color-([\w-]+):\s*(#[0-9a-f]{3,6})\b/gi)) out[k] = v // 🔗
    break // 🎯 the first (main) block only
  }
  return out
}
// 🔢 the share of muted the unfilled track mixes in (read from the CSS so the test follows it)
const mutedShare = Number(src.match(/var\(--ab-color-muted, #[0-9a-f]{6}\) (\d+)%/i)?.[1]) / 100
// 🧱 the hex fallbacks written in the stylesheet (no theme loaded)
const fallbacks = { accentText: hex(src.match(/--ab-color-accent-text, (#[0-9a-f]{6})/i)![1]), muted: hex(src.match(/--ab-color-muted, (#[0-9a-f]{6})/i)![1]), card: hex(src.match(/--ab-color-card, (#[0-9a-f]{6})/i)![1]) }

describe('♿ AbSlider colours (≥ 3:1 on the card)', () => {
  it('the share of muted is read from the CSS', () => {
    expect(mutedShare).toBeGreaterThan(0) // 🔎
    expect(mutedShare).toBeLessThanOrEqual(1)
  })
  for (const mode of ['light', 'dark'] as const) {
    it(`${mode}: thumb ring / filled track and the unfilled track`, () => {
      const t = tokens(mode)
      const card = hex(t.card) // 🃏
      const ring = contrast(hex(t['accent-text']), card) // 🟫
      const rest = contrast(mix(hex(t.muted), card, mutedShare), card) // ⬜
      expect(ring, `${mode} ring ${ring.toFixed(2)}:1`).toBeGreaterThanOrEqual(3)
      expect(rest, `${mode} rest ${rest.toFixed(2)}:1`).toBeGreaterThanOrEqual(3)
    })
  }
  it('the fallbacks (no theme loaded) also pass', () => {
    expect(contrast(fallbacks.accentText, fallbacks.card)).toBeGreaterThanOrEqual(3) // 🟫
    expect(contrast(mix(fallbacks.muted, fallbacks.card, mutedShare), fallbacks.card)).toBeGreaterThanOrEqual(3) // ⬜
  })
})
