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
* @name: AbTextField (G13)
* @file: ab-text-field/index.tsx
* @type: Client component
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*
* Example usage:
*   1+|> <AbTextField label="Email" type="email" required placeholder="you@example.com" />
*   2+|> <AbTextField label="Password" type="password" required />
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/


'use client';

// ⚛️ React
import {
  useId,
  useState,
  type InputHTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
// 🧵 classes
import clsx from 'clsx';
// 🔣 icons (per-icon built-ins: visibility, visibility_off, close, error)
import AbIcon from '../ab-icon';
// 🎨 styles
import styles from './styles.module.css';

/**
 * ✏️ Props for AbTextField — a labelled, WCAG AA form input primitive with
 * leading/trailing slots, optional clear action, password visibility toggle,
 * helper/error messaging, and 44px coarse-pointer touch targets.
 */
export interface AbTextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** 🏷️ Persistent visible label rendered above the input shell. */
  label: ReactNode;
  /** 🏷️ Optional localized muted suffix rendered beside the label when not required (e.g. "(optional)"). */
  optionalLabel?: ReactNode;
  /** 💬 Helper text shown below the input when there is no error. */
  helperText?: ReactNode;
  /** 🛑 Error message; sets aria-invalid="true" and replaces helperText with an error icon + message. */
  error?: ReactNode;
  /** 🔣 Optional decorative leading icon (AbIcons glyph name or custom ReactNode, 20x20, aria-hidden). */
  leadingIcon?: string | ReactNode;
  /** 🔣 Optional decorative trailing icon (AbIcons glyph name or custom ReactNode, 20x20, aria-hidden). */
  trailingIcon?: string | ReactNode;
  /** 🧹 Show an interactive clear button when the field has a value (ignored when disabled or readOnly). */
  clearable?: boolean;
  /** 🧹 Called when the clear button is activated. */
  onClear?: () => void;
  /** ♿ Accessible label for the clear button (default: "Clear"). */
  clearLabel?: string;
  /** 👁️ Enable the built-in password visibility toggle when type="password" (default: true for password inputs). */
  showPasswordToggle?: boolean;
  /** 👁️ Allow revealing a readOnly password field (default: false — never revealed automatically). */
  allowReadOnlyPasswordReveal?: boolean;
  /** ♿ Stable localized accessible name for the password toggle (default: "Show password"). */
  passwordToggleLabel?: string;
  /** 👁️ Controlled password visibility state. */
  passwordVisible?: boolean;
  /** 👁️ Initial uncontrolled password visibility state (default: false). */
  defaultPasswordVisible?: boolean;
  /** 👁️ Called when the password visibility toggle changes state. */
  onPasswordVisibilityChange?: (visible: boolean) => void;
  /** 🏷️ Additional class name on the outer field wrapper. */
  className?: string;
  /** 🏷️ Additional class name on the native <input> element. */
  inputClassName?: string;
  /** 📌 Forwarded ref to the native <input> element. */
  ref?: Ref<HTMLInputElement>;
}

/** 🔣 Render either a named AbIcon (20px, outlined weight 400) or a custom decorative node. */
function renderSlotIcon(icon: string | ReactNode): ReactNode {
  if (typeof icon === 'string') {
    return <AbIcon name={icon} size={20} weight={400} />;
  }
  return icon;
}

/**
 * ✏️ AbTextField — labelled text input composition with persistent label,
 * accessible helper/error binding, decorative slots, optional clear button,
 * and focus-preserving password visibility toggle.
 */
export function AbTextField({
  label,
  id: idProp,
  type = 'text',
  required = false,
  disabled = false,
  readOnly = false,
  optionalLabel,
  helperText,
  error,
  leadingIcon,
  trailingIcon,
  clearable = false,
  onClear,
  clearLabel = 'Clear',
  showPasswordToggle,
  allowReadOnlyPasswordReveal = false,
  passwordToggleLabel = 'Show password',
  passwordVisible,
  defaultPasswordVisible = false,
  onPasswordVisibilityChange,
  className,
  inputClassName,
  value,
  defaultValue,
  onChange,
  ref,
  'aria-describedby': ariaDescribedByProp,
  'aria-invalid': ariaInvalidProp,
  ...rest
}: AbTextFieldProps): ReactElement {
  // 🆔 SSR-stable ids for label, helper text, and error message
  const autoId = useId().replace(/[^A-Za-z0-9_-]/g, '');
  const inputId = idProp ?? `ab-text-field-${autoId}`;
  const messageId = `${inputId}-message`;

  // 👁️ Controlled or uncontrolled password visibility (defaults to hidden)
  const [uncontrolledVisible, setUncontrolledVisible] = useState(defaultPasswordVisible);
  const isPasswordType = type === 'password';
  const isControlledVisible = passwordVisible !== undefined;
  const revealed = isControlledVisible ? passwordVisible : uncontrolledVisible;

  // 🧹 Track uncontrolled value presence so clearable knows whether to show the button
  const [hasUncontrolledValue, setHasUncontrolledValue] = useState(
    defaultValue !== undefined && String(defaultValue).length > 0
  );
  const hasValue = value !== undefined ? String(value).length > 0 : hasUncontrolledValue;

  // 👁️ Password toggle is active for password fields unless disabled by prop or readOnly without opt-in
  const passwordToggleEnabled =
    isPasswordType &&
    (showPasswordToggle ?? true) &&
    (!readOnly || allowReadOnlyPasswordReveal);

  // 🧹 Clear button is shown when clearable, field has value, interactive, and no password toggle occupies the slot
  const showClearButton =
    clearable && hasValue && !disabled && !readOnly && !passwordToggleEnabled;

  // 🔣 Decorative trailing icon is shown only when no interactive trailing button is rendered
  const hasTrailingButton = passwordToggleEnabled || showClearButton;
  const showTrailingIcon = !hasTrailingButton && trailingIcon !== undefined && trailingIcon !== null;
  const showLeadingIcon = leadingIcon !== undefined && leadingIcon !== null;

  // 🛑 Error takes visual and semantic precedence over helper text (disabled takes visual precedence over error)
  const hasError = error !== undefined && error !== null && error !== false && error !== '';
  const hasHelper = !hasError && helperText !== undefined && helperText !== null && helperText !== false && helperText !== '';
  const hasMessage = hasError || hasHelper;

  // ♿ Merge consumer aria-describedby with our helper/error id
  const describedBy = [ariaDescribedByProp, hasMessage ? messageId : undefined]
    .filter(Boolean)
    .join(' ') || undefined;

  // ♿ Set aria-invalid="true" when an error is present; otherwise respect explicit consumer value
  const ariaInvalid = hasError ? true : ariaInvalidProp;

  // 👁️ Toggle password visibility without stealing focus on pointer activation
  const handleTogglePassword = () => {
    if (disabled) return;
    const next = !revealed;
    if (!isControlledVisible) {
      setUncontrolledVisible(next);
    }
    onPasswordVisibilityChange?.(next);
  };

  // 🖱️ Prevent pointer mousedown from moving focus off the input (keeps caret/selection intact)
  const handleTrailingMouseDown = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  // ✏️ Forward input change while tracking uncontrolled clearability
  const handleInputChange: InputHTMLAttributes<HTMLInputElement>['onChange'] = (event) => {
    if (value === undefined) {
      setHasUncontrolledValue(event.currentTarget.value.length > 0);
    }
    onChange?.(event);
  };

  // 🧹 Clear button activation
  const handleClear = () => {
    if (disabled || readOnly) return;
    if (value === undefined) {
      setHasUncontrolledValue(false);
    }
    onClear?.();
  };

  // 🔄 Only toggle password <-> text; preserve every other input type
  const resolvedType = isPasswordType && revealed && passwordToggleEnabled ? 'text' : type;

  return (
    <div
      className={clsx('AbTextField', styles.root, className)}
      data-ab-text-field=""
      data-error={hasError ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-readonly={readOnly ? 'true' : undefined}
    >
      {/* 🏷️ Persistent visible label above the input */}
      <label className={styles.label} htmlFor={inputId}>
        <span className={styles.labelText}>{label}</span>
        {required && (
          <span className={styles.requiredMark} aria-hidden="true">
            {' '}*
          </span>
        )}
        {!required && optionalLabel && (
          <span className={styles.optionalLabel}>
            {' '}{optionalLabel}
          </span>
        )}
      </label>

      {/* 📦 Input shell: holds leading icon, native input, and trailing icon/action */}
      <div
        className={clsx(
          styles.shell,
          'ab-motion-colors',
          showLeadingIcon && styles.withLeading,
          showTrailingIcon && styles.withTrailingIcon,
          hasTrailingButton && styles.withTrailingButton
        )}
        data-ab-part="text-field-shell"
      >
        {/* 🔣 Optional decorative leading icon (20x20, aria-hidden) */}
        {showLeadingIcon && (
          <span className={styles.leadingSlot} aria-hidden="true" data-ab-part="leading-icon">
            {renderSlotIcon(leadingIcon)}
          </span>
        )}

        {/* ✏️ Native input element */}
        <input
          {...rest}
          ref={ref}
          id={inputId}
          type={resolvedType}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          value={value}
          defaultValue={defaultValue}
          onChange={handleInputChange}
          aria-describedby={describedBy}
          aria-invalid={ariaInvalid}
          className={clsx(styles.input, inputClassName)}
        />

        {/* 🔣 Optional decorative trailing icon */}
        {showTrailingIcon && (
          <span className={styles.trailingSlot} aria-hidden="true" data-ab-part="trailing-icon">
            {renderSlotIcon(trailingIcon)}
          </span>
        )}

        {/* 👁️ Password visibility toggle (stable accessible name + aria-pressed + aria-controls) */}
        {passwordToggleEnabled && (
          <button
            type="button"
            className={clsx(styles.trailingButton, 'ab-motion-colors')}
            aria-label={passwordToggleLabel}
            aria-pressed={revealed}
            aria-controls={inputId}
            disabled={disabled}
            onMouseDown={handleTrailingMouseDown}
            onClick={handleTogglePassword}
            data-ab-part="password-toggle"
          >
            <AbIcon name={revealed ? 'visibility_off' : 'visibility'} size={20} weight={400} />
          </button>
        )}

        {/* 🧹 Optional clear button */}
        {showClearButton && (
          <button
            type="button"
            className={clsx(styles.trailingButton, 'ab-motion-colors')}
            aria-label={clearLabel}
            aria-controls={inputId}
            onMouseDown={handleTrailingMouseDown}
            onClick={handleClear}
            data-ab-part="clear-button"
          >
            <AbIcon name="close" size={20} weight={400} />
          </button>
        )}
      </div>

      {/* 💬 Helper text or 🛑 error message (omitted when empty) */}
      {hasMessage && (
        <div
          id={messageId}
          className={clsx(styles.message, hasError ? styles.errorMessage : styles.helperMessage)}
          data-ab-part={hasError ? 'error-message' : 'helper-message'}
        >
          {hasError && (
            <span className={styles.errorIcon} aria-hidden="true">
              <AbIcon name="error" size={16} weight={400} />
            </span>
          )}
          <span className={styles.messageText}>{hasError ? error : helperText}</span>
        </div>
      )}
    </div>
  );
}

export default AbTextField;
