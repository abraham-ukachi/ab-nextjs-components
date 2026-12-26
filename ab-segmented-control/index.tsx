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
* @name: AbSegmentedControl (G13)
* @file: ab-segmented-control/index.tsx
* @type: Client component
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*
* Example usage:
*   1+|> <AbSegmentedControl aria-label="Auth view" mode="tabs" value={tab} onChange={setTab} options={[{ value: 'login', label: 'Sign in' }, { value: 'register', label: 'Create account' }]} />
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/


'use client';

// ⚛️ React
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
// 🧵 classes
import clsx from 'clsx';
// 🔣 icons
import AbIcon from '../ab-icon';
// 🎨 styles
import styles from './styles.module.css';

/** 🎛️ A single option inside AbSegmentedControl (2–4 mutually exclusive segments). */
export interface AbSegmentedOption<T extends string = string> {
  /** 🔑 Unique option value. */
  value: T;
  /** 🏷️ Required visible label (never truncated or hidden). */
  label: ReactNode;
  /** 🔣 Optional 16px leading icon (AbIcons glyph name or ReactNode, 6px gap). */
  icon?: string | ReactNode;
  /** 🚫 Disable this individual segment (skipped by arrow keys). */
  disabled?: boolean;
  /** 🆔 Optional explicit DOM id for this segment (useful for tabpanel aria-labelledby). */
  id?: string;
  /** 🧭 Optional panel id for aria-controls when mode="tabs". */
  controls?: string;
}

/**
 * 🎛️ Props for AbSegmentedControl — a 2–4 segment WCAG AA control supporting
 * form-value radiogroup (automatic arrow selection) and panel-switching tablist
 * (manual Enter/Space activation), sliding active pill, roving tabindex, and
 * automatic vertical stacking on narrow widths / long localized strings.
 */
export interface AbSegmentedControlProps<T extends string = string> {
  /** 📋 Mutually exclusive segment options (2–4 items). */
  options: readonly AbSegmentedOption<T>[];
  /** 🎯 Controlled active value. */
  value?: T;
  /** 🎯 Uncontrolled initial active value (defaults to first enabled option). */
  defaultValue?: T;
  /** 🔄 Called when the active segment changes. */
  onChange?: (value: T) => void;
  /** ♿ Semantics mode: "radio" (default, form value) or "tabs" (panel switching, manual activation). */
  mode?: 'radio' | 'tabs';
  /** 📝 Optional form field name; renders a hidden input in radio mode for native form submission. */
  name?: string;
  /** 📏 Stretch full container width (default: true; false = fit-content on fine pointers, full width on coarse). */
  fullWidth?: boolean;
  /** 🚫 Disable the entire control. */
  disabled?: boolean;
  /** 📚 Force vertical single-column stacking (also engages automatically on narrow overflow / >2-line wrap). */
  stacked?: boolean;
  /** 🆔 Optional DOM id on the outer track. */
  id?: string;
  /** ♿ Localized accessible name for the group/tablist. */
  'aria-label'?: string;
  /** ♿ Id of an element labelling the group/tablist. */
  'aria-labelledby'?: string;
  /** 🏷️ Additional class name on the outer track. */
  className?: string;
}

/** 📐 Measured pill geometry inside the track. */
interface PillRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** 🔣 Render optional 16px leading segment icon. */
function renderSegmentIcon(icon: string | ReactNode): ReactNode {
  if (typeof icon === 'string') {
    return <AbIcon name={icon} size={16} weight={400} />;
  }
  return icon;
}

/**
 * 🎛️ AbSegmentedControl — accessible segmented control with sliding active pill,
 * roving tabindex, RTL-aware arrow navigation, 44px coarse targets, and overflow stacking.
 */
export function AbSegmentedControl<T extends string = string>({
  options,
  value: controlledValue,
  defaultValue,
  onChange,
  mode = 'radio',
  name,
  fullWidth = true,
  disabled = false,
  stacked: stackedProp,
  id: idProp,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  className,
}: AbSegmentedControlProps<T>): ReactElement {
  // 🆔 SSR-stable base id
  const autoId = useId().replace(/[^A-Za-z0-9_-]/g, '');
  const groupId = idProp ?? `ab-segmented-${autoId}`;

  // 🎯 Controlled or uncontrolled selection
  const firstEnabled = options.find((opt) => !opt.disabled)?.value ?? options[0]?.value;
  const [uncontrolledValue, setUncontrolledValue] = useState<T | undefined>(defaultValue ?? firstEnabled);
  const isControlled = controlledValue !== undefined;
  const activeValue = isControlled ? controlledValue : uncontrolledValue;

  // ⌨️ Track keyboard roving focus (tied to the activeValue at the time of navigation so external value changes reset it)
  const [focusedOverride, setFocusedOverride] = useState<{ value: T; forActive: T | undefined } | null>(null);
  const focusedValue = focusedOverride && focusedOverride.forActive === activeValue ? focusedOverride.value : undefined;

  // 📚 Automatic vertical stacking when labels overflow or wrap past 2 lines
  const [autoStacked, setAutoStacked] = useState(false);
  const isStacked = stackedProp ?? autoStacked;

  // 📐 Measured active pill rect (null on SSR / zero-layout test DOM -> CSS fallback styles selected button)
  const [pillRect, setPillRect] = useState<PillRect | null>(null);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Map<T, HTMLButtonElement>>(new Map());

  // 🔎 Compute which value currently owns tabIndex=0
  const enabledOptions = options.filter((opt) => !disabled && !opt.disabled);
  const tabStopValue = (() => {
    if (disabled || enabledOptions.length === 0) return undefined;
    if (focusedValue !== undefined && enabledOptions.some((opt) => opt.value === focusedValue)) {
      return focusedValue;
    }
    if (activeValue !== undefined && enabledOptions.some((opt) => opt.value === activeValue)) {
      return activeValue;
    }
    return enabledOptions[0]?.value;
  })();

  // 🎯 Commit a selection change
  const selectValue = useCallback(
    (next: T) => {
      if (disabled) return;
      const option = options.find((opt) => opt.value === next);
      if (!option || option.disabled) return;
      setFocusedOverride(null);
      if (!isControlled) {
        setUncontrolledValue(next);
      }
      if (next !== activeValue) {
        onChange?.(next);
      }
    },
    [activeValue, disabled, isControlled, onChange, options]
  );

  // 📐 Measure active pill geometry and check whether narrow widths require vertical stacking
  const measureLayout = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    // 📚 Check overflow / >2-line wrapping only when consumer didn't force stackedProp
    if (stackedProp === undefined && !autoStacked && track.clientWidth > 0) {
      let needsStack = false;
      for (const opt of options) {
        const btn = buttonRefs.current.get(opt.value);
        if (!btn) continue;
        // 📏 Horizontal word overflow
        if (btn.scrollWidth > btn.clientWidth + 1) {
          needsStack = true;
          break;
        }
        // 📏 More than 2 lines of text (line-height 20px -> > 46px label box height)
        const labelEl = btn.querySelector<HTMLElement>('[data-ab-part="segmented-label"]');
        if (labelEl && labelEl.getBoundingClientRect().height > 46) {
          needsStack = true;
          break;
        }
      }
      if (needsStack) {
        setAutoStacked(true);
        return;
      }
    }

    // 💊 Measure active segment button for sliding pill placement
    const activeBtn = activeValue !== undefined ? buttonRefs.current.get(activeValue) : undefined;
    if (activeBtn && activeBtn.offsetWidth > 0 && activeBtn.offsetHeight > 0) {
      setPillRect({
        left: activeBtn.offsetLeft,
        top: activeBtn.offsetTop,
        width: activeBtn.offsetWidth,
        height: activeBtn.offsetHeight,
      });
    } else {
      setPillRect(null);
    }
  }, [activeValue, autoStacked, options, stackedProp]);

  // 📐 Recompute pill on value/options/stack changes, resize, and font loading
  useLayoutEffect(() => {
    measureLayout();
  }, [measureLayout, isStacked]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const handleResize = () => {
      // 🔄 Reset autoStacked on resize so widening the viewport can restore horizontal layout
      if (stackedProp === undefined) {
        setAutoStacked(false);
      }
      measureLayout();
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    ro?.observe(track);
    window.addEventListener('resize', handleResize);
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(measureLayout);
    }

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [measureLayout, stackedProp]);

  // ⌨️ Roving focus + arrow/Home/End navigation (radio = auto-select; tabs = manual Enter/Space)
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentValue: T) => {
    if (disabled || enabledOptions.length === 0) return;

    const currentIdx = enabledOptions.findIndex((opt) => opt.value === currentValue);
    if (currentIdx === -1) return;

    // 🌐 RTL mirrors horizontal arrow directions
    const isRtl =
      trackRef.current !== null &&
      typeof window !== 'undefined' &&
      window.getComputedStyle(trackRef.current).direction === 'rtl';

    const allowVertical = mode === 'radio' || isStacked;
    let targetIdx: number | null = null;

    switch (event.key) {
      case 'ArrowRight':
        targetIdx = (currentIdx + (isRtl ? -1 : 1) + enabledOptions.length) % enabledOptions.length;
        break;
      case 'ArrowLeft':
        targetIdx = (currentIdx + (isRtl ? 1 : -1) + enabledOptions.length) % enabledOptions.length;
        break;
      case 'ArrowDown':
        if (allowVertical) {
          targetIdx = (currentIdx + 1) % enabledOptions.length;
        }
        break;
      case 'ArrowUp':
        if (allowVertical) {
          targetIdx = (currentIdx - 1 + enabledOptions.length) % enabledOptions.length;
        }
        break;
      case 'Home':
        targetIdx = 0;
        break;
      case 'End':
        targetIdx = enabledOptions.length - 1;
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        selectValue(currentValue);
        return;
      default:
        return;
    }

    if (targetIdx === null) return;
    event.preventDefault();

    const targetOption = enabledOptions[targetIdx];
    if (!targetOption) return;

    setFocusedOverride({ value: targetOption.value, forActive: activeValue });
    buttonRefs.current.get(targetOption.value)?.focus();

    // 🎯 Radio groups select automatically on arrow navigation; tablists wait for Enter/Space
    if (mode === 'radio') {
      selectValue(targetOption.value);
    }
  };

  const activeOption = options.find((opt) => opt.value === activeValue);
  const activeIsDisabled = disabled || Boolean(activeOption?.disabled);

  const trackStyle = {
    '--ab-seg-count': String(Math.max(1, options.length)),
  } as CSSProperties;

  const pillStyle: CSSProperties | undefined = pillRect
    ? {
        width: `${pillRect.width}px`,
        height: `${pillRect.height}px`,
        transform: `translate3d(${pillRect.left}px, ${pillRect.top}px, 0)`,
      }
    : undefined;

  const isTabs = mode === 'tabs';

  return (
    <div
      ref={trackRef}
      id={groupId}
      role={isTabs ? 'tablist' : 'radiogroup'}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-disabled={disabled ? 'true' : undefined}
      aria-orientation={isStacked ? 'vertical' : 'horizontal'}
      className={clsx(
        'AbSegmentedControl',
        styles.track,
        fullWidth ? styles.fullWidth : styles.fitContent,
        isStacked && styles.stacked,
        pillRect && styles.hasMeasuredPill,
        className
      )}
      style={trackStyle}
      data-ab-segmented-control=""
      data-mode={mode}
      data-stacked={isStacked ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
    >
      {/* 💊 Sliding active pill indicator positioned behind the selected segment */}
      {pillRect && (
        <span
          className={clsx(styles.pill, 'ab-motion-transform', activeIsDisabled && styles.pillDisabled)}
          style={pillStyle}
          aria-hidden="true"
          data-ab-part="segmented-pill"
        />
      )}

      {/* 🔘 Segments */}
      {options.map((opt) => {
        const isSelected = opt.value === activeValue;
        const isSegDisabled = disabled || Boolean(opt.disabled);
        const segId = opt.id ?? `${groupId}-${String(opt.value)}`;

        return (
          <button
            key={opt.value}
            ref={(node) => {
              if (node) {
                buttonRefs.current.set(opt.value, node);
              } else {
                buttonRefs.current.delete(opt.value);
              }
            }}
            id={segId}
            type="button"
            role={isTabs ? 'tab' : 'radio'}
            aria-checked={isTabs ? undefined : isSelected}
            aria-selected={isTabs ? isSelected : undefined}
            aria-controls={isTabs ? opt.controls : undefined}
            aria-disabled={isSegDisabled ? 'true' : undefined}
            disabled={isSegDisabled}
            tabIndex={opt.value === tabStopValue ? 0 : -1}
            className={clsx(styles.segment, 'ab-motion-colors')}
            data-selected={isSelected ? 'true' : undefined}
            data-disabled={isSegDisabled ? 'true' : undefined}
            data-ab-part="segmented-option"
            onClick={() => selectValue(opt.value)}
            onKeyDown={(event) => handleKeyDown(event, opt.value)}
          >
            {opt.icon !== undefined && opt.icon !== null && (
              <span className={styles.icon} aria-hidden="true">
                {renderSegmentIcon(opt.icon)}
              </span>
            )}
            <span className={styles.label} data-ab-part="segmented-label">
              {opt.label}
            </span>
          </button>
        );
      })}

      {/* 📝 Hidden form input for native form submission in radio mode */}
      {!isTabs && name && (
        <input
          type="hidden"
          name={name}
          value={activeValue ?? ''}
          disabled={disabled}
        />
      )}
    </div>
  );
}

export default AbSegmentedControl;
