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
* @name: Peer ranges + minimumReleaseAge guard - Tests (0.1.13)
* @file: __tests__/release-age.test.ts
* @type: Vitest
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 🧪 vitest
import { describe, expect, it } from 'vitest'
// 📄 fs + paths
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// 📁 package root + reader
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (rel: string) => readFileSync(join(root, rel), 'utf8')

/**
 * 🎯 the sibling ranges this release builds on (carets, peer == dev).
 * ✅ 0.1.13: theme ^0.3.4, icons ^0.2.4 and hooks ^0.1.7 are on npm (2026-10-20).
 * ✅ 0.1.14: theme ^0.3.5 is on npm (2026-10-20T20:40:07Z, provenance).
 * ✅ 0.8.0: hooks ^0.1.9 is on npm (2026-11-22T00:30:22.769Z, provenance).
 * ✅ 0.8.2: icons ^0.3.1 is on npm (2026-12-03T00:07:44.587Z, provenance).
 */
const WANT: Record<string, string> = {
  'ab-nextjs-hooks': '^0.2.0', // 🍞 0.9.0: useAbOnline + useAbToastQueue (G10, G12)
  'ab-nextjs-theme': '^0.3.9',
  'ab-nextjs-animations': '^0.2.5',
  'ab-nextjs-icons': '^0.3.1', // 🔣 0.8.2: wifi_off + history (G3)
}

/**
 * 🛡️ D33: the ONLY allowed pnpm 11 minimumReleaseAge exemptions — our own brand-new ab-nextjs-* releases,
 * exact versions, each with an expiry (registry publish time + 24h, UTC). An expired entry fails the suite,
 * so nobody forgets to remove it.
 */
const ALLOWED_EXCLUDES: Record<string, string> = {
  // 🧹 0.3.2 (Nov 1 2026): theme@0.3.7, animations@0.2.5 and icons@0.2.6 expired and were removed (empty again)
  // 🧹 0.3.3 (Nov 3 2026): icons@0.2.7 expired (2026-11-02T03:43Z) and was removed (empty again)
  // 🧹 0.4.2 (Nov 4 2026): theme@0.3.9 expired (2026-11-04T03:14Z) and was removed (empty again)
  // 🧹 after 0.8.0 (Dec 1 2026): hooks@0.1.9 expired (2026-11-23T00:30Z) and was removed (empty again)
  // 🧹 0.8.3 (Dec 5 2026): icons@0.3.1 expired (2026-12-04T00:07:44.587Z) and was removed (empty again)
  // 🧹 0.9.0 (Dec 21 2026): theme@0.3.12 expired (2026-12-17T23:15:02.376Z) and was removed
  // 🧹 0.10.0 (Dec 26 2026): hooks@0.2.0 expired (2026-12-22T00:37:46Z) and was removed (empty again)
  'ab-nextjs-core@0.2.5': '2027-01-01T10:52:07.647Z', // ⏰ TODO(remove after 2027-01-01T10:52:07.647Z / Jan 1 11:52:07 Paris): published 2026-12-31T10:52:07.647Z
}

// 📋 the list under `minimumReleaseAgeExclude:` (stops at the next top-level key)
function readExcludes(ws: string): string[] {
  const block = /^minimumReleaseAgeExclude:[^\n]*\n((?:[ \t]+[^\n]*\n?|[ \t]*#[^\n]*\n?|[ \t]*\n)*)/m.exec(ws)?.[1] ?? '' // 📋
  return [...block.matchAll(/^[ \t]+-[ \t]+['"]?([^'"\s#]+)['"]?/gm)].map((m) => m[1]) // 🔍 entries
}

describe('release age + sibling ranges 📦', () => {
  const pkg = JSON.parse(read('package.json')) // 📦

  it('peer + dev ranges are matching carets; animations + icons are required', () => {
    for (const [name, range] of Object.entries(WANT)) {
      expect(pkg.peerDependencies[name], name).toBe(range) // 🤝 peer
      expect(pkg.devDependencies[name], name).toBe(range) // 🧪 dev
    }
    expect(pkg.peerDependenciesMeta?.['ab-nextjs-animations']).toBeUndefined() // 🚫 optional
    expect(pkg.peerDependenciesMeta?.['ab-nextjs-icons']).toBeUndefined() // 🚫 optional
    expect(pkg.peerDependenciesMeta?.['ab-nextjs-hooks']).toBeUndefined() // 🚫 optional: AbSearchTrigger imports it unconditionally (0.8.0)
  })

  it('never commits local links (file:, link:, workspace:, portal:)', () => {
    const all = [...Object.values(pkg.dependencies ?? {}), ...Object.values(pkg.devDependencies), ...Object.values(pkg.peerDependencies)] as string[]
    for (const range of all) expect(range).not.toMatch(/^(file|link|workspace|portal):/) // 🔗
  })

  it('minimumReleaseAgeExclude only lists allowed, unexpired, exact ab-nextjs-* versions', () => {
    const excludes = readExcludes(read('pnpm-workspace.yaml')) // 📋
    for (const e of excludes) {
      expect(e, e).toMatch(/^ab-nextjs-[a-z-]+@\d+\.\d+\.\d+$/) // 🎯 ours, exact
      expect(read('pnpm-lock.yaml'), `${e} is not in the lockfile: drop it`).toContain(`${e}:`) // 🔒 only what we resolve
      expect(Object.keys(ALLOWED_EXCLUDES), e).toContain(e) // 🚫 unlisted
      expect(Date.now(), `${e} is over a day old: remove it from pnpm-workspace.yaml`).toBeLessThan(Date.parse(ALLOWED_EXCLUDES[e])) // ⏰
    }
  })

  it('the minimum release age itself stays on (no repo-level opt-out)', () => {
    expect(read('pnpm-workspace.yaml')).not.toMatch(/^minimumReleaseAge:\s*0\b/m) // 🛡️
  })

  it('.npmrc has no minimum-release-age setting (pnpm 11 ignores it there; review)', () => {
    let npmrc = '' // 📄 a missing .npmrc is fine
    try { npmrc = read('.npmrc') } catch { /* 🙅 none */ }
    expect(npmrc).not.toMatch(/^\s*minimum-?release-?age/im) // 🚫 minimumReleaseAge / minimum-release-age
  })

  it('pnpm-workspace.yaml turns on minimumReleaseAgeStrict 🛡️', () => {
    expect(read('pnpm-workspace.yaml')).toMatch(/^minimumReleaseAgeStrict:\s*true\b/m) // 🛡️
  })
})
