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
* @name: Icon Specificity, CSS (0.8.6)
* @file: __tests__/icon-specificity-0.8.6.test.ts
* @type: Vitest — selector specificity of the Copy glyph rule against the theme rule
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 🧪 vitest
import { describe, expect, it } from 'vitest'
// 📁 the CSS is read as text; rendered pixels are checked in the .visual test
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const css = (p: string): string => readFileSync(join(__dirname, '..', p), 'utf8') // 📖
const strip = (s: string): string => s.replace(/\/\*[\s\S]*?\*\//g, '') // 🧹 comments out

// 🧮 CSS specificity (a, b, c) of ONE compound-selector list without :is()/:where()/:not() (none are used here).
//    :global(x) is unwrapped first, the way CSS modules emit it.
const specificity = (sel: string): [number, number, number] => {
  let s = sel.replace(/:global\(([^)]*)\)/g, '$1').trim() // 🧩
  const a = (s.match(/#[\w-]+/g) ?? []).length // 🆔
  s = s.replace(/#[\w-]+/g, ' ')
  const b = (s.match(/\.[\w-]+|\[[^\]]*\]|(?<!:):(?!:)[\w-]+(\([^)]*\))?/g) ?? []).length // 🏷️ classes, attributes, pseudo-classes
  s = s.replace(/\.[\w-]+|\[[^\]]*\]|(?<!:):(?!:)[\w-]+(\([^)]*\))?/g, ' ').replace(/::[\w-]+/g, ' PSEUDO ')
  const c = (s.match(/\b[a-zA-Z][\w-]*\b/g) ?? []).filter((t) => t !== 'PSEUDO').length + (s.match(/PSEUDO/g) ?? []).length // 🔡 elements
  return [a, b, c]
}
const cmp = (x: [number, number, number], y: [number, number, number]): number => (x[0] - y[0]) || (x[1] - y[1]) || (x[2] - y[2]) // ⚖️

// ✂️ every selector (split lists) of rules that set width/height on the Copy glyph `.icon`
const copyIconSelectors = (): string[] => {
  const s = strip(css('ab-install-snippet/styles.module.css'))
  return [...s.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((m) => /:global\(\.icon\)/.test(m[1]) && /\bcopy\b/.test(m[1]) && /(^|;|\s)(width|height):/.test(m[2]))
    .flatMap((m) => m[1].split(',').map((x) => x.trim()))
}

describe('🧮 0.8.6: the Copy glyph rule outranks the theme rule by specificity', () => {
  const theme = strip(css('node_modules/ab-nextjs-theme/css/styles.css')) // 🎨
  const themeSel = theme.match(/(button\.icon-button \.icon)[^{]*\{[^}]*width:\s*100%/)?.[1] ?? '' // 🎯

  it('the specificity helper counts like the browser', () => {
    expect(specificity('button.icon-button .icon')).toEqual([0, 2, 1]) // 🎯 the theme rule
    expect(specificity('button.copy :global(.icon)')).toEqual([0, 2, 1]) // ⚖️ the 0.8.5 rule: a tie
    expect(specificity('.copy :global(.icon)')).toEqual([0, 2, 0]) // 🏷️
    expect(specificity('#a .b c:hover')).toEqual([1, 2, 1]) // 🆔
  })
  it('the theme rule exists and is (0,2,1)', () => {
    expect(themeSel).toBe('button.icon-button .icon') // 🎨
    expect(specificity(themeSel)).toEqual([0, 2, 1]) // 🧮
  })
  it('some Copy glyph rule is strictly more specific than (0,2,1), so load order cannot flip it', () => {
    const sels = copyIconSelectors() // 📋
    expect(sels.length).toBeGreaterThan(0)
    const best = sels.map(specificity).sort(cmp).at(-1) as [number, number, number] // 🏆
    expect(cmp(best, [0, 2, 1]), `${sels.join(' | ')} → best ${best.join(',')}`).toBeGreaterThan(0) // 💪
  })
  it('the stronger rule keeps the 20px glyph box', () => {
    const s = strip(css('ab-install-snippet/styles.module.css')) // 📖
    const body = s.match(/button\.copy:global\(\.icon-button\) :global\(\.icon\)\s*\{([^}]*)\}/)?.[1] ?? '' // 🔣
    expect(body).toMatch(/width:\s*20px/)
    expect(body).toMatch(/height:\s*20px/)
    expect(specificity('button.copy:global(.icon-button) :global(.icon)')).toEqual([0, 3, 1]) // 🧮
  })
})
