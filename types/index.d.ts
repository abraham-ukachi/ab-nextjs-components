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
* @name: index.d.ts
* @file: types/index.d.ts
* @type: TypeScript Declarations
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

export type ComponentCatalogStatus = 'Pending' | 'InProgress' | 'Done';

export type ComponentCatalogEntry = {
  name: string;
  file: string;
  kind: 'client' | 'server';
  status: ComponentCatalogStatus;
};

export declare const supportedComponents: Array<ComponentCatalogEntry>;

declare const abComponents: {
  supportedComponents: Array<ComponentCatalogEntry>;
};

export default abComponents;

export { default as AbIcon } from '../ab-icon/index.tsx';
export { default as AbLogo } from '../ab-logo/index.tsx';
// 📶 progress bar (ported from core)
export { default as AbLinearProgress } from '../ab-linear-progress/index.tsx';
export { default as AbButton } from '../ab-button/index.tsx';
export { default as AbIconButton } from '../ab-icon-button/index.tsx';
export { default as AbInput } from '../ab-input/index.tsx';
// 🎚️ 0.8.1 (G13): AbSlider + its pure range / snap / key rules
export { default as AbSlider } from '../ab-slider/index.tsx';
export type { AbSliderProps } from '../ab-slider/index.tsx';
export { resolveAbSliderRange, resolveAbSliderValue, getAbSliderFraction, getAbSliderPageStep, getAbSliderKeyValue } from '../ab-slider/helpers.ts';
export type { AbSliderRange, AbSliderRangeInput, AbSliderKey } from '../ab-slider/helpers.ts';
export { default as AbBalloon } from '../ab-balloon/index.tsx';
export { default as AbAvatar } from '../ab-avatar/index.tsx';
export { default as AbTab } from '../ab-tab/index.tsx';
export { default as AbTabs } from '../ab-tabs/index.tsx';
export { default as AbMenu } from '../ab-menu/index.tsx';
export { default as AbCollapsible } from '../ab-collapsible/index.tsx';
export { default as AbColor } from '../ab-color/index.tsx';
export { default as AbInfo } from '../ab-info/index.tsx';
export { default as AbLikeButton } from '../ab-like-button/index.tsx';
export { default as AbSearchbar } from '../ab-searchbar/index.tsx';
export { default as AbSearchResult } from '../ab-search-result/index.tsx';
export { default as AbPagePaginator } from '../ab-page-paginator/index.tsx';
export { default as AbPageSwitcher } from '../ab-page-switcher/index.tsx';
export { default as AbProgressChips } from '../ab-progress-chips/index.tsx';
export { default as AbPrice } from '../ab-price/index.tsx';
export { default as AbPriceTag } from '../ab-price-tag/index.tsx';
export { default as AbImage } from '../ab-image/index.tsx';
export { default as AbBrand } from '../ab-brand/index.tsx';
export { default as AbName } from '../ab-name/index.tsx';
export { default as AbNavbar } from '../ab-navbar/index.tsx';
export { default as AbSidebar } from '../ab-sidebar/index.tsx';
// 📑 0.1.13: AbToc + the panes main-scroller helpers (also at `ab-nextjs-components/ab-toc`)
export { default as AbToc, getAbMainScroller, AB_MAIN_SCROLLER_SELECTOR } from '../ab-toc/index.tsx';
// 🆕 0.2.1: the aside "New" card
export { default as AbTocPromo } from '../ab-toc/promo.tsx';
export type { AbTocPromoProps } from '../ab-toc/promo.tsx';
export type { AbTocItem, AbTocProps } from '../ab-toc/index.tsx';
// 🚧 404 gaps: AbErrorHero
export { default as AbErrorHero } from '../ab-error-hero/index.tsx';
export type { AbErrorHeroProps } from '../ab-error-hero/index.tsx';
// 🗄️ 0.1.14 (G53): AbDrawer + useAbDrawer (also at `ab-nextjs-components/ab-drawer`)
export { default as AbDrawer, useAbDrawer, getAbDrawerHost, AB_DRAWER_DURATION, AB_DRAWER_RETURN_FOCUS } from '../ab-drawer/index.tsx';
// 🤏 0.2.0 drawers v2: edge swipes + the swipe / snap rules
export { useAbEdgeSwipe, AB_ASIDE_DRAWER_MAX_WIDTH, AB_SWIPE, resolveAbSheetRelease, resolveAbSideRelease } from '../ab-drawer/index.tsx';
export type { AbDrawerTier, AbSheetSnap, UseAbEdgeSwipeOptions } from '../ab-drawer/index.tsx';
export type { AbDrawerProps, AbDrawerSide, AbDrawerScope, UseAbDrawer } from '../ab-drawer/index.tsx';
export { default as AbDrawerList } from '../ab-drawer-list/index.tsx';
export type { AbDrawerListItem, AbDrawerListProps } from '../ab-drawer-list/index.tsx';
export { default as AbConfirmDrawer } from '../ab-confirm-drawer/index.tsx';
export type { AbConfirmDrawerProps } from '../ab-confirm-drawer/index.tsx';
// 📱 0.1.14 (D40): AbBottomDrawer, the mobile bottom drawer
export { default as AbBottomDrawer } from '../ab-bottom-drawer/index.tsx';
export type { AbBottomDrawerProps } from '../ab-bottom-drawer/index.tsx';
// 👇 0.2.3 (Welcome 0.2.21): swipe a bottom sheet down to close
export { useAbSwipeDown, isAbScrolledInside } from '../ab-bottom-drawer/use-ab-swipe-down.ts';
export type { UseAbSwipeDownOptions } from '../ab-bottom-drawer/use-ab-swipe-down.ts';
// 🆕 0.2.0 drawers v2: AbMobileHeader
export { default as AbMobileHeader } from '../ab-mobile-header/index.tsx';
export type { AbMobileHeaderProps, AbMobileHeaderThemeMode, AbMobileHeaderLanguage } from '../ab-mobile-header/index.tsx';
export { AB_MOBILE_HEADER_THEME_CYCLE } from '../ab-mobile-header/index.tsx'; // 🌗 0.2.3
// 🌗 0.2.3 (Welcome 0.2.21): one shared theme mode for every toggle
export { AbThemeModeProvider, useAbThemeModeContext, AB_THEME_MODE_ICONS, AB_THEME_ICON_BUTTON_GLYPH } from '../ab-theme-mode/index.tsx';
export type { AbThemeModeProviderProps, AbThemeModeContextValue } from '../ab-theme-mode/index.tsx';
// 🆕 0.2.0 drawers v2: AbSearchDrawer
export { default as AbSearchDrawer, addAbSearchRecent, highlightAbSearch, AB_SEARCH_RECENT_KEY, AbSearchOfflineError, isAbSearchOffline, hasAbHashTarget } from '../ab-search-drawer/index.tsx'; // 📴 #️⃣ 0.8.0
export type { AbSearchDrawerProps, AbSearchDrawerItem, AbSearchDrawerGroup, AbSearchDrawerLabels, AbSearchDrawerStatus } from '../ab-search-drawer/index.tsx';
// 🆕 0.2.0 drawers v2: AbTocDrawer
export { default as AbTocDrawer } from '../ab-toc-drawer/index.tsx';
export type { AbTocDrawerProps, AbTocDrawerLink } from '../ab-toc-drawer/index.tsx';
// 🆕 0.2.0 drawers v2: AbNavDrawer
export { default as AbNavDrawer } from '../ab-nav-drawer/index.tsx';
export type { AbNavDrawerProps, AbNavDrawerItem, AbNavDrawerSection } from '../ab-nav-drawer/index.tsx';
// 🆕 0.2.0 drawers v2: AbSettingsDrawer
export { default as AbSettingsDrawer } from '../ab-settings-drawer/index.tsx';
export type { AbSettingsDrawerProps, AbSettingsDrawerLabels, AbSettingsLocale, AbSettingsTheme } from '../ab-settings-drawer/index.tsx';
// 👤 0.2.1: AbSidebarProfileButton + AbProfileAvatar
export { default as AbSidebarProfileButton } from '../ab-sidebar/profile-button.tsx';
export type { AbSidebarProfileButtonProps } from '../ab-sidebar/profile-button.tsx';
export { default as AbProfileAvatar, getAbInitials } from '../ab-profile-avatar/index.tsx';
export type { AbProfileAvatarProps, AbProfileUser } from '../ab-profile-avatar/index.tsx';
// 🏷️ 0.1.14 (P9): AbVersionSwitcher
export { default as AbVersionSwitcher } from '../ab-version-switcher/index.tsx';
export type { AbVersionOption, AbVersionSwitcherProps } from '../ab-version-switcher/index.tsx';
// 🍞 0.1.14 (P2): AbBreadcrumbs
export { default as AbBreadcrumbs } from '../ab-breadcrumbs/index.tsx';
export type { AbBreadcrumbItem, AbBreadcrumbsProps } from '../ab-breadcrumbs/index.tsx';
// 📋 0.1.14 (P13): AbList + AbListItem
export { default as AbList, AbListItem } from '../ab-list/index.tsx';
export type { AbListProps, AbListItemProps } from '../ab-list/index.tsx';
export { default as AbText } from '../ab-text/index.tsx';
export { default as AbProduct } from '../ab-product/index.tsx';
export { default as AbProductItem } from '../ab-product-item/index.tsx';
export { default as AbDemoBox } from '../ab-demo-box/index.tsx';
export { default as AbDemoCode } from '../ab-demo-code/index.tsx';
export { default as AbPreviewCode } from '../ab-preview-code/index.tsx';
export { default as AbPolygon } from '../server/ab-polygon/index.tsx';
// 💡 0.3.4 (0.2.24 MDX docs): AbCallout
export { default as AbCallout, AB_CALLOUT_ICONS } from '../ab-callout/index.tsx';
export type { AbCalloutProps, AbCalloutVariant } from '../ab-callout/index.tsx';
// 💻 0.3.4 (0.2.24 MDX docs): AbCodeBlock (+ its copy island)
export { default as AbCodeBlock } from '../ab-code-block/index.tsx';
export { default as AbCodeBlockCopy } from '../ab-code-block/copy.tsx';
export type { AbCodeBlockCopyProps } from '../ab-code-block/copy.tsx';
export type { AbCodeBlockProps } from '../ab-code-block/index.tsx';
// 🗂️ 0.3.4 (0.2.24 MDX docs): AbContentTabs + AbContentTab (MDX <Tabs>/<Tab>)
export { default as AbContentTabs, AbContentTab } from '../ab-content-tabs/index.tsx';
export type { AbContentTabsProps, AbContentTabProps } from '../ab-content-tabs/index.tsx';
// ⏮️⏭️ 0.3.4 (0.2.24 MDX docs): AbDocPager
export { default as AbDocPager } from '../ab-doc-pager/index.tsx';
export type { AbDocPagerProps, AbDocPagerLink } from '../ab-doc-pager/index.tsx';

// 📋 AbPropsTable: available from both the root and `ab-nextjs-components/ab-props-table`.
export { default as AbPropsTable, AB_PROPS_TABLE_DEFAULT_LABELS } from '../ab-props-table/index.tsx';
export type { AbPropsTableDefault, AbPropsTableDefaultNone, AbPropsTableDefaultUnknown, AbPropsTableDefaultValue, AbPropsTableLabels, AbPropsTableColumn, AbPropsTableProps, AbPropsTableRow } from '../ab-props-table/index.tsx';

// 🍞 0.9.0 (G12): AbToast + AbToaster (action button + persistent mode)
export { default as AbToast, AbToaster } from '../ab-toast/index.tsx';
export type { AbToastProps, AbToastAction, AbToasterProps } from '../ab-toast/index.tsx';

// ✏️ 0.10.0 (G13): AbTextField, AbCheckbox, AbSegmentedControl (Phase 7 form primitives)
export { default as AbTextField } from '../ab-text-field/index.tsx';
export type { AbTextFieldProps } from '../ab-text-field/index.tsx';
export { default as AbCheckbox } from '../ab-checkbox/index.tsx';
export type { AbCheckboxProps } from '../ab-checkbox/index.tsx';
export { default as AbSegmentedControl } from '../ab-segmented-control/index.tsx';
export type { AbSegmentedControlProps, AbSegmentedOption } from '../ab-segmented-control/index.tsx';
