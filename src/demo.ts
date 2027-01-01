// P6 — the fleet `tarmac serve --demo` shows.
//
// Why it ships. A first run is one session and no record: a table of one row and three charts
// with nothing in them, which is the screen that sells this tool to everybody who has not
// installed it yet (#150). `--demo` puts a plausible fleet and a day of its history in front of
// that reader instead, and says on the page that it is invented.
//
// Where it plugs in, and why THERE. The product's pitch is that it parses no internal format:
// it reads `claude agents --json` and the statusline payload, both documented, and joins them.
// So this module feeds the structures those two are already PARSED into — `Session[]` and a map
// of `Snapshot` — and hands them to the same `buildFleet` the real collector calls. It writes no
// JSON for anyone to read back, prints no `claude agents --json` for anyone to parse, and there
// is therefore no second parsing path to keep in step with the first. A demo built the other way
// round — a fake CLI whose output the real reader re-parses — would be a copy of the one surface
// this repo cannot afford to have two of.
//
// What it may not do, held by `test/demo.test.ts`: read this machine's FLEET, spawn anything, or
// write a byte. Every path below hangs off an invented home, and the end-to-end checks run the
// real `serve --demo` with no `claude` on the box and no snapshot directory anywhere.
//
// "Its fleet", precisely, and not "nothing at all": `serve` still resolves its settings, so a
// config file naming a port or a trusted host is read under `--demo` exactly as it always was.
// What is never opened is the snapshot directory, `claude`, and the journal.

import { DEFAULT_STALE_AFTER_MS } from './config.ts';
import { buildFleet } from './fleet.ts';
import { createHistory, HISTORY_CADENCE_MS, HISTORY_SLOTS } from './history.ts';
import type { FleetHistory } from './history.ts';
import type { Fleet } from './fleet.ts';
import { isUnknownStatus } from './sessions.ts';
import type { DiscoveryHealth, Session } from './sessions.ts';
import type { Snapshot } from './snapshots.ts';

/**
 * The invented home every path here hangs off. Never `os.homedir()`, ever — a demo that
 * borrowed one string off the machine it runs on would put somebody's directory names into
 * every screenshot taken of it.
 */
export const DEMO_HOME = '/Users/jane';

/** Where the invented sessions are working. Ordinary names, belonging to nobody. */
const WORK = `${DEMO_HOME}/work`;

/** How many sessions the shown minute holds. Eight is a fleet; one is the screen #150 is about. */
export const DEMO_SESSIONS = 8;

/**
 * How many minutes of fleet the demo plays. One more than the ring holds, so the record served
 * to the scrubber has dropped a slot and dates itself by its own oldest reading rather than by
 * the moment the process started — which would be a day later than the day it is showing.
 */
export const DEMO_MINUTES = HISTORY_SLOTS + 1;

/** The Claude Code whose payload shapes this repo has fixtures for, so nothing reads unchecked. */
const CC_VERSION = '2.1.232';

/** The context window every invented session is filling. */
const CTX_WINDOW = 1_000_000;

/** The five-hour window, in minutes, and how full each successive one gets. */
const WINDOW_MINUTES = 300;
const WINDOW_PEAKS = [58, 84, 71, 49, 77];

/**
 * Where the seven-day window stands at the newest minute, and what a day of this fleet costs
 * it. Six points a day over the journal's seven days lands the oldest hour near 1% — a slope
 * chosen against `DEMO_JOURNAL_DAYS`, because `readLimits` refuses a negative percentage and a
 * steeper week would not draw a wrong line, it would draw nothing.
 */
const SEVEN_DAY_TOP = 43;
const SEVEN_DAY_PER_DAY = 6;

const OPUS = { id: 'claude-opus-5', display_name: 'Opus 5' };
const FABLE = { id: 'claude-fable-5', display_name: 'Fable 5' };

/** A stretch of the day a session spends in one state, given as the minute it starts. */
interface Segment {
  from: number;
  status: string;
  /** Only a `waiting` segment has one, and only some of those. */
  waitingFor?: string;
}

interface Base {
  sid: string;
  cwd: string;
  name: string;
  pid: number | null;
  /** The minute its session id appears, and the one it is gone at: only a cleared session goes. */
  born: number;
  gone?: number;
  /** When its process started, where that is not when the session id did: after a `/clear`. */
  started?: number;
  segments: Segment[];
}

/**
 * A background agent: a row of `claude agents --json` and nothing else. It draws no frame, so
 * no status line ever files it a snapshot, and the demo invents none (#280).
 */
interface Agent extends Base {
  kind: 'background';
}

interface Actor extends Base {
  kind: 'interactive';
  model: { id: string; display_name: string };
  effort: string;
  /** The windows it has filled, oldest first, and how fast one fills while it works. */
  windows: Window[];
  ctxPerBusyMinute: number;
  /** Dollars per minute of work. Cost accrues while a session works and not otherwise. */
  costPerBusyMinute: number;
  /** How old its reading is whenever it is taken — a terminal nobody is looking at draws less. */
  ageMs: number;
}

/**
 * A context window: the minute it opened, the minute of its first turn, and the percent that
 * turn read. A session's first one opens with it, and every compact opens another.
 *
 * Until that turn the payload carries `used_percentage: null`, which is the state this whole
 * project exists to get right: no turn yet is not a window at zero. A session compacted in the
 * middle of its work takes the turn at once, so its line falls without a break.
 */
interface Window {
  at: number;
  turn: number;
  pct: number;
}

/**
 * The eight, and the two sessions `/clear` replaced on the way. Ordinary project names under an
 * invented home, and the two background agents are named after their prompt, which is what
 * `claude agents --json` calls one.
 *
 * They arrive across the day rather than all at midnight — three at the start, eight by the end
 * — because a record whose every minute holds the same fleet is a scrubber with nothing behind
 * it, and flat charts are the thing #150 is replacing.
 *
 * Their windows fall as real ones do. Before v2.1.334, and after `/autocompact 1M` since, a 1M
 * window is compacted at about 967K tokens (code.claude.com/docs/en/model-config, "Compaction near
 * 400K on a 1M model"), so nothing here reads past 97%. A compact keeps the session id and the cost, and what is left is the system
 * prompt, the instruction files, the files it reads again and a summary: about a quarter of the
 * window here. A `/clear` keeps the process and its name and changes the session id, so it is two
 * actors here, and the second starts next to zero, its cost at zero.
 */
const ACTORS: (Actor | Agent)[] = [
  {
    sid: '4e91c0a7-1d35-4b82-9f60-3a7c58d2e014',
    cwd: `${WORK}/api-gateway`,
    name: 'api-refactor',
    kind: 'interactive',
    pid: 30412,
    model: OPUS,
    effort: 'high',
    born: 0,
    // Compacted at the limit in the middle of its work, then by hand before the next part of it,
    // and it ends the day filling a third one.
    windows: [
      { at: 0, turn: 0, pct: 23 },
      { at: 516, turn: 516, pct: 24 },
      { at: 966, turn: 966, pct: 20 },
    ],
    ctxPerBusyMinute: 0.19,
    costPerBusyMinute: 0.046,
    ageMs: 2_000,
    segments: [
      { from: 0, status: 'idle' },
      { from: 126, status: 'busy' },
      { from: 513, status: 'compacting' },
      { from: 516, status: 'busy' },
      { from: 590, status: 'idle' },
      { from: 702, status: 'busy' },
      { from: 963, status: 'compacting' },
      { from: 966, status: 'busy' },
      { from: 974, status: 'idle' },
      { from: 1268, status: 'busy' },
      { from: 1330, status: 'idle' },
      { from: 1370, status: 'busy' },
    ],
  },
  {
    sid: 'c7d05e18-2a96-4f3b-8b41-95e0d7a36c52',
    cwd: `${WORK}/docs-site`,
    name: 'docs-site',
    kind: 'interactive',
    pid: 31877,
    model: FABLE,
    effort: 'medium',
    born: 0,
    gone: 1030,
    windows: [{ at: 0, turn: 0, pct: 5 }],
    ctxPerBusyMinute: 0.132,
    costPerBusyMinute: 0.023,
    ageMs: 68_000,
    segments: [
      { from: 0, status: 'idle' },
      { from: 318, status: 'busy' },
      { from: 536, status: 'idle' },
    ],
  },
  {
    // The same terminal after a `/clear`, a third of the way into its window: another subject.
    sid: '9b2f47d1-6c08-4a53-8e19-2d4b70f6c385',
    cwd: `${WORK}/docs-site`,
    name: 'docs-site',
    kind: 'interactive',
    pid: 31877,
    model: FABLE,
    effort: 'medium',
    born: 1030,
    started: 0,
    windows: [{ at: 1030, turn: 1044, pct: 3 }],
    ctxPerBusyMinute: 0.132,
    costPerBusyMinute: 0.023,
    ageMs: 68_000,
    segments: [
      { from: 1030, status: 'idle' },
      { from: 1044, status: 'busy' },
      { from: 1317, status: 'idle' },
    ],
  },
  {
    sid: '6a04d92e-8b17-4c60-95f3-0e2a6b48d1c7',
    cwd: `${WORK}/data-pipeline`,
    name: 'data-pipeline',
    kind: 'interactive',
    pid: 44120,
    model: FABLE,
    effort: 'max',
    born: 0,
    windows: [
      { at: 0, turn: 0, pct: 25 },
      { at: 765, turn: 765, pct: 26 },
    ],
    ctxPerBusyMinute: 0.15,
    costPerBusyMinute: 0.050,
    ageMs: 3_000,
    segments: [
      { from: 0, status: 'idle' },
      { from: 6, status: 'busy' },
      { from: 74, status: 'idle' },
      { from: 352, status: 'busy' },
      { from: 762, status: 'compacting' },
      { from: 765, status: 'busy' },
      { from: 905, status: 'idle' },
      { from: 1010, status: 'busy' },
      { from: 1134, status: 'idle' },
      { from: 1366, status: 'busy' },
    ],
  },
  {
    sid: 'e83a6f04-91bd-4c27-a5f8-07c4b2d91e6a',
    cwd: `${WORK}/auth-service`,
    name: 'bugfix-auth',
    kind: 'interactive',
    pid: 42713,
    model: OPUS,
    effort: 'high',
    born: 214,
    gone: 702,
    windows: [{ at: 214, turn: 266, pct: 4 }],
    ctxPerBusyMinute: 0.16,
    costPerBusyMinute: 0.040,
    ageMs: 5_000,
    segments: [
      { from: 214, status: 'idle' },
      { from: 266, status: 'busy' },
      { from: 566, status: 'idle' },
    ],
  },
  {
    // Cleared once the first bug was fixed, for the next one.
    sid: '1c58e3b6-4f70-49a2-b3d8-6e015a9c7f24',
    cwd: `${WORK}/auth-service`,
    name: 'bugfix-auth',
    kind: 'interactive',
    pid: 42713,
    model: OPUS,
    effort: 'high',
    born: 702,
    started: 214,
    windows: [{ at: 702, turn: 716, pct: 3 }],
    ctxPerBusyMinute: 0.16,
    costPerBusyMinute: 0.040,
    ageMs: 5_000,
    segments: [
      { from: 702, status: 'idle' },
      { from: 716, status: 'busy' },
      { from: 890, status: 'idle' },
      { from: 1142, status: 'busy' },
      // The one state that is work for the READER, and the only one that captions itself.
      { from: 1330, status: 'waiting', waitingFor: 'permission prompt' },
    ],
  },
  {
    sid: '8e15fa03-7d62-4b91-83c0-5b9e14d6a07f',
    cwd: `${WORK}/api-gateway`,
    name: 're-run the payments suite until it is green',
    kind: 'background',
    pid: null,
    born: 483,
    segments: [{ from: 483, status: 'working' }],
  },
  {
    sid: '3d76b18f-5029-4e74-a6c1-84f037b9e2d5',
    cwd: `${WORK}/docs-site`,
    name: 'release-notes',
    kind: 'interactive',
    pid: 46308,
    model: OPUS,
    effort: 'medium',
    born: 858,
    // It ends the day at the limit: the number most people install this to watch is the one
    // that is about to run out.
    windows: [{ at: 858, turn: 880, pct: 3 }],
    ctxPerBusyMinute: 0.18,
    costPerBusyMinute: 0.029,
    ageMs: 9_000,
    segments: [
      { from: 858, status: 'idle' },
      { from: 880, status: 'busy' },
      { from: 960, status: 'idle' },
      { from: 995, status: 'busy' },
      // An invented word, which tarmac has no boolean for. It draws as
      // `unknown`, never as idle, and the page names it above the fleet — which is the whole
      // promise of the tool, so the demo shows it rather than a fleet with nothing to say.
      { from: 1437, status: 'compacting' },
    ],
  },
  {
    sid: '2b90c47a-3e58-4fd6-9107-6ca85f2b0d93',
    cwd: `${WORK}/data-pipeline`,
    name: 'draft the migration notes',
    kind: 'background',
    pid: null,
    born: 1017,
    segments: [{ from: 1017, status: 'working' }],
  },
  {
    sid: '5f8a63d0-9c14-4720-b8e5-71d3062fa4c8',
    cwd: `${WORK}/storefront`,
    name: 'checkout-flow',
    kind: 'interactive',
    pid: 47122,
    model: FABLE,
    effort: 'high',
    born: 1183,
    windows: [{ at: 1183, turn: 1251, pct: 2 }],
    ctxPerBusyMinute: 0.12,
    costPerBusyMinute: 0.056,
    ageMs: 47_000,
    segments: [
      { from: 1183, status: 'idle' },
      { from: 1251, status: 'busy' },
      { from: 1424, status: 'idle' },
    ],
  },
];

/** Whether a status word means the session is spending tokens right now. */
const working = (status: string): boolean => status === 'busy' || status === 'working';

/** Which segment an actor is in at `minute`. */
function segmentAt(actor: Base, minute: number): Segment {
  let current = actor.segments[0];
  for (const s of actor.segments) if (s.from <= minute) current = s;
  return current;
}

/** How many minutes of work an actor has done by `minute` — what fills a window and costs money. */
function busyMinutes(actor: Base, minute: number): number {
  let total = 0;
  for (let i = 0; i < actor.segments.length; i++) {
    const s = actor.segments[i];
    if (!working(s.status)) continue;
    const until = Math.min(actor.segments[i + 1]?.from ?? Infinity, minute + 1);
    total += Math.max(0, until - s.from);
  }
  return total;
}

/**
 * The account's two windows at `minute`. The five-hour one is what the replay is really about:
 * it fills, rolls over at the boundary and fills again, four or five times in a day.
 *
 * Both resets are measured from `now`, the clock that took the reading, and not from the start
 * of the invented day. For a seeded minute the two are the same instant and this changes
 * nothing. For the live view they are not: it answers the last minute of the day for as long as
 * the serve is open, so a reset pinned to `dayStart` fell into the past about an hour in, and
 * the header then read "reset was due 4h ago" over a percentage that had not moved. That phrase
 * is this codebase's own way of saying the number beside it belongs to a window that is gone,
 * and a demo has no business showing it about an account nobody has.
 */
function rateLimits(minute: number, now: number, cyclesBack: number = 0): Record<string, unknown> {
  const window = Math.floor(minute / WINDOW_MINUTES);
  const elapsed = minute % WINDOW_MINUTES;
  const peak = WINDOW_PEAKS[window % WINDOW_PEAKS.length];
  return {
    five_hour: {
      used_percentage: Math.round((peak * elapsed) / WINDOW_MINUTES),
      // Floored: rounded up, it put the reset past the whole hour for half of every second, and the
      // header went back and forth between `1h` and `59m` from one poll to the next.
      resets_at: Math.floor((now + (WINDOW_MINUTES - elapsed) * 60_000) / 1000),
    },
    seven_day: {
      // Climbing across the whole invented week, not the cycle: the day repeats, and a ramp
      // relative to the cycle replayed itself — a 14-point fall at every boundary, drawn as a
      // "7d reset" line no real account produces daily. `cyclesBack` is how many cycles before
      // the newest day this reading belongs to, so consecutive cycles join to the point.
      used_percentage: Math.max(0, Math.round(SEVEN_DAY_TOP - SEVEN_DAY_PER_DAY * (cyclesBack + 1 - minute / DEMO_MINUTES))),
      // Mid-week: far enough out that the five-hour window above never rolls it over.
      resets_at: Math.floor((now + 4.5 * 24 * 3600 * 1000) / 1000),
    },
  };
}

/** How full an actor's window is at `minute`, and `null` for one that has taken no turn yet. */
function contextAt(actor: Actor, minute: number): number | null {
  let open = actor.windows[0];
  for (const w of actor.windows) if (w.at <= minute) open = w;
  if (minute < open.turn) return null;
  // The WORK an actor has done runs across its windows and is what its cost is counted on, so
  // what fills one is measured from the minute it opened.
  const work = busyMinutes(actor, minute) - busyMinutes(actor, open.at - 1);
  return Math.round(open.pct + actor.ctxPerBusyMinute * work);
}

/**
 * One minute of the invented day, as the two sources would have been PARSED into it.
 *
 * `now` is what dates the reading, and it is separate from the minute being played: the live
 * view always shows the last minute of the day, dated by the clock that asked for it, so two
 * captures taken an hour apart are the same picture.
 */
export function demoFleetAt(minute: number, dayStart: number, now: number = dayStart + minute * 60_000, staleAfterMs: number = DEFAULT_STALE_AFTER_MS, cyclesBack: number = 0): Fleet {
  const live = ACTORS.filter((a) => minute >= a.born && minute < (a.gone ?? Infinity));

  const sessions: Session[] = live.map((a) => {
    const segment = segmentAt(a, minute);
    return {
      sessionId: a.sid,
      pid: a.pid,
      cwd: a.cwd,
      name: a.name,
      kind: a.kind,
      startedAt: dayStart + (a.started ?? a.born) * 60_000,
      status: segment.status,
      waitingFor: segment.waitingFor ?? null,
      // The same rule the parser applies, spelled here rather than borrowed: a word it does not
      // recognise is `null`, never `false`, and `compacting` below is exactly such a word.
      busy: working(segment.status) ? true : segment.status === 'idle' || segment.status === 'done' ? false : null,
    };
  });

  const limits = rateLimits(minute, now, cyclesBack);
  const snapshots = new Map<string, Snapshot>();
  for (const a of live) {
    if (a.kind === 'background') continue;
    const pct = contextAt(a, minute);
    snapshots.set(a.sid, {
      sessionId: a.sid,
      // The discriminant is the PRESENCE of the key, never its value: a session that has taken
      // no turn reads `fresh` and reports no percentage, which is not a session at zero.
      ctxState: pct === null ? 'fresh' : 'ok',
      ctxPct: pct,
      ctxTokens: pct === null ? null : Math.round((pct / 100) * CTX_WINDOW),
      ctxWindow: CTX_WINDOW,
      model: a.model.display_name,
      modelId: a.model.id,
      effort: a.effort,
      costUsd: round2(a.costPerBusyMinute * busyMinutes(a, minute)),
      ccVersion: CC_VERSION,
      rateLimits: limits,
      ageMs: a.ageMs,
      file: `${DEMO_HOME}/.local/state/tarmac/snapshots/${a.sid}.json`,
    });
  }

  // Discovery's own health, which a shortcut here would drop: without it `discovered` and
  // `noSessionId` are computed from the rows alone, and the page would report on a discovery
  // that never happened rather than on the one the demo is standing in for.
  const discovery: DiscoveryHealth = {
    seen: sessions.length,
    noSessionId: 0,
    unknownStatus: sessions.filter(isUnknownStatus).length,
  };

  const fleet = buildFleet({ sessions, snapshots, now, staleAfterMs, discovery });
  // What the collector fills in, filled in here for the same reason it does it there: these
  // five are how the page tells "nothing to report" from "we could not look", and leaving them
  // undefined would render the second as the first.
  fleet.health.snapshotsError = null;
  fleet.health.snapshotsUnreadable = 0;
  fleet.health.snapshotsNotFiles = 0;
  fleet.health.snapshotsDuplicates = 0;
  fleet.health.snapshotsDir = `${DEMO_HOME}/.local/state/tarmac/snapshots`;
  return fleet;
}

/** The day ends now, so its last minute is the fleet the live view shows. */
export const demoDayStart = (now: number = Date.now()): number => now - (DEMO_MINUTES - 1) * 60_000;

/**
 * The record behind the scrubber, played in whole at startup.
 *
 * The same fleets the live view is built from, through the same `record` a real sampler calls —
 * so the replay is a reduction of the demo rather than a second account of it, kept in step by
 * hand. Nothing here touches disk: this is the in-memory ring, which is where a real serve's
 * last 24 hours live too.
 */
export function demoHistory(dayStart: number, cadence: number = HISTORY_CADENCE_MS): FleetHistory {
  const history = createHistory({ since: dayStart, cadence });
  for (let minute = 0; minute < DEMO_MINUTES; minute++) history.record(demoFleetAt(minute, dayStart));
  return history;
}

/**
 * What `serve --demo` reads instead of the machine.
 *
 * Always the last minute of the invented day, dated by the clock that asked: the fleet does not
 * walk on while a serve is open, so a screenshot of it now and one taken in an hour show the
 * same eight sessions doing the same things, with the account's two windows counting down from
 * whenever they were read rather than from a reset that has since gone past.
 *
 * The record behind the scrubber holds still too: a demo serve runs no sampler, so the day
 * seeded below is the day it keeps for as long as it is open.
 */
export function demoCollector(dayStart: number, now: () => number = Date.now, staleAfterMs: number = DEFAULT_STALE_AFTER_MS): () => Promise<Fleet> {
  return () => Promise.resolve(demoFleetAt(DEMO_MINUTES - 1, dayStart, now(), staleAfterMs));
}

const round2 = (n: number): number => Math.round(n * 100) / 100;
