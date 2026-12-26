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
* @name: AbIcon - Built-in glyphs (G2)
* @file: ab-icon/builtin.ts
* @type: TypeScript — the only icons components draw themselves
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 🔣 one module per icon (ab-nextjs-icons ≥ 0.2.3): bundlers keep only these
import arrowBack from 'ab-nextjs-icons/ab-icons/icons/arrow_back'; // ⏮️ AbCarouselPrev
import arrowForward from 'ab-nextjs-icons/ab-icons/icons/arrow_forward'; // ⏭️ AbCarouselNext
import lightMode from 'ab-nextjs-icons/ab-icons/icons/light_mode'; // 🌞 AbThemeToggle
import darkMode from 'ab-nextjs-icons/ab-icons/icons/dark_mode'; // 🌙 AbThemeToggle
import computer from 'ab-nextjs-icons/ab-icons/icons/computer'; // 🖥️ AbThemeToggle (system)
import brightnessAuto from 'ab-nextjs-icons/ab-icons/icons/brightness_auto'; // 🌗🅰️ 0.3.2: system theme (AbThemeToggle, AbMobileHeader, AbSettingsDrawer; icons ≥ 0.2.7)
import info from 'ab-nextjs-icons/ab-icons/icons/info'; // ℹ️ 0.3.4 AbCallout note
import lightbulb from 'ab-nextjs-icons/ab-icons/icons/lightbulb'; // 💡 0.3.4 AbCallout tip
import warning from 'ab-nextjs-icons/ab-icons/icons/warning'; // ⚠️ 0.3.4 AbCallout warning
import error from 'ab-nextjs-icons/ab-icons/icons/error'; // 🛑 0.3.4 AbCallout danger
import language from 'ab-nextjs-icons/ab-icons/icons/language'; // 🌐 AbLocaleSwitcher
import contentCopy from 'ab-nextjs-icons/ab-icons/icons/content_copy'; // 📋 AbInstallSnippet
import check from 'ab-nextjs-icons/ab-icons/icons/check'; // ✅ AbInstallSnippet (copied)
import chevronLeft from 'ab-nextjs-icons/ab-icons/icons/chevron_left'; // ◀️ AbSidebar collapse (0.1.13)
import chevronRight from 'ab-nextjs-icons/ab-icons/icons/chevron_right'; // ▶️ AbSidebar expand (0.1.13)
import menu from 'ab-nextjs-icons/ab-icons/icons/menu'; // ☰ AbAppBar (0.1.13)
import moreVert from 'ab-nextjs-icons/ab-icons/icons/more_vert'; // ⋮ AbAppBar "More" (0.1.13)
import search from 'ab-nextjs-icons/ab-icons/icons/search'; // 🔎 AbSearchTrigger (0.1.13)
import close from 'ab-nextjs-icons/ab-icons/icons/close'; // ✖️ AbPage aside close (0.1.13)
import expandMore from 'ab-nextjs-icons/ab-icons/icons/expand_more'; // 🔽 AbLocaleSwitcher no-JS list (0.1.13)
import doubleLeft from 'ab-nextjs-icons/ab-icons/icons/keyboard_double_arrow_left'; // ⏪ AbSidebar outlined collapse (0.1.14, P9)
import doubleRight from 'ab-nextjs-icons/ab-icons/icons/keyboard_double_arrow_right'; // ⏩ AbSidebar outlined expand (0.1.14, P9)
import refresh from 'ab-nextjs-icons/ab-icons/icons/refresh'; // 🔄 0.6.0 AbPreviewCode reload
import openInNew from 'ab-nextjs-icons/ab-icons/icons/open_in_new'; // ↗️ 0.6.0 AbPreviewCode open in a new tab
import wifiOff from 'ab-nextjs-icons/ab-icons/icons/wifi_off'; // 📴 0.8.2 AbSearchDrawer offline panel (icons ≥ 0.3.1, G3)
import history from 'ab-nextjs-icons/ab-icons/icons/history'; // 🕘 0.8.2 AbSearchDrawer recent-search rows (icons ≥ 0.3.1, G3)
import visibility from 'ab-nextjs-icons/ab-icons/icons/visibility'; // 👁️ 0.10.0 AbTextField password reveal (G13)
import visibilityOff from 'ab-nextjs-icons/ab-icons/icons/visibility_off'; // 🙈 0.10.0 AbTextField password hide (G13)
import remove from 'ab-nextjs-icons/ab-icons/icons/remove'; // ➖ 0.10.0 AbCheckbox indeterminate dash (G13)
// 🧾 shape
import type { AbIconSvgData } from './helpers';

/** 🗂️ Icons the component library renders internally (always registered by AbIcon). */
export const AB_ICON_BUILTINS: Record<string, AbIconSvgData> = {
  arrow_back: arrowBack, // ⏮️
  arrow_forward: arrowForward, // ⏭️
  light_mode: lightMode, // 🌞
  dark_mode: darkMode, // 🌙
  computer, // 🖥️ (kept for apps that still ask for it)
  brightness_auto: brightnessAuto, // 🌗🅰️ 0.3.2: the system theme glyph
  language, // 🌐
  info, // ℹ️ 0.3.4 AbCallout
  lightbulb, // 💡 0.3.4 AbCallout
  warning, // ⚠️ 0.3.4 AbCallout
  error, // 🛑 0.3.4 AbCallout
  content_copy: contentCopy, // 📋
  check, // ✅
  chevron_left: chevronLeft, // ◀️
  chevron_right: chevronRight, // ▶️
  menu, // ☰
  more_vert: moreVert, // ⋮
  search, // 🔎
  close, // ✖️
  expand_more: expandMore, // 🔽
  keyboard_double_arrow_left: doubleLeft, // ⏪
  keyboard_double_arrow_right: doubleRight, // ⏩
  refresh, // 🔄 0.6.0
  open_in_new: openInNew, // ↗️ 0.6.0
  wifi_off: wifiOff, // 📴 0.8.2 AbSearchDrawer offline
  history, // 🕘 0.8.2 AbSearchDrawer recents
  visibility, // 👁️ 0.10.0 AbTextField password reveal
  visibility_off: visibilityOff, // 🙈 0.10.0 AbTextField password hide
  remove, // ➖ 0.10.0 AbCheckbox indeterminate dash
};
