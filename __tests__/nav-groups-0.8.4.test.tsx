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
* @name: Collapsible Nav Groups Tests (0.8.4)
* @file: __tests__/nav-groups-0.8.4.test.tsx
* @type: Vitest (happy-dom) — AbNavGroup, AbSidebar + AbNavDrawer groups, and the designer's CSS values
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// @vitest-environment happy-dom

// 🧪 vitest + testing-library (happy-dom; no user-event, so keys go through fireEvent + the native button contract)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { useState } from 'react'
// 📁 read the CSS module as text (happy-dom has no layout; the real pixels are checked in the .visual test)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
// 🎯 under test
import AbNavGroup from '../ab-sidebar/group'
import AbSidebar from '../ab-sidebar'
import ServerAbSidebar from '../server/ab-sidebar'
import AbNavDrawer from '../ab-nav-drawer'

afterEach(cleanup) // 🧹
beforeEach(() => window.sessionStorage.clear()) // 💾 every test starts with a fresh session

// 🎨 the shared group stylesheet, whitespace-collapsed so a rule reads as one line
const css = readFileSync(join(__dirname, '../ab-sidebar/group.module.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ')
// 🔎 the declarations of the first rule whose selector is exactly `sel`
const rule = (sel: string): string => {
  const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') // 🛡️
  const m = css.match(new RegExp(`(?:^|[}\\s])${esc} \\{([^}]*)\\}`))
  expect(m, `rule ${sel}`).toBeTruthy()
  return (m as RegExpMatchArray)[1]
}

// 🗂️ the mock's PACKAGES section: an Icons group (Overview + All icons) between two plain rows
const packages = (extra: Record<string, unknown> = {}) => [{ id: 'pk', label: 'Packages', items: [
  { href: '/fonts', icon: 'match_case', label: 'Fonts' },
  { id: 'icons', href: '/icons', icon: 'interests', label: 'Icons', meta: 'v0.3.x', ...extra, items: [
    { id: 'icons-overview', href: '/icons/overview', icon: 'description', label: 'Overview' },
    { id: 'icons-all', href: '/icons/all', icon: 'widgets', label: 'All icons' },
  ] },
  { href: '/theme', icon: 'palette', label: 'Theme' },
] }]
// ☝️ the rows marked as the current page, by accessible name (glyphs are aria-hidden, so the name is the label)
const currentPages = (): string[] => screen.queryAllByRole('link', { current: 'page' }).map((a) => a.getAttribute('aria-label') ?? (a.querySelector('span:not([aria-hidden])')?.textContent ?? a.textContent ?? '').trim())
// 🔘 the group row + its subtree
const parts = (root: ParentNode = document) => {
  const row = root.querySelector('[data-ab-part="group-row"]') as HTMLButtonElement
  return { row, tree: document.getElementById(row.getAttribute('aria-controls') as string) as HTMLUListElement }
}

describe('🗂️ AbNavGroup: a real disclosure button (0.8.4)', () => {
  const group = (props: Partial<Parameters<typeof AbNavGroup>[0]> = {}) => (
    <ul><AbNavGroup groupKey="g" label="Icons" meta="v0.3.x" {...props}><li><a href="/icons/all">All icons</a></li></AbNavGroup></ul>
  )

  it('the row is a type="button" <button> with aria-expanded and aria-controls = the subtree id', () => {
    render(group())
    const { row, tree } = parts()
    expect(row.tagName).toBe('BUTTON') // 🔘 Enter + Space come for free
    expect(row.type).toBe('button') // 🚫 never submits a form
    expect(row.getAttribute('aria-expanded')).toBe('false') // 📁 closed by default (no active child)
    expect(tree).toBeTruthy() // 🎯 aria-controls resolves
    expect(tree.id).toMatch(/-children$/) // 🆔 useId-based
    expect(screen.getByRole('button', { name: /Icons/ })).toBe(row) // ♿ named by its label
  })

  it('collapsed: the subtree is `hidden`, so its links are out of the tab order and the a11y tree', () => {
    render(group())
    const { tree } = parts()
    expect(tree.hidden).toBe(true) // 🙈
    expect(screen.queryByRole('link', { name: 'All icons' })).toBeNull() // ♿ not exposed
    expect(rule('.tree[hidden]')).toContain('display: none') // 🎨 even if a theme styles ul { display }
  })

  it('uncontrolled: a click (and Enter / Space, which a native button turns into a click) toggles it', () => {
    render(group())
    const { row, tree } = parts()
    fireEvent.click(row) // 🖱️ / ⏎ / ␣
    expect(row.getAttribute('aria-expanded')).toBe('true') // 📂
    expect(tree.hidden).toBe(false) // 👀
    expect(screen.getByRole('link', { name: 'All icons' })).toBeTruthy() // ♿ now reachable
    fireEvent.click(row) // 🔁
    expect(row.getAttribute('aria-expanded')).toBe('false') // 📁
    expect(tree.hidden).toBe(true) // 🙈
  })

  it('no custom key handler: the keyboard path IS the native button (real Enter / Space are pressed in the Chrome test)', () => {
    render(group())
    const { row } = parts()
    fireEvent.keyDown(row, { key: 'Enter' }) // ⌨️ a synthetic keydown alone must not double-toggle
    expect(row.getAttribute('aria-expanded')).toBe('false') // ✅ unchanged: the browser's click does the work
    expect(row.getAttribute('onkeydown')).toBeNull() // 🧹
  })

  it('defaultExpanded starts it open (uncontrolled)', () => {
    render(group({ defaultExpanded: true }))
    expect(parts().row.getAttribute('aria-expanded')).toBe('true') // 📂
  })

  it('containsActive: open by default, and flagged for the bold, no-fill row', () => {
    render(group({ containsActive: true }))
    const { row, tree } = parts()
    expect(row.getAttribute('aria-expanded')).toBe('true') // 📂 auto-expanded
    expect(tree.hidden).toBe(false) // 👀
    expect(row.dataset.containsActive).toBe('true') // 💪
    expect(row.getAttribute('aria-current')).toBeNull() // 🚫 the row is not the page
  })

  it('controlled: `expanded` wins, a click only asks via onExpandedChange', () => {
    const onExpandedChange = vi.fn()
    const { rerender } = render(group({ expanded: false, onExpandedChange }))
    const { row } = parts()
    fireEvent.click(row) // 🖱️
    expect(onExpandedChange).toHaveBeenCalledWith(true) // 🔔 asked to open
    expect(row.getAttribute('aria-expanded')).toBe('false') // 🎛️ but the parent said no
    rerender(group({ expanded: true, onExpandedChange })) // 🎛️ parent agrees
    expect(row.getAttribute('aria-expanded')).toBe('true') // 📂
  })

  it('controlled with state: a parent that follows onExpandedChange toggles normally', () => {
    const Host = () => { const [open, setOpen] = useState(false); return <ul><AbNavGroup groupKey="h" label="Icons" expanded={open} onExpandedChange={setOpen}><li>x</li></AbNavGroup></ul> }
    render(<Host />)
    const { row } = parts()
    fireEvent.click(row); expect(row.getAttribute('aria-expanded')).toBe('true') // 📂
    fireEvent.click(row); expect(row.getAttribute('aria-expanded')).toBe('false') // 📁
  })

  it('uncontrolled onExpandedChange still reports every toggle', () => {
    const onExpandedChange = vi.fn()
    render(group({ onExpandedChange }))
    fireEvent.click(parts().row); fireEvent.click(parts().row)
    expect(onExpandedChange.mock.calls).toEqual([[true], [false]]) // 🔔🔔
  })

  it('remembers a user toggle for the session (sessionStorage, keyed by the stable group id)', () => {
    const first = render(group({ groupKey: 'icons' }))
    fireEvent.click(parts().row) // 📂 user opens it
    expect(window.sessionStorage.getItem('ab-nav-group:icons')).toBe('1') // 💾
    first.unmount()
    render(group({ groupKey: 'icons' })) // 🔁 e.g. the next page
    expect(parts().row.getAttribute('aria-expanded')).toBe('true') // ✅ restored after mount
  })

  it('a remembered collapse beats "contains the active page"; the controlled prop beats both', () => {
    window.sessionStorage.setItem('ab-nav-group:icons', '0') // 💾 user closed it earlier
    const a = render(group({ groupKey: 'icons', containsActive: true }))
    expect(parts().row.getAttribute('aria-expanded')).toBe('false') // 📁 the user's choice
    a.unmount()
    render(group({ groupKey: 'icons', expanded: true })) // 🎛️
    expect(parts().row.getAttribute('aria-expanded')).toBe('true') // 🎛️ wins
  })

  it('opens when the route moves INTO the group (containsActive false → true)', () => {
    const { rerender } = render(group({ containsActive: false }))
    expect(parts().row.getAttribute('aria-expanded')).toBe('false') // 📁
    act(() => { rerender(group({ containsActive: true })) }) // 🧭 navigated to a child
    expect(parts().row.getAttribute('aria-expanded')).toBe('true') // 📂
  })

  it('SSR-safe: server markup renders without window and starts from containsActive / defaultExpanded', () => {
    const html = renderToStaticMarkup(group({ containsActive: true }))
    expect(html).toContain('aria-expanded="true"') // 📂
    expect(html).toMatch(/aria-controls="[^"]+-children"/) // 🎯
    expect(renderToStaticMarkup(group())).toMatch(/<ul[^>]*hidden=""/) // 🙈 closed on the server too
  })

  it('the chevron is expand_more, 16px, decorative', () => {
    render(group())
    const chev = parts().row.querySelector('[data-icon="expand_more"]') as HTMLElement
    expect(chev).toBeTruthy() // 🔽
    expect(chev.getAttribute('aria-hidden')).toBe('true') // 🙈 the state lives on aria-expanded
    expect(chev.getAttribute('style')).toContain('--ab-icon-size: 16px') // 📏
  })
})

describe('🧭 AbSidebar + AbNavDrawer render groups (0.8.4)', () => {
  it('AbSidebar: the group holding the page is open, its row bold-flagged, and ONLY the child is the page', () => {
    render(<AbSidebar sections={packages()} activeHref="/icons/all" collapsible={false} />)
    const { row, tree } = parts()
    expect(row.getAttribute('aria-expanded')).toBe('true') // 📂
    expect(row.dataset.containsActive).toBe('true') // 💪 bold, no fill
    expect(tree.hidden).toBe(false) // 👀
    expect(currentPages()).toEqual(['All icons']) // ☝️ one row on the page
    expect(row.getAttribute('aria-current')).toBeNull() // 🚫 the row is a button, not the page
  })

  it('AbSidebar: a group without the page starts collapsed; the top-level active row stays the page', () => {
    render(<AbSidebar sections={packages()} activeHref="/theme" collapsible={false} />)
    const { row, tree } = parts()
    expect(row.getAttribute('aria-expanded')).toBe('false') // 📁
    expect(row.dataset.containsActive).toBe('false') // 🙂 regular weight
    expect(tree.hidden).toBe(true) // 🙈
    expect(currentPages()).toEqual(['Theme']) // 🎯
  })

  it('AbSidebar: toggling by click opens a collapsed group and its children become links', () => {
    render(<AbSidebar sections={packages()} activeHref="/theme" collapsible={false} />)
    fireEvent.click(parts().row) // 🔘
    expect(screen.getByRole('link', { name: 'Overview' })).toBeTruthy() // 👀
  })

  it('AbSidebar: item props expanded / defaultExpanded / onExpandedChange reach the group', () => {
    const onExpandedChange = vi.fn()
    const { unmount } = render(<AbSidebar sections={packages({ defaultExpanded: true })} activeHref="/theme" collapsible={false} />)
    expect(parts().row.getAttribute('aria-expanded')).toBe('true') // 🌱
    unmount()
    render(<AbSidebar sections={packages({ expanded: false, onExpandedChange })} activeHref="/icons/all" collapsible={false} />)
    expect(parts().row.getAttribute('aria-expanded')).toBe('false') // 🎛️ beats containsActive
    fireEvent.click(parts().row)
    expect(onExpandedChange).toHaveBeenCalledWith(true) // 🔔
  })

  it('server AbSidebar: the same group markup (client island), open + bold for the active child', () => {
    const html = renderToStaticMarkup(<ServerAbSidebar sections={packages()} activeHref="/icons/all" />)
    expect(html).toMatch(/<button[^>]*data-ab-part="group-row"[^>]*aria-expanded="true"[^>]*data-contains-active="true"/) // 📂💪
    expect(html.match(/aria-current="page"/g)).toHaveLength(1) // ☝️
  })

  it('AbNavDrawer: same structure, drawer variant, one current row', () => {
    render(<AbNavDrawer open onClose={() => {}} logo={<b>abElements</b>} sections={packages()} activeHref="/icons/all" />)
    const group = document.querySelector('[data-ab-part="group"]') as HTMLElement
    expect(group.dataset.variant).toBe('drawer') // 📏 44px rows
    const { row, tree } = parts()
    expect(row.getAttribute('aria-expanded')).toBe('true') // 📂
    expect(tree.hidden).toBe(false) // 👀
    expect(currentPages()).toEqual(['All icons']) // ☝️
    fireEvent.click(row) // 🔘
    expect(tree.hidden).toBe(true) // 🙈
  })
})

describe("🎨 the designer's values, in group.module.css (0.8.4)", () => {
  it('parent row: 34px, 10px padding, 8px radius, 10px gap, Inter 14px, transparent', () => {
    const r = rule('.row')
    for (const v of ['block-size: 34px', 'padding: 0 10px', 'border-radius: 8px', 'gap: 10px', 'background: transparent', 'color: var(--_text)']) expect(r).toContain(v)
    expect(r).toMatch(/font: 400 14px\/[^ ]+ /) // 🔤 14px
  })
  it('parent containing the page: weight 650 and NO background', () => {
    const r = rule(".row[data-contains-active='true']")
    expect(r).toContain('font-weight: 650') // 💪
    expect(r).not.toContain('background') // 🚫 no fill
  })
  it('meta: Roboto Mono 500 11.5px, muted, pushed right; chevron 4px after it', () => {
    const r = rule('.meta')
    expect(r).toMatch(/font: 500 11\.5px\/[^;]*Roboto Mono/) // 🔤
    expect(r).toContain('margin-inline-start: auto') // ➡️
    expect(r).toContain('color: var(--_muted)') // 🎨
    expect(rule('.meta + .chevron')).toContain('margin-inline-start: -6px') // 📏 10px row gap − 6 = 4px
  })
  it("chevron: 0deg open, rotate(-90deg) closed, 150ms ease only without reduced motion", () => {
    expect(rule(".row[aria-expanded='false'] .chevron")).toContain('transform: rotate(-90deg)') // ↪️
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{ \.chevron \{ transition: transform 150ms ease; \} \}/) // 🐢
    expect(css.match(/transition/g)).toHaveLength(1) // 🚫 nothing else animates
  })
  it('subtree: margin 2px 0 4px 19px, 8px padding-left, 1px divider guide line', () => {
    const r = rule('.tree')
    for (const v of ['margin: 2px 0 4px 19px', 'padding: 0 0 0 8px', 'border-inline-start: 1px solid var(--_div)']) expect(r).toContain(v)
  })
  it('child rows: 32px, 10px padding, 8px radius, 8px gap, Inter 13.5px', () => {
    const r = rule('.leaf')
    for (const v of ['block-size: 32px', 'padding: 0 10px', 'border-radius: 8px', 'gap: 8px']) expect(r).toContain(v)
    expect(r).toMatch(/font: 400 13\.5px\//) // 🔤
  })
  it("active child: tint, link colour, 650 (the ONLY tinted row)", () => {
    const r = rule(".leaf[aria-current='page']")
    for (const v of ['background: var(--_tint)', 'color: var(--_link)', 'font-weight: 650']) expect(r).toContain(v)
  })
  it('colours: theme tokens where they match the spec, the spec hex otherwise, light + dark', () => {
    const base = rule('.abNavGroup')
    for (const v of ['var(--ab-color-text, #211a16)', 'var(--ab-color-muted, #6b5b50)', '#f7ede4', 'rgba(92, 64, 48, 0.06)', 'rgba(92, 64, 48, 0.11)']) expect(base).toContain(v)
    for (const v of ['#f4ece5', '#b5a597', '#3a2a1c', 'rgba(255, 232, 210, 0.05)', 'rgba(255, 232, 210, 0.08)']) expect(css).toContain(v)
  })
  it('🧑‍🎨 review: the link colour (active child text + glyph, focus ring) is the theme accent-text token, #88603D fallback', () => {
    expect(rule('.abNavGroup')).toContain('--_link: var(--ab-nav-group-link, var(--ab-color-accent-text, #88603d))') // 🔗
    expect(css).toContain('--_link: var(--ab-nav-group-link, var(--ab-color-accent-text, #d8b085))') // 🌙 dark fallback
    expect(css).not.toContain('#8b6340') // 🚫 the mock hex is gone
    expect(rule(".leaf[aria-current='page']")).toContain('color: var(--_link)') // 🎯
    expect(rule(".leaf[aria-current='page'] .glyph")).toContain('color: var(--_link)') // 🔣
    expect(css).toContain('outline: 2px solid var(--_link); outline-offset: 2px;') // ♿
  })
  it('🧑‍🎨 review: a resting child row uses the same colour token as the flat rows beside it', () => {
    expect(rule('.leaf')).toContain('color: var(--_leaf)') // 🍃
    // 🧭 compact sidebar flat rows: --ab-color-muted (ab-sidebar/styles.module.css)
    expect(rule('.abNavGroup')).toContain('--_leaf: var(--ab-nav-group-leaf, var(--ab-color-muted, #6b5b50))')
    const sidebar = readFileSync(join(__dirname, '../ab-sidebar/styles.module.css'), 'utf8')
    expect(sidebar).toMatch(/\.abSidebar\[data-density='compact'\] \.abSidebarLink \{[^}]*color: var\(--ab-color-muted, #6b5b50\)/)
    // 🧭 comfortable sidebar flat rows inherit the page colour
    expect(css).toContain(":global(.AbSidebar:not([data-density='compact'])) .abNavGroup { --_leaf: var(--ab-nav-group-leaf, inherit); }")
    expect(sidebar).toMatch(/\.abSidebarLink \{[^}]*color: inherit/)
    // 🧭 drawer flat rows (.nv): --ab-color-text
    expect(rule(".abNavGroup[data-variant='drawer']")).toContain('--_leaf: var(--ab-nav-group-leaf, var(--_text))')
    const kit = readFileSync(join(__dirname, '../ab-drawer/kit.module.css'), 'utf8')
    expect(kit).toMatch(/\.nv \{[^}]*color: var\(--ab-color-text, #211a16\)/)
  })
  it('hover tint and the 2px focus-visible ring (link colour, 2px offset)', () => {
    expect(css).toMatch(/\.row:hover[^{]*\{ background: var\(--_hover\)/) // 🖱️
    expect(css).toContain('outline: 2px solid var(--_link); outline-offset: 2px;') // ♿
  })
  it('drawer: 44px rows, 15px parent, 14.5px children', () => {
    expect(rule(".abNavGroup[data-variant='drawer'] .row")).toMatch(/block-size: 44px;.*font-size: 15px/) // 📱
    expect(rule(".abNavGroup[data-variant='drawer'] .leaf")).toMatch(/block-size: 44px;.*font-size: 14\.5px/) // 📱
  })
})
