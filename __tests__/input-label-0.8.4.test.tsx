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
* @name: AbInput Label Tests (0.8.4)
* @file: __tests__/input-label-0.8.4.test.tsx
* @type: Vitest (happy-dom) — label opacity / spec type over the theme, and the hideLabel variant
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// @vitest-environment happy-dom

// 🧪 vitest + testing-library (happy-dom)
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
// 📁 the CSS is read as text (vitest does not inject CSS modules)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
// 🎯 under test
import AbInput from '../ab-input'
import styles from '../ab-input/styles.module.css'

afterEach(() => { cleanup(); document.head.querySelectorAll('style[data-t]').forEach((s) => s.remove()) }) // 🧹

// 📖 files
const root = join(__dirname, '..')
const strip = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '') // 🧹 comments out
const input = strip(readFileSync(join(root, 'ab-input/styles.module.css'), 'utf8'))
// 🎨 the installed theme's REAL typography sheet (the one with `label { opacity: var(--opacity-text-inactive) }`)
const typography = strip(readFileSync(join(root, 'node_modules/ab-nextjs-theme/css/typography.css'), 'utf8'))
// ✂️ the declarations of the first rule whose selector starts a line and is exactly `sel`
const rule = (css: string, sel: string): string => {
  const at = css.search(new RegExp(`(^|\\n)${sel.replace(/[.[\]()*+?^$|\\]/g, '\\$&')} \\{`))
  expect(at, `rule ${sel}`).toBeGreaterThanOrEqual(0)
  const i = css.indexOf('{', at)
  return css.slice(i, css.indexOf('}', i))
}
// 🧩 the module's rules with the real (hashed) class names, so happy-dom can cascade them against the theme
const moduleCss = (): string => input
  .replace(/:global\(([^)]*\))\)/g, '$1') // 🌍 :global(:is(...)) → :is(...)
  .replace(/\.([A-Za-z][\w-]*)/g, (m, name: string) => (name in styles ? `.${(styles as Record<string, string>)[name]}` : m)) // 🏷️
const inject = (css: string) => { const s = document.createElement('style'); s.dataset.t = '1'; s.textContent = css; document.head.append(s) } // 💉

const field = (extra: Record<string, unknown> = {}) => <AbInput id="email" name="email" label="Email address" value="" onChange={() => {}} {...extra} />

describe('👀 AbInput label: opacity 1 + the designer type, over the theme (0.8.4)', () => {
  it('the theme still fades every bare label (why the reset is needed)', () => {
    expect(rule(typography, 'label')).toContain('opacity: var(--opacity-text-inactive)') // 🌫️ 0.68 / 0.54
    expect(rule(typography, 'label')).toContain('text-transform: capitalize') // 🔠
  })

  it('`.abInputLabel` sets opacity 1, Inter 600 13px / 1.4, muted colour, sentence case, 6px gap, no motion', () => {
    const label = rule(input, '.abInputLabel')
    for (const decl of ['opacity: 1', "font: 600 13px/1.4 var(--ab-font-body, 'Inter', system-ui, sans-serif)", 'color: var(--_label)', 'text-transform: none', 'letter-spacing: normal', 'margin: 0 0 6px', 'transition: none']) expect(label, decl).toContain(decl)
    expect(label).toContain('--_label: var(--ab-input-label-color, var(--ab-color-muted, #6b5b50))') // 🎨 token, spec hex fallback
    expect(input).toMatch(/:global\(:is\(\.dark, \[data-theme='dark'\]\)\) \.abInputLabel \{ --_label: var\(--ab-input-label-color, var\(--ab-color-muted, #b5a597\)\); \}/) // 🌙
  })

  it('with the theme typography loaded, the computed label opacity is 1 (and a plain label is still faded)', () => {
    // 🎨 theme first. happy-dom does not resolve var() inside `opacity`, so the token is inlined to its light value
    //    here (0.68); the real-Chrome test (input-label-0.8.4.visual) runs the untouched theme with real variables.
    //    Only the theme's real `label { … }` block is injected (happy-dom's parser trips on the rest of the sheet).
    inject(`label ${rule(typography, 'label').replace(/var\(--opacity-text-inactive\)/g, '0.68')} }`)
    inject(moduleCss()) // 🎨 then the component (same order as an app: theme → components)
    render(<>{field()}<label data-plain="">plain</label></>)
    const label = screen.getByText('Email address')
    expect(getComputedStyle(label).opacity).toBe('1') // 👀 not 0.68
    expect(getComputedStyle(label).textTransform).toBe('none') // 🔡 sentence case
    expect(getComputedStyle(document.querySelector('[data-plain]') as HTMLElement).opacity).toBe('0.68') // 🌫️ the theme really applied
  })

  it('no raised lift any more: the raised rule matches the resting label', () => {
    const raised = rule(input, ".abInputLabel[data-raised='true']")
    for (const decl of ['transform: none', 'font-size: 13px', 'line-height: 1.4', 'letter-spacing: normal']) expect(raised, decl).toContain(decl)
  })
})

describe('🙈 AbInput hideLabel (0.8.4)', () => {
  it('default: the label is visible (no hidden class), wired with for / id', () => {
    render(field())
    const label = screen.getByText('Email address') as HTMLLabelElement
    expect(label.className).not.toContain(styles.labelHidden) // 👀
    expect(label.htmlFor).toBe('email') // 🔗
    expect(label.dataset.labelHidden).toBeUndefined() // 🧹
  })

  it('hideLabel: visually hidden, but still the accessible name of the input', () => {
    render(field({ id: 'q', name: 'q', label: 'Search icons', hideLabel: true }))
    const label = screen.getByText('Search icons') as HTMLLabelElement
    expect(label.tagName).toBe('LABEL') // 🏷️ still a real <label>
    expect(label.className).toContain(styles.labelHidden) // 🙈
    expect(label.dataset.labelHidden).toBe('true') // 🪝
    expect(label.htmlFor).toBe('q') // 🔗
    const input = screen.getByLabelText('Search icons') // ♿ the name resolves through the label
    expect(input.id).toBe('q') // 🎯
    expect(input.tagName).toBe('INPUT') // ⌨️
  })

  it('the hidden class is the sr-only clip pattern, not display:none / visibility:hidden (which would drop the name)', () => {
    const hidden = rule(input, '.abInputLabel.labelHidden')
    for (const decl of ['position: absolute', 'inline-size: 1px', 'block-size: 1px', 'margin: -1px', 'overflow: hidden', 'clip-path: inset(50%)', 'white-space: nowrap']) expect(hidden, decl).toContain(decl)
    expect(hidden).not.toMatch(/display: none|visibility: hidden/) // ♿
  })
})
