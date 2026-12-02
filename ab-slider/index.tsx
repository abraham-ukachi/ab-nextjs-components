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
* @name: AbSlider
* @file: ab-slider/index.tsx
* @type: Component (client) — accessible native range, 44px touch thumb
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*
* Example usage:
*   1+|> import AbSlider from 'ab-nextjs-components/ab-slider'
*    -|> <AbSlider label="Weight" showValue min={100} max={700} step={100} defaultValue={200} onChange={(weight) => setWeight(weight)} />
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

'use client';

// ⚛️ React
import { forwardRef, useId, useState, type ChangeEvent, type CSSProperties, type KeyboardEvent, type ReactElement } from 'react';
// 🧵 tiny class-name joiner
import clsx from 'clsx';
// 🧮 the pure rules: safe range, snap, fill fraction, keys
import { getAbSliderFraction, getAbSliderKeyValue, resolveAbSliderRange, resolveAbSliderValue } from './helpers';
// 🎨 package-shipped CSS module (no Tailwind scanning of node_modules needed)
import styles from './styles.module.css';

// 📐 public props of <AbSlider />
export interface AbSliderProps {
  // 🏷️ the accessible name (always rendered as a real <label>; visible only with `showLabel`)
  label: string;
  // 👀 show the label above the track (default false: it stays screen-reader only)
  showLabel?: boolean;
  // 🔢 show the current value (the formatted one) at the end of the label row (default false)
  showValue?: boolean;
  // 🎛️ controlled value (pair it with `onChange`); leave it out for an uncontrolled slider
  value?: number;
  // 🌱 starting value of an uncontrolled slider (default: `min`)
  defaultValue?: number;
  // 📣 called with the new value (already clamped + snapped) and the native change event
  onChange?: (value: number, event: ChangeEvent<HTMLInputElement>) => void;
  // ⬇️ lowest value (default 0)
  min?: number;
  // ⬆️ highest value (default 100)
  max?: number;
  // 🪜 distance between two values (default 1)
  step?: number;
  // 📄 how far PageUp / PageDown jump (default: 10% of the range, in whole steps, at least one step)
  pageStep?: number;
  // 🗣️ turns a value into words: the visible value AND `aria-valuetext` (default: the number, e.g. `300`)
  formatValue?: (value: number) => string;
  // 🚫 no interaction, dimmed, skipped by Tab
  disabled?: boolean;
  // 📮 form field name
  name?: string;
  // 🆔 id of the <input> (default: generated, stable across SSR)
  id?: string;
  // 🔗 extra description for screen readers (an id list, like `aria-describedby`)
  'aria-describedby'?: string;
  // 🏷️ extra class names for the wrapper
  className?: string;
  // 🎨 inline style for the wrapper (e.g. a `width`)
  style?: CSSProperties;
}

// 🌍 is this element laid out right-to-left? The nearest `dir` attribute wins, else the computed direction
const isAbRtl = (el: HTMLElement): boolean => {
  // 🧭 the closest explicit dir="rtl" / dir="ltr"
  const dir = el.closest('[dir]')?.getAttribute('dir')?.toLowerCase();
  // ✅ an explicit answer
  if (dir === 'rtl' || dir === 'ltr') return dir === 'rtl';
  // 🧮 otherwise ask the browser (CSS `direction`)
  return typeof getComputedStyle === 'function' && getComputedStyle(el).direction === 'rtl';
};

// ✍️ set a value the way a user would, so React fires a REAL change event (the native setter skips React's value tracker)
const setAbNativeValue = (input: HTMLInputElement, next: number): void => {
  // 🔧 the prototype's own setter
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  // ✍️ write the new value
  setter?.call(input, String(next));
  // 📣 tell React (it listens to `input`)
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

/**
 * 🎚️ AbSlider — a single-thumb range built on the native `<input type="range">`:
 * - ♿ the browser gives it `role="slider"`, `aria-valuemin / max / now`, focus and pointer / touch dragging;
 *   we add `aria-valuetext` (from `formatValue`) and a real `<label>`
 * - ⌨️ ←/→ (↑/↓) move one step, Home / End jump to the ends, PageUp / PageDown jump by `pageStep`; in right-to-left
 *   layouts ←/→ swap. Handled here so every browser behaves the same
 * - 👆 the thumb is a 44×44 hit area whenever any pointer is coarse (touch phones, tablets and touch laptops)
 * - 🎛️ controlled (`value` + `onChange`) or uncontrolled (`defaultValue`)
 * - 🚫 no CSS transitions, so there is nothing to tone down for `prefers-reduced-motion`
 */
const AbSlider = forwardRef<HTMLInputElement, AbSliderProps>(function AbSlider(props, ref): ReactElement {
  const { label, showLabel = false, showValue = false, value, defaultValue, onChange, min, max, step, pageStep, formatValue, disabled = false, name, className, style } = props;
  // 🛡️ safe numbers (max ≥ min, step > 0 …)
  const range = resolveAbSliderRange({ min, max, step });
  // 🆔 a stable id for the label ↔ input link
  const autoId = useId();
  const id = props.id ?? autoId;
  // 🎛️ controlled when a value is given
  const isControlled = value !== undefined;
  // 🌱 the uncontrolled value lives here
  const [inner, setInner] = useState<number>(() => resolveAbSliderValue(defaultValue ?? range.min, range));
  // 🧲 the value we show: clamped + snapped, whoever owns it
  const current = resolveAbSliderValue(isControlled ? value : inner, range);
  // 🗣️ the words for it (also the visible value)
  const text = formatValue ? formatValue(current) : String(current);
  // 📊 0..1 for the filled part of the track
  const fraction = getAbSliderFraction(current, range);

  // 📣 one place that applies a change (a drag, a tap on the track, or a key)
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    // 🧲 the browser's number, clamped + snapped
    const next = resolveAbSliderValue(Number(event.target.value), range);
    // 🌱 uncontrolled: keep it
    if (!isControlled) setInner(next);
    // 📣 tell the parent
    onChange?.(next, event);
  };

  // ⌨️ our own key map (same result in every browser, RTL aware)
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // 🚫 nothing to do while disabled, and leave shortcuts (Ctrl/Alt/Meta + key) alone
    if (disabled || event.altKey || event.ctrlKey || event.metaKey) return;
    // 🎯 where this key goes (null = not a slider key)
    const next = getAbSliderKeyValue(event.key, current, range, { rtl: isAbRtl(event.currentTarget), pageStep });
    // 🤷 Tab, letters … keep their normal job
    if (next === null) return;
    // 🛑 no page scroll, no native double move
    event.preventDefault();
    // ✍️ a real change event, but only when the value really moves
    if (next !== current) setAbNativeValue(event.currentTarget, next);
  };

  // 🧱 render
  return (
    <div
      // 🏷️ stable public class + module class + consumer class
      className={clsx('AbSlider', styles.abSlider, className)}
      // 🎨 the filled share of the track as a CSS custom property, plus the consumer's style
      style={{ ...style, '--ab-slider-fill': fraction } as CSSProperties}
      // 🚧 styling hook for the dimmed look
      data-disabled={disabled ? 'true' : undefined}
      // 🔖 part hook
      data-ab-part="slider"
    >
      {/* 🏷️ visible label and / or value row */}
      {(showLabel || showValue) && (
        <div className={styles.head}>
          {/* 🏷️ the real label, shown */}
          {showLabel && <label htmlFor={id} className={styles.label}>{label}</label>}
          {/* 🔢 the value as text; the input already announces it through aria-valuetext, so hide this copy from AT */}
          {showValue && <span className={styles.value} aria-hidden="true" data-ab-part="slider-value">{text}</span>}
        </div>
      )}
      {/* 🙈 the same label, for screen readers only */}
      {!showLabel && <label htmlFor={id} className={styles.srOnly}>{label}</label>}
      {/* 🎚️ the native range */}
      <input
        // 🔗 label link
        id={id}
        // 🎚️ it is a range
        type="range"
        // 🧱 forwarded ref
        ref={ref}
        // 🎨 module class
        className={styles.input}
        // 📮 optional form name
        name={name}
        // ⬇️⬆️🪜 the safe numbers
        min={range.min}
        max={range.max}
        step={range.step}
        // 🧲 always controlled by React (so a clamped value can't drift from the DOM)
        value={current}
        // 🚫 native disabled: skipped by Tab, no pointer
        disabled={disabled}
        // 🗣️ "300" or whatever formatValue says ("Weight 300, regular")
        aria-valuetext={text}
        // 🔗 optional extra description
        aria-describedby={props['aria-describedby']}
        // 📣 drags / taps on the track
        onChange={handleChange}
        // ⌨️ keys
        onKeyDown={handleKeyDown}
      />
    </div>
  );
});

// 📦 default export
export default AbSlider;
