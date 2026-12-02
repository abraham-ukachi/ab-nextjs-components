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
* @name: AbDrawer mouse vs touch body drags tests (0.8.1)
* @file: __tests__/ab-drawer-mouse-body-0.8.1.test.tsx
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
import AbDrawer, { AB_DRAWER_DURATION, type AbDrawerProps } from '../ab-drawer'

// ⏱️ rAF + timers under our control (the drawer animates in)
beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => setTimeout(() => cb(0), 0)); vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id)) })
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); document.body.innerHTML = '' })
// 🎞️ let the open motion finish
const flush = () => act(() => { vi.advanceTimersByTime(AB_DRAWER_DURATION + 50) })
// 🗄️ the sheet
const panel = () => document.querySelector<HTMLElement>('[data-ab-part="drawer"]')!
// 🧱 an open side drawer inside a fake app shell
const mount = (p: Partial<AbDrawerProps>) => {
  const onClose = vi.fn()
  render(<div className="AbAppLayout"><main data-ab-part="main"><a href="/" id="logo">Logo</a><AbDrawer open onClose={onClose} title="Settings" {...p}><p id="text">Some selectable text</p></AbDrawer></main></div>)
  flush()
  return onClose
}
// 🖐️ a synthetic pointer drag with a chosen pointer type: n steps over `ms`
const dragOn = (el: Element, type: 'mouse' | 'touch' | 'pen', from: [number, number], to: [number, number], ms: number, n = 12) => {
  const ev = (k: string, x: number, y: number, t: number) => { const e = new Event(k, { bubbles: true, cancelable: true }); Object.assign(e, { clientX: x, clientY: y, pointerId: 1, button: 0, pointerType: type }); Object.defineProperty(e, 'timeStamp', { value: 1000 + t }); return e }
  act(() => { el.dispatchEvent(ev('pointerdown', from[0], from[1], 0)) })
  for (let i = 1; i <= n; i++) act(() => { el.dispatchEvent(ev('pointermove', from[0] + ((to[0] - from[0]) * i) / n, from[1] + ((to[1] - from[1]) * i) / n, (ms * i) / n)) })
  act(() => { el.dispatchEvent(ev('pointerup', to[0], to[1], ms)) })
}

describe('💻 AbDrawer body drags on hybrid devices (0.8.1)', () => {
  it('a mouse drag across the content of a side drawer does NOT close it (it is a text selection)', () => {
    const onClose = mount({ side: 'left', swipe: true, tier: 'nav' })
    Object.defineProperty(panel(), 'offsetWidth', { value: 320 })
    dragOn(document.getElementById('text')!, 'mouse', [300, 400], [100, 402], 300) // 🖱️ 200px: far past 30%
    expect(onClose).not.toHaveBeenCalled() // 🛑 selection, not a swipe
  })
  it('the same drag with a finger or a pen still closes it', () => {
    for (const type of ['touch', 'pen'] as const) {
      const onClose = mount({ side: 'left', swipe: true, tier: 'nav' })
      Object.defineProperty(panel(), 'offsetWidth', { value: 320 })
      dragOn(document.getElementById('text')!, type, [300, 400], [100, 402], 300)
      expect(onClose, type).toHaveBeenCalledTimes(1) // 👆🖊️
      cleanup(); document.body.innerHTML = ''
    }
  })
  it('a mouse press on the side drawer itself (padding, header) does not close it either', () => {
    const onClose = mount({ side: 'left', swipe: true, tier: 'nav' })
    Object.defineProperty(panel(), 'offsetWidth', { value: 320 })
    dragOn(panel(), 'mouse', [300, 400], [100, 402], 300) // 🖱️
    expect(onClose).not.toHaveBeenCalled()
  })
  it('the bottom sheet handle still takes a mouse drag (an explicit grip)', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('max-width: 767px'), media: q, addEventListener: () => {}, removeEventListener: () => {} }))
    const onClose = mount({ snapPoints: true })
    const handle = document.querySelector('[data-ab-part="drawer-handle"]')!
    dragOn(handle, 'mouse', [195, 60], [195, 160], 80) // 🖱️ a hard swipe down on the grip
    expect(onClose).toHaveBeenCalled() // ✅ unchanged
  })
})
