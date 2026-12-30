// Opens a page in a Chrome of its own, with an empty profile, for measure.mjs and sample.mjs. Needs Node 22 and Chrome, and nothing installed.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const places = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', `${process.env.PROGRAMFILES}\\Google\\Chrome\\Application\\chrome.exe`, `${process.env['PROGRAMFILES(X86)']}\\Microsoft\\Edge\\Application\\msedge.exe`];
export const stop = (m) => { console.error(m); process.exit(2); };

/** An address, or a file on this computer. */
export function addressOf(x) {
  let url;
  try { url = new URL(x); } catch { stop(`${x} is not an address. Give the whole of it, such as http://localhost:3000/orders`); }
  if (!['http:', 'https:', 'file:'].includes(url.protocol)) stop('Only http, https and file addresses can be opened.');
  return url.href;
}

export async function chrome() {
  if (typeof WebSocket === 'undefined') stop('This needs Node 22 or newer.');
  const path = places.find((p) => p && existsSync(p));
  if (!path) stop('Chrome was not found. Set CHROME to where it is, or use a browser tool you have and check the same things by hand.');
  const profile = mkdtempSync(join(tmpdir(), 'fraction-chrome-'));
  const child = spawn(path, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--disable-extensions', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const end = () => { try { child.kill(); } catch {} try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {} };
  process.on('exit', end);
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130));
  const at = await new Promise((done) => {
    let said = '';
    const late = setTimeout(() => stop('Chrome did not start.'), 20000);
    child.stderr.on('data', (d) => { said += d; const m = /ws:\/\/\S+/.exec(said); if (m) { clearTimeout(late); done(m[0]); } });
    child.on('exit', () => stop('Chrome closed before it was ready.'));
  });
  const ws = new WebSocket(at);
  await new Promise((done) => { ws.onopen = done; });
  let n = 0;
  const waiting = new Map(), told = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { waiting.get(m.id)?.(m); waiting.delete(m.id); } else told.get(m.sessionId)?.(m); };
  const send = (method, params = {}, sessionId) => new Promise((done, fail) => { const id = ++n; const late = setTimeout(() => { waiting.delete(id); fail(new Error(`Chrome did not answer ${method} within 30 seconds`)); }, 30000); waiting.set(id, (m) => { clearTimeout(late); if (m.error) fail(new Error(`${method}: ${m.error.message}`)); else done(m.result); }); ws.send(JSON.stringify({ id, method, params, sessionId })); });

  /** One tab, at one width. */
  async function open(url, { width, height = 900, dark = false, still = false, touch = false, wait = 1200 }) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const go = (method, params) => send(method, params, sessionId);
    const errors = [];
    let loaded;
    const ready = new Promise((done) => { loaded = done; });
    told.set(sessionId, (m) => {
      if (m.method === 'Page.loadEventFired') loaded();
      if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).split('\n')[0]);
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').split('\n')[0]);
      if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !m.params.response.url.endsWith('/favicon.ico')) errors.push(`${m.params.response.status} for ${m.params.response.url.split('?')[0]}`);
    });
    await Promise.all([go('Page.enable'), go('Runtime.enable'), go('Network.enable')]);
    await go('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: touch });
    if (touch) await go('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    const media = (reduce) => go('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }, { name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }] });
    await media(still);
    const { errorText } = await go('Page.navigate', { url });
    if (errorText) stop(`${url} did not open (${errorText}). Is it running?`);
    await Promise.race([ready, new Promise((r) => setTimeout(r, 15000))]);
    await new Promise((r) => setTimeout(r, wait));
    const js = async (code) => {
      const r = await go('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    return {
      js, go, errors,
      /** The whole page, up to a sensible height. */
      picture: async () => {
        const h = await js('Math.min(6000, Math.max(innerHeight, document.documentElement.scrollHeight))');
        return Buffer.from((await go('Page.captureScreenshot', { captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: h, scale: 1 } })).data, 'base64');
      },
      close: () => { told.delete(sessionId); return send('Target.closeTarget', { targetId }); },
    };
  }
  return { open };
}
