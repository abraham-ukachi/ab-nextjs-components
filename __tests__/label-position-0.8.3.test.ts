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
* @name: Label position: stylesheet + audit tests (0.8.3)
* @file: __tests__/label-position-0.8.3.test.ts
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
// 📁 fs + path: the CSS is read as text (happy-dom has no layout, and vitest does not inject CSS)
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

// 📖 files
const root = join(__dirname, '..')
const read = (f: string): string => readFileSync(join(root, f), 'utf8') // 📄
const strip = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '') // 🧹 comments out
// ✂️ the declarations of the first rule whose selector is exactly `sel` in `css`
const rule = (css: string, sel: string): string => {
  // 🔎 the selector must START a line (so `label {` never matches `.nav-label {`)
  const at = css.search(new RegExp(`(^|\\n)${sel.replace(/[.[\]()*+?^$|\\]/g, '\\$&')} \\{`))
  expect(at, `rule ${sel}`).toBeGreaterThanOrEqual(0) // ✅ it exists
  const i = css.indexOf('{', at) // ✂️ its block
  return css.slice(i, css.indexOf('}', i))
}

// 🎨 the installed theme's REAL stylesheet (the one that carries the global `label` rule), never a copy
const theme = strip(readFileSync(join(root, 'node_modules/ab-nextjs-theme/css/styles.css'), 'utf8'))
// 🎨 the two stylesheets that own a visible <label>
const slider = strip(read('ab-slider/styles.module.css'))
const input = strip(read('ab-input/styles.module.css'))

// 🛰️ the declarations every in-flow label needs, so ab-nextjs-theme's `label { position: absolute; left: 0; top: 0 }` can't move it
const resets = ['position: static', 'inset: auto', 'transform: none', 'pointer-events: auto']

describe('🏷️ the theme rule these components must survive', () => {
  it('ab-nextjs-theme still styles EVERY bare `label` as absolute at left 0 / top 0 (why the reset exists)', () => {
    const label = rule(theme, 'label') // 🌍 a bare element selector: specificity (0,0,1)
    expect(label).toContain('position: absolute') // 🛰️
    expect(label).toContain('left: 0') // ⬅️
    expect(label).toContain('top: 0') // ⬆️
    expect(label).toContain('pointer-events: none') // 🚫
  })
})

describe('🎚️ AbSlider labels', () => {
  it('the visible `.label` is put back in the flow (class (0,1,0) beats the theme `label` (0,0,1))', () => {
    const label = rule(slider, '.label')
    for (const decl of resets) expect(label, decl).toContain(decl) // 🧹
    expect(label).toContain('transition: none') // 🚫 the slider never animates
  })
  it('the screen-reader-only label stays absolute on purpose, with explicit offsets and no theme motion', () => {
    const sr = rule(slider, '.srOnly')
    expect(sr).toContain('position: absolute') // 🙈 intended
    expect(sr).toContain('inset: auto') // 🎯 explicit: stays at its in-flow spot, not the theme's 0 / 0
    expect(sr).toContain('transform: none') // 🧹
    expect(sr).toContain('transition: none') // 🚫
    expect(sr).toContain('clip-path: inset(50%)') // ✂️ still invisible
  })
})

describe('⌨️ AbInput label', () => {
  it('`.abInputLabel` is an in-flow stacked label (not the theme floating label)', () => {
    const label = rule(input, '.abInputLabel')
    for (const decl of resets) expect(label, decl).toContain(decl) // 🧹
    expect(label).toContain('display: block') // 🧱 unchanged
  })
  it('the raised state looks like the resting label (0.8.4: no lift, same type) over the theme `label[data-raised]` (0,1,1)', () => {
    const raised = rule(input, ".abInputLabel[data-raised='true']") // (0,2,0) wins
    expect(raised).toContain('transform: none') // 🔼 0.8.4: no lift at all (was a 2px hair), never the theme's -18px
    expect(raised).toContain('font-size: 13px') // 🔤 0.8.4 spec size, not the theme's 12px
    expect(raised).toContain('letter-spacing: normal') // 🔤 not the theme's 1.2px
  })
  it('leaves the theme `.input-wrapper` spacing alone (the wrapper margin is outside the row)', () => {
    expect(input).not.toMatch(/input-wrapper/) // 🧱 no rule fights the theme's wrapper
  })
  it('the leading icon is centred: indicator room is padding on the row, the field has no bottom margin', () => {
    expect(rule(input, '.row')).toContain('padding-bottom: 0.75rem') // 📏 room for the bar, shared by every sibling
    expect(rule(input, '.abInputField')).toContain('margin-bottom: 0') // 🧹 no field margin (and beats the theme's 8px)
    expect(rule(input, '.noMargin')).toContain('padding-bottom: 0') // 🧹 hidden indicator → no reserved room
  })
})

// 🔎 every source file that renders a real <label>, found by walking the package (no node_modules, no tests)
const labelFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    if (['node_modules', '__tests__', 'demo', 'scripts', 'types', '.git'].includes(name)) return [] // 🙈
    if (statSync(full).isDirectory()) return labelFiles(full) // 📂
    return /\.tsx$/.test(name) && /<label[\s>]/.test(readFileSync(full, 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*(\/\/|\*).*$/gm, '')) ? [relative(root, full)] : [] // 🏷️
  })

describe('✏️☑️ AbTextField and AbCheckbox labels (0.10.0)', () => {
  it('AbTextField .label resets the global theme label positioning', () => {
    const tf = strip(read('ab-text-field/styles.module.css'))
    const label = rule(tf, '.label')
    for (const decl of resets) expect(label, decl).toContain(decl) // 🧹
  })
  it('AbCheckbox .row (<label>) resets the global theme label positioning', () => {
    const cb = strip(read('ab-checkbox/styles.module.css'))
    const row = rule(cb, '.row')
    expect(row).toContain('position: relative') // 📌 keeps visually-hidden input anchored inside row
    expect(row).toContain('inset: auto') // 🧹
    expect(row).toContain('transform: none') // 🧹
    expect(row).toContain('pointer-events: auto') // 🧹
  })
})

describe('🔍 label audit (0.8.3)', () => {
  it('every component rendering a <label> resets the theme rule and is listed here', () => {
    expect(labelFiles(root).sort()).toEqual([
      'ab-checkbox/index.tsx',
      'ab-input/index.tsx',
      'ab-slider/index.tsx',
      'ab-text-field/index.tsx',
    ]) // 🏷️
  })
})
