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
* @name: AbDrawer pointercancel tests (0.8.1)
* @file: __tests__/ab-drawer-pointercancel-0.8.1.test.tsx
* @type: Vitest (happy-dom)
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// @vitest-environment happy-dom

// 🧪 vitest
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
// 🖼️ renderers
import { act, cleanup, render } from '@testing-library/react'
// 🗄️ under test
import AbDrawer, { AB_DRAWER_DURATION } from '../ab-drawer'

// ⏱️ rAF + timers under our control
beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => setTimeout(() => cb(0), 0)); vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id)) })
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); document.body.innerHTML = '' })
// 🎞️ let the open motion finish
const flush = () => act(() => { vi.advanceTimersByTime(AB_DRAWER_DURATION + 50) })
// 🗄️ the sheet
const panel = () => document.querySelector<HTMLElement>('[data-ab-part="drawer"]')!
// 🖐️ one synthetic touch pointer event
const fire = (el: Element, type: string, x: number, t: number) => {
  const e = new Event(type, { bubbles: true, cancelable: true })
  Object.assign(e, { clientX: x, clientY: 400, pointerId: 1, button: 0, pointerType: 'touch' })
  Object.defineProperty(e, 'timeStamp', { value: 1000 + t }) // ⏱️ never 0
  act(() => { el.dispatchEvent(e) })
}

describe('🛑 AbDrawer pointercancel (0.8.1)', () => {
  it('a cancelled drag springs back instead of being released (a cancel is not a swipe)', () => {
    const onClose = vi.fn()
    render(<div className="AbAppLayout"><main data-ab-part="main"><AbDrawer open onClose={onClose} title="Settings" side="left" swipe tier="nav"><p>text</p></AbDrawer></main></div>)
    flush()
    Object.defineProperty(panel(), 'offsetWidth', { value: 320 })
    fire(panel(), 'pointerdown', 300, 0)
    for (let i = 1; i <= 8; i++) fire(panel(), 'pointermove', 300 - i * 25, i * 20) // ⬅️ 200px toward the edge, well past 30%
    expect(panel().hasAttribute('data-dragging')).toBe(true) // 🫳 the sheet is following the finger
    fire(panel(), 'pointercancel', 0, 200) // 🛑 the OS took the touch (clientX is meaningless)
    expect(onClose).not.toHaveBeenCalled() // 🙅 no accidental close
    expect(panel().hasAttribute('data-dragging')).toBe(false) // 🛬 handed back to CSS
    expect(panel().style.transform).toBe('') // ↩️ springs back
  })
  it('a normal release after the same drag still closes it', () => {
    const onClose = vi.fn()
    render(<div className="AbAppLayout"><main data-ab-part="main"><AbDrawer open onClose={onClose} title="Settings" side="left" swipe tier="nav"><p>text</p></AbDrawer></main></div>)
    flush()
    Object.defineProperty(panel(), 'offsetWidth', { value: 320 })
    fire(panel(), 'pointerdown', 300, 0)
    for (let i = 1; i <= 8; i++) fire(panel(), 'pointermove', 300 - i * 25, i * 20)
    fire(panel(), 'pointerup', 100, 200) // ✅ a real release
    expect(onClose).toHaveBeenCalledTimes(1)
  })
  it('a cancel with no drag in progress is harmless', () => {
    const onClose = vi.fn()
    render(<div className="AbAppLayout"><main data-ab-part="main"><AbDrawer open onClose={onClose} title="Settings" side="left" swipe tier="nav"><p>text</p></AbDrawer></main></div>)
    flush()
    fire(panel(), 'pointercancel', 0, 10)
    expect(onClose).not.toHaveBeenCalled() // 🧘
    expect(panel().style.transform).toBe('')
  })
})
