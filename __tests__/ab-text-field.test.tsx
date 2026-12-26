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
* @name: AbTextField - Tests (0.10.0, G13)
* @file: __tests__/ab-text-field.test.tsx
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
// ✏️ component under test (root + subpath)
import { AbTextField as RootAbTextField } from '../index.ts';
import AbTextField from '../ab-text-field/index.tsx';

const css = readFileSync(join(process.cwd(), 'ab-text-field/styles.module.css'), 'utf8');

afterEach(() => {
  cleanup();
});

describe('AbTextField ✏️', () => {
  it('exports AbTextField from both root index and subpath', () => {
    expect(RootAbTextField).toBe(AbTextField);
  });

  it('renders a persistent label bound to the native input via htmlFor/id', () => {
    const { getByLabelText, getByText } = render(
      <AbTextField label="Email" type="email" placeholder="you@example.com" />
    );
    const input = getByLabelText('Email') as HTMLInputElement;
    expect(input.tagName).toBe('INPUT');
    expect(input.type).toBe('email');
    expect(input.placeholder).toBe('you@example.com');
    expect(getByText('Email').closest('label')?.getAttribute('for')).toBe(input.id);
  });

  it('renders required indicator (aria-hidden) and native required attribute, or optionalLabel', () => {
    const { container, rerender, getByText } = render(<AbTextField label="Password" required />);
    const input = container.querySelector('input')!;
    expect(input.required).toBe(true);
    const star = container.querySelector('[aria-hidden="true"]');
    expect(star?.textContent?.trim()).toBe('*');

    rerender(<AbTextField label="Display name" optionalLabel="(optional)" />);
    expect(container.querySelector('input')!.required).toBe(false);
    expect(getByText('(optional)')).toBeTruthy();
  });

  it('links helperText and error via aria-describedby, sets aria-invalid on error, and replaces helper with error', () => {
    const { container, rerender, queryByText, getByText } = render(
      <AbTextField label="Email" helperText="We never share your email." aria-describedby="ext-id" />
    );
    const input = container.querySelector('input')!;
    const helper = getByText('We never share your email.').closest('[id]')!;
    expect(input.getAttribute('aria-describedby')).toBe(`ext-id ${helper.id}`);
    expect(input.getAttribute('aria-invalid')).toBeNull();

    rerender(
      <AbTextField
        label="Email"
        helperText="We never share your email."
        error="Enter a valid email address."
        aria-describedby="ext-id"
      />
    );
    expect(queryByText('We never share your email.')).toBeNull();
    const errEl = getByText('Enter a valid email address.').closest('[id]')!;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(`ext-id ${errEl.id}`);
    expect(container.querySelector('[data-ab-part="error-message"] [data-icon="error"]')).toBeTruthy();
  });

  it('toggles password visibility with stable accessible name, aria-pressed, aria-controls, and preserves focus on pointer mousedown', () => {
    const onVisibilityChange = vi.fn();
    const { container, getByRole } = render(
      <AbTextField
        label="Password"
        type="password"
        passwordToggleLabel="Afficher le mot de passe"
        onPasswordVisibilityChange={onVisibilityChange}
      />
    );
    const input = container.querySelector('input')!;
    const toggle = getByRole('button', { name: 'Afficher le mot de passe' });

    expect(input.type).toBe('password');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(toggle.getAttribute('aria-controls')).toBe(input.id);
    expect(toggle.querySelector('[data-icon="visibility"]')).toBeTruthy();

    // 🖱️ pointer mousedown prevents focus steal
    const downEvent = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    toggle.dispatchEvent(downEvent);
    expect(downEvent.defaultPrevented).toBe(true);

    // 👁️ click reveals password
    fireEvent.click(toggle);
    expect(input.type).toBe('text');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.querySelector('[data-icon="visibility_off"]')).toBeTruthy();
    expect(onVisibilityChange).toHaveBeenCalledWith(true);

    // 🙈 click hides again
    fireEvent.click(toggle);
    expect(input.type).toBe('password');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(onVisibilityChange).toHaveBeenCalledWith(false);
  });

  it('disables password toggle when disabled, and hides it when readOnly unless allowReadOnlyPasswordReveal is true', () => {
    const { queryByRole, rerender, getByRole } = render(
      <AbTextField label="Password" type="password" disabled />
    );
    expect((getByRole('button', { name: 'Show password' }) as HTMLButtonElement).disabled).toBe(true);

    rerender(<AbTextField label="Password" type="password" readOnly />);
    expect(queryByRole('button', { name: 'Show password' })).toBeNull();

    rerender(<AbTextField label="Password" type="password" readOnly allowReadOnlyPasswordReveal />);
    expect(getByRole('button', { name: 'Show password' })).toBeTruthy();
  });

  it('renders decorative leading/trailing icons and optional clear button', () => {
    const onClear = vi.fn();
    const { container } = render(
      <AbTextField label="Search" leadingIcon="search" trailingIcon="info" />
    );
    expect(container.querySelector('[data-ab-part="leading-icon"]')?.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelector('[data-ab-part="trailing-icon"]')?.getAttribute('aria-hidden')).toBe('true');

    cleanup();
    const { getByRole: getByRole2 } = render(<AbTextField label="Search" value="hello" onChange={() => {}} clearable onClear={onClear} />);
    const clearBtn = getByRole2('button', { name: 'Clear' });
    fireEvent.click(clearBtn);
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('CSS contract: gates every :hover under @media (hover: hover), defines coarse 44px + 16px text, and uses scoped Phase 7 tokens', () => {
    const hoverIdx = css.indexOf('@media (hover: hover)');
    expect(hoverIdx).toBeGreaterThan(-1);
    expect(css.slice(0, hoverIdx)).not.toMatch(/:hover/);
    expect(css).toContain('@media (any-pointer: coarse)');
    expect(css).toContain('font-size: 16px');
    expect(css).toContain('height: 44px');
    expect(css).toContain('opacity: 1');
    expect(css).toContain('--ab-p7-input');
    expect(css).toContain('#241b14');
    expect(css).toContain('#b3261e');
    expect(css).toContain('#f28b82');
  });
});
