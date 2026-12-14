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
* @name: AbNavGroup - Client (0.8.4)
* @file: ab-sidebar/group.tsx
* @type: Component (client) — a collapsible nav group for AbSidebar + AbNavDrawer
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

'use client';

// ⚛️ React
import { useId, useState, useSyncExternalStore, type ReactElement, type ReactNode } from 'react';
// 🧵 classes
import clsx from 'clsx';
// 🔣 client AbIcon (expand_more is a built-in glyph, ab-nextjs-icons 0.3.1)
import AbIcon from '../ab-icon';
// 🎨 the group styles (also used by the sidebar / drawer for the child rows)
import styles from './group.module.css';

/** ⚙️ 0.8.4: props of the shared collapsible group (AbSidebar and AbNavDrawer render it for an item with `items`) */
export interface AbNavGroupProps {
  groupKey: string; // 🆔 stable id: sessionStorage key `ab-nav-group:<groupKey>` (item `id`, else its `href`)
  label: ReactNode; // 🏷️ the parent row text
  icon?: ReactNode; // 🔣 the parent glyph (already sized: 18px), or nothing
  meta?: ReactNode; // 🏷️ trailing mono meta, e.g. "v0.3.x"
  containsActive?: boolean; // 💪 a descendant is the current page: bold row + open by default
  expanded?: boolean; // 🎛️ controlled open state (wins over everything)
  defaultExpanded?: boolean; // 🌱 uncontrolled start (default: `containsActive`)
  onExpandedChange?: (expanded: boolean) => void; // 🔔 every toggle, controlled or not
  variant?: 'sidebar' | 'drawer'; // 📏 'drawer' = 44px rows (AbNavDrawer)
  children: ReactNode; // 🌳 the child <li> rows
  className?: string; // 🏷️
}

// 🗝️ sessionStorage key for a group's last user toggle (per tab, per session)
const storageKey = (key: string): string => `ab-nav-group:${key}`;
// 📖 read a stored toggle; SSR / private mode / blocked storage → undefined
const readStored = (key: string): boolean | undefined => {
  try {
    const v = typeof window === 'undefined' ? null : window.sessionStorage.getItem(storageKey(key)); // 🛡️ SSR guard
    return v === '1' ? true : v === '0' ? false : undefined; // 🔁
  } catch { return undefined; } // 🙅 storage blocked
};
// 📣 same-tab change signal (the native `storage` event only fires in OTHER tabs)
const CHANGE = 'ab-nav-group-change';
// ✍️ remember a user toggle (best effort), and tell every mounted group with that key
const writeStored = (key: string, open: boolean): void => {
  try { window.sessionStorage.setItem(storageKey(key), open ? '1' : '0'); } catch { /* 🙅 storage blocked */ }
  window.dispatchEvent(new Event(CHANGE)); // 📣
};
// 👂 useSyncExternalStore subscription: our own writes + other tabs' writes
const subscribe = (notify: () => void): (() => void) => {
  window.addEventListener(CHANGE, notify); window.addEventListener('storage', notify); // 👂
  return () => { window.removeEventListener(CHANGE, notify); window.removeEventListener('storage', notify); }; // 🧹
};

/**
 * 🗂️ AbNavGroup — a collapsible group row + its subtree (0.8.4).
 *
 * - 🔘 the row is a native <button>: Enter and Space toggle it, `aria-expanded` says the state and `aria-controls`
 *   points at the subtree (`useId`)
 * - 🙈 closed = the subtree has `hidden` (display: none), so its links leave the tab order and the a11y tree
 * - 🌱 open by default when it contains the current page; otherwise closed (`defaultExpanded` overrides)
 * - 💾 a user toggle is remembered for the session (sessionStorage, read after mount so SSR markup matches);
 *   the controlled `expanded` prop always wins
 * - 🧭 navigating INTO a closed group (containsActive turns true) opens it
 */
export function AbNavGroup({ groupKey, label, icon, meta, containsActive = false, expanded, defaultExpanded, onExpandedChange, variant = 'sidebar', children, className }: AbNavGroupProps): ReactElement {
  const subtreeId = `${useId()}-children`; // 🆔 aria-controls target (stable across SSR + hydration)
  const controlled = expanded !== undefined; // 🎛️
  // 💾 the session's last user toggle for this key. The server snapshot is `undefined`, so SSR and the hydration
  //    pass render the default; React then re-renders with the stored value (no mismatch, no effect + setState).
  const stored = useSyncExternalStore(subscribe, () => readStored(groupKey), () => undefined);
  // 🧠 a toggle made in THIS mount (also covers blocked storage, where `stored` never changes)
  const [local, setLocal] = useState<boolean | undefined>(undefined);
  // 🧭 navigating INTO the group (containsActive false → true) opens it, even over a remembered collapse.
  //    React's "adjust state while rendering" pattern: compare with the previous prop, no effect needed.
  const [prevActive, setPrevActive] = useState(containsActive); // 📌
  if (prevActive !== containsActive) {
    setPrevActive(containsActive); // 📌
    if (containsActive) setLocal(true); // 📂
  }
  // 🎛️ controlled wins → this mount's toggle → the session's toggle → defaultExpanded → "holds the page"
  const open = controlled ? expanded : local ?? stored ?? defaultExpanded ?? containsActive;
  // 🔘 one toggle path for click, Enter and Space (native button behaviour)
  const toggle = () => {
    const next = !open; // 🔁
    if (!controlled) { setLocal(next); writeStored(groupKey, next); } // 🧠 uncontrolled: state + session
    onExpandedChange?.(next); // 🔔
  };

  return (
    <li className={clsx('AbNavGroup', styles.abNavGroup, className)} data-ab-part="group" data-variant={variant}>
      <button
        type="button" // 🔘 never submits a form
        className={styles.row}
        data-ab-part="group-row"
        aria-expanded={open} // ♿ state
        aria-controls={subtreeId} // ♿ the subtree
        data-contains-active={containsActive ? 'true' : 'false'} // 💪 bold, no fill
        onClick={toggle}
      >
        {icon}
        <span className={styles.label}>{label}</span>
        {meta != null && <span className={styles.meta} data-ab-part="group-meta">{meta}</span>}
        {/* 🔽 decorative: the button's aria-expanded carries the state */}
        <AbIcon name="expand_more" size={16} weight={200} className={styles.chevron} />
      </button>
      {/* 🌳 the children: hidden (not just invisible) while closed */}
      <ul id={subtreeId} className={styles.tree} data-ab-part="group-children" hidden={!open}>
        {children}
      </ul>
    </li>
  );
}

// 📦 exports
export default AbNavGroup;
export { styles as abNavGroupStyles };
