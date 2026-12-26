// @vitest-environment happy-dom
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
* @name: AbSegmentedControl - Tests (0.10.0, G13)
* @file: __tests__/ab-segmented-control.test.tsx
* @type: Vitest
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/


// 🧪 vitest + testing-library
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
// 🎛️ component under test
import { AbSegmentedControl as RootAbSegmentedControl } from '../index.ts';
import AbSegmentedControl from '../ab-segmented-control/index.tsx';

const css = readFileSync(join(process.cwd(), 'ab-segmented-control/styles.module.css'), 'utf8');

const OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
] as const;

afterEach(() => {
  cleanup();
});

describe('AbSegmentedControl 🎛️', () => {
  it('exports AbSegmentedControl from both root index and subpath', () => {
    expect(RootAbSegmentedControl).toBe(AbSegmentedControl);
  });

  it('renders role="radiogroup" with role="radio", aria-checked, roving tabindex, and optional hidden form input', () => {
    const { getByRole, getAllByRole, container } = render(
      <AbSegmentedControl
        aria-label="Theme"
        name="theme"
        defaultValue="dark"
        options={OPTIONS}
      />
    );
    expect(getByRole('radiogroup', { name: 'Theme' })).toBeTruthy();
    const radios = getAllByRole('radio');
    expect(radios).toHaveLength(3);
    expect(radios[0]?.getAttribute('aria-checked')).toBe('false');
    expect(radios[0]?.getAttribute('tabindex')).toBe('-1');
    expect(radios[1]?.getAttribute('aria-checked')).toBe('true');
    expect(radios[1]?.getAttribute('tabindex')).toBe('0');
    expect(radios[2]?.getAttribute('tabindex')).toBe('-1');

    const hidden = container.querySelector('input[type="hidden"][name="theme"]') as HTMLInputElement;
    expect(hidden?.value).toBe('dark');
  });

  it('in radio mode, arrow keys wrap around, skip disabled segments, and select automatically', () => {
    const onChange = vi.fn();
    const { getAllByRole } = render(
      <AbSegmentedControl
        aria-label="Plan"
        defaultValue="a"
        onChange={onChange}
        options={[
          { value: 'a', label: 'Free' },
          { value: 'b', label: 'Pro', disabled: true },
          { value: 'c', label: 'Team' },
        ]}
      />
    );
    const radios = getAllByRole('radio');
    radios[0]?.focus();

    // ➡️ ArrowRight skips disabled 'b' and selects 'c'
    fireEvent.keyDown(radios[0]!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(radios[2]);
    expect(radios[2]?.getAttribute('aria-checked')).toBe('true');
    expect(onChange).toHaveBeenLastCalledWith('c');

    // ➡️ ArrowRight wraps back to 'a'
    fireEvent.keyDown(radios[2]!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(radios[0]);
    expect(onChange).toHaveBeenLastCalledWith('a');

    // 🔚 End jumps to last enabled ('c'), 🏠 Home jumps to first enabled ('a')
    fireEvent.keyDown(radios[0]!, { key: 'End' });
    expect(document.activeElement).toBe(radios[2]);
    fireEvent.keyDown(radios[2]!, { key: 'Home' });
    expect(document.activeElement).toBe(radios[0]);
  });

  it('in tabs mode, renders role="tablist"/"tab", aria-selected, aria-controls, and uses manual Enter/Space activation', () => {
    const onChange = vi.fn();
    const { getByRole, getAllByRole } = render(
      <AbSegmentedControl
        aria-label="Auth"
        mode="tabs"
        defaultValue="login"
        onChange={onChange}
        options={[
          { value: 'login', label: 'Sign in', controls: 'panel-login' },
          { value: 'register', label: 'Create account', controls: 'panel-register' },
        ]}
      />
    );
    expect(getByRole('tablist', { name: 'Auth' })).toBeTruthy();
    const tabs = getAllByRole('tab');
    expect(tabs[0]?.getAttribute('aria-selected')).toBe('true');
    expect(tabs[0]?.getAttribute('aria-controls')).toBe('panel-login');

    // ➡️ ArrowRight moves focus to 'register' WITHOUT activating yet
    tabs[0]?.focus();
    fireEvent.keyDown(tabs[0]!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(tabs[1]);
    expect(tabs[0]?.getAttribute('aria-selected')).toBe('true');
    expect(onChange).not.toHaveBeenCalled();

    // ⏎ Enter activates the focused tab
    fireEvent.keyDown(tabs[1]!, { key: 'Enter' });
    expect(tabs[1]?.getAttribute('aria-selected')).toBe('true');
    expect(onChange).toHaveBeenCalledWith('register');
  });

  it('selects immediately on pointer click and respects disabled group', () => {
    const onChange = vi.fn();
    const { getAllByRole, rerender, getByRole } = render(
      <AbSegmentedControl aria-label="View" mode="tabs" value="login" onChange={onChange} options={[
        { value: 'login', label: 'Sign in' },
        { value: 'register', label: 'Create account' },
      ]} />
    );
    fireEvent.click(getAllByRole('tab')[1]!);
    expect(onChange).toHaveBeenCalledWith('register');

    rerender(
      <AbSegmentedControl aria-label="View" mode="tabs" value="login" disabled onChange={onChange} options={[
        { value: 'login', label: 'Sign in' },
        { value: 'register', label: 'Create account' },
      ]} />
    );
    expect(getByRole('tablist').getAttribute('aria-disabled')).toBe('true');
    for (const tab of getAllByRole('tab')) {
      expect((tab as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it('CSS contract: gates every :hover under @media (hover: hover), enforces 44px coarse segments, never truncates labels, and respects reduced motion', () => {
    const hoverIdx = css.indexOf('@media (hover: hover)');
    expect(hoverIdx).toBeGreaterThan(-1);
    expect(css.slice(0, hoverIdx)).not.toMatch(/:hover/);
    expect(css).toContain('@media (any-pointer: coarse)');
    expect(css).toContain('min-height: 44px');
    expect(css).toContain('white-space: normal');
    expect(css).not.toContain('text-overflow: ellipsis');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  });
});
