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
* @name: Active nav item: one per href (0.8.4)
* @file: __tests__/active-unique-0.8.4.test.tsx
* @type: Vitest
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
import { cleanup, render } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
// 🎯 the helpers under test
import { containsAbActiveItem, pickAbActiveItems } from '../ab-sidebar/active'
// 🧭 the three navs that share the rule
import ServerAbSidebar from '../server/ab-sidebar'
import AbNavDrawer from '../ab-nav-drawer'

afterEach(cleanup) // 🧹

// 🏷️ a tiny item factory (labels make the winners easy to read)
type It = { href: string; label: string; exact?: boolean; items?: It[] }
const it_ = (label: string, href: string, items?: It[]): It => ({ label, href, items })
const labels = (set: Set<It>) => [...set].map((i) => i.label) // 🏷️

describe('🥇 pickAbActiveItems (0.8.4)', () => {
  it('two top-level items sharing an href: only the FIRST lights', () => {
    const list = [it_('Overview', '/icons'), it_('Icons', '/icons'), it_('Home', '/')]
    expect(labels(pickAbActiveItems(list, '/icons'))).toEqual(['Overview']) // ☝️ document order breaks the tie
  })
  it('a nested item beats a shallower one with the same href (most specific wins)', () => {
    const list = [it_('Icons shortcut', '/icons'), it_('Packages', '/packages', [it_('Icons', '/icons')])]
    expect(labels(pickAbActiveItems(list, '/icons/'))).toEqual(['Icons']) // 🌳 deeper = more specific
  })
  it('still deepest-href first: /docs/x beats /docs on /docs/x', () => {
    const list = [it_('Docs', '/docs'), it_('X', '/docs/x'), it_('X again', '/docs/x')]
    expect(labels(pickAbActiveItems(list, '/docs/x'))).toEqual(['X']) // 🥇 longest href, then first
  })
  it('is deterministic: the same input always picks the same item', () => {
    const list = [it_('A', '/a'), it_('B', '/a'), it_('C', '/a')]
    for (let i = 0; i < 5; i++) expect(labels(pickAbActiveItems(list, '/a'))).toEqual(['A']) // 🔁
  })
  it("match='prefix' can light several hrefs, but still one item per href", () => {
    const list = [it_('Docs', '/docs'), it_('Docs dup', '/docs'), it_('X', '/docs/x')]
    expect(labels(pickAbActiveItems(list, '/docs/x', { match: 'prefix' })).sort()).toEqual(['Docs', 'X']) // 🌳 no "Docs dup"
  })
  it('no route, or no match, means nothing', () => {
    expect(pickAbActiveItems([it_('A', '/a')], undefined).size).toBe(0) // 🚫
    expect(pickAbActiveItems([it_('A', '/a')], '/b').size).toBe(0) // 🚫
  })
  it('containsAbActiveItem finds a winner at any depth', () => {
    const leaf = it_('Leaf', '/a/b/c'); const tree = it_('Root', '/a', [it_('Mid', '/a/b', [leaf])])
    expect(containsAbActiveItem(tree, new Set([leaf]))).toBe(true) // 🌳
    expect(containsAbActiveItem(tree, new Set<It>())).toBe(false) // 🚫
  })
})

// ♿ which rows carry aria-current (label text, to tell duplicate hrefs apart)
const currentLabels = (html: string) => (html.match(/<a [^>]*aria-current="page"[^>]*>[\s\S]*?<\/a>/g) ?? []).map((a) => a.replace(/<[^>]+>/g, '').trim())

describe('🧭 AbSidebar + AbNavDrawer: a duplicate href lights ONE row', () => {
  const sections = [{ id: 'top', items: [{ id: 'overview', href: '/icons', label: 'Overview' }, { id: 'icons', href: '/icons', label: 'Icons' }, { href: '/', label: 'Home' }] }]
  it('AbSidebar (server twin): only "Overview" is current and filled on /icons', () => {
    const html = renderToStaticMarkup(<ServerAbSidebar sections={sections} activeHref="/icons" />)
    expect(currentLabels(html)).toEqual(['Overview']) // ✅ one row
    expect(html.match(/data-active="true"/g)).toHaveLength(1) // 🎨 one tint
  })
  it('AbNavDrawer: only "Overview" is current on /icons', () => {
    render(<AbNavDrawer open onClose={() => {}} logo="ab" sections={sections} activeHref="/icons" />)
    expect(Array.from(document.querySelectorAll('[aria-current="page"]')).map((a) => a.textContent)).toEqual(['Overview']) // ✅
  })
})
