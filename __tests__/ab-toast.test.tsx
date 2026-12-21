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
* @name: AbToast & AbToaster - Tests (0.9.0, G12)
* @file: __tests__/ab-toast.test.tsx
* @type: Vitest (happy-dom)
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// @vitest-environment happy-dom

// 🧪 vitest + testing-library
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
// 📄 fs + path for CSS & package checks
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
// 🪝 shared toast queue store from ab-nextjs-hooks
import { clearToasts, showToast } from 'ab-nextjs-hooks';
// 🍞 components under test (root + subpath)
import { AbToast as RootAbToast, AbToaster as RootAbToaster } from '../index.ts';
import AbToast, { AbToaster } from '../ab-toast/index.tsx';
import DefaultAbToaster from '../ab-toast/toaster.tsx';

// 📁 package root reader
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

afterEach(() => {
  clearToasts();
  cleanup();
  vi.useRealTimers();
});

describe('AbToast 🍞', () => {
  it('renders message, role="status", aria-live="polite", and does not steal focus', () => {
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    const { getByRole, getByText } = render(<AbToast message="A new version is available" />);
    const status = getByRole('status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.getAttribute('aria-atomic')).toBe('true');
    expect(getByText('A new version is available')).toBeTruthy();
    // ♿ mounting a toast must never steal focus
    expect(document.activeElement).toBe(trigger);
    trigger.remove();
  });

  it('renders leading icon or fallback emoji', () => {
    const { container, rerender } = render(<AbToast message="Update ready" icon="refresh" />);
    expect(container.querySelector('svg')).toBeTruthy();

    rerender(<AbToast message="Copied!" emoji="✅" />);
    expect(container.textContent).toContain('✅');
  });

  it('fires action.onClick and onDismiss handlers', () => {
    const onReload = vi.fn();
    const onDismiss = vi.fn();
    const { getByRole } = render(
      <AbToast
        message="A new version is available"
        icon="refresh"
        persistent
        action={{ label: 'Reload', onClick: onReload }}
        onDismiss={onDismiss}
        dismissLabel="Close notice"
      />
    );

    const actionBtn = getByRole('button', { name: 'Reload' });
    fireEvent.click(actionBtn);
    expect(onReload).toHaveBeenCalledTimes(1);

    const dismissBtn = getByRole('button', { name: 'Close notice' });
    fireEvent.click(dismissBtn);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('respects dismissible={false} and marks persistent via persistent or duration <= 0', () => {
    const { container, queryByRole, rerender } = render(
      <AbToast message="Offline" persistent dismissible={false} onDismiss={() => {}} />
    );
    expect(queryByRole('button', { name: 'Dismiss' })).toBeNull();
    expect(container.querySelector('[data-ab-toast]')?.getAttribute('data-persistent')).toBe('true');
    expect(container.querySelector('[data-ab-toast]')?.getAttribute('data-dismissible')).toBe('false');

    rerender(<AbToast message="Pinned" duration={0} />);
    expect(container.querySelector('[data-ab-toast]')?.getAttribute('data-persistent')).toBe('true');

    rerender(<AbToast message="Brief" duration={4000} />);
    expect(container.querySelector('[data-ab-toast]')?.getAttribute('data-persistent')).toBeNull();
  });
});

describe('AbToaster 🍞', () => {
  it('renders nothing when the queue is empty and updates live from useAbToastQueue()', () => {
    const onReload = vi.fn();
    const { container, getByRole, queryByRole } = render(<AbToaster />);
    expect(container.innerHTML).toBe('');

    act(() => {
      showToast({
        id: 'sw-update',
        message: 'A new version is available',
        icon: 'refresh',
        persistent: true,
        action: { label: 'Reload', onClick: onReload },
      });
    });

    const status = getByRole('status');
    expect(status.textContent).toContain('A new version is available');
    expect(status.getAttribute('data-persistent')).toBe('true');

    fireEvent.click(getByRole('button', { name: 'Reload' }));
    expect(onReload).toHaveBeenCalledTimes(1);

    // ❌ clicking dismiss removes the toast from the shared queue
    fireEvent.click(getByRole('button', { name: 'Dismiss' }));
    expect(queryByRole('status')).toBeNull();
  });

  it('keeps persistent: true and duration: 0 toasts alive while auto-dismissing timed toasts', () => {
    vi.useFakeTimers();
    const { getAllByRole } = render(<AbToaster />);

    act(() => {
      showToast({ id: 'timed', message: 'Saved', duration: 2000 });
      showToast({ id: 'flag', message: 'Update available', persistent: true });
      showToast({ id: 'zero', message: 'You are offline', duration: 0 });
    });
    expect(getAllByRole('status')).toHaveLength(3);

    act(() => {
      vi.advanceTimersByTime(10000);
    });
    const remaining = getAllByRole('status');
    expect(remaining).toHaveLength(2);
    expect(remaining.map((el) => el.id)).toEqual(['flag', 'zero']);
  });
});

describe('AbToast CSS & package exports 📦', () => {
  const css = read('ab-toast/styles.module.css');

  it('gates every :hover rule under @media (hover: hover) and keeps :focus-visible global', () => {
    const hoverIdx = css.indexOf('@media (hover: hover)');
    expect(hoverIdx).toBeGreaterThan(-1);
    // 🚫 zero :hover before the @media (hover: hover) block
    expect(css.slice(0, hoverIdx)).not.toContain(':hover');
    // ♿ focus-visible is global (outside @media (hover: hover))
    expect(css.slice(0, hoverIdx)).toContain('.action:focus-visible');
    expect(css.slice(0, hoverIdx)).toContain('.dismiss:focus-visible');
  });

  it('uses @media (any-pointer: coarse) for 44px targets and reduced-motion opacity-only fade', () => {
    expect(css).toContain('@media (any-pointer: coarse)');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('abToastFade');
    expect(css).toContain('calc(84px + 12px + env(safe-area-inset-bottom, 0px))');
    expect(css).toContain('#241b14');
    expect(css).toContain('#d8b085');
    expect(css).toContain('#19120c');
  });

  it('exports AbToast and AbToaster from root, subpaths, and package.json', () => {
    expect(RootAbToast).toBe(AbToast);
    expect(RootAbToaster).toBe(AbToaster);
    expect(DefaultAbToaster).toBe(AbToaster);
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.exports['./ab-toast']).toBe('./ab-toast/index.tsx');
    expect(pkg.exports['./ab-toaster']).toBe('./ab-toast/toaster.tsx');
    expect(pkg.files).toContain('ab-toast');
  });
});
