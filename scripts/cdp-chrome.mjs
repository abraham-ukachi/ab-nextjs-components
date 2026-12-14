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
* @name: Headless Chrome Driver (CDP, 0.8.4)
* @file: scripts/cdp-chrome.mjs
* @type: Node module — launchChrome() → open a page, press real keys, measure, screenshot
* @authors: Abraham Ukachi <abrahamukachi@gmail.com>
*/

/*
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
* MOTTO: We'll always do more 😜!!!
* !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
*/

// 🧰 0.8.4: a tiny Chrome DevTools Protocol driver for the real-browser tests and the review screenshots.
//    `--dump-dom` / `--screenshot` with `--virtual-time-budget` race React and CSS animations (a drawer caught
//    mid-slide), and cannot press keys. This drives ONE headless Chrome over its DevTools WebSocket instead:
//    - real keyboard events (Enter, Space, Tab) through Input.dispatchKeyEvent, so :focus-visible and native
//      <button> activation behave exactly like a person at a keyboard
//    - media emulation (prefers-reduced-motion) and a fixed viewport + device scale
//    - a deterministic "ready" (the page's probe has written #ab-report) before anything is measured or shot
//    Node 22+ only (global fetch + WebSocket), no dependency.

// 🗺️ node helpers
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// 💤 a promise timer
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// ⌨️ the keys the tests press (DOM `key`, `code`, virtual key code, and the text a keypress inserts)
const KEYS = {
  Enter: { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' },
  Space: { key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' },
  Tab: { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 },
  ShiftTab: { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 },
}

/**
 * 🚀 launch a headless Chrome with a throwaway profile and DevTools on a free port
 * @param {string} bin - the Chrome / Chromium executable
 * @returns {Promise<{ open: Function, close: Function }>}
 */
export async function launchChrome(bin) {
  const profile = mkdtempSync(join(tmpdir(), 'ab-cdp-')) // 📂 throwaway profile
  const proc = spawn(bin, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    // 🖱️ headless reports `(hover: none)`; claim a desktop mouse so `@media (hover: hover)` rules (row hover) apply
    '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4',
    '--allow-file-access-from-files', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore' })
  // 🔌 Chrome writes the port it picked into <profile>/DevToolsActivePort
  const portFile = join(profile, 'DevToolsActivePort')
  for (let i = 0; i < 200 && !existsSync(portFile); i++) await sleep(50) // ⏳ up to 10s
  const port = Number(readFileSync(portFile, 'utf8').split('\n')[0])
  const base = `http://127.0.0.1:${port}` // 🌐

  /**
   * 📄 open a page in a fresh tab
   * @param {string} url
   * @param {{ width?: number, height?: number, scale?: number, reducedMotion?: boolean }} [o]
   */
  const open = async (url, { width = 800, height = 600, scale = 2, reducedMotion = false } = {}) => {
    const target = await (await fetch(`${base}/json/new?about:blank`, { method: 'PUT' })).json() // 🆕 a blank tab
    const ws = new WebSocket(target.webSocketDebuggerUrl) // 🔌
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
    let seq = 0
    const waiting = new Map() // 📬 id → resolver
    ws.onmessage = (m) => {
      const msg = JSON.parse(m.data); const w = waiting.get(msg.id) // 📬 a reply (events have no id)
      if (!w) return
      waiting.delete(msg.id)
      if (msg.error) w.rej(new Error(msg.error.message)); else w.res(msg.result) // ✅ / ❌
    }
    const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; waiting.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })) }) // 📤
    // 📐 the viewport + the motion preference, BEFORE the page loads
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false })
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reducedMotion ? 'reduce' : 'no-preference' }] })
    await send('Page.navigate', { url }) // 🧭
    // 🧮 evaluate an expression in the page and return its (JSON-able) value
    const evaluate = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
      return r.result.value
    }
    // ⏳ ready = the fixture's probe has written its report (React rendered, fonts + CSS applied)
    for (let i = 0; i < 200; i++) {
      if (await evaluate("(document.getElementById('ab-report')?.textContent || '').length > 2").catch(() => false)) break
      await sleep(50)
    }
    return {
      evaluate, send,
      /** 📏 re-run the page probe and parse its report */
      report: async () => JSON.parse(await evaluate('window.__abReport()')),
      /** ⌨️ press a key like a person would (keyDown with text → keyUp), then let React flush */
      press: async (name) => {
        const k = KEYS[name]
        await send('Input.dispatchKeyEvent', { type: 'keyDown', ...k })
        await send('Input.dispatchKeyEvent', { type: 'keyUp', ...k, text: undefined })
        await sleep(60) // ⏱️ one task for React's state update + commit
      },
      /** 📸 a PNG of the viewport */
      screenshot: async (file) => { const { data } = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(file, Buffer.from(data, 'base64')); return file },
      /** 🚪 close this tab */
      close: async () => { ws.close(); await fetch(`${base}/json/close/${target.id}`).catch(() => {}) },
    }
  }
  /** 🧹 quit Chrome and drop the profile */
  const close = async () => { proc.kill('SIGTERM'); await sleep(200); rmSync(profile, { recursive: true, force: true }) }
  return { open, close }
}
