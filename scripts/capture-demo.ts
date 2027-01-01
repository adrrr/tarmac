// The README's pictures, taken again by one command instead of from somebody's shell history.
//
//   node scripts/capture-demo.ts [path-to-chrome]
//
// It starts `tarmac serve --demo` on a free loopback port, drives a headless Chrome over the
// DevTools protocol through SHOTS below, once per colour scheme, and writes one WebP a shot and
// a scheme into `docs/media/`. Needs Chrome on the machine; nothing else, and nothing that ships.
//
// The clock is pinned, on both sides of the socket. The demo dates its fleet off `Date.now()`,
// so a capture left alone prints the hour, the day and the timezone it was taken in, and two
// captures of the same fleet never match. Both the serve and the page run at CAPTURE_AT, in UTC.
//
// Dev tooling: not in `files`, so it never ships. Everything it writes besides the pictures
// goes into a temp directory of its own, removed on the way out, and the serve it starts is
// handed an empty home, so no config of the machine it runs on is read.

import fs from 'node:fs';
import os from 'node:os';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Sunday 6 September 2026, 16:28 UTC: the instant every picture shows. */
const CAPTURE_AT = Date.UTC(2026, 8, 6, 16, 28, 0);

/** CSS pixels, taken at device scale 2. Under 1140 the header wraps onto a second line. */
const WIDTH = 1140;
/** What a picture keeps under the last thing it shows. The next thing on a page starts below it. */
const MARGIN = 16;

/**
 * A picture: a page, cut under `until`, with `css` laid over it for the photo. The reading's own
 * timestamp goes from every one. The banner about the one status the demo invents goes from the
 * two that open the README and stays on the map. The curves are the context chart alone: it is
 * the one with something to read in it at the width a README shows.
 */
interface Shot {
  name: string;
  path: string;
  until: string;
  css: string;
}

const UNDATED = '.stamp { display: none; }';
const OPENING = `${UNDATED} .warn { display: none; } .meta { margin-bottom: 12px; }`;

export const SHOTS: Shot[] = [
  { name: 'table', path: '/', until: '.view-table', css: OPENING },
  { name: 'curves', path: '/history', until: '#ctx', css: `${OPENING} #cost, #quota { display: none; }` },
  { name: 'map', path: '/map', until: '#covers', css: UNDATED },
];

const SCHEMES = ['light', 'dark'] as const;

/** The file a shot is, in one scheme, under `docs/media/`. */
export const fileOf = (shot: Shot, scheme: (typeof SCHEMES)[number]): string => `${shot.name}-${scheme}.webp`;

/** `Date` moved by `shift` ms, still ticking. A string, because the page needs the same code. */
const clockMoved = (shift: number): string =>
  `(() => { const R = Date; const shift = ${shift};` +
  ` class D extends R { constructor(...a) { if (a.length === 0) super(R.now() + shift); else super(...a); }` +
  ` static now() { return R.now() + shift; } } globalThis.Date = D; })();`;

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

async function waitFor<T>(what: string, seconds: number, probe: () => Promise<T | null>): Promise<T> {
  const until = Date.now() + seconds * 1000;
  while (Date.now() < until) {
    const got = await probe().catch(() => null);
    if (got !== null) return got;
    await sleep(100);
  }
  throw new Error(`timed out after ${seconds}s waiting for ${what}`);
}

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address() as net.AddressInfo;
      s.close(() => resolve(port));
    });
  });
}

/** Just enough of the DevTools protocol: numbered calls, answered in any order. */
class Cdp {
  private next = 0;
  private waiting = new Map<number, { ok: (v: any) => void; ko: (e: Error) => void }>();
  private ws: WebSocket;
  private constructor(ws: WebSocket) {
    this.ws = ws;
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data)) as { id?: number; result?: unknown; error?: { message: string } };
      const w = msg.id === undefined ? undefined : this.waiting.get(msg.id);
      if (w === undefined) return;
      this.waiting.delete(msg.id!);
      if (msg.error !== undefined) w.ko(new Error(msg.error.message));
      else w.ok(msg.result);
    });
  }
  static open(url: string): Promise<Cdp> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      ws.addEventListener('open', () => resolve(new Cdp(ws)));
      ws.addEventListener('error', () => reject(new Error(`cannot open ${url}`)));
    });
  }
  send(method: string, params: Record<string, unknown> = {}): Promise<any> {
    const id = ++this.next;
    return new Promise((ok, ko) => {
      this.waiting.set(id, { ok, ko });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression: string): Promise<unknown> {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails !== undefined) throw new Error(`page threw on: ${expression}`);
    return r.result.value;
  }
}

/** Two animation frames: whatever the last event changed has been laid out and painted. */
const painted = 'new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))';

async function take(cdp: Cdp, base: string, shot: Shot, scheme: (typeof SCHEMES)[number]): Promise<string> {
  await cdp.send('Emulation.setEmulatedMedia', {
    features: [
      { name: 'prefers-color-scheme', value: scheme },
      // The halo is a one-shot animation otherwise, and a still taken at any moment but one has none.
      { name: 'prefers-reduced-motion', value: 'reduce' },
    ],
  });
  await cdp.send('Page.navigate', { url: base + shot.path });
  await waitFor(`${shot.path} to load`, 15, async () => ((await cdp.eval('document.readyState')) === 'complete' ? true : null));
  await cdp.eval(`document.head.insertAdjacentHTML('beforeend', ${JSON.stringify(`<style>${shot.css}</style>`)})`);
  // The same second of a poll every time: a page just served can say `resets in 1h`, and `59m` after.
  await waitFor(`${shot.path} to age two seconds`, 30, async () =>
    (await cdp.eval("['resets in 59m', 'updated 2s ago'].every((w) => document.querySelector('header').innerText.includes(w))")) === true ? true : null,
  );
  await cdp.eval(painted);
  const bottom = Number(await cdp.eval(`document.querySelector(${JSON.stringify(shot.until)}).getBoundingClientRect().bottom + scrollY`));
  if (!(bottom > 0)) throw new Error(`${shot.name}: nothing is drawn at ${shot.until}`);
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'webp',
    quality: 90,
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: WIDTH, height: Math.ceil(bottom) + MARGIN, scale: 1 },
  });
  const out = path.join(repo, 'docs/media', fileOf(shot, scheme));
  fs.writeFileSync(out, Buffer.from(data, 'base64'));
  return out;
}

async function main(): Promise<void> {
  const chromeBin =
    process.argv[2] ??
    (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tarmac-capture-'));
  const children: ChildProcess[] = [];
  const stop = (): void => {
    for (const c of children) if (c.exitCode === null && c.signalCode === null) c.kill('SIGTERM');
  };
  process.on('exit', () => {
    stop();
    fs.rmSync(tmp, { recursive: true, force: true });
  });
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) process.on(signal, () => process.exit(1));

  // One shift for the serve and every page, so a page never reads a clock behind the serve's.
  const clock = clockMoved(CAPTURE_AT - Date.now());
  const home = path.join(tmp, 'home');
  fs.mkdirSync(home);
  const port = await freePort();
  const serve = spawn(
    process.execPath,
    ['--import', `data:text/javascript,${encodeURIComponent(clock)}`, path.join(repo, 'src/cli.ts'),
      'serve', '--demo', '--port', String(port), '--home', home],
    // Only what a serve needs: no TARMAC_* setting of this shell leaks into the capture.
    { env: { PATH: process.env.PATH ?? '', HOME: home, TZ: 'UTC', LANG: 'en_US.UTF-8' }, stdio: ['ignore', 'ignore', 'inherit'] },
  );
  children.push(serve);
  const base = `http://127.0.0.1:${port}`;
  await waitFor('the demo serve', 30, async () => ((await fetch(`${base}/api/fleet`)).ok ? true : null));

  const profile = path.join(tmp, 'chrome');
  const chrome = spawn(
    chromeBin,
    ['--headless=new', `--user-data-dir=${profile}`, '--remote-debugging-address=127.0.0.1', '--remote-debugging-port=0',
      '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--lang=en-US', 'about:blank'],
    { stdio: 'ignore' },
  );
  children.push(chrome);
  const devtools = await waitFor('Chrome', 30, async () => {
    const f = path.join(profile, 'DevToolsActivePort');
    return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n')[0] : null;
  });
  const targets = (await fetch(`http://127.0.0.1:${devtools}/json/list`).then((r) => r.json())) as { type: string; webSocketDebuggerUrl: string }[];
  const page = targets.find((t) => t.type === 'page');
  if (page === undefined) throw new Error('Chrome opened no page');
  const cdp = await Cdp.open(page.webSocketDebuggerUrl);
  await cdp.send('Page.enable');
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: clock });
  await cdp.send('Emulation.setTimezoneOverride', { timezoneId: 'UTC' });
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: 900, deviceScaleFactor: 2, mobile: false });

  for (const shot of SHOTS)
    for (const scheme of SCHEMES) {
      const out = await take(cdp, base, shot, scheme);
      process.stderr.write(`capture-demo: ${path.relative(repo, out)}, ${Math.round(fs.statSync(out).size / 1000)} KB\n`);
    }
  // Chrome writes into its profile until it is gone, and the temp directory cannot go before it.
  const gone = new Promise((r) => chrome.once('exit', r));
  await cdp.send('Browser.close');
  await gone;
}

// Importable for the suite, runnable for a capture: only a direct run starts anything.
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then(
    () => process.exit(0),
    (e: unknown) => {
      process.stderr.write(`capture-demo: ${e instanceof Error ? e.message : String(e)}\n`);
      process.exit(1);
    },
  );
}
