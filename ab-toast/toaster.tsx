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
* @name: AbToaster (G12)
* @file: ab-toast/toaster.tsx
* @type: Client component
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*
* Example usage:
*   1+|> // Mount once in your root layout:
*    -|> <AbToaster />
*   2+|> // Trigger anywhere with useAbToastQueue():
*    -|> const { show } = useAbToastQueue()
*    -|> show({ message: 'A new version is available', icon: 'refresh', persistent: true,
*    -|>        action: { label: 'Reload', onClick: () => location.reload() } })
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
// 🪝 Shared toast queue store from ab-nextjs-hooks
import { useAbToastQueue } from 'ab-nextjs-hooks';
// 🍞 Single toast view
import { AbToast } from './index.tsx';
// 🎨 Styles
import styles from './styles.module.css';

/**
 * 🍞 Props for AbToaster, the viewport-pinned toast stack subscribed to useAbToastQueue().
 */
export interface AbToasterProps {
  /** 🏷️ Accessible label for the toast region (default 'Notifications'). */
  label?: string;
  /** 🏷️ Accessible label for each toast's dismiss button (default 'Dismiss'). */
  dismissLabel?: string;
  /** 🎨 Optional extra class name on the viewport container. */
  className?: string;
  /** 🖌️ Optional inline styles on the viewport container. */
  style?: CSSProperties;
}

/**
 * 🍞 AbToaster — subscribes to useAbToastQueue() and renders active toasts
 * in the bottom-right on desktop (>= 768px) and above the 84px bottom nav on mobile (< 768px).
 */
export function AbToaster({
  label = 'Notifications',
  dismissLabel = 'Dismiss',
  className,
  style,
}: AbToasterProps) {
  // 🪝 Subscribe to the shared SSR-safe toast queue
  const { toasts, dismiss } = useAbToastQueue();

  // 🙈 Render nothing when the queue is empty
  if (toasts.length === 0) return null;

  return (
    <div
      role="region"
      aria-label={label}
      data-ab-toaster=""
      className={clsx(styles.toaster, className)}
      style={style}
    >
      {toasts.map((item) => (
        <AbToast
          key={item.id}
          id={item.id}
          message={item.message}
          icon={item.icon}
          emoji={item.emoji}
          action={item.action}
          dismissible={item.dismissible}
          dismissLabel={dismissLabel}
          persistent={item.persistent}
          duration={item.duration}
          onDismiss={() => dismiss(item.id)}
        />
      ))}
    </div>
  );
}

export default AbToaster;
