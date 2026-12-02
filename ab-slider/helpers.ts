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
* @name: AbSlider - Helpers (pure, server-safe)
* @file: ab-slider/helpers.ts
* @type: Pure TypeScript (no React, no 'use client')
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*
* Example usage:
*   1+|> import { resolveAbSliderValue, getAbSliderFraction } from 'ab-nextjs-components/ab-slider/helpers'
*    -|> resolveAbSliderValue(250, { min: 100, max: 700, step: 100 }) // 🧲 → 300 (snapped to the step)
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 📐 the numbers a slider is built on (all optional: an <input type="range"> defaults)
export interface AbSliderRangeInput {
  min?: number; // ⬇️ lowest value (default 0)
  max?: number; // ⬆️ highest value (default 100)
  step?: number; // 🪜 distance between two values (default 1)
}

// ✅ the same numbers after the safety rules ran (always finite, max >= min, step > 0)
export interface AbSliderRange {
  min: number; // ⬇️ lowest value
  max: number; // ⬆️ highest value
  step: number; // 🪜 step size (> 0)
}

// 🧮 how many decimals a number needs (0.25 → 2): the snap rounds to them, so 0.1 + 0.2 never shows as 0.30000000000000004
const decimalsOf = (n: number): number => {
  // 🔬 exponent notation (1e-7) first
  const [mantissa, exponent] = String(n).toLowerCase().split('e');
  // 🔢 digits after the dot in the mantissa
  const fraction = (mantissa.split('.')[1] ?? '').length;
  // ➕ shift by the exponent, never below zero
  return Math.max(0, fraction - Number(exponent ?? 0));
};

/**
 * 🛡️ resolveAbSliderRange — turn whatever the consumer passed into a safe range:
 * - 🚫 NaN / Infinity fall back to the defaults (0, 100, 1)
 * - ↕️ `max` below `min` collapses onto `min` (a one-value slider, never a negative range)
 * - 🪜 a `step` of 0 or less (or not a number) becomes 1
 */
export const resolveAbSliderRange = ({ min, max, step }: AbSliderRangeInput = {}): AbSliderRange => {
  // ⬇️ a finite min, else 0
  const lo = typeof min === 'number' && Number.isFinite(min) ? min : 0;
  // ⬆️ a finite max, else 100 …
  const rawHi = typeof max === 'number' && Number.isFinite(max) ? max : 100;
  // ↕️ … never below min
  const hi = Math.max(lo, rawHi);
  // 🪜 a finite step above zero, else 1
  const st = typeof step === 'number' && Number.isFinite(step) && step > 0 ? step : 1;
  // 📦 the safe range
  return { min: lo, max: hi, step: st };
};

/**
 * 🧲 resolveAbSliderValue — clamp a value into the range AND snap it to the nearest step
 * (steps count from `min`, exactly like <input type="range">: min 5, step 10 → 5, 15, 25…).
 * The last step may stop short of `max` (0–100 step 30 → 90): the value never exceeds the last real step.
 * NaN / non-numbers become `min`.
 */
export const resolveAbSliderValue = (value: number, input: AbSliderRangeInput = {}): number => {
  // 🛡️ the safe numbers
  const { min, max, step } = resolveAbSliderRange(input);
  // 🚫 not a number → the start
  if (typeof value !== 'number' || !Number.isFinite(value)) return min;
  // ✂️ inside the range first
  const clamped = Math.min(max, Math.max(min, value));
  // 🪜 how many whole steps from min (nearest)
  const steps = Math.round((clamped - min) / step);
  // 🪜 the last whole step that still fits under max
  const lastStep = Math.floor((max - min) / step + 1e-9);
  // 🎯 snapped value, never past the last real step
  const snapped = min + Math.min(steps, lastStep) * step;
  // 🧼 trim float noise (0.1 + 0.2) to the decimals min / step really have
  const digits = Math.max(decimalsOf(min), decimalsOf(step));
  // ✅ done
  return Number(snapped.toFixed(digits));
};

/**
 * 📊 getAbSliderFraction — where a value sits between min and max, from 0 to 1 (drives the filled part of the track).
 * A one-value slider (min === max) reports 0 so there is never a divide by zero.
 */
export const getAbSliderFraction = (value: number, input: AbSliderRangeInput = {}): number => {
  // 🛡️ the safe numbers
  const { min, max } = resolveAbSliderRange(input);
  // 🟰 nothing to measure
  if (max === min) return 0;
  // ✂️ keep it between 0 and 1
  return Math.min(1, Math.max(0, (value - min) / (max - min)));
};

// ⌨️ the keys a slider answers to (everything else keeps its normal job, e.g. Tab)
export type AbSliderKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End' | 'PageUp' | 'PageDown';

/**
 * 🪜 getAbSliderPageStep — how far PageUp / PageDown jump: 10% of the range, rounded to a whole number of steps,
 * and never less than one step (0–100 step 1 → 10; 100–700 step 100 → 100).
 * A consumer-supplied `pageStep` wins (it is snapped to whole steps and kept at one step or more).
 */
export const getAbSliderPageStep = (input: AbSliderRangeInput = {}, pageStep?: number): number => {
  // 🛡️ the safe numbers
  const { min, max, step } = resolveAbSliderRange(input);
  // 🎚️ the wanted jump: the consumer's, else 10% of the range
  const wanted = typeof pageStep === 'number' && Number.isFinite(pageStep) && pageStep > 0 ? pageStep : (max - min) / 10;
  // 🪜 whole steps, at least one
  return Math.max(1, Math.round(wanted / step)) * step;
};

/**
 * ⌨️ getAbSliderKeyValue — the value a key press moves to, or `null` when the key is not a slider key.
 * - ➡️ ArrowRight / ⬆️ ArrowUp add one step, ⬅️ ArrowLeft / ⬇️ ArrowDown remove one
 * - 🌍 in right-to-left layouts the SIDEWAYS arrows swap (ArrowLeft adds), because the track runs the other way;
 *   up / down never swap
 * - ⏮️ Home → min, ⏭️ End → max
 * - 📄 PageUp / PageDown jump by `getAbSliderPageStep`
 * The result is always clamped and snapped.
 */
export const getAbSliderKeyValue = (key: string, value: number, input: AbSliderRangeInput = {}, options: { rtl?: boolean; pageStep?: number } = {}): number | null => {
  // 🛡️ the safe numbers
  const range = resolveAbSliderRange(input);
  // 🧲 where we are now (clamped, snapped)
  const now = resolveAbSliderValue(value, range);
  // 🌍 the sideways arrows flip in RTL
  const side = options.rtl ? -1 : 1;
  // 📄 the Page jump
  const page = getAbSliderPageStep(range, options.pageStep);
  // 🗺️ key → target
  switch (key) {
    case 'ArrowRight': return resolveAbSliderValue(now + side * range.step, range); // ➡️
    case 'ArrowLeft': return resolveAbSliderValue(now - side * range.step, range); // ⬅️
    case 'ArrowUp': return resolveAbSliderValue(now + range.step, range); // ⬆️ never flips
    case 'ArrowDown': return resolveAbSliderValue(now - range.step, range); // ⬇️ never flips
    case 'PageUp': return resolveAbSliderValue(now + page, range); // 📄⬆️
    case 'PageDown': return resolveAbSliderValue(now - page, range); // 📄⬇️
    case 'Home': return range.min; // ⏮️
    case 'End': return resolveAbSliderValue(range.max, range); // ⏭️ the last real step
    default: return null; // 🤷 not ours
  }
};
