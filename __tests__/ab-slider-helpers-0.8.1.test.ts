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
* @name: AbSlider helpers tests (0.8.1)
* @file: __tests__/ab-slider-helpers-0.8.1.test.ts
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
// 🎚️ the pure slider rules
import { getAbSliderFraction, getAbSliderKeyValue, getAbSliderPageStep, resolveAbSliderRange, resolveAbSliderValue } from '../ab-slider/helpers'

// 🎨 the icon-weight slider the docs need: 100 → 700 in steps of 100
const weight = { min: 100, max: 700, step: 100 }

describe('🛡️ resolveAbSliderRange', () => {
  it('uses the <input type="range"> defaults (0, 100, 1)', () => {
    expect(resolveAbSliderRange()).toEqual({ min: 0, max: 100, step: 1 }) // 🧱
  })
  it('ignores NaN / Infinity / a step of 0 or less', () => {
    expect(resolveAbSliderRange({ min: NaN, max: Infinity, step: 0 })).toEqual({ min: 0, max: 100, step: 1 }) // 🚫
    expect(resolveAbSliderRange({ step: -5 }).step).toBe(1) // 🪜
  })
  it('collapses max below min onto min (one value, no negative range)', () => {
    expect(resolveAbSliderRange({ min: 50, max: 10 })).toEqual({ min: 50, max: 50, step: 1 }) // ↕️
  })
})

describe('🧲 resolveAbSliderValue', () => {
  it('snaps to the nearest step and clamps into the range (100–700 step 100)', () => {
    expect(resolveAbSliderValue(249, weight)).toBe(200) // ⬇️
    expect(resolveAbSliderValue(250, weight)).toBe(300) // ⬆️ halves round up
    expect(resolveAbSliderValue(0, weight)).toBe(100) // ✂️ low
    expect(resolveAbSliderValue(9000, weight)).toBe(700) // ✂️ high
  })
  it('counts steps from min, like the native input (min 5, step 10 → 5, 15, 25…)', () => {
    expect(resolveAbSliderValue(14, { min: 5, max: 95, step: 10 })).toBe(15) // 🧮
  })
  it('never lands past the last real step (0–100 step 30 → 90)', () => {
    expect(resolveAbSliderValue(100, { min: 0, max: 100, step: 30 })).toBe(90) // 🪜
  })
  it('keeps decimals clean (no 0.30000000000000004)', () => {
    expect(resolveAbSliderValue(0.3, { min: 0, max: 1, step: 0.1 })).toBe(0.3) // 🧼
    expect(resolveAbSliderValue(0.1 + 0.2, { min: 0, max: 1, step: 0.1 })).toBe(0.3) // 🧼
  })
  it('turns NaN into min', () => {
    expect(resolveAbSliderValue(NaN, weight)).toBe(100) // 🚫
  })
})

describe('📊 getAbSliderFraction', () => {
  it('goes from 0 at min to 1 at max', () => {
    expect(getAbSliderFraction(100, weight)).toBe(0) // ⬇️
    expect(getAbSliderFraction(400, weight)).toBe(0.5) // 🟰
    expect(getAbSliderFraction(700, weight)).toBe(1) // ⬆️
  })
  it('stays inside 0..1 and never divides by zero', () => {
    expect(getAbSliderFraction(9000, weight)).toBe(1) // ✂️
    expect(getAbSliderFraction(5, { min: 5, max: 5 })).toBe(0) // 🟰
  })
})

describe('🪜 getAbSliderPageStep', () => {
  it('is 10% of the range in whole steps, at least one step', () => {
    expect(getAbSliderPageStep({})).toBe(10) // 0–100 step 1
    expect(getAbSliderPageStep(weight)).toBe(100) // 60 → one step
    expect(getAbSliderPageStep({ min: 0, max: 1000, step: 10 })).toBe(100) // 📄
  })
  it('honours a custom pageStep, snapped to whole steps', () => {
    expect(getAbSliderPageStep(weight, 250)).toBe(300) // 🎚️
    expect(getAbSliderPageStep(weight, 0)).toBe(100) // 🚫 invalid → default
  })
})

describe('⌨️ getAbSliderKeyValue (←/→/↑/↓/Home/End/PageUp/PageDown)', () => {
  it('arrows move one step and stop at the ends', () => {
    expect(getAbSliderKeyValue('ArrowRight', 300, weight)).toBe(400) // ➡️
    expect(getAbSliderKeyValue('ArrowUp', 300, weight)).toBe(400) // ⬆️
    expect(getAbSliderKeyValue('ArrowLeft', 300, weight)).toBe(200) // ⬅️
    expect(getAbSliderKeyValue('ArrowDown', 300, weight)).toBe(200) // ⬇️
    expect(getAbSliderKeyValue('ArrowRight', 700, weight)).toBe(700) // 🧱 max
    expect(getAbSliderKeyValue('ArrowLeft', 100, weight)).toBe(100) // 🧱 min
  })
  it('Home / End jump to the ends', () => {
    expect(getAbSliderKeyValue('Home', 400, weight)).toBe(100) // ⏮️
    expect(getAbSliderKeyValue('End', 400, weight)).toBe(700) // ⏭️
    expect(getAbSliderKeyValue('End', 0, { min: 0, max: 100, step: 30 })).toBe(90) // 🪜 last real step
  })
  it('PageUp / PageDown jump by the page step', () => {
    expect(getAbSliderKeyValue('PageUp', 20, {})).toBe(30) // 📄⬆️ 0–100
    expect(getAbSliderKeyValue('PageDown', 20, {})).toBe(10) // 📄⬇️
    expect(getAbSliderKeyValue('PageUp', 100, weight, { pageStep: 300 })).toBe(400) // 🎚️
  })
  it('flips ONLY the sideways arrows in RTL', () => {
    expect(getAbSliderKeyValue('ArrowLeft', 300, weight, { rtl: true })).toBe(400) // 🌍
    expect(getAbSliderKeyValue('ArrowRight', 300, weight, { rtl: true })).toBe(200) // 🌍
    expect(getAbSliderKeyValue('ArrowUp', 300, weight, { rtl: true })).toBe(400) // ⬆️ never flips
    expect(getAbSliderKeyValue('ArrowDown', 300, weight, { rtl: true })).toBe(200) // ⬇️ never flips
  })
  it('returns null for keys that are not the slider\'s (Tab, Enter, letters)', () => {
    for (const k of ['Tab', 'Enter', 'a', ' ', 'Escape']) expect(getAbSliderKeyValue(k, 300, weight), k).toBeNull() // 🤷
  })
  it('snaps an off-step current value before moving', () => {
    expect(getAbSliderKeyValue('ArrowRight', 330, weight)).toBe(400) // 🧲 330 → 300 → 400
  })
})
