/**
 * Viser oppslag i Chromium 61 fra 2017, som ligner på nettleseren i gamle Chromecaster.
 * node tools/sjekk/gammel.mjs <utmappe> <id> …
 * Nettleseren ligger i .data/chromium61/chrome-linux. Mangler den, hent
 * https://commondatastorage.googleapis.com/chromium-browser-snapshots/Linux_x64/474938/chrome-linux.zip
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { env, withServer } from './felles.mjs';

const [out, ...ids] = process.argv.slice(2);
if (!out || !ids.length) throw new Error('Bruk: node tools/sjekk/gammel.mjs <utmappe> <id> …');
mkdirSync(out, { recursive: true });
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const chrome = spawn('.data/chromium61/chrome-linux/chrome', ['--headless', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=9333', '--window-size=1280,720', '--hide-scrollbars', 'about:blank'], { env, stdio: 'ignore' });
chrome.on('error', (e) => { console.error(e.message); process.exit(1); });
try {
  let target;
  for (let i = 0; i < 40 && !target; i++) {
    await wait(250);
    target = await fetch('http://127.0.0.1:9333/json').then((r) => r.json()).then((l) => l.find((t) => t.type === 'page'), () => undefined);
  }
  if (!target) throw new Error('Nettleseren startet ikke');
  // Playwright støtter ikke så gamle nettlesere, så kommandoene sendes rett til den.
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok) => { socket.onopen = ok; });
  let count = 0;
  const waiting = {}, problems = [];
  socket.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) waiting[m.id](m.result ?? m.error);
    else if (/exceptionThrown|loadingFailed|entryAdded/.test(m.method)) problems.push(`${m.method} ${JSON.stringify(m.params).slice(0, 300)}`);
  };
  const send = (method, params = {}) => new Promise((ok) => { waiting[++count] = ok; socket.send(JSON.stringify({ id: count, method, params })); });
  for (const d of ['Runtime', 'Page', 'Network', 'Log']) await send(`${d}.enable`);
  await withServer(4301, async (base) => {
    for (const [i, id] of ids.entries()) {
      await send('Page.navigate', { url: `${base}?id=${encodeURIComponent(id)}&side=${i % 2 ? 'right' : 'left'}` });
      await wait(2_500);
      const { result } = await send('Runtime.evaluate', { returnByValue: true, expression: 'JSON.stringify([document.documentElement.getAttribute("data-item"), document.getElementById("name").textContent, document.getElementById("fact-title").textContent, (document.querySelector(".scene img") || {}).naturalWidth])' });
      console.log(result.value);
      if (JSON.parse(result.value)[0] !== id || JSON.parse(result.value)[3] !== 1920) problems.push(`${id} ble ikke vist`);
      writeFileSync(join(out, `chromium61-${id}.png`), Buffer.from((await send('Page.captureScreenshot')).data, 'base64'));
    }
  });
  console.log(problems.length ? problems : 'ingen feil');
  if (problems.length) process.exitCode = 1;
  socket.close();
} finally { chrome.kill(); }
