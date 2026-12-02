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
* @name: Hybrid-device touch target tests (0.8.1)
* @file: __tests__/hybrid-touch-targets-0.8.1.test.ts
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
// 📁 fs + path: CSS is read as text (happy-dom has no layout)
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

// 📁 package root
const root = join(__dirname, '..')
// 📄 read a file
const read = (f: string): string => readFileSync(join(root, f), 'utf8')
// 🔎 every shipped *.module.css (the component folders, not node_modules / tests)
const cssFiles = (dir = ''): string[] => readdirSync(join(root, dir)).flatMap((n) => {
  if (n === 'node_modules' || n === '__tests__' || n.startsWith('.')) return [] // 🙈
  const rel = join(dir, n)
  return statSync(join(root, rel)).isDirectory() ? cssFiles(rel) : rel.endsWith('.css') ? [rel] : []
})

describe('💻👆 hybrid devices (touch laptops): 44px targets follow ANY coarse pointer', () => {
  it('no shipped stylesheet gates a touch target on the primary-only `pointer: coarse`', () => {
    // 💻 a touch laptop's primary pointer is fine, so that query never matches it
    const offenders = cssFiles().filter((f) => /\(pointer:\s*coarse\)/.test(read(f)))
    expect(offenders).toEqual([]) // ✅
  })
  it('AbSearchTrigger, AbLocaleSwitcher and the drawer kit use any-pointer: coarse', () => {
    for (const f of ['ab-search-trigger/styles.module.css', 'ab-locale-switcher/styles.module.css', 'ab-drawer/kit.module.css']) {
      expect(read(f), f).toContain('@media (any-pointer: coarse)') // 👆
    }
  })
  it('the search-drawer clear / remove buttons (40px with a mouse) grow to 44×44 on touch', () => {
    const css = read('ab-drawer/kit.module.css')
    expect(css).toMatch(/\.iconSm \{[^}]*inline-size: 40px; block-size: 40px/) // 🖱️ drawn size unchanged
    expect(css).toMatch(/@media \(any-pointer: coarse\) \{ \.iconSm \{ inline-size: 44px; block-size: 44px; \} \}/) // 👆
  })
  it('the locale switcher trigger is at least 44×44 on touch', () => {
    const css = read('ab-locale-switcher/styles.module.css')
    expect(css).toMatch(/@media \(any-pointer: coarse\) \{\s*\.trigger \{ min-width: 44px; height: 44px; \}/) // 👆
  })
})
