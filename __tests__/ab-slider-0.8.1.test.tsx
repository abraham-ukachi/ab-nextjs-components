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
* @name: AbSlider component tests (0.8.1)
* @file: __tests__/ab-slider-0.8.1.test.tsx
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
import { afterEach, describe, expect, it, vi } from 'vitest'
// 🖼️ renderers
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
// ⚛️ React
import { createRef, useState } from 'react'
// 🎚️ under test
import AbSlider from '../ab-slider'

// 🧹 unmount between tests
afterEach(cleanup)

// 🎨 the icon-weight slider the docs need: 100 → 700 in steps of 100
const weight = { min: 100, max: 700, step: 100 }
// 🔎 the native range of the current render
const range = (): HTMLInputElement => screen.getByRole('slider') as HTMLInputElement
// ⌨️ press one key on the range
const press = (key: string, init: Record<string, unknown> = {}) => fireEvent.keyDown(range(), { key, ...init })

describe('🎚️ AbSlider markup', () => {
  it('is a native range with min / max / step, a linked label and aria-valuetext', () => {
    render(<AbSlider label="Weight" {...weight} defaultValue={200} />)
    const input = range() // 🎚️
    expect(input.type).toBe('range') // ✅ native role=slider
    expect([input.min, input.max, input.step, input.value]).toEqual(['100', '700', '100', '200']) // 🔢
    expect(input.getAttribute('aria-valuetext')).toBe('200') // 🗣️ default text
    expect(screen.getByLabelText('Weight')).toBe(input) // 🔗 a real <label for>
    expect(input.getAttribute('aria-describedby')).toBeNull() // 🧹 only when asked
  })
  it('formatValue drives aria-valuetext and the visible value (which is hidden from AT)', () => {
    render(<AbSlider label="Weight" {...weight} defaultValue={300} showValue formatValue={(v) => `${v} (regular)`} />)
    expect(range().getAttribute('aria-valuetext')).toBe('300 (regular)') // 🗣️
    const shown = document.querySelector('[data-ab-part="slider-value"]')! // 🔢
    expect(shown.textContent).toBe('300 (regular)') // 👀
    expect(shown.getAttribute('aria-hidden')).toBe('true') // 🙈 no double announcement
  })
  it('the label is screen-reader only unless showLabel', () => {
    const { unmount } = render(<AbSlider label="Weight" />)
    expect(document.querySelector('label')!.className).toContain('srOnly') // 🙈
    unmount()
    render(<AbSlider label="Weight" showLabel />)
    expect(document.querySelector('label')!.className).not.toContain('srOnly') // 👀
    expect(document.querySelector('label')!.textContent).toBe('Weight') // 🏷️
  })
  it('uses the native defaults (0, 100, 1) and starts at min', () => {
    render(<AbSlider label="Volume" />)
    expect([range().min, range().max, range().step, range().value]).toEqual(['0', '100', '1', '0']) // 🧱
  })
  it('passes name, id, aria-describedby, className and style to the right nodes', () => {
    render(<AbSlider label="Weight" name="w" id="weight" aria-describedby="hint" className="mine" style={{ width: 240 }} />)
    expect([range().name, range().id, range().getAttribute('aria-describedby')]).toEqual(['w', 'weight', 'hint']) // 📮
    const root = document.querySelector('.AbSlider') as HTMLElement // 🏷️
    expect(root.className).toContain('mine') // 🏷️
    expect(root.style.width).toBe('240px') // 🎨
  })
  it('exposes the filled share of the track as --ab-slider-fill (0..1)', () => {
    render(<AbSlider label="Weight" {...weight} defaultValue={400} />)
    const root = document.querySelector('.AbSlider') as HTMLElement
    expect(root.style.getPropertyValue('--ab-slider-fill')).toBe('0.5') // 📊 400 of 100..700
  })
  it('server-renders the same range (no hooks that need the browser)', () => {
    const out = renderToStaticMarkup(<AbSlider label="Weight" {...weight} defaultValue={200} showValue />)
    expect(out).toContain('type="range"') // 🎚️
    expect(out).toContain('aria-valuetext="200"') // 🗣️
    expect(out).toContain('value="200"') // 🔢
  })
  it('forwards its ref to the <input>', () => {
    const ref = createRef<HTMLInputElement>()
    render(<AbSlider label="Weight" ref={ref} />)
    expect(ref.current).toBe(range()) // 🧱
  })
})

describe('🎛️ uncontrolled', () => {
  it('snaps defaultValue (and clamps it into the range)', () => {
    const { unmount } = render(<AbSlider label="Weight" {...weight} defaultValue={249} />)
    expect(range().value).toBe('200') // 🧲
    unmount()
    render(<AbSlider label="Weight" {...weight} defaultValue={9000} />)
    expect(range().value).toBe('700') // ✂️
  })
  it('keeps its own value and reports a number plus the native event', () => {
    const onChange = vi.fn()
    render(<AbSlider label="Weight" {...weight} defaultValue={200} onChange={onChange} />)
    fireEvent.change(range(), { target: { value: '500' } }) // 👆 a drag / tap
    expect(range().value).toBe('500') // 🌱 kept
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0]).toBe(500) // 🔢 a number, not '500'
    expect(onChange.mock.calls[0][1].target).toBe(range()) // 📣 the event
  })
  it('snaps what the browser reports', () => {
    const onChange = vi.fn()
    render(<AbSlider label="Weight" {...weight} defaultValue={200} onChange={onChange} />)
    fireEvent.change(range(), { target: { value: '549' } })
    expect(onChange).toHaveBeenLastCalledWith(500, expect.anything()) // 🧲
  })
})

describe('🎛️ controlled', () => {
  // 🧪 a parent that owns the value
  const Parent = ({ onChange }: { onChange?: (v: number) => void }) => {
    const [v, setV] = useState(200)
    return <AbSlider label="Weight" {...weight} value={v} onChange={(next) => { setV(next); onChange?.(next) }} />
  }
  it('follows the parent', () => {
    const onChange = vi.fn()
    render(<Parent onChange={onChange} />)
    press('ArrowRight')
    expect(range().value).toBe('300') // ✅ the parent accepted it
    expect(onChange).toHaveBeenCalledWith(300)
  })
  it('stays put when the parent does not accept the change', () => {
    const onChange = vi.fn()
    render(<AbSlider label="Weight" {...weight} value={200} onChange={onChange} />)
    press('End')
    expect(onChange).toHaveBeenCalledWith(700, expect.anything()) // 📣 asked
    expect(range().value).toBe('200') // 🔒 not applied
  })
  it('clamps and snaps an out-of-range or off-step value', () => {
    const { rerender } = render(<AbSlider label="Weight" {...weight} value={9999} />)
    expect(range().value).toBe('700') // ✂️
    rerender(<AbSlider label="Weight" {...weight} value={330} />)
    expect(range().value).toBe('300') // 🧲
    expect(range().getAttribute('aria-valuetext')).toBe('300') // 🗣️ the shown value, not the raw one
  })
})

describe('⌨️ keyboard', () => {
  it('←/→ and ↑/↓ move one step', () => {
    render(<AbSlider label="Weight" {...weight} defaultValue={300} />)
    press('ArrowRight'); expect(range().value).toBe('400') // ➡️
    press('ArrowUp'); expect(range().value).toBe('500') // ⬆️
    press('ArrowLeft'); expect(range().value).toBe('400') // ⬅️
    press('ArrowDown'); expect(range().value).toBe('300') // ⬇️
  })
  it('Home / End jump to the ends', () => {
    render(<AbSlider label="Weight" {...weight} defaultValue={300} />)
    press('End'); expect(range().value).toBe('700') // ⏭️
    press('Home'); expect(range().value).toBe('100') // ⏮️
  })
  it('PageUp / PageDown jump by pageStep (default 10% of the range, at least one step)', () => {
    const { unmount } = render(<AbSlider label="Volume" defaultValue={20} />)
    press('PageUp'); expect(range().value).toBe('30') // 📄⬆️
    press('PageDown'); press('PageDown'); expect(range().value).toBe('10') // 📄⬇️
    unmount()
    render(<AbSlider label="Weight" {...weight} defaultValue={100} pageStep={300} />)
    press('PageUp'); expect(range().value).toBe('400') // 🎚️ custom
  })
  it('stops at the ends without firing onChange', () => {
    const onChange = vi.fn()
    render(<AbSlider label="Weight" {...weight} defaultValue={700} onChange={onChange} />)
    press('ArrowRight'); press('End'); press('PageUp')
    expect(onChange).not.toHaveBeenCalled() // 🧱 nothing moved
    expect(range().value).toBe('700')
  })
  it('swaps ←/→ (not ↑/↓) inside dir="rtl"', () => {
    render(<div dir="rtl"><AbSlider label="Weight" {...weight} defaultValue={300} /></div>)
    press('ArrowLeft'); expect(range().value).toBe('400') // 🌍 left = forward
    press('ArrowRight'); press('ArrowRight'); expect(range().value).toBe('200') // 🌍
    press('ArrowUp'); expect(range().value).toBe('300') // ⬆️ never flips
  })
  it('an inner dir="ltr" beats an outer rtl', () => {
    render(<div dir="rtl"><div dir="ltr"><AbSlider label="Weight" {...weight} defaultValue={300} /></div></div>)
    press('ArrowRight'); expect(range().value).toBe('400') // ➡️
  })
  it('prevents the page scroll for slider keys but leaves Tab and shortcuts alone', () => {
    render(<AbSlider label="Weight" {...weight} defaultValue={300} />)
    expect(fireEvent.keyDown(range(), { key: 'ArrowRight' })).toBe(false) // 🛑 prevented
    expect(fireEvent.keyDown(range(), { key: 'Tab' })).toBe(true) // ⇥ free
    expect(fireEvent.keyDown(range(), { key: 'ArrowRight', ctrlKey: true })).toBe(true) // ⌘ shortcut untouched
    expect(fireEvent.keyDown(range(), { key: 'Home', metaKey: true })).toBe(true)
    expect(range().value).toBe('400') // only the plain press moved it
  })
})

describe('🚫 disabled', () => {
  it('is natively disabled, marked, and ignores keys', () => {
    const onChange = vi.fn()
    render(<AbSlider label="Weight" {...weight} defaultValue={300} disabled onChange={onChange} />)
    expect(range().disabled).toBe(true) // 🚫 skipped by Tab
    expect(document.querySelector('.AbSlider')!.getAttribute('data-disabled')).toBe('true') // 🌫️
    press('ArrowRight')
    expect(onChange).not.toHaveBeenCalled() // 🙅
    expect(range().value).toBe('300')
  })
})

describe('🛡️ odd numbers', () => {
  it('max below min renders a one-value slider instead of crashing', () => {
    render(<AbSlider label="Weight" min={50} max={10} defaultValue={80} />)
    expect([range().min, range().max, range().value]).toEqual(['50', '50', '50']) // 🟰
  })
  it('a step of 0 falls back to 1', () => {
    render(<AbSlider label="Weight" step={0} defaultValue={5} />)
    expect(range().step).toBe('1') // 🪜
  })
})
