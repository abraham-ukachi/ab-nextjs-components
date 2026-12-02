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
* @name: useAbEdgeSwipe hybrid pointer contract tests (0.8.1)
* @file: __tests__/use-ab-edge-swipe-hybrid-0.8.1.test.tsx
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
// 🖼️ renderer
import { cleanup, render } from '@testing-library/react'
// 🤏 under test
import { useAbEdgeSwipe } from '../ab-drawer'

// 💻 a touch laptop exposes touch events AND has a mouse: `ontouchstart` exists on window
beforeEach(() => { (window as unknown as Record<string, unknown>).ontouchstart = null })
afterEach(() => { cleanup(); document.body.innerHTML = ''; delete (window as unknown as Record<string, unknown>).ontouchstart })

// 🖐️ one synthetic event (pointer or touch) with a fixed timestamp
const fire = (target: Element, kind: string, x: number, t: number, extra: Record<string, unknown> = {}) => {
  const e = new Event(kind, { bubbles: true, cancelable: true })
  Object.assign(e, { clientX: x, clientY: 400, pointerId: 1, ...extra })
  Object.defineProperty(e, 'timeStamp', { value: 1000 + t })
  target.dispatchEvent(e)
}
// 🖊️🖱️ a pointer-event swipe (pen / mouse): down, 8 moves, up
const pointerSwipe = (target: Element, type: 'mouse' | 'pen' | 'touch', x0: number, x1: number, ms: number) => {
  fire(target, 'pointerdown', x0, 0, { pointerType: type })
  for (let i = 1; i <= 8; i++) fire(target, 'pointermove', x0 + ((x1 - x0) * i) / 8, (ms * i) / 8, { pointerType: type })
  fire(target, 'pointerup', x1, ms, { pointerType: type })
}
// 👆 touch events for one finger: start, 8 moves, end
const touchSwipe = (target: Element, x0: number, x1: number, ms: number) => {
  const t = (x: number) => ({ clientX: x, clientY: 400, identifier: 1 })
  fire(target, 'touchstart', x0, 0, { touches: [t(x0)], changedTouches: [t(x0)] })
  for (let i = 1; i <= 8; i++) { const x = x0 + ((x1 - x0) * i) / 8; fire(target, 'touchmove', x, (ms * i) / 8, { touches: [t(x)], changedTouches: [t(x)] }) }
  fire(target, 'touchend', x1, ms, { touches: [], changedTouches: [t(x1)] })
}
// 🧪 a left-edge probe in a 390px app box
function Probe({ onOpen }: { onOpen: () => void }) {
  useAbEdgeSwipe({ edge: 'left', onOpen })
  return <div className="AbAppLayout" id="app"><p id="page">page</p></div>
}
// 📏 give the app box a size (happy-dom has no layout)
const stubBox = () => { document.getElementById('app')!.getBoundingClientRect = () => ({ left: 0, right: 390, top: 0, bottom: 844, width: 390, height: 844, x: 0, y: 0, toJSON: () => ({}) }) }
// 🔎 the page paragraph
const page = () => document.getElementById('page')!

describe('💻 useAbEdgeSwipe on a touch laptop (touch events + mouse + pen)', () => {
  it('the mouse never edge-swipes, even though touch events exist', () => {
    const onOpen = vi.fn(); render(<Probe onOpen={onOpen} />); stubBox()
    pointerSwipe(page(), 'mouse', 10, 200, 200) // 🖱️
    expect(onOpen).not.toHaveBeenCalled() // 🙅
  })
  it('one real finger gesture (pointer events AND touch events, as browsers send them) opens exactly once', () => {
    const onOpen = vi.fn(); render(<Probe onOpen={onOpen} />); stubBox()
    // 👆 the browser fires both families for one finger: the touch path owns it, the pointer copy is ignored
    fire(page(), 'pointerdown', 10, 0, { pointerType: 'touch' })
    touchSwipe(page(), 10, 200, 200)
    fire(page(), 'pointerup', 200, 200, { pointerType: 'touch' })
    expect(onOpen).toHaveBeenCalledTimes(1) // 1️⃣
  })
  it('a pen swipe opens through the pointer path', () => {
    const onOpen = vi.fn(); render(<Probe onOpen={onOpen} />); stubBox()
    pointerSwipe(page(), 'pen', 10, 200, 200) // 🖊️
    expect(onOpen).toHaveBeenCalledTimes(1)
  })
  it('switching between finger, mouse and pen leaves no stale state behind', () => {
    const onOpen = vi.fn(); render(<Probe onOpen={onOpen} />); stubBox()
    touchSwipe(page(), 10, 200, 200) // 👆
    pointerSwipe(page(), 'mouse', 10, 200, 200) // 🖱️ ignored
    pointerSwipe(page(), 'pen', 10, 200, 200) // 🖊️
    touchSwipe(page(), 10, 200, 200) // 👆 again
    expect(onOpen).toHaveBeenCalledTimes(3) // ✅ finger, pen, finger
  })
  it('a mouse press in the middle of a finger gesture does not cancel it', () => {
    const onOpen = vi.fn(); render(<Probe onOpen={onOpen} />); stubBox()
    const t = (x: number) => ({ clientX: x, clientY: 400, identifier: 1 })
    fire(page(), 'touchstart', 10, 0, { touches: [t(10)], changedTouches: [t(10)] })
    fire(page(), 'touchmove', 60, 50, { touches: [t(60)], changedTouches: [t(60)] })
    pointerSwipe(page(), 'mouse', 300, 320, 50) // 🖱️ a stray mouse click / drag
    fire(page(), 'touchmove', 200, 150, { touches: [t(200)], changedTouches: [t(200)] })
    fire(page(), 'touchend', 200, 200, { touches: [], changedTouches: [t(200)] })
    expect(onOpen).toHaveBeenCalledTimes(1) // 👆 the finger still wins
  })
})
