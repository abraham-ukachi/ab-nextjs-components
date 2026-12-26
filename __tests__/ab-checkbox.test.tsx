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
* @name: AbCheckbox - Tests (0.10.0, G13)
* @file: __tests__/ab-checkbox.test.tsx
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
// ☑️ component under test
import { AbCheckbox as RootAbCheckbox } from '../index.ts';
import AbCheckbox from '../ab-checkbox/index.tsx';

const css = readFileSync(join(process.cwd(), 'ab-checkbox/styles.module.css'), 'utf8');

afterEach(() => {
  cleanup();
});

describe('AbCheckbox ☑️', () => {
  it('exports AbCheckbox from both root index and subpath', () => {
    expect(RootAbCheckbox).toBe(AbCheckbox);
  });

  it('renders a native checkbox with accessible label and toggles on click', () => {
    const onChange = vi.fn();
    const { getByLabelText } = render(<AbCheckbox label="Remember me" onChange={onChange} />);
    const cb = getByLabelText('Remember me') as HTMLInputElement;
    expect(cb.type).toBe('checkbox');
    expect(cb.checked).toBe(false);

    fireEvent.click(cb);
    expect(cb.checked).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('sets the native DOM indeterminate property and data-indeterminate attribute', () => {
    const { container } = render(<AbCheckbox label="Select all" indeterminate />);
    const input = container.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(input.indeterminate).toBe(true);
    expect(container.querySelector('[data-ab-checkbox]')?.getAttribute('data-indeterminate')).toBe('true');
    expect(container.querySelector('[data-icon="remove"]')).toBeTruthy();

    cleanup();
    const { container: c2 } = render(<AbCheckbox label="Select all" indeterminate={false} checked onChange={() => {}} />);
    const input2 = c2.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(input2.indeterminate).toBe(false);
    expect(c2.querySelector('[data-icon="check"]')).toBeTruthy();
  });

  it('links description and error via aria-describedby and sets aria-invalid on error', () => {
    const { container, getByText } = render(
      <AbCheckbox
        label="Accept terms"
        description="You can update this later."
        error="You must accept the terms."
        aria-describedby="extra-note"
      />
    );
    const input = container.querySelector('input[type="checkbox"]')!;
    const descEl = getByText('You can update this later.');
    const errEl = getByText('You must accept the terms.').closest('[id]')!;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(`extra-note ${descEl.id} ${errEl.id}`);
    expect(container.querySelector('[data-ab-part="checkbox-error"] [data-icon="error"]')).toBeTruthy();
  });

  it('supports standalone checkbox with aria-label and no visible text', () => {
    const { getByRole, container } = render(<AbCheckbox aria-label="Select row 1" />);
    const cb = getByRole('checkbox', { name: 'Select row 1' });
    expect(cb).toBeTruthy();
    expect(container.querySelector('[data-ab-part="checkbox-row"]')).toBeTruthy();
  });

  it('keeps disabled checkbox non-interactive and sets data-disabled', () => {
    const { container } = render(<AbCheckbox label="Disabled option" disabled error="Ignored visually" />);
    const input = container.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(container.querySelector('[data-ab-checkbox]')?.getAttribute('data-disabled')).toBe('true');
  });

  it('clicking a link inside the label does not toggle the checkbox', () => {
    const onChange = vi.fn();
    const { getByText, container } = render(
      <AbCheckbox
        onChange={onChange}
        label={
          <>
            I agree to the <a href="#terms">Terms of Service</a>
          </>
        }
      />
    );
    const input = container.querySelector('input[type="checkbox"]') as HTMLInputElement;
    const link = getByText('Terms of Service');
    fireEvent.click(link);
    expect(input.checked).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('CSS contract: gates every :hover under @media (hover: hover), enforces 44px coarse row, and uses solid disabled colours', () => {
    const hoverIdx = css.indexOf('@media (hover: hover)');
    expect(hoverIdx).toBeGreaterThan(-1);
    expect(css.slice(0, hoverIdx)).not.toMatch(/:hover/);
    expect(css).toContain('@media (any-pointer: coarse)');
    expect(css).toContain('min-height: 44px');
    expect(css).toContain('border-radius: 5px');
    expect(css).toContain('padding-inline-start: 32px');
    expect(css).not.toMatch(/opacity:s*0?.[1-9]/);
  });
});
