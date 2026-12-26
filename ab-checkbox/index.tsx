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
* @name: AbCheckbox (G13)
* @file: ab-checkbox/index.tsx
* @type: Client component
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*
* Example usage:
*   1+|> <AbCheckbox label="Remember me" />
*   2+|> <AbCheckbox label="Accept terms" description="Required to continue" error="Please accept the terms" />
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/


'use client';

// ⚛️ React
import {
  type ChangeEvent,
  useEffect,
  useId,
  useRef,
  type InputHTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
// 🧵 classes
import clsx from 'clsx';
// 🔣 icons (per-icon built-ins: check, remove, error)
import AbIcon from '../ab-icon';
// 🎨 styles
import styles from './styles.module.css';

/**
 * ☑️ Props for AbCheckbox — a WCAG AA checkbox primitive with custom 20px visual box,
 * native visually-hidden input, indeterminate ("mixed") support, optional description,
 * indented inline error messaging, and 44px coarse-pointer row hit targets.
 */
export interface AbCheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** 🏷️ Visible label beside the checkbox (optional for standalone checkboxes with aria-label). */
  label?: ReactNode;
  /** 💬 Optional muted description 2px below the label. */
  description?: ReactNode;
  /** 🛑 Error message; sets aria-invalid="true" and renders an indented error row below the checkbox. */
  error?: ReactNode;
  /** ➖ Sets the native DOM input.indeterminate property ("mixed" for AT); takes visual precedence over checked. */
  indeterminate?: boolean;
  /** 🏷️ Additional class name on the outer wrapper. */
  className?: string;
  /** 📌 Forwarded ref to the native <input type="checkbox"> element. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * ☑️ AbCheckbox — accessible checkbox with native semantics, custom 20x20 visual box,
 * outlined weight-600 check/remove marks, safe link-inside-label handling, and 44px coarse targets.
 */
export function AbCheckbox({
  label,
  description,
  error,
  indeterminate = false,
  disabled = false,
  id: idProp,
  className,
  ref,
  'aria-describedby': ariaDescribedByProp,
  'aria-invalid': ariaInvalidProp,
  ...rest
}: AbCheckboxProps): ReactElement {
  // 🆔 SSR-stable ids for input, description, and error message
  const autoId = useId().replace(/[^A-Za-z0-9_-]/g, '');
  const inputId = idProp ?? `ab-checkbox-${autoId}`;
  const descId = `${inputId}-description`;
  const errorId = `${inputId}-error`;

  // 📌 Internal ref to sync native DOM input.indeterminate property
  const innerRef = useRef<HTMLInputElement | null>(null);
  // 🔗 Guard so clicking an <a> inside <label> opens the link without toggling the checkbox
  const suppressNextToggleRef = useRef(false);
  useEffect(() => {
    if (innerRef.current) {
      innerRef.current.indeterminate = Boolean(indeterminate);
    }
  }, [indeterminate]);

  // 📌 Merge internal ref with optional consumer ref
  const assignRef = (node: HTMLInputElement | null) => {
    innerRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref && typeof ref === 'object') {
      (ref as { current: HTMLInputElement | null }).current = node;
    }
  };

  const hasLabel = label !== undefined && label !== null && label !== false && label !== '';
  const hasDescription =
    description !== undefined && description !== null && description !== false && description !== '';
  const hasError = error !== undefined && error !== null && error !== false && error !== '';
  const isStandalone = !hasLabel && !hasDescription;

  // ♿ Link description and error ids via aria-describedby, preserving consumer ids
  const describedBy = [
    ariaDescribedByProp,
    hasDescription ? descId : undefined,
    hasError ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(' ') || undefined;

  const ariaInvalid = hasError ? true : ariaInvalidProp;

  // 🔗 Clicking a link inside the label must navigate without toggling the checkbox
  const handleRowClickCapture = (event: MouseEvent<HTMLLabelElement>) => {
    const target = event.target;
    if (target instanceof Element && target.closest('a')) {
      suppressNextToggleRef.current = true;
      queueMicrotask(() => {
        suppressNextToggleRef.current = false;
      });
    }
  };

  // 🔗 Cancel any synthetic <label>-forwarded click on the <input> triggered by a nested link
  const handleInputClick = (event: MouseEvent<HTMLInputElement>) => {
    if (suppressNextToggleRef.current) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    rest.onClick?.(event);
  };

  // 🔗 Guard onChange as well when a nested link click was suppressed
  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (suppressNextToggleRef.current) {
      suppressNextToggleRef.current = false;
      return;
    }
    rest.onChange?.(event);
  };

  return (
    <div
      className={clsx('AbCheckbox', styles.root, isStandalone && styles.standalone, className)}
      data-ab-checkbox=""
      data-indeterminate={indeterminate ? 'true' : undefined}
      data-error={hasError ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
    >
      <label
        className={styles.row}
        htmlFor={inputId}
        onClickCapture={handleRowClickCapture}
        data-ab-part="checkbox-row"
      >
        {/* ☑️ Visually-hidden native checkbox for full keyboard, form, and AT semantics */}
        <input
          {...rest}
          ref={assignRef}
          id={inputId}
          type="checkbox"
          disabled={disabled}
          aria-describedby={describedBy}
          aria-invalid={ariaInvalid}
          onClick={handleInputClick}
          onChange={handleInputChange}
          className={styles.input}
        />

        {/* 📦 Custom 20x20 visual checkbox with outlined weight-600 check/remove marks */}
        <span className={clsx(styles.box, 'ab-motion-colors')} aria-hidden="true" data-ab-part="checkbox-box">
          <span className={styles.checkMark}>
            <AbIcon name="check" size={16} weight={600} />
          </span>
          <span className={styles.indeterminateMark}>
            <AbIcon name="remove" size={16} weight={600} />
          </span>
        </span>

        {/* 📝 Label + optional description column */}
        {!isStandalone && (
          <span className={styles.textColumn}>
            {hasLabel && <span className={styles.label}>{label}</span>}
            {hasDescription && (
              <span id={descId} className={styles.description} data-ab-part="checkbox-description">
                {description}
              </span>
            )}
          </span>
        )}
      </label>

      {/* 🛑 Inline error row indented 32px to align with the label */}
      {hasError && (
        <div id={errorId} className={styles.errorRow} data-ab-part="checkbox-error">
          <span className={styles.errorIcon} aria-hidden="true">
            <AbIcon name="error" size={16} weight={400} />
          </span>
          <span className={styles.errorText}>{error}</span>
        </div>
      )}
    </div>
  );
}

export default AbCheckbox;
