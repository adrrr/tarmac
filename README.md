# tarmac

[![npm](https://img.shields.io/npm/v/%40adrrr%2Ftarmac)](https://www.npmjs.com/package/@adrrr/tarmac)
[![CI](https://github.com/adrrr/tarmac/actions/workflows/ci.yml/badge.svg)](https://github.com/adrrr/tarmac/actions/workflows/ci.yml)
![node](https://img.shields.io/node/v/%40adrrr%2Ftarmac)
![runtime dependencies](https://img.shields.io/badge/runtime_dependencies-0-brightgreen)
![license](https://img.shields.io/badge/license-MIT-blue)

**One table for every Claude Code session you have running.** Which ones are busy, idle or
waiting for you, how full each context is, the model, and the cost so far. In the browser or in
the terminal.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/table-dark.webp">
  <img src="docs/media/table-light.webp" width="1140"
       alt="The tarmac table on the invented demo fleet, eight sessions over five projects. Each row has the project, the session, its state, its context as a bar and a percentage, the model, the effort, the cost and the uptime. One session waits on a permission prompt at 61%, four are busy, one is compacting at 97% and two are idle. Two of the busy ones are background agents, which report no context and no cost. Above the table, the account's five-hour window is at 62% and its seven-day window at 43%.">
</picture>

`compacting` is invented for the demo. A terminal session reports `busy`, `idle` or `waiting`, and
tarmac prints a word it does not know as it comes.

Try it on an invented fleet. It reads none of your sessions and writes nothing:

```bash
npx @adrrr/tarmac serve --demo
```

[Quickstart](#quickstart) · [The curves](#the-curves) · [The map](#the-map) · [Install](#install) ·
[Configuration](#configuration) · [Manual](docs/MANUAL.md) · [Changelog](CHANGELOG.md) ·
[Issues](https://github.com/adrrr/tarmac/issues)

## Quickstart

```bash
npx @adrrr/tarmac              # your sessions, as a table in the terminal
npx @adrrr/tarmac --watch      # the same table, redrawn every 5s until ^C
npx @adrrr/tarmac serve        # the same fleet in the browser
npx @adrrr/tarmac install      # adds context, model, effort and cost
npx @adrrr/tarmac uninstall    # hand your status line back
```

The first three work with nothing installed. They list every session, its state and its uptime.
Context, model, effort and cost come from the status line, so they need [`install`](#install).

Node ≥ 20, zero runtime dependencies. Every command and flag is in
[the manual](docs/MANUAL.md#commands-and-options).

## The curves

The history tab draws the last 24 hours: context per session, cost per project, and the
account's two windows.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/curves-dark.webp">
  <img src="docs/media/curves-light.webp" width="1140"
       alt="The context chart of the demo fleet over 24 hours, one line per session in its project's colour. The api-gateway line climbs to 97% and falls straight to 24%, climbs again to 88% and falls to 20%, and ends at 47%. The data-pipeline line falls once, from 97% to 26%. The docs-site and auth-service projects each have a line that stops on a dot and another that starts near zero a few minutes later. Three climbing lines are drawn full and labelled: docs-site at 97%, api-gateway at 47% and storefront at 23%.">
</picture>

A line that falls and goes on is a session whose context shrank, most often a compact. A line that stops on a dot before
the right edge is a session that ended. After a `/clear`, the new session starts next to zero in the same colour.
tarmac does not label the falls, because nothing it reads names them.

The lines that gained 15 points or more in the last three hours are drawn full and labelled.
For 7 and 30 days, turn on
[the journal](docs/MANUAL.md#the-journal-on-disk). The rest is in
[the manual](docs/MANUAL.md#the-curves).

## The map

The same fleet as dials, grouped by working directory. The scrubber under it replays the last
24 hours.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/map-dark.webp">
  <img src="docs/media/map-light.webp" width="1140"
       alt="The tarmac map of the demo fleet. Five frames, one per working directory. auth-service holds a session waiting on a permission prompt at 61%. data-pipeline holds a busy session at 77% and a background agent under it, named after its prompt. api-gateway holds a busy session at 47% and a background agent of its own. docs-site holds a session at 97% with a status tarmac does not know, and an idle one at 39%. storefront holds an idle session at 23%. A banner above the frames says one session reports a status tarmac does not know. The replay scrubber is under the frames.">
</picture>

With no percentage, the dial is empty and dotted. An old reading is
thin, amber and dated. [The manual](docs/MANUAL.md#the-map) covers the rest.

## Install

`install` changes the `statusLine` key of `~/.claude/settings.json`. It prints the whole plan
first, with the command that undoes it, then waits for you to type `install`. Scripts pass
`--yes`.

A status line you already had is wrapped, not replaced, and it looks the same as before.
`uninstall` puts it back. The snapshots go to `~/.local/state/tarmac/snapshots`, outside
`~/.claude`, because people commit that directory. The full contract is in
[the manual](docs/MANUAL.md#installing-safely-the-full-contract).

`serve` listens on loopback only and refuses requests from other origins, so your paths and
costs stay on the machine. To put it behind a reverse proxy, see
[the manual](docs/MANUAL.md#putting-it-behind-a-reverse-proxy).

## Why it does not break

The usual ways to watch a Claude Code fleet read transcript files, terminal panes or
undocumented paths. Those break on an update, and you see an empty fleet and no error. tarmac
reads two things instead:

| Source | What it gives | How solid |
|---|---|---|
| `claude agents --json` | which sessions exist, busy, idle or waiting on you, cwd, uptime | documented in `--help`, for scripting |
| the status line payload | context, model, effort, cost | the JSON Claude Code hands to your own `statusLine.command`. Observed, not published as a schema |

The payload can still change. When the context field moves, tarmac says `drift`. Any other value
it cannot read is a dash, never a `0`. A stale reading keeps its value and gets a date. A Claude Code
version the tests do not cover gets named, and tarmac keeps reporting. The table of every case is
in [the manual](docs/MANUAL.md#degradation-state-by-state).

## Configuration

It works with none. You can set the freshness threshold, the port, the snapshots directory, the
trusted hosts and how many days of journal to keep, by flag, environment variable or config
file. [The manual](docs/MANUAL.md#configuration) has the table.

## What it deliberately does not do

- **Guess that a session is waiting for you.** It shows `waiting` when `claude agents --json`
  says so, with the reason. A session that asked you a question in prose still reads `idle`,
  because knowing better means reading the transcript, and tarmac does not read transcripts.
- **Write to disk unless you ask.** `serve` keeps its last 24 hours in memory. Set
  `history.days` and it also appends one line a minute to a local file, with no session name and
  no working directory in it. What the line holds, its size cap and how to erase it are in
  [the manual](docs/MANUAL.md#the-journal-on-disk).
- **Windows.** The generated wrapper is POSIX `sh`.
- **Remote fleets.** It watches the machine it runs on.

## Development

```bash
git fetch --tags               # a clone with no tags fails the changelog guards
npm test                       # typecheck, then the suite
node scripts/capture-demo.ts   # take the pictures on this page again (needs Chrome)
```

Every picture here is taken of `serve --demo`, a fleet that does not exist. Nothing real enters
this repo. The rest is in [the manual](docs/MANUAL.md#developing).

## License

MIT
