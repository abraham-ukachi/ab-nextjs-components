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
* @name: Components - Package Catalog
* @file: index.ts
* @type: Package catalog + barrel
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/


import type { ComponentCatalogEntry } from './types'

/**
 * Catalog — Phase 2–4 + Skip-override (Phase 5 components) marked Done.
 * Barrel re-exports use explicit /index.tsx paths (avoid DIR_IMPORT).
 */
const supportedComponents: Array<ComponentCatalogEntry> = [
  // CLIENT
  { name: 'AbIcon', file: 'ab-icon/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbLogo', file: 'ab-logo/index.tsx', kind: 'client', status: 'Done' },
  // 📶 AbLinearProgress (ported from core; used by AbSplash)
  { name: 'AbLinearProgress', file: 'ab-linear-progress/index.tsx', kind: 'client', status: 'Done' },
  // 💦 AbSplash: subpath-only (`ab-nextjs-components/ab-splash`)
  { name: 'AbSplash', file: 'ab-splash/index.tsx', kind: 'client', status: 'Done' },
  // 🎠 G31 AbCarousel (Welcome v6): subpath-only (`ab-nextjs-components/ab-carousel`), needs ab-nextjs-hooks >= 0.1.6
  { name: 'AbCarousel', file: 'ab-carousel/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbButton', file: 'ab-button/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbIconButton', file: 'ab-icon-button/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbInput', file: 'ab-input/index.tsx', kind: 'client', status: 'Done' },
  // 🎚️ 0.8.1 (G13): AbSlider, a native range with a 44px touch thumb (also at `ab-nextjs-components/ab-slider`)
  { name: 'AbSlider', file: 'ab-slider/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbBalloon', file: 'ab-balloon/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbAvatar', file: 'ab-avatar/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbTab', file: 'ab-tab/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbTabs', file: 'ab-tabs/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbMenu', file: 'ab-menu/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbCollapsible', file: 'ab-collapsible/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbColor', file: 'ab-color/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbInfo', file: 'ab-info/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbLikeButton', file: 'ab-like-button/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbSearchbar', file: 'ab-searchbar/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbSearchResult', file: 'ab-search-result/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbPagePaginator', file: 'ab-page-paginator/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbPageSwitcher', file: 'ab-page-switcher/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbProgressChips', file: 'ab-progress-chips/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbPrice', file: 'ab-price/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbPriceTag', file: 'ab-price-tag/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbImage', file: 'ab-image/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbBrand', file: 'ab-brand/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbName', file: 'ab-name/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbNavbar', file: 'ab-navbar/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbSidebar', file: 'ab-sidebar/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbText', file: 'ab-text/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbProduct', file: 'ab-product/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbProductItem', file: 'ab-product-item/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbDemoBox', file: 'ab-demo-box/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbDemoCode', file: 'ab-demo-code/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbPreviewCode', file: 'ab-preview-code/index.tsx', kind: 'server', status: 'Done' }, // 🧪💻 0.6.0 (G16): the docs Preview / Code pair

  // SERVER
  { name: 'AbIcon', file: 'server/ab-icon/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbLogo', file: 'server/ab-logo/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbButton', file: 'server/ab-button/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbAvatar', file: 'server/ab-avatar/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbBadge', file: 'server/ab-badge/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbPolygon', file: 'server/ab-polygon/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbBrand', file: 'server/ab-brand/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbName', file: 'server/ab-name/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbNavbar', file: 'server/ab-navbar/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbSidebar', file: 'server/ab-sidebar/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbNavLink', file: 'server/ab-nav-link/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbText', file: 'server/ab-text/index.tsx', kind: 'server', status: 'Done' },
  // 🆕 Welcome v6 (AbThemeToggle)
  { name: 'AbThemeToggle', file: 'ab-theme-toggle/index.tsx', kind: 'client', status: 'Done' },
  // 🆕 Welcome v6 (AbChip)
  { name: 'AbChip', file: 'ab-chip/index.tsx', kind: 'server', status: 'Done' },
  // 🆕 Welcome v6 (AbPill)
  { name: 'AbPill', file: 'ab-pill/index.tsx', kind: 'server', status: 'Done' },
  // 🆕 Welcome v6 (AbInstallSnippet)
  { name: 'AbInstallSnippet', file: 'ab-install-snippet/index.tsx', kind: 'client', status: 'Done' },
  // 🆕 Welcome v6 (AbLocaleSwitcher)
  { name: 'AbLocaleSwitcher', file: 'ab-locale-switcher/index.tsx', kind: 'client', status: 'Done' },
  // 🆕 Welcome v6 (AbFlowDiagram)
  { name: 'AbFlowDiagram', file: 'ab-flow-diagram/index.tsx', kind: 'server', status: 'Done' },
  // 🆕 0.2.3 Welcome v6 playground (AbPlaygroundScene)
  { name: 'AbPlaygroundScene', file: 'ab-playground-scene/index.tsx', kind: 'server', status: 'Done' },
  // 🆕 0.1.13 docs shell (AbLink)
  { name: 'AbLink', file: 'ab-link/index.tsx', kind: 'client', status: 'Done' },
  // 🆕 0.1.13 docs shell (AbKbd) — server-safe, no hooks
  { name: 'AbKbd', file: 'ab-kbd/index.tsx', kind: 'server', status: 'Done' },
  // 🆕 0.1.13 docs shell (AbSearchTrigger)
  { name: 'AbSearchTrigger', file: 'ab-search-trigger/index.tsx', kind: 'client', status: 'Done' },
  // 🆕 0.1.13 docs shell (AbAppBar)
  { name: 'AbAppBar', file: 'ab-app-bar/index.tsx', kind: 'client', status: 'Done' },
  // 🆕 0.1.13 docs shell (AbCard) — server-safe, no hooks
  { name: 'AbCard', file: 'ab-card/index.tsx', kind: 'server', status: 'Done' },
  // 🆕 0.1.13 docs shell (AbPackageCard) — server-safe, no hooks
  { name: 'AbPackageCard', file: 'ab-package-card/index.tsx', kind: 'server', status: 'Done' },
  // 🆕 0.1.13 docs shell (AbToc) — server-safe, no hooks
  { name: 'AbToc', file: 'ab-toc/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbTocPromo', file: 'ab-toc/promo.tsx', kind: 'server', status: 'Done' }, // 🆕 0.2.1 the aside "New" card
  // 🚧 404 gaps: AbErrorHero (big code + badge tile, title, message, actions) — server-safe, no hooks
  { name: 'AbErrorHero', file: 'ab-error-hero/index.tsx', kind: 'server', status: 'Done' },
  // 🆕 0.1.14 (G53): AbDrawer + presets
  { name: 'AbDrawer', file: 'ab-drawer/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbDrawerList', file: 'ab-drawer-list/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbConfirmDrawer', file: 'ab-confirm-drawer/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbBottomDrawer', file: 'ab-bottom-drawer/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbMobileHeader', file: 'ab-mobile-header/index.tsx', kind: 'client', status: 'Done' }, // 🆕 0.2.0 drawers v2
  { name: 'AbThemeModeProvider', file: 'ab-theme-mode/index.tsx', kind: 'client', status: 'Done' }, // 🌗 0.2.3 shared theme mode
  { name: 'AbSearchDrawer', file: 'ab-search-drawer/index.tsx', kind: 'client', status: 'Done' }, // 🆕 0.2.0 drawers v2
  { name: 'AbTocDrawer', file: 'ab-toc-drawer/index.tsx', kind: 'client', status: 'Done' }, // 🆕 0.2.0 drawers v2
  { name: 'AbNavDrawer', file: 'ab-nav-drawer/index.tsx', kind: 'client', status: 'Done' }, // 🆕 0.2.0 drawers v2
  { name: 'AbSettingsDrawer', file: 'ab-settings-drawer/index.tsx', kind: 'client', status: 'Done' }, // 🆕 0.2.0 drawers v2
  { name: 'AbSidebarProfileButton', file: 'ab-sidebar/profile-button.tsx', kind: 'client', status: 'Done' }, // 🆕 0.2.1 bottom-left profile → settings (≥ 1180px)
  { name: 'AbProfileAvatar', file: 'ab-profile-avatar/index.tsx', kind: 'server', status: 'Done' }, // 🆕 0.2.1 initials / photo / glyph circle (no hooks: client + server)
  { name: 'AbVersionSwitcher', file: 'ab-version-switcher/index.tsx', kind: 'client', status: 'Done' },
  { name: 'AbBreadcrumbs', file: 'ab-breadcrumbs/index.tsx', kind: 'server', status: 'Done' },
  { name: 'AbDocPager', file: 'ab-doc-pager/index.tsx', kind: 'server', status: 'Done' }, // ⏮️⏭️ 0.3.4 (0.2.24 MDX docs): AbDocPager
  { name: 'AbContentTabs', file: 'ab-content-tabs/index.tsx', kind: 'client', status: 'Done' }, // 🗂️ 0.3.4 (0.2.24 MDX docs): AbContentTabs + AbContentTab (MDX <Tabs>/<Tab>)
  { name: 'AbContentTab', file: 'ab-content-tabs/index.tsx', kind: 'client', status: 'Done' }, // 🗂️ 0.3.4 (0.2.24 MDX docs): AbContentTabs + AbContentTab (MDX <Tabs>/<Tab>)
  { name: 'AbCodeBlock', file: 'ab-code-block/index.tsx', kind: 'server', status: 'Done' }, // 💻 0.3.4 (0.2.24 MDX docs): AbCodeBlock (+ its copy island)
  { name: 'AbCallout', file: 'ab-callout/index.tsx', kind: 'server', status: 'Done' }, // 💡 0.3.4 (0.2.24 MDX docs): AbCallout
  { name: 'AbPropsTable', file: 'ab-props-table/index.tsx', kind: 'server', status: 'Done' }, // 📋 unreleased: build-time docs prop data
  { name: 'AbList', file: 'ab-list/index.tsx', kind: 'server', status: 'Done' },
]

const abComponents = { supportedComponents }

export { supportedComponents }
export default abComponents

export { default as AbIcon } from './ab-icon/index.tsx'
export { AbIconRegistrar } from './ab-icon/registrar.tsx' // 🗂️ server-safe icon registration (0.1.13)
export { default as AbLogo } from './ab-logo/index.tsx'
// 📶 progress bar
export { default as AbLinearProgress } from './ab-linear-progress/index.tsx'
export { default as AbButton } from './ab-button/index.tsx'
export { default as AbIconButton } from './ab-icon-button/index.tsx'
export { default as AbInput } from './ab-input/index.tsx'
// 🎚️ 0.8.1 (G13): AbSlider + its pure range / snap / key rules
export { default as AbSlider } from './ab-slider/index.tsx'
export type { AbSliderProps } from './ab-slider/index.tsx'
export { resolveAbSliderRange, resolveAbSliderValue, getAbSliderFraction, getAbSliderPageStep, getAbSliderKeyValue } from './ab-slider/helpers.ts'
export type { AbSliderRange, AbSliderRangeInput, AbSliderKey } from './ab-slider/helpers.ts'
export { default as AbBalloon } from './ab-balloon/index.tsx'
export { default as AbAvatar } from './ab-avatar/index.tsx'
export { default as AbTab } from './ab-tab/index.tsx'
export { default as AbTabs } from './ab-tabs/index.tsx'
export { default as AbMenu } from './ab-menu/index.tsx'
export { default as AbCollapsible } from './ab-collapsible/index.tsx'
export { default as AbColor } from './ab-color/index.tsx'
export { default as AbInfo } from './ab-info/index.tsx'
export { default as AbLikeButton } from './ab-like-button/index.tsx'
export { default as AbSearchbar } from './ab-searchbar/index.tsx'
export { default as AbSearchResult } from './ab-search-result/index.tsx'
export { default as AbPagePaginator } from './ab-page-paginator/index.tsx'
export { default as AbPageSwitcher } from './ab-page-switcher/index.tsx'
export { default as AbProgressChips } from './ab-progress-chips/index.tsx'
export { default as AbPrice } from './ab-price/index.tsx'
export { default as AbPriceTag } from './ab-price-tag/index.tsx'
export { default as AbImage } from './ab-image/index.tsx'
export { default as AbBrand } from './ab-brand/index.tsx'
export { default as AbName } from './ab-name/index.tsx'
export { default as AbNavbar } from './ab-navbar/index.tsx'
export { default as AbSidebar } from './ab-sidebar/index.tsx'
// 🎯 0.5.0: active-item matching shared by AbSidebar + AbNavDrawer (`activeMatch`, per-item `exact`)
export { getAbActiveHrefs, matchAbHref, normalizeAbHref, flattenAbNavItems, pickAbActiveItems, containsAbActiveItem } from './ab-sidebar/active.ts'
export type { AbActiveMatch, AbActiveMatchable, AbActiveMatchOptions } from './ab-sidebar/active.ts'
export { AbNavGroup } from './ab-sidebar/group.tsx' // 🗂️ 0.8.4 collapsible nav group
export type { AbNavGroupProps } from './ab-sidebar/group.tsx'
// 👤 0.2.1: the bottom-left sidebar profile button → AbSettingsDrawer (laptop + wide)
export { default as AbSidebarProfileButton } from './ab-sidebar/profile-button.tsx'
export type { AbSidebarProfileButtonProps } from './ab-sidebar/profile-button.tsx'
// 📑 0.1.13: AbToc + the panes main-scroller helpers (also at `ab-nextjs-components/ab-toc`)
export { default as AbToc, getAbMainScroller, AB_MAIN_SCROLLER_SELECTOR } from './ab-toc/index.tsx'
// 🆕 0.2.1: the aside "New" card
export { default as AbTocPromo } from './ab-toc/promo.tsx'
export type { AbTocPromoProps } from './ab-toc/promo.tsx'
export type { AbTocItem, AbTocProps } from './ab-toc/index.tsx'
// 🚧 404 gaps: the 404 / error hero (also at `ab-nextjs-components/ab-error-hero`)
export { default as AbErrorHero } from './ab-error-hero/index.tsx'
export type { AbErrorHeroProps } from './ab-error-hero/index.tsx'
// 🗄️ 0.1.14 (G53): AbDrawer + useAbDrawer (also at `ab-nextjs-components/ab-drawer`)
export { default as AbDrawer, useAbDrawer, getAbDrawerHost, AB_DRAWER_DURATION, AB_DRAWER_RETURN_FOCUS, AB_PREVIEW_SCOPE_SELECTOR } from './ab-drawer/index.tsx'
// 🤏 0.2.0 drawers v2: edge swipes + the swipe / snap rules
export { useAbEdgeSwipe, AB_ASIDE_DRAWER_MAX_WIDTH, AB_SWIPE, resolveAbSheetRelease, resolveAbSideRelease } from './ab-drawer/index.tsx'
export type { AbDrawerTier, AbSheetSnap, UseAbEdgeSwipeOptions } from './ab-drawer/index.tsx'
export type { AbDrawerProps, AbDrawerSide, AbDrawerScope, UseAbDrawer } from './ab-drawer/index.tsx'
export { default as AbDrawerList } from './ab-drawer-list/index.tsx'
export type { AbDrawerListItem, AbDrawerListProps } from './ab-drawer-list/index.tsx'
export { default as AbConfirmDrawer } from './ab-confirm-drawer/index.tsx'
export type { AbConfirmDrawerProps } from './ab-confirm-drawer/index.tsx'
// 📱 0.1.14 (D40): AbBottomDrawer, the mobile bottom drawer
export { default as AbBottomDrawer } from './ab-bottom-drawer/index.tsx'
export type { AbBottomDrawerProps } from './ab-bottom-drawer/index.tsx'
// 👇 0.2.3 (Welcome 0.2.21): swipe a bottom sheet down to close
export { useAbSwipeDown, isAbScrolledInside } from './ab-bottom-drawer/use-ab-swipe-down.ts'
export type { UseAbSwipeDownOptions } from './ab-bottom-drawer/use-ab-swipe-down.ts'
// 🆕 0.2.0 drawers v2: AbMobileHeader
export { default as AbMobileHeader } from './ab-mobile-header/index.tsx'
export type { AbMobileHeaderProps, AbMobileHeaderThemeMode, AbMobileHeaderLanguage } from './ab-mobile-header/index.tsx'
export { AB_MOBILE_HEADER_THEME_CYCLE } from './ab-mobile-header/index.tsx' // 🌗 0.2.3
// 🌗 0.2.3 (Welcome 0.2.21): one shared theme mode for every toggle
export { AbThemeModeProvider, useAbThemeModeContext, AB_THEME_MODE_ICONS, AB_THEME_ICON_BUTTON_GLYPH } from './ab-theme-mode/index.tsx' // 🔣 0.3.2: + the shared theme glyphs
export type { AbThemeModeProviderProps, AbThemeModeContextValue } from './ab-theme-mode/index.tsx'
// 🆕 0.2.0 drawers v2: AbSearchDrawer
export { default as AbSearchDrawer, addAbSearchRecent, highlightAbSearch, AB_SEARCH_RECENT_KEY, AbSearchOfflineError, isAbSearchOffline, hasAbHashTarget } from './ab-search-drawer/index.tsx' // 📴 #️⃣ 0.8.0: offline + hash helpers
export type { AbSearchDrawerProps, AbSearchDrawerItem, AbSearchDrawerGroup, AbSearchDrawerLabels, AbSearchDrawerStatus } from './ab-search-drawer/index.tsx'
// 🆕 0.2.0 drawers v2: AbTocDrawer
export { default as AbTocDrawer } from './ab-toc-drawer/index.tsx'
export type { AbTocDrawerProps, AbTocDrawerLink } from './ab-toc-drawer/index.tsx'
// 🆕 0.2.0 drawers v2: AbNavDrawer
export { default as AbNavDrawer } from './ab-nav-drawer/index.tsx'
export type { AbNavDrawerProps, AbNavDrawerItem, AbNavDrawerSection } from './ab-nav-drawer/index.tsx'
// 🆕 0.2.0 drawers v2: AbSettingsDrawer
export { default as AbSettingsDrawer } from './ab-settings-drawer/index.tsx'
export type { AbSettingsDrawerProps, AbSettingsDrawerLabels, AbSettingsLocale, AbSettingsTheme } from './ab-settings-drawer/index.tsx'
// 👤 0.2.1: the profile circle (initials / photo / signed-out glyph)
export { default as AbProfileAvatar, getAbInitials } from './ab-profile-avatar/index.tsx'
export type { AbProfileAvatarProps, AbProfileUser } from './ab-profile-avatar/index.tsx'
// 🏷️ 0.1.14 (P9): AbVersionSwitcher
export { default as AbVersionSwitcher } from './ab-version-switcher/index.tsx'
export type { AbVersionOption, AbVersionSwitcherProps } from './ab-version-switcher/index.tsx'
// 🍞 0.1.14 (P2): AbBreadcrumbs
export { default as AbBreadcrumbs } from './ab-breadcrumbs/index.tsx'
export type { AbBreadcrumbItem, AbBreadcrumbsProps } from './ab-breadcrumbs/index.tsx'
// 📋 0.1.14 (P13): AbList + AbListItem
export { default as AbList, AbListItem } from './ab-list/index.tsx'
export type { AbListProps, AbListItemProps } from './ab-list/index.tsx'
export { default as AbText } from './ab-text/index.tsx'
export { default as AbProduct } from './ab-product/index.tsx'
export { default as AbProductItem } from './ab-product-item/index.tsx'
export { default as AbDemoBox } from './ab-demo-box/index.tsx'
export type { AbDemoBoxProps, AbDemoBoxScheme } from './ab-demo-box/index.tsx'
export { default as AbDemoCode } from './ab-demo-code/index.tsx'
export type { AbDemoCodeProps } from './ab-demo-code/index.tsx'
// 🧪💻 0.6.0 (G16): the docs Preview / Code pair (AbContentTabs + AbDemoBox + AbDemoCode)
export { default as AbPreviewCode } from './ab-preview-code/index.tsx'
export type { AbPreviewCodeProps, AbPreviewCodeLabels } from './ab-preview-code/index.tsx'
export { default as AbPreviewStage } from './ab-preview-code/stage.tsx' // 🧰 0.6.0: the preview toolbar island
export type { AbPreviewStageProps, AbPreviewStageLabels } from './ab-preview-code/stage.tsx'
export { default as AbPolygon } from './server/ab-polygon/index.tsx'
// 💡 0.3.4 (0.2.24 MDX docs): AbCallout
export { default as AbCallout, AB_CALLOUT_ICONS } from './ab-callout/index.tsx'
export type { AbCalloutProps, AbCalloutVariant } from './ab-callout/index.tsx'
// 💻 0.3.4 (0.2.24 MDX docs): AbCodeBlock (+ its copy island)
export { default as AbCodeBlock } from './ab-code-block/index.tsx'
export { default as AbCodeBlockCopy } from './ab-code-block/copy.tsx'
export type { AbCodeBlockCopyProps } from './ab-code-block/copy.tsx'
export type { AbCodeBlockProps } from './ab-code-block/index.tsx'
// 🗂️ 0.3.4 (0.2.24 MDX docs): AbContentTabs + AbContentTab (MDX <Tabs>/<Tab>)
export { default as AbContentTabs, AbContentTab, AB_FOCUSABLE_SELECTOR } from './ab-content-tabs/index.tsx' // ⌨️ 0.6.0: the panel tab-stop check
export type { AbContentTabsProps, AbContentTabProps } from './ab-content-tabs/index.tsx'
// ⏮️⏭️ 0.3.4 (0.2.24 MDX docs): AbDocPager
export { default as AbDocPager } from './ab-doc-pager/index.tsx'
export type { AbDocPagerProps, AbDocPagerLink } from './ab-doc-pager/index.tsx'

// 📋 AbPropsTable: a server-safe docs prop table built from structured extraction data.
export { default as AbPropsTable, AB_PROPS_TABLE_DEFAULT_LABELS } from './ab-props-table/index.tsx'
export type { AbPropsTableDefault, AbPropsTableDefaultNone, AbPropsTableDefaultUnknown, AbPropsTableDefaultValue, AbPropsTableLabels, AbPropsTableColumn, AbPropsTableProps, AbPropsTableRow } from './ab-props-table/index.tsx'

// 🍞 0.9.0 (G12): AbToast + AbToaster (action button + persistent mode)
export { default as AbToast, AbToaster } from './ab-toast/index.tsx'
export type { AbToastProps, AbToastAction, AbToasterProps } from './ab-toast/index.tsx'

// ✏️ 0.10.0 (G13): AbTextField, AbCheckbox, AbSegmentedControl (Phase 7 form primitives)
export { default as AbTextField } from './ab-text-field/index.tsx'
export type { AbTextFieldProps } from './ab-text-field/index.tsx'
export { default as AbCheckbox } from './ab-checkbox/index.tsx'
export type { AbCheckboxProps } from './ab-checkbox/index.tsx'
export { default as AbSegmentedControl } from './ab-segmented-control/index.tsx'
export type { AbSegmentedControlProps, AbSegmentedOption } from './ab-segmented-control/index.tsx'
