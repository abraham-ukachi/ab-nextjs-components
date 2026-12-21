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
* @name: AbToast (G12)
* @file: ab-toast/index.tsx
* @type: Client component
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*
* Example usage:
*   1+|> <AbToast
*    -|>   message="A new version is available"
*    -|>   icon="refresh"
*    -|>   persistent
*    -|>   action={{ label: 'Reload', onClick: () => location.reload() }}
*    -|>   onDismiss={() => setOpen(false)}
*    -|> />
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

'use client';

// ⚛️ React
import type { CSSProperties } from 'react';
// 🧩 clsx
import clsx from 'clsx';
// 🪝 Toast action type from ab-nextjs-hooks
import type { AbToastAction } from 'ab-nextjs-hooks';
// 🔣 Icons
import AbIcon from '../ab-icon/index.tsx';
// 🎬 Shared motion stylesheet (colour transitions + reduced-motion reset)
import 'ab-nextjs-animations/motion/styles.css';
// 🎨 Styles
import styles from './styles.module.css';

// 🍞 Re-export the action shape so consumers can import it from components too
export type { AbToastAction };

/**
 * 🍞 Props for a single AbToast notification.
 */
export interface AbToastProps {
  /** 💬 The toast message (max 2 lines). */
  message: string;
  /** 🔣 Optional leading icon name from ab-nextjs-icons (e.g. 'refresh', 'info'). */
  icon?: string;
  /** 😀 Optional leading emoji. */
  emoji?: string;
  /** 🔘 Optional action button (e.g. { label: 'Reload', onClick }). */
  action?: AbToastAction;
  /** ❌ Whether a dismiss button is shown when onDismiss is provided (default true). */
  dismissible?: boolean;
  /** ➖ Called when the user clicks the dismiss button. */
  onDismiss?: () => void;
  /** 🏷️ Accessible label for the dismiss button (default 'Dismiss'). */
  dismissLabel?: string;
  /** 📌 Marks the toast as persistent (stays visible until acted on or dismissed). */
  persistent?: boolean;
  /** ⏱️ Duration in ms (<= 0 also marks the toast as persistent). */
  duration?: number;
  /** 📣 ARIA live politeness (default 'polite'). */
  live?: 'polite' | 'assertive';
  /** ♿ ARIA role (default 'status'). */
  role?: 'status' | 'alert';
  /** 🆔 Optional DOM id. */
  id?: string;
  /** 🎨 Optional extra class name. */
  className?: string;
  /** 🖌️ Optional inline styles. */
  style?: CSSProperties;
}

/**
 * 🍞 AbToast — an accessible, non-focus-stealing notification toast with optional
 * leading icon/emoji, action button, and circular dismiss control.
 */
export function AbToast({
  message,
  icon,
  emoji,
  action,
  dismissible = true,
  onDismiss,
  dismissLabel = 'Dismiss',
  persistent = false,
  duration,
  live = 'polite',
  role = 'status',
  id,
  className,
  style,
}: AbToastProps) {
  // 📌 Treat either persistent: true or duration <= 0 as persistent
  const isPersistent = persistent || (duration !== undefined && duration <= 0);
  // ❌ Show the circular dismiss control when dismissible and a handler is wired
  const showDismiss = dismissible && Boolean(onDismiss);
  // 🎛️ Render the right-hand cluster only when an action or dismiss button exists
  const hasActions = Boolean(action) || showDismiss;

  return (
    <div
      id={id}
      role={role}
      aria-live={live}
      aria-atomic="true"
      data-ab-toast=""
      data-persistent={isPersistent ? 'true' : undefined}
      data-dismissible={showDismiss ? 'true' : 'false'}
      className={clsx(styles.toast, showDismiss && styles.toastWithDismiss, className)}
      style={style}
    >
      {/* 📝 Leading icon/emoji + message */}
      <div className={styles.content}>
        {icon && (
          <span className={styles.icon} aria-hidden="true">
            <AbIcon name={icon} size={20} />
          </span>
        )}
        {!icon && emoji && (
          <span className={styles.emoji} aria-hidden="true">
            {emoji}
          </span>
        )}
        <p className={styles.message}>{message}</p>
      </div>

      {/* 🎛️ Action button + circular dismiss button */}
      {hasActions && (
        <div className={styles.actions}>
          {action && (
            <button
              type="button"
              className={clsx(styles.action, 'ab-motion-colors')}
              onClick={action.onClick}
              data-ab-toast-action=""
            >
              {action.label}
            </button>
          )}
          {showDismiss && (
            <button
              type="button"
              className={clsx(styles.dismiss, 'ab-motion-colors')}
              onClick={onDismiss}
              aria-label={dismissLabel}
              data-ab-toast-dismiss=""
            >
              <AbIcon name="close" size={20} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// 🍞 Also re-export AbToaster from ./ab-toast for convenient single-path imports
export { AbToaster } from './toaster.tsx';
export type { AbToasterProps } from './toaster.tsx';

export default AbToast;
