<p align="center">
  <!-- Ab - Logo - Light Mode --> 
  <a href="https://abraham-ukachi.vercel.app/#gh-light-mode-only" target="_blank">
    <img src="./.github/ab-logo-light.svg" alt="Ab Logo on Light" width="64" height="64" />
  </a>

  <!-- Ab - Logo - Dark Mode --> 
  <a href="https://abraham-ukachi.vercel.app/#gh-dark-mode-only" target="_blank">
    <img src="./.github/ab-logo-dark.svg" alt="Ab Logo on Dark" width="64" height="64" />
  </a>

  <!-- Next.js - Logo Name - Light Mode -->
  <a href="https://nextjs.org/#gh-light-mode-only" target="_blank">
    <img src="./.github/nextjs-logoname-light.svg" alt="Next.js LogoName on Light" width="192" height="64" />
  </a>

  <!-- Next.js - Logo Name - Dark Mode -->
  <a href="https://nextjs.org/#gh-dark-mode-only" target="_blank">
    <img src="./.github/nextjs-logoname-dark.svg" alt="Next.js LogoName on Dark" width="192" height="64" />
  </a>

</p>


<p align="center">
    <a href="https://ab-elements.vercel.app" target="_blank"><b>Checkout abElements &rarr;</b></a>
</p>


# `ab-nextjs-components`

> IMPORTANT: This is a work in progress and subject to major changes until version 1.0.


🚀 This is a lightweight collection of server & client React components created by [Abraham Ukachi](https://github.com/abraham-ukachi), and optimized for [Next.js](https://nextjs.org/docs) applications 😎.





### Component chrome styles

Dialog, toast, logo (`span.app-logo`), spinner, and empty-state doodle CSS (plus their SVG assets) live in this package:

```css
@import "ab-nextjs-theme/styles.css"; /* tokens */
@import "ab-nextjs-components/styles.css"; /* chrome */
```

Shipped assets: `assets/logos/ab-logo.svg`, `assets/spinners/3-dots-scale.svg`, `assets/spinners/12-dots-scale-rotate.svg`.


## Tooling (Phase 1)

- Next.js **16.3.4** / React **19** hard peers
- ESLint 9 flat + Vitest
- Package ships as TypeScript (`type: module`) with a `supportedComponents` catalog
- Phase 2 Adapt complete; Phase 4 + Skip-override (Phase 5 components) complete (local)



### Sidebar, menu & logo (0.1.6)

* `<AbSidebar>` is a **`<nav data-ab-part="sidebar">`** (not `<aside>`). Pair with `ab-nextjs-core@^0.1.4` + `ab-nextjs-hooks@^0.1.4` so aside dialogs target `aside.AbAsideLayout`.
* `<AbMenu id>` also sets **`data-id`**, so `useAbMenu` can find it.
* `<AbLogo>` defaults to the Ab logo **shipped in this package** (data URI / `ab-logo/ab-logo.svg`). Pass `src` to override.


### Buttons & install snippet (0.1.12)

* `<AbButton type="filled">` 🥉 is a solid bronze button (`--md-sys-color-primary` background, `--md-sys-color-on-primary` label and icon). It sets `data-type="filled"`, which **`ab-nextjs-theme@^0.3.3`** styles with hover, focus and disabled states. On older themes a built-in fallback still paints the solid bronze rest state.
  ```tsx
  <AbButton type="filled" label="Get started" />
  ```
* `<AbInstallSnippet>` tabs are **≥ 4.5:1** (WCAG AA) in light and dark, active, inactive and hover: inactive = on-surface-variant on surface-container, hover = on-surface on an 8% state layer, active = on-primary-container on primary-container.

### Docs shell (0.1.13) 🧭

New subpaths for the docs / PWA shell. All links go through **`AbLinkProvider`**, and every icon is an AbIcon (no Material Symbols font).

* **`ab-nextjs-components/ab-link`**: `<AbLinkProvider component={Link}>` swaps the link used by **every** Ab component (for example the locale-aware `Link` from `ab-nextjs-i18n`). `useAbLink()` and `<AbLink>` are exported too. It is the package's only `next/link` import (test-guarded).
  ```tsx
  <AbLinkProvider component={Link}>{children}</AbLinkProvider>
  ```
* **`<AbSidebar>` v2 (G40)**: `sections=[{ id, label, items: [{ href, icon, label, badge?, items? }] }]`, `activeHref`, `collapsed` / `defaultCollapsed` / `onCollapsedChange`, `header`, `labels`. The active item gets `aria-current="page"` and a filled icon. Collapsed it becomes a 72px rail with balloon tooltips. The collapse button has `aria-expanded` + `aria-controls` and is hidden when JS is off. The server twin renders the same markup (no toggle). Legacy `links` / `page` still work.
  * 🎯 **Active item (0.5.0):** `activeMatch` picks the rule: `'best'` (default) lights only the deepest matching item, so `/docs` and `/docs/x` never both light on `/docs/x`; `'prefix'` lights every parent too (the pre-0.5.0 look); `'exact'` lights only an equal href. An item's `exact: true` (never a parent) or `exact: false` (parent allowed) overrides it. Query strings, hashes and trailing slashes are ignored. AbNavDrawer takes the same `activeMatch` and `locales`. The helpers `getAbActiveHrefs`, `matchAbHref` and `normalizeAbHref` and the `AbActiveMatch` type are exported.
* **`<AbNavbar>` v2 (G41)**: `items` of `{ kind: 'link', href, icon, label }` or `{ kind: 'button', id, icon, label, onSelect, expanded?, controls? }`, filled active icon, `aria-current`, safe-area padding.
* **`<AbAppBar>` (G43)**: `brand`, `search`, `nav=[{ href, label }]`, `activeHref`, `actions`, `leading`, sticky with the theme hairline. Below **1180px** the nav moves into a "More" `AbMenu` (G26). It closes on Escape and outside click. With JS off the nav stays inline.
* **`<AbSearchTrigger>` + `<AbKbd>` (G44)**: shows ⌘K on Apple and Ctrl K elsewhere, sets `aria-keyshortcuts` (`Meta+K` on Apple, `Control+K` elsewhere since 0.8.0), calls `onOpen` (button) or falls back to `href` (link). `comingSoon` makes it `aria-disabled`.
* **`<AbCard>` / `<AbPackageCard>` (G45)**: one link per card (the title, stretched over the card). Hover lifts 2px on laptop and up only, never under `prefers-reduced-motion`.
* **`<AbToc>` (G46)**: plain `#id` links, `aria-current="location"`. Pair with `useAbScrollSpy` / `scrollToAbSection` from `ab-nextjs-hooks@0.1.7`.
* **`<AbBalloon>`** is now a real tooltip: `role="tooltip"`, `aria-describedby` on the trigger, shows on focus, after 300ms on hover, and hides on Escape.
* **JS off**: `<AbInstallSnippet>` shows the pnpm command and hides copy. `<AbLocaleSwitcher getHref>` falls back to a `<details>` list of `hreflang` links.
* ⚠️ **AbIcon has no font fallback any more.** An unknown name renders an empty box and warns once in development. The client AbIcon only knows registered icons, so register the ones your sidebar / navbar use:
  ```ts
  import code from 'ab-nextjs-icons/ab-icons/icons/code'
  registerAbIcons({ code })
  ```

### Search drawer & trigger (0.8.0) 🔎

Needs **`ab-nextjs-hooks@^0.1.9`** (`useAbHotkey`).

* ⌨️ **One ⌘K listener (D49):** on `<AbSearchTrigger>`, `hotkey` now only **registers** the listener (through `useAbHotkey`), and `shortcut` only **shows** the key cap and `aria-keyshortcuts`. `shortcut` is no longer an alias of `hotkey`. When the app shell owns the single listener, render every trigger with `shortcut hotkey={false}`:
  ```tsx
  'use client'
  import { useAbHotkey } from 'ab-nextjs-hooks/useAbHotkey'

  useAbHotkey('mod+k', () => setOpen('search')) // ⌨️ once, in the shell (`mod+k` fires in inputs by default)
  <AbSearchTrigger variant="field" onOpen={() => setOpen('search')} shortcut hotkey={false} /> // 👀 the cap only
  ```
  Without either prop nothing changes: a trigger with `onOpen` listens and shows the cap. `mod+k` is ⌘K on Apple and Ctrl+K elsewhere (no longer both on every platform), and two listening triggers no longer open twice on one press.
* ⏳ **`<AbSearchDrawer>` async states:** while an async `search()` is pending, the results get `aria-busy` and "Searching…" (labels `loading`). A failure shows an offline panel (`offlineTitle`, `offlineHint`) or an error panel (`errorTitle`, `errorHint`) with a `retry` button, never "No results". Offline means the search threw or rejected with `AbSearchOfflineError` (or an error with `offline: true`), or `navigator.onLine` is false. An offline search retries by itself on the `online` event. `isAbSearchOffline` and the `AbSearchDrawerStatus` type are exported.
* 🏷️ **Result badge:** `AbSearchDrawerItem` takes `badge` (for example `"EN"` on an English-fallback page) and `badgeLabel` (what screen readers hear instead, for example "English only").
* 🧹 **Unique ids (G60):** groups and options are keyed and numbered by position, so repeated group or item ids no longer collide.
* ↩️ **Hash guard:** choosing a `#hash` result closes the drawer **without** sending focus back to the opener, so the section that was just scrolled into view in `#main-content` stays put (`hashReturnFocus` opts back in). Escape and ✕ still return focus. Under it, `<AbDrawer restoreFocus>` takes `false` or a function that is read when the drawer closes. `hasAbHashTarget(href)` is exported.
* 👆 **Touch audit:** under `pointer: coarse` every trigger has an invisible hit area of at least 44×44px: the 40px pill, the 36px tablet `variant="field"`, AbAppBar's compact 40px icon and 34px pill, and `size="sm"` (now at least 44px wide for short labels). Nothing changes visually.

### Slider & touch laptops (0.8.1) 🎚️

* 🎚️ **`<AbSlider>` (G13)** (`ab-nextjs-components/ab-slider`, also on the root barrel): a single-thumb range built on the native `<input type="range">`, so pointer, touch and screen readers come from the browser. The label is a real `<label>` (screen-reader only unless `showLabel`), and `aria-valuetext` always carries the shown value.
  ```tsx
  'use client'
  import { AbSlider } from 'ab-nextjs-components'

  // 🎛️ uncontrolled: the icon-weight slider (100 → 700 in steps of 100)
  <AbSlider label="Weight" showLabel showValue min={100} max={700} step={100} defaultValue={200} onChange={(weight) => setWeight(weight)} />
  // 🎚️ controlled, with words for the value
  <AbSlider label="Volume" value={volume} onChange={setVolume} formatValue={(v) => `${v}%`} />
  ```
  | Prop | Type | Default | Notes |
  |:-----|:-----|:--------|:------|
  | `label` | `string` | required | the accessible name |
  | `showLabel` / `showValue` | `boolean` | `false` | show the label / the formatted value above the track |
  | `value` / `defaultValue` / `onChange` | `number` / `number` / `(value, event) => void` | `min` | controlled or uncontrolled; `value` is clamped and snapped, `onChange` gets a number |
  | `min` / `max` / `step` | `number` | `0` / `100` / `1` | `max` below `min` becomes a one-value slider; a `step` of 0 or less becomes 1 |
  | `pageStep` | `number` | 10% of the range | how far PageUp / PageDown jump (whole steps, at least one) |
  | `formatValue` | `(value) => string` | the number | the visible value and `aria-valuetext` |
  | `disabled`, `name`, `id`, `aria-describedby`, `className`, `style` | | | the input takes `ref` |
  * ⌨️ **Keys:** ←/→ and ↑/↓ move one step, Home / End jump to the ends, PageUp / PageDown jump by `pageStep`. In right-to-left layouts ←/→ swap (the nearest `dir` wins); ↑/↓ never do. Shortcuts with Ctrl, Alt or Meta are left alone.
  * 👆 **Touch:** the thumb is a 44×44 hit area whenever **any** connected pointer is coarse (the dot stays 20px), and `touch-action: pan-y` keeps vertical scrolling. A visible `:focus-visible` ring, a dimmed disabled state, AA colours from the theme tokens in light and dark, and Windows forced-colors support.
  * 🚫 **No CSS transitions**, so nothing needs switching off for `prefers-reduced-motion`.
  * 🧮 **Pure helpers** (`resolveAbSliderRange`, `resolveAbSliderValue`, `getAbSliderFraction`, `getAbSliderPageStep`, `getAbSliderKeyValue`) are exported from the root and from `ab-nextjs-components/ab-slider/helpers`.
* 💻 **Touch laptops (G60, part 2):** a laptop with a touch screen has a *fine* primary pointer, so `pointer: coarse` never matched it. The 44px touch areas (`AbSearchTrigger`, `AbLocaleSwitcher`, the search drawer's clear and remove buttons) now use `any-pointer: coarse`. Phones and tablets are unchanged.
* 🤏 **`<AbDrawer>` drags:** a **mouse** press in the content of a side drawer (or a snapping sheet) no longer drags it, so selecting text can't close it; a finger or a pen still does, and the grab handle and header still take a mouse. A `pointercancel` (the browser or OS took the touch) now springs the sheet back instead of being treated as a release.

### Icons (0.8.2) 🔣

Needs **`ab-nextjs-icons@^0.3.1`**.

* ⬆️ **Peer and dev range is `^0.3.1`** (was `^0.2.7`). The lockfile pins the exact `0.3.1` with a D33 release-age exemption until 2026-12-04T00:07:44.587Z (01:07:44 Europe/Paris).
* 📴 **`<AbSearchDrawer>` offline panel** uses the `wifi_off` builtin instead of the generic `error` glyph. A failed search still uses `error`.
* 🕘 **Recent-search rows** already used `history`; it is now a builtin too, so those rows render as SVG (they used to fall back to the Material Symbols ligature).

### 404 gaps (unreleased) 🚧

* **`<AbErrorHero>`** (`ab-nextjs-components/ab-error-hero`, also in the barrel): the 404 / error hero from the 404 mocks. A big gradient `code` (default `"404"`) over a faded dot grid, a tilted `badge` tile (default `<AbIcon name="link_off" />`, needs ab-nextjs-icons ^0.2.6 and `registerAbIcons({ link_off })`; pass `badge={null}` to hide it), the `title` (h1, the code is read once), `message`, an optional `hint` row and an `actions` slot. Server-safe, no motion.
  ```tsx
  <AbErrorHero badge={<AbIcon name="link_off" />} title="Page not found" message="This page moved or never existed."
    hint={<AbChip mono>/docs/packages/button</AbChip>}
    actions={<><AbSearchTrigger size="lg" onOpen={open} /><AbButton type="filled" label="Back to home" href="/" /></>} />
  ```
* **`<AbButton href>`** now renders through `AbLinkProvider`'s link (client and server twins), so links get the locale prefix.
* **`<AbCard>`**: `iconTile` (a leading icon in a tinted square), `arrow` (a decorative trailing arrow) and `boldTitle`.
* **`<AbSearchTrigger size="lg">`**: the 44px, up-to-440px search field of the 404 page.
* **`<AbToc variant="links">`**: a plain link list ("Popular pages"); items take `href`, `description` and `icon`, and links go through `AbLinkProvider`.
* **`<AbChip overflow>`**: `'ellipsis'` (default, adds the full text as `title`) or `'wrap'`.

### Home fidelity (0.1.14, unreleased) 🏠

These match the approved Home mocks (`home-fidelity-spec.md` §4/§5). Colours come from the `ab-nextjs-theme` ≥ 0.3.5 Home tokens, with the light mock values as fallbacks. Each component also has its own `--ab-list-*` / `--ab-crumbs-*` / `--ab-version-*` / `--ab-bottom-drawer-*` knobs.

* **`<AbList>` / `<AbListItem>`** (server-safe): `title`, `meta` (a `<code>` inside renders as mono), `media` (shown in a 30px tile), `badge` + `badgeTone="primary" | "tonal"` (64×22), `trailing="chevron"` or a node, and `href` (the whole row becomes a link).
* **`<AbBreadcrumbs items={[{ label, href? }]}>`** (server-safe): a `nav` > `ol`. The last crumb has `aria-current="page"`.
* **`<AbVersionSwitcher label="Docs" version="v0.2.x" versions={[{ value, href? }]} onSelect>`**: a 28px bordered trigger that opens an AbMenu. With JS off it falls back to a `<details>` list of links.
* **`<AbBottomDrawer>`**: an app-scope bottom `AbDrawer` with a 20px top radius, a grab handle and safe-area padding, centred at up to 560px from 768px. `<AbDrawerList as={AbBottomDrawer}>` uses it, and so does the mobile language picker.

### Drawers (0.1.14, unreleased) 🗄️

A drawer belongs to a **region**: the whole app, the main pane or the aside pane. It slides in from that region's edge, is clipped by it, and **never scrolls the document**.

> 🧱 **Requires `ab-nextjs-core` 0.1.6 or later markup** for the scopes (`.AbAppLayout`, `[data-ab-part="main"]`, `[data-ab-part="aside"]`). With older core, or with no layout, every drawer falls back to a viewport layer on `<body>`.

* **`<AbDrawer>`** (`ab-nextjs-components/ab-drawer`): `open`, `onClose`, `scope="app" | "main" | "aside"` (default `app`), `side="bottom" | "top" | "left" | "right" | "start" | "end"` (default `bottom`; `start` / `end` follow `dir`), `title` (or `aria-labelledby` / `aria-label`), `footer`, `size` (`--ab-drawer-size`), `modal` (default `true`), `closeLabel`, `noJsFallback` (default `true`).
  * It portals into a layer inside the core layout box (`.AbAppLayout`, `[data-ab-part="main"]`, `[data-ab-part="aside"]`). Without a layout it covers the viewport from `<body>`.
  * `role="dialog"`, `aria-modal`, and the label goes on the panel. Focus moves in and is trapped. Escape, a scrim click or the ✕ close it, and focus goes back to the opener. While it's open the rest of its scope is `inert`.
  * It slides for 240ms, the same as the panes, using `ab-nextjs-animations` motion. With reduced motion it appears without the slide.
  * Without JS (D41) the content renders in flow as a labelled `<section>`, so nothing is hidden behind JavaScript.
* **`useAbDrawer(scope?)`** (also on the root barrel) returns `{ open, show, close, toggle, setOpen, id, triggerProps, drawerProps }`:
  ```tsx
  import { AbDrawerList, useAbDrawer } from 'ab-nextjs-components'
  const d = useAbDrawer('app')
  <button {...d.triggerProps}>Language</button>
  <AbDrawerList {...d.drawerProps} side="bottom" title="Language" items={[{ value: 'en', label: 'English', lang: 'en' }]} value={locale} onSelect={setLocale} />
  ```
* **Presets.** `<AbDrawerList>` is one selectable list: `items={[{ value, label, description?, icon?, href?, lang?, disabled? }]}`, `value`, `onSelect`, `closeOnSelect`, with the current item marked `aria-current`. `<AbConfirmDrawer>` takes `message`, `confirmLabel`, `cancelLabel`, `onConfirm`, `onCancel`, `tone="danger"` and `busy`. Escape, the scrim and ✕ count as cancel.
* **G56:** `<AbLocaleSwitcher presentation="drawer" | "auto">` and `<AbAppBar presentation="drawer" | "auto">` (the More menu) open as an app-scope bottom `AbDrawerList`. `auto` opens a drawer below 768px and a menu above. The default stays `menu`.

### Drawers v2 (0.2.0)

* **`<AbMobileHeader>`** (logo · globe · theme toggle) needs **ab-nextjs-core ≥ 0.2.1** with `<AbAppLayout variant="panes" mobileHeader="main">`. Pass it as `mainHeader`; core hides the app header below 768px and makes the main header the 56px mobile bar.
* **Edge swipes (`useAbEdgeSwipe`, `AbNavDrawer`/`AbTocDrawer` `swipe`):** a touch starting in the 24px edge zone is read from touch events. A non-passive `touchmove` listener exists only while that touch is down, and it calls `preventDefault` only once the move is sideways, so Android Chrome can't cancel it for a pan. Vertical scrolling from the edge, sideways code blocks and `[data-ab-no-edge-swipe]` keep working. Checked on WebKit and Chromium touch emulation.

### Docs Preview / Code (0.6.0) 🧪💻

* **`<AbPreviewCode>` (G16, server component)**: a tabbed **Preview / Code** pair for MDX docs. The preview is the real JSX you pass as `children` (package components only). Nothing is parsed or evaluated from `code`: no `eval`, `new Function`, react-live or sandpack. Props: `code` (raw source, always what Copy copies), `trustedHtml` (Shiki `codeToHtml` output, injected **without sanitizing**: trusted HTML you render yourself only, never user input; dev builds warn on `<script`, `on…=`, `javascript:`, `<iframe`, `srcdoc`) or `highlighted` (an already highlighted `<pre>`, **the preferred route**), `language` (default `tsx`), `filename`, `label` (the tablist name, default "Example"), `labels` (`preview`, `code`, `copy`, `copied`), `defaultTab` (`'preview'` or `'code'`), `scheme` (`'inherit'`, `'light'` or `'dark'`), `align`, `toolbar` (default `true`), `href` and `className`. **0.6.0 preview toolbar** (`AbPreviewStage`, a small client island; AbPreviewCode stays a server component): a `role="toolbar"` with one tab stop (←/→/Home/End), a light/dark toggle (`aria-pressed` = dark) that changes only that preview's scheme, a reload button that remounts the preview, and, with `href`, an open-in-new-tab link (`target="_blank" rel="noopener noreferrer"`). Every tool is a 44px target; rename them with `labels.toolbar`, `labels.dark`, `labels.reload`, `labels.open`. Both panels are in the server HTML. The tabs are AbContentTabs (arrows, Home/End, one tab stop).
* **`<AbDemoBox>` is the preview scope** (now server-safe): `scheme` re-applies the theme's `[data-theme]` tokens with a matching `color-scheme`, `contain: layout paint` + `isolation: isolate` keep fixed and absolute children and z-indexes inside, and its own font, colour and surface stop page prose styles from leaking in (`ab-prose-none`). **AbDrawer layers inside a preview are hosted by the box** for every `scope` (`AB_PREVIEW_SCOPE_SELECTOR`), unless a layout scope sits inside the preview. `label` makes it a named region. No motion.
* **`<AbDemoCode>`** is built on AbCodeBlock (escaped `<pre>`, focusable and named, SVG copy button, polite "Copied"). **0.6.0:** one tab stop per block: the scroll wrapper is focusable and named, so arrow keys scroll long lines; a Shiki `<pre tabindex="0">` from children is dropped, and inside a `trustedHtml` string it is demoted to `-1` after hydration (the string is never edited, so before hydration it is still a second stop). The scroller ends 48px short of the copy button, so lines never run under it, even at 390px. It also takes `trustedHtml` (not sanitized: trusted HTML only, prefer a highlighted child), a highlighted child, `filename`, `copyLabel` and `copiedLabel`.

```mdx
<AbPreviewCode label="Button example" code={`<AbButton label="Save" />`}>
  <AbButton label="Save" />
</AbPreviewCode>
```

## Getting Started

### Installation

#### npm

```bash
npm i ab-nextjs-components
```

#### pnpm

```bash
pnpm install ab-nextjs-components
```

---

### Types

All the types are located in the `types` folder. A specific type like *`AbButtonProps`* can be imported directly:

```ts
import type { AbButtonProps } from 'ab-nextjs-components';
```



## Client Components

A list of all the **client components** and their current status:

| No. | Name | File | Status |
|:----|:-----|:-----|:-------|
| 1 | *`AbIcon`* | **ab-icon/index.tsx** | Done |
| 2 | *`AbLogo`* | **ab-logo/index.tsx** | Done |
| 3 | *`AbButton`* | **ab-button/index.tsx** | Done |
| 4 | *`AbIconButton`* | **ab-icon-button/index.tsx** | Done |
| 5 | *`AbInput`* | **ab-input/index.tsx** | Done |
| 6 | *`AbBalloon`* | **ab-balloon/index.tsx** | Done |
| 7 | *`AbAvatar`* | **ab-avatar/index.tsx** | Done |
| 8 | *`AbTab`* | **ab-tab/index.tsx** | Done |
| 9 | *`AbTabs`* | **ab-tabs/index.tsx** | Done |
| 10 | *`AbMenu`* | **ab-menu/index.tsx** | Done |
| 11 | *`AbCollapsible`* | **ab-collapsible/index.tsx** | Done |
| 12 | *`AbColor`* | **ab-color/index.tsx** | Done |
| 13 | *`AbInfo`* | **ab-info/index.tsx** | Done |
| 14 | *`AbLikeButton`* | **ab-like-button/index.tsx** | Done |
| 15 | *`AbSearchbar`* | **ab-searchbar/index.tsx** | Done |
| 16 | *`AbSearchResult`* | **ab-search-result/index.tsx** | Done |
| 17 | *`AbPagePaginator`* | **ab-page-paginator/index.tsx** | Done |
| 18 | *`AbPageSwitcher`* | **ab-page-switcher/index.tsx** | Done |
| 19 | *`AbProgressChips`* | **ab-progress-chips/index.tsx** | Done |
| 20 | *`AbPrice`* | **ab-price/index.tsx** | Done |
| 21 | *`AbPriceTag`* | **ab-price-tag/index.tsx** | Done |
| 22 | *`AbImage`* | **ab-image/index.tsx** | Done |
| 23 | *`AbBrand`* | **ab-brand/index.tsx** | Done |
| 24 | *`AbName`* | **ab-name/index.tsx** | Done |
| 25 | *`AbNavbar`* | **ab-navbar/index.tsx** | Done |
| 26 | *`AbSidebar`* | **ab-sidebar/index.tsx** | Done |
| 27 | *`AbText`* | **ab-text/index.tsx** | Done |
| 28 | *`AbProduct`* | **ab-product/index.tsx** | Done |
| 29 | *`AbProductItem`* | **ab-product-item/index.tsx** | Done |
| 30 | *`AbSlider`* | **ab-slider/index.tsx** | Done (0.8.1) |

## Server Components

A list of all the **server components** and their current status:

| No. | Name | File | Status |
|:----|:-----|:-----|:-------|
| 1 | *`AbIcon`* | **server/ab-icon/index.tsx** | Done |
| 2 | *`AbLogo`* | **server/ab-logo/index.tsx** | Done |
| 3 | *`AbButton`* | **server/ab-button/index.tsx** | Done |
| 4 | *`AbAvatar`* | **server/ab-avatar/index.tsx** | Done |
| 5 | *`AbBadge`* | **server/ab-badge/index.tsx** | Done |
| 6 | *`AbPolygon`* | **server/ab-polygon/index.tsx** | Done |
| 7 | *`AbBrand`* | **server/ab-brand/index.tsx** | Done |
| 8 | *`AbName`* | **server/ab-name/index.tsx** | Done |
| 9 | *`AbNavbar`* | **server/ab-navbar/index.tsx** | Done |
| 10 | *`AbSidebar`* | **server/ab-sidebar/index.tsx** | Done |
| 11 | *`AbNavLink`* | **server/ab-nav-link/index.tsx** | Done |
| 12 | *`AbText`* | **server/ab-text/index.tsx** | Done |
| 13 | *`AbDemoBox`* | **ab-demo-box/index.tsx** | Done (server-safe since 0.6.0) |
| 14 | *`AbDemoCode`* | **ab-demo-code/index.tsx** | Done (server-safe since 0.6.0) |
| 15 | *`AbPreviewCode`* | **ab-preview-code/index.tsx** | Done (0.6.0) |


## Learn More abElements

To learn more about **`abElements`**, take a look at the following resources:

- [abElements Documentation](https://ab-elements.vercel.app/docs) - learn about abElements features and API.

You can check out [the abElements GitHub repository](https://github.com/abraham-ukachi/ab-elements-app) for more details.


## License

This **`ab-nextjs-components`** project is [MIT Licensed](./LICENSE) ;)



