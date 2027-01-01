# Changelog

All notable changes to `@adrrr/tarmac` are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions
follow [SemVer](https://semver.org/spec/v2.0.0.html).

> Issue references from `0.3.0` on are issues of this repository. Below that, in `0.2.0` and
> the `0.1.x` sections, `#16`, `#19`, `#20` and the rest point at the pre-V1 development
> history, which the tracker does not carry: the same numbers name other subjects here.

## [Unreleased]

### Changed

- **The demo fleet compacts and clears.** On `serve --demo` the context curves fell only
  once, in one project, and the session shown as `compacting` was at 33%. The invented day now holds two compacts at the
  limit, one by hand, and two `/clear`s that go on under a new session id with a cost back at
  zero. The session shown compacting is at 97%. The table, the map, its replay and the three
  ranges of the curves still read the same day. The five-hour reset in its header no longer goes
  back and forth between `1h` and `59m`.
- **The README is shorter, with still pictures.** The table opens it, then the context curves and
  the map. The GIF is gone from it. `node scripts/capture-demo.ts` takes the pictures again, and
  needs Chrome but no longer ffmpeg. The terminal table and the details moved to the manual.

### Fixed

- **The install plan names the serve journal a move leaves behind.** The journal sits beside
  the snapshots, so a re-install with another `--snapshots-dir` moved where `serve` journals and
  left the old `history/` in place with no word about it. When that directory is there and
  changes, the plan now names it and where the journal goes; nothing removes it (#355).
- **Install refuses a link into a directory that does not exist on the way to what it creates.**
  With `~/.claude`, `~/.claude/tarmac`, `~/.local` or a directory above `--snapshots-dir` linked
  into a dotfiles repo not cloned yet, the plan printed with no warning and install failed after
  the confirmation on a raw ENOENT from mkdir. The plan now names the link and stops before the
  prompt (#353).
- **The 30d charts on a phone keep readings next to an empty hour.** At phone width the context
  bands and the quota's seven-day line group hours two by two, and a group with one unread hour
  became a gap, so a project read a few hours a day could lose most of its line. On the 7d and
  30d ranges a group now keeps its highest reading unless it has none, and a reading with no
  neighbour draws as a point, at every width. The 24h lines still break at a minute nobody read
  (#345).
- **Install refuses a settings.json link into a directory that does not exist.** With a
  dotfiles repo not cloned yet, the plan named the path the link leads to with no warning, and
  the write after the confirmation failed on a raw ENOENT naming a temp file. The plan now names
  the missing directory and stops before the prompt (#350).
- **The history page says when nothing writes the journal any more.** A serve that lost its
  journal's lock and could not take it back stopped writing and said so only on stderr, so its
  `7d` and `30d` read as days serve never ran. `/api/history` now carries
  `coverage.stopped`, and the coverage line under the pills says `journal stopped` (#349).
- **Install refuses a settings.json link whose text ends in a separator, `.` or `..`.** A link
  spelled `../x/settings.json/` or `../x/settings.json/.` lost that last name: install created
  `x/settings.json`, while the kernel answers ENOTDIR through that link, so Claude Code read no
  settings and uninstall refused. One ending in `/..` could get a plan naming
  `x/settings.json/..`, then a raw ENOENT. Install now stops before writing anything and names
  the link (#343).

## [0.11.0] - 2026-11-14

### Changed

- **Projects that came and went fold into one band on the 7d and 30d context chart.** A probe
  run once in a temp dir took a band of its own holding a single dot, and enough of them pushed
  the projects in daily use out of view. A project read in fewer than three hours of the range
  now shares one band, `short-lived (n)`, drawn last and closed by default; the button under the
  chart opens it into one band each and folds it back. The other projects keep their bands and
  their order, and the journal is untouched. One such project on its own keeps its band, and so
  does a range where every project is one. (#330)

- **The snapshots directory moves when you say so, and not when a shell does.** `install` derived
  that path from its own environment and froze the result, so an install from a terminal that
  exports `XDG_STATE_HOME` and one from a cron job that does not relocated the writer back and
  forth. Both runs are legitimate; the aftermath was not, because nothing collects the directory
  left behind — the wrapper's own sweep only touches the directory it is pointed at, the reaper
  only the one the reader was given, and the purge only `<home>/.claude/tarmac/snapshots`. One
  dead file per session per night, forever, a level up from the pruning that exists to stop it.
  An install that would land on another directory now refuses and names `--snapshots-dir`, which
  is a writer's setting on `install` where it is a reader's lens on `list` and `serve`: pass the
  new directory to move there, or the installed one to keep writing where it writes today. What a
  move clears is the runtime payloads this wrapper wrote in the directory it leaves, by the rule
  the old purge already followed — only the names it files, only plain files, only that directory
  and never a level below it, and one file it cannot show it wrote keeps the directory — and the
  plan counts them before you confirm. The `history/` journal `serve` keeps beside that directory
  is not among them: it stays where it was, so a `serve` after a move reads an empty one
  (#140). The move out of `.claude` still needs no flag: it is the migration, and it was always
  announced and collected.

- **The README's GIF tours the dashboard, slowly enough to follow.** It was 19 frames of the
  map replay at half a second each. It now holds the table, the map and the history tab for 3
  seconds or more each, and walks the replay in between, about 24 seconds in all.
  `node scripts/capture-demo.ts` takes it again on `serve --demo`, with the clock pinned so no
  frame carries the time it was taken at. (#313)

### Fixed

- **The replay's scrubber holds still on a laptop.** The row sits at the foot of the replayed
  map, and a replayed fleet is often shorter than the window, so every minute whose fleet is
  another height lifted or dropped it mid-drag. While a replay is on, the replayed view now takes
  at least a window of height and the row is held at the foot of the window, as it already was
  on a phone. Going into a replay scrolls back to the top, so on a laptop the replayed dials are
  on screen above the row. The first drag can still move the row once, down to the foot of the
  window. After that it stays put for the rest of the replay (#339).
- **Install and uninstall follow a symlink in a link's text before the `..` that comes after
  it.** A settings.json link spelled `../sym/../x/settings.json` had `sym/..` folded away by
  spelling, where the kernel follows `sym` first and climbs out of where it points: install wrote
  its statusLine into a file the link does not reach, and the plan named it too. The link's text
  is now walked one name at a time, and a directory is resolved by the system before a `..`
  climbs out of it (#337).
- **An install that runs out of disk while making the snapshots directory takes back what it
  made.** `mkdir -p` names the first directory it created only when it succeeds, so one stopped
  half way by a full disk or a quota left the rungs it had made behind. The directories are now
  made one at a time, and the unwind knows the first from the moment it exists (#336).
- **A named pipe at today's day file no longer hangs `serve`.** The journal's append opened it
  write-only, which waits for a reader, and wrote to it, which waits once the pipe is full. Both
  were synchronous, so the sampler and the whole process waited with them. The open no longer
  blocks and only a regular file is written; anything else is counted as a missed reading (#331).
- **The first prune marker no longer cancels an uninstall.** A plan made before the wrapper
  stamped its marker said none; if the first sweeping frame stamped it while the plan was read,
  uninstall refused with "the prune marker changed since the plan". A plain file appearing there
  now goes through and is removed with the rest; every other change still refuses (#323).
- **Install follows a relative settings.json link from where the link really is.** It joined the
  link's target to the path it reached the link by, where the kernel joins it to the directory
  the link is in. Under a symlinked `.claude` the two name different files, and install wrote its
  statusLine into an unrelated one, which the plan also named and uninstall then left as foreign.
  The link's directory is resolved first, as uninstall already does since #325 (#326).
- **A day file that cannot be read is counted in `coverage.skipped`.** A day file that is there
  and cannot be opened, mode `0000` for one, read as a day with no file and dropped out of the
  range with nothing counted. It now counts once, like a day file refused by kind (#322). A
  missing day is still silent, since serve was not running, and so is a journal directory that
  cannot be looked into, which would otherwise have counted every day of the range.

- **A failed install takes back every directory it made for the snapshots.** The unwind
  removed the snapshots directory and the one above it, and left every rung `mkdir -p` had made
  further up: `--snapshots-dir /data/a/b/snapshots` on an empty `/data` left `/data/a` behind. It
  now goes up to the first directory the run created, and no further (#315).

- **`uninstall` removes the `settings.json` install created through a dangling link.** An install
  through a link whose target did not exist yet created the file at the far end, and uninstall
  then removed the link only: the file stayed, with a `statusLine` naming the wrapper uninstall
  had just deleted. It now removes that file and leaves the link as it found it (#318).

- **A bar in the first column of the cost chart no longer covers the axis labels.** The labels
  were drawn before the bars, so a column at the left edge painted over them and `$100` read `$`
  or `00` depending on the range. They are now drawn after the bars and before the column totals,
  so a total level with a label stays whole. The grid lines stay under them (#314).

- **The temp copy of `settings.json` is no longer world-readable while it is written.** An
  `install` or `uninstall` writes `settings.json` through a temp file beside it, and that file
  was created at the default mode and narrowed only after the whole text was in it: a
  `settings.json` kept at 0600 with an `env` token had a 0644 copy of the token until the chmod.
  The temp file is now created 0600. A `settings.json` created from nothing keeps the mode it
  got before (#309).

- **A history day file that is a symlink no longer counts against the 256 MB cap, and `serve` no
  longer writes through one.** The cap weighed it through its target while the reader skips it, so
  a link to a large file could stop the journal over bytes nothing reads. The cap now skips it, as
  the reader does, and a link at today's name costs that reading, which `serve` reports: a line
  written through it would be weighed by nothing and read by nothing (#310).

- **The cost legend no longer prints a small total as `$0`.** It rounded to whole dollars, so a
  first $0.20 read `$0 · 100%` beside its own bar. A total under ten dollars now prints to the
  cent, the way the reading under a tap already does. From ten dollars up it stays whole: the
  value is mono and never wraps, so cents there would come straight off the project's name (#307).

- **`backup.json` is written 0600.** It carries the text of `settings.json` twice, `env` tokens
  included, and was written with the default mode: a `settings.json` kept at 0600 got a 0644
  copy beside it. A backup an earlier version left at 0644 is narrowed by the next `install`, a
  re-install included, and an install that fails at the settings write puts the old one back at
  0600 (#303).

- **A cost that never climbs no longer hides the first-run block.** The history view lowered it
  as soon as the 24h ring held one session cost, but the bars draw a session's spending from its
  first reading in the ring, so a cost of 0 or a total that sat still draws nothing: a ring of
  sessions with no context or window reading showed three empty charts and no word on why. A
  cost now counts only once a session's total climbs above its first reading (#241, #299).
- **A failed re-install puts the old wrapper and backup back by rename first.** When a
  re-install fails after writing the new wrapper, it puts the old statusline.sh and backup.json
  back. That write went in place, so a run stopped half way could leave either file truncated.
  It now goes through a temp file and a rename, and writes in place only when a full disk has
  no room for the rename (#295).
- **A newline in `--snapshots-dir` no longer hides the install.** The wrapper keeps the path
  as it was given, newline included, but the reader took only the first line of it, found no
  closing quote and answered "no install here". A re-install then froze the default directory
  without refusing, `list` and `serve` read the default with a warning, and `uninstall` could
  not name the directory it leaves behind. The quoted value is now read across lines (#284).
- **The journal lines `serve` prints and the warnings under `tarmac list` show a control
  character as a visible mark.** Both printed a path from `--home` or `--snapshots-dir` as it
  was: the lines about pruning, a stopped journal or a failed write, and the `! snapshots
  unavailable` warning, on every frame of `list --watch` too. So did the `! refresh failing`
  line of `list --watch`, with the `--claude-bin` path that one-shot `list` already printed
  through the sanitiser. Each such character now prints as U+FFFD, as in the plan and the other
  CLI lines (#283).

- **`serve --demo` no longer gives its two background agents a context reading.** An agent draws
  no frame, so no status line ever files one, and the demo invented a snapshot for each anyway:
  the screen showed eight readings over a `covered` of six. The two agents now carry none, so no
  cost either, and the six sessions' invented rates rise to keep the day near what it cost
  before (#280).

- **An invisible format character in a project name no longer shifts its `tarmac list` row.**
  U+180E, U+2060..U+2064, U+206A..U+206F, U+1BCA0..U+1BCA3, U+1D173..U+1D17A and U+E0001 are
  neither Wide nor a mark, so the table counted each one column, but a terminal draws nothing
  for them and glibc gives them no width, and the row came out a column short. They now count
  none (#278).

- **A refusal, the lines an install prints after its plan and three CLI warnings show a control
  character as a visible mark.** The plan already did (#264), but a refusal, the `undo with`
  line, the line naming what a move cleared, the warning `list` prints about a wrapper that does
  not say where it writes, and the lines `serve` prints about the journal lock and leftover temp
  files still printed their paths as they were, so an ESC in a `--home` or a `--snapshots-dir`
  reached the terminal. Each such character now prints as U+FFFD (#275).

- **A symlink at `history/.lock` no longer holds the journal for as long as its target is
  touched.** The pid was read off the link itself, so it had none, but the heartbeat was read
  through it, so a target something else kept writing to looked like a serve alive and beating,
  and every `serve` with a retention kept no journal. A link that pointed at nothing held it for
  good, its heartbeat unreadable and the link never removed. The heartbeat is the link's own now,
  and a link left quiet for five minutes is reclaimed like any other lock (#279).

- **A journal line with an empty `kind` no longer replays as an agent.** The reader kept `''`
  as a kind, and once one session in the range calls itself `interactive`, every other kind
  counts as an agent and stays off the context chart, so at 7d and 30d such a session was
  missing from it. An empty kind now reads as no kind, as an empty session id and an empty
  project already did (#272).

- **The Hangul filler U+3164 in a project name no longer shifts its `tarmac list` row.** It is
  Wide in the standard, so the table counted it two columns, but tmux 3.6 and later drop it and
  glibc 2.40 and later give it none, and the row came out two columns short. It now counts none.
  Where the terminal still gives it two, as macOS's own `wcwidth` does, the row now comes out two
  columns long instead (#271).

- **The manual no longer says an open demo shows the same picture all afternoon.** Its sessions
  and its scrubber hold still, but their uptimes count from the live clock, so a session that
  reads 24h when the demo opens reads 28h four hours later. The manual now says so (#268).

- **The install plan and the `serve` settings block print a control character as a visible
  mark.** Their paths and commands went to the terminal as they were, so a `\n`, an ESC or a
  bidi control in a `--home` or a `--snapshots-dir` broke or repainted the plan you were about
  to confirm, or the block `serve` opens with. Each one now prints as U+FFFD, as the cells of
  `tarmac list` already did (#264).

- **The manual says a serve that lost the journal lock takes it back.** It said such a serve
  stops writing and names the pid, and stopped there. The tick after the holder leaves, that
  serve holds the lock again and writes, without a message, unlike a serve refused at startup,
  which keeps no journal until it is restarted. The manual now says both (#267).

- **The replay scrubber's focus ring goes around the handle.** Reached by tab, the slider drew
  its ring around the whole track, which says nothing about where in the day the handle sits.
  The ring is now on the handle, in both engines; the buttons beside it keep theirs (#263).

- **`uninstall` no longer acts on a snapshots directory its plan did not name.** It held
  settings.json to the plan, but read the directory again from the wrapper. A re-install with
  another `--snapshots-dir` while the prompt waited leaves settings.json alone, so uninstall went
  ahead and removed the prune marker from the new directory. It now refuses, before writing
  anything, when the directory or the marker is not what the plan printed (#262).

- **A name written in decomposed Hangul no longer misaligns `tarmac list`.** Spelled in jamo, a
  syllable is a leading consonant, a vowel and maybe a final consonant. The two after the first
  were counted a column each where a terminal paints all three in two, so the cell was padded
  short and the row shifted left, and a cut could fall inside a syllable. They now ride on the
  consonant before them, and both spellings of a name measure the same (#261).

- **A re-install that runs out of disk no longer empties your statusline.** It rewrote
  statusline.sh in place while Claude Code kept running it. A write truncates first, so on a
  full disk it could fail with the file already empty, and putting the old bytes back could
  fail the same way. The wrapper is now written to a temp file and renamed into place, like
  settings.json: the old one stays whole until the rename (#259).

- **A bidi control or a stray joiner in a name no longer misaligns `tarmac list`.** A U+202E in
  a basename or a `waitingFor` reached the terminal as it arrived: counted one column where it
  paints none, it reversed everything printed after it on the row. Bidi controls are now shown as
  U+FFFD, like control characters. A zero-width joiner fused the character behind it into one
  glyph wherever it sat, so `a`, U+200D, `b` measured one column for the two a terminal paints; it
  now joins only two pictographs, as in an emoji sequence (#257).

- **A refused re-install leaves backup.json alone.** Taking back what the run changed wrote
  backup.json again with the bytes it already had. A write truncates first, so on the full disk
  that can make a re-install fail, that rewrite could leave the only way back to your original
  statusLine half written, with nothing said. A file is now written back only when its bytes
  differ from the ones the run found (#255).

- **A legend key on the history charts isolates its own project, and only that one.** The legend
  keyed a project by the name it prints and the charts by `String(name)`, so the nameless project
  and a project named `null` met: a tap on `null` lit both lines, a tap on the dash isolated
  nothing and faded every line, and under a tapped minute both keys read the higher of the two.
  Both sides now key a project by its name as JSON. While a range loads, each chart's subtitle
  already reads what the loaded chart will say, `per project · hour max · 7d`, not the bare `7d`
  (#253).

- **The note under the history charts speaks of session lines only at 24h.** Its last sentence,
  that a session recycled overnight comes back as a new line, describes the 24h context chart,
  which draws one line per session. At 7d and 30d that chart draws one band per project, so the
  sentence named lines the reader could not see. It is now hidden on those two ranges (#250).

- **A time the clock repeats says which one it is on the context and quota charts.** A tapped
  minute on the 24h view, and a tapped hour on the 7d and 30d views, was labelled in wall-clock
  time alone, so on the night a clock falls back in Paris each minute from `02:00` to `02:59` was
  printed for two different moments, and a label such as `Sun 25 02:00` for two different hours.
  Inside the repeated hour the label now carries the UTC offset, `02:30 +02` then `02:30 +01`.
  Every other time reads as before, the spring night included (#249).

- **A session started from `/` has no project name, rather than an empty one.** The project is
  the basename of the working directory, and the basename of the root is the empty string. The
  fleet now reads it as no project: `list` prints a dash where it printed nothing, the history
  page names it with a dash, and `list --json`, `/api/fleet` and the journal carry `null` where
  they carried `""`. The range reader reads a `""` already in the journal the same way, so
  at 7d and 30d such a session counts under the dash, with the sessions whose directory was
  never published, and a `""` no longer takes a day's cost away from a project another reading
  named (#246).

- **The hour a clock changes in says so on the 24h cost chart.** A selected column was labelled in
  wall-clock time alone, so in Paris the first of the two repeated autumn hours read `02:00–02:00`
  and the spring hour `01:00–03:00`. When the UTC offset differs between the start and the end of
  the column, the label now names it on both sides, `02:00 +02–02:00 +01`. Every other hour reads
  as before (#245).

- **An uninstall plan no longer says `(removed)` when there was no statusLine command to remove.**
  When someone else's settings left the statusLine without a command, the plan printed
  `statusLine next  (removed)` above "nothing is restored and nothing is deleted". With no command
  now and none after, that row reads `(none)`, like the `statusLine now` row above it (#243).

- **An empty config.json reads as no settings.** A `config.json` holding nothing, or only JSON
  whitespace past a leading BOM, stopped every command as not valid JSON, where an empty
  `settings.json` has always read as `{}`. It now reads the same way, by the same rule: a no-break
  space or a second BOM is still refused as not valid JSON (#235).

- **The hour a clock falls back through is two columns in the 24h view.** The page dated an hour
  the way the range reader did before #233, by setting the wall clock to its start: on the night
  of the autumn DST change both repeated hours landed in one cost bar, and the second had no
  column. The start of the hour is now taken off the instant there too (#237).

- **The hour a clock falls back through is two hours in the 7d and 30d ranges.** The range reader dated an hour
  by setting the wall clock to its start, which resolves the repeated hour of the autumn DST change
  to its first occurrence: both hours shared one bucket, its reading count doubled and the second
  hour's cost replaced the first. The start of the hour is now taken off the instant, so each
  hour keeps its own bucket (#233).

- **A settings.json that is not JSON whitespace is not read as empty.** The emptiness test used
  `trim()`, which also drops a second BOM, a no-break space, a line separator and the other Unicode
  spaces, all of which `JSON.parse` refuses: a file holding only those read as an empty object, and
  was refused as not valid JSON once `{}` followed them. Past the one leading BOM (#228), only tabs,
  newlines, carriage returns and spaces count as empty now: `install`, `uninstall` and their plans
  refuse both, name the file, and touch nothing (#231).

- **The README and the manual say context per project at 7d and 30d.** Both described the curves
  tab as context per session at every range, which holds at 24h only: the long ranges draw one
  band per project, as the subtitle has said since #226. They now name both (#230).

- **A settings.json or config file saved with a UTF-8 BOM is read.** A settings.json that held
  only a BOM read as an empty object, but a BOM followed by `{}` was refused as not valid JSON,
  and a config file with a BOM was refused the same way. A leading BOM is now stripped once
  before either file is parsed (#228).

- **The 7d and 30d context chart says per project, as it draws.** Its subtitle read `per session ·
  hour max`, over one band per project that keeps the highest reading of any of the project's
  sessions each hour. It now reads `per project · hour max · <range>`, drawn or empty. The 24h
  subtitle stays `per session`, since that chart is one line per session (#226).

- **A settings.json that is JSON but not an object is refused by name.** Only the parse was
  checked, so `null` stopped both plans on a bare `TypeError`, a number or a string stopped
  `install` on the property it tried to set, and `[]` let `install` write a wrapper that
  settings.json never pointed at. `uninstall` without `expect` answered `foreign` for all four.
  `install`, `uninstall` and their plans now refuse such a file, name it, and touch nothing (#224).
  An install made by an earlier version over `[]` can still be undone. The uninstall plan
  compares the raw text first, as `uninstall` does, and the original bytes go back.

- **`tarmac uninstall` no longer fails on a whitespace-only settings.json.** The plan reads such a
  file as an empty object and announces `foreign`. `uninstall` then read the file a second time
  and parsed the text itself, so the confirmed run stopped on `Unexpected end of JSON input`.
  Both reads follow one rule now, and the run ends in `foreign` as planned, with nothing restored
  and nothing deleted. A caller of `uninstall` that passes no `expect` also gets the plan's error
  for a file that is not JSON, with the file named (#215).

- **An empty `kind` is no longer read as a background agent.** Once one session in the fleet calls
  itself `interactive`, every other kind counts as an agent, and `''` counted too: that terminal
  was drawn as an agent and left out of the statusline coverage count. Discovery now reads an
  empty `kind`, `cwd`, `name` or `waitingFor` as absent, as it already did for `sessionId`. For
  the last three nothing on screen changes, the renderers already treated `''` as absent, and
  `list --json` and `/api/fleet` print `null` where they printed `""`. `status` keeps its own
  rule, a word tarmac does not recognise reaches the reader as it came (#211).

- **`uninstall` no longer restores a settings.json the plan never saw.** The plan read the file,
  printed what it would restore and waited for the typed word; `uninstall` then read the file a
  second time and acted on that one. Anything that wrote settings.json in between — an editor, a
  second install, Claude Code itself — left the restore and the plan about two different files,
  with nothing said. The plan now carries the bytes it read, and an uninstall handed them refuses
  and names the file when its own read differs. Plan again and the new file is the one you
  confirm (#209).

- **A re-install that refuses no longer leaves the directory it had just made.** Updating an
  install created the snapshots directory and then wrote the wrapper, with nothing between the
  two to take the first one back: when the wrapper write refused (a named pipe at that path,
  the guard below), the run ended with a directory created and nothing else recorded. The fresh
  branch reads what is on disk before it writes and unwinds what it added. The re-install branch
  does the same now, so a refused update takes back the snapshots directory it had just made and
  touches nothing else (#205).

- **An install no longer writes the statusline wrapper without asking what is there.**
  `~/.claude/tarmac/statusline.sh` was written blind, on both branches: a write to a FIFO waits
  for a reader that need never come, so a named pipe there froze the run after the plan had
  printed and the prompt had been answered, with nothing to press and settings.json left as it
  was. With a reader attached it was worse — the install reported success, the wrapper went into
  the pipe, and settings.json was pointed at a named pipe. The kind is asked before the write
  now, by the guard backup.json already uses rather than a third copy of it beside it,
  and a wrapper path that is not a regular file stops the run by naming the file. On the
  re-install branch as well as the fresh one, which unwinds the directories it had just made
  (#199).
- **A named pipe at `history/.lock` no longer stops `serve` before it listens.** The lock was read
  with no question about its kind, and a read of a FIFO waits for a writer that need never come,
  so a journal-keeping `serve` printed its settings block and then sat there: nothing listening,
  no fleet served, and the one file in that directory tarmac writes for itself is what did it. The
  kind is asked before the open now, and a lock that is not a regular file reads as a lock with no
  pid in it — held while its heartbeat is fresh, reclaimed after the five minutes of silence that
  frees any unreadable lock. A directory there is reclaimed only when empty: one that holds
  anything is not tarmac's to clear, and it keeps that `serve` from journaling (#291). `lstat`
  here, where settings.json and backup.json are stat'd: those are a reader's files and may be
  symlinked into place, this one is created `wx` in a directory tarmac owns and is never pointed
  anywhere (#197).
- **A fresh install no longer writes backup.json without asking what is there.** The read side
  asks since the fix below, but a wrapper still carrying our marker whose settings.json no longer
  points at it takes the fresh-install branch, which never reads the backup at all — so a named
  pipe there froze the write instead of the read, after the plan had printed and the wrapper was
  on disk. Worse than the freeze: with a reader attached the install finished, settings.json
  pointed at the wrapper and the backup, the only record of the way back, went into the pipe, so
  the `uninstall` the CLI had just announced refused. The kind is asked on both sides now, in one
  place, and a refusal on this path unwinds what the run had already written (#195).
- **A named pipe at backup.json no longer freezes the reads of `install` and `uninstall`.** The
  fix below covered settings.json; the backup beside it was still read with no question about its
  kind, and it is the other file both commands read before they print anything — so one FIFO
  there and the run froze exactly as before, with no output and nothing to press. The kind is
  asked before the open now, and a backup.json that is not a regular file stops the run by naming
  the file. A missing or corrupt backup still reads as "no usable install", as it always did: that
  answer lets a fresh install write over what is there, and a file we never opened must not wear
  it. The write on the path that never reaches this read is the entry above (#193).
- **A named pipe at settings.json no longer freezes `install` and `uninstall`.** Both opened that
  file without asking what was there, and a read of a FIFO waits for a writer that need never
  come — so the plan never printed, the prompt never came and there was nothing to press, on the
  one file every run reads before anything else. The kind is asked before the open now, and a
  settings.json that is not a regular file stops the run by naming the file, the way the config
  reader has since #165 and the snapshot reader since #160. `stat`, not `lstat`: a settings.json
  symlinked out of a dotfiles repository is a setup to honour, and a link to a pipe is refused
  either way (#190).
- **A subdivision flag is measured as the one flag a terminal paints, not as seven glyphs.** The
  flags that name a region spell it in tag characters behind a black flag, and tags are neither a
  mark nor a regional indicator — so each stood as a glyph of its own and the sequence claimed 8
  columns for the 2 it paints. A project name carrying one padded six columns short, which is the
  misalignment the display-column arithmetic exists to prevent, and a name cut at the 20-column
  cap could end mid-sequence, on a black flag with one letter of its region still on it. Tags ride
  on the glyph in front of them now, the way a skin tone does (#189).
- **A joiner in front of a flag no longer lets the cut fall between its two indicators.** A
  zero-width joiner takes the character behind it into its own glyph, and a regional indicator
  went the same way — so the glyph was no longer the lone indicator its partner looks for, the
  partner started a glyph of its own, and a name cut at the 20-column cap could end on the boxed
  letter F again. A stray joiner at the head of a cell cost more than one flag: every pair behind
  it was shifted by one. An indicator never joins a joiner now — no emoji sequence asks a joiner
  to hold one — and pairs with the indicator before it, joiner or no joiner.
- **A wide character behind a stray joiner no longer pushes its row out of line.** A zero-width
  joiner that reached the renderer with nothing in front of it had nothing to join, so it stood as
  a glyph of its own and the character behind it joined the joiner instead — a glyph with a base,
  just not at its head. The width was read at that head, which paints nothing, so a CJK ideograph
  or any other wide character sitting behind such a joiner counted one column where a terminal
  paints two, and every cell after it in that row sat one place off the row below. The measure
  asks about the base now rather than the first code point, and a glyph that is nothing but what
  rides on a neighbour still counts zero.
- **`tarmac list` keeps its width promise in every alphabet.** The four caps that bound a project,
  a state, a model and an effort counted code points, and the padding that lines the columns up
  counted them too — so a fleet whose names are written in CJK spent 102 points and painted 160
  columns, on a terminal wrapping at 80, and one wide glyph in a project name pushed every cell
  after it out of line with the row below. Both halves of the arithmetic measure display columns
  now: every code point Unicode 16.0 calls East Asian Wide or Fullwidth counts for two, and the
  cut falls between glyphs rather than between code points, so that an accent is never left behind
  by the cut before it. Emoji are in that answer wherever the standard puts them, which is not
  where the emoji blocks are: `✅`, `⭐` and `⏳` are two columns and sit outside them, and U+1F321
  is one column and sits inside one. Ambiguous-width characters stay at one column, which is what
  a Western terminal draws and what no two terminals agree on.
- **A flag in a name is no longer cut in half.** The cut falls between glyphs, and a flag's two
  regional indicators were two of them — neither rides on the other the way an accent rides on a
  letter — so a row of flags cut at the 20-column cap ended on a lone U+1F1EB, which a terminal
  draws as the boxed letter F. Two consecutive indicators are one glyph now, paired from the left
  as the standard reads them, so the cut drops a whole flag the way it already drops a wide glyph
  astride the edge, and an odd run still ends in the boxed letter that is all it has. The pair
  counts the two columns it paints, which the sum of two Neutral halves was only by accident.
- **A control character in a name can no longer break the table it sits in.** A POSIX basename may
  hold anything but `/` and NUL and `waitingFor` is free text, so a `\n` in either broke one row
  into two physical lines that no cap measured and no padding aligned — and an ESC handed whatever
  named that directory the terminal's own escape codes. Each control character is rendered as
  U+FFFD, one column and visible: what was there is not printed, and not silently dropped either.
- **A named pipe named `config.json` no longer freezes every command.** The config read opened
  `~/.claude/tarmac/config.json` without asking what wears the name, and `readFileSync` on a FIFO
  waits for a writer that need never come — so one pipe there stopped `list`, `serve` and every
  other reading command before a line was printed, the settings being resolved first. The kind is
  asked before the open now, as it is in the snapshot directory since the same defect was fixed
  there: only a regular file is read, and anything else under that name is refused by kind rather
  than treated as no config at all. Through the link, deliberately, where the snapshot reader
  looks at the link itself: a config kept in a dotfiles repository and symlinked into place is a
  setup this file honours, and a link to a pipe still freezes nothing.
- **A dashboard link tapped in another app opens the dashboard.** Chrome labels a navigation that
  starts in a chat app or on another site `Sec-Fetch-Site: cross-site`, and the cross-site guard
  refused it — so the same URL rendered `tarmac serves same-origin requests only` when tapped and
  the page when retyped in the address bar, which reads as randomly broken. A top-level GET
  navigation to one of the pages is exempt now: the user is going to the page, not being used by
  one. Everything the guard was written for stands — a frame, a `fetch`, a cross-site form and a
  navigation aimed at the JSON endpoints included — so no page can still make this port spawn
  `claude agents --json` behind your back.
- **A stray mark in a name no longer pushes its row out of line.** A combining mark, a variation
  selector or a skin tone that reached the renderer with nothing in front of it was measured as
  if it had a character to modify: one column for the mark, two for the other two, U+FE0F being
  read as a request about a character that is not there. A terminal draws none of them, so the
  cell claimed up to two columns more than it painted and got that much less padding than its
  column needed. A glyph that is nothing but what rides on a neighbour counts zero now, and the
  selector still means two columns wherever it has a base whose presentation it can select.

## [0.10.0] - 2026-09-06

### Changed

- **The dashboard is a page rather than a document.** There was one surface: white, with
  everything on it — berth, card, chart, table, banner — drawn as the same hairline on that same
  white, so a card inside a berth was two identical borders nested and nothing was ever ON
  anything. There are two planes now. The page has a floor and a width, and the panels stand on
  it: the table gets the panel it never had, the header becomes one, cards stand in their berths
  with a 4% wash of their own state, and in dark a lit top edge does what a border cannot. The
  wordmark and every VALUE — and only the values, never a project, a session, a model or a label
  — are set in the face the numbers deserve. The tabs are a segmented control, the dial is a dial
  (6rem, a heavier stroke, its number half again as large), the warning banners give up the full
  amber frame for an accent down their left edge, and the replay banner keeps both and takes the
  deeper shadow: it is the one claim on this page that could be a lie. Play is the only filled
  button on the dashboard, its track fills as the day walks, and the paint that says a replay is
  running swapped ends to stay visible in a screenshot. The charts keep their eight hues and stop
  being washed out: how faint a set-aside line goes is a token now, so light and dark can differ,
  and the canvas paints its axis haloes in the panel it is drawn on rather than in the floor.
- **The context of a background agent is visible.** A session carried a 96px dial; an agent
  carried `ctx 52%` at 12px of grey, in the middle of `· Fable 5 · max`. The same quantity, and
  only one of them was on screen. The strip now draws it in the bar the table's Context column
  already speaks — track, fill, and no colour from a state or a threshold — with the number
  beside it and the word that says which quantity the bar is about. Not a small dial: an arc
  that size cannot be read, and an agent is not a session drawn smaller. It is on the phone too,
  which is where it was reported missing.
- **Nothing hangs at the top of its cell any more.** Behind the scrubber a session card sat at
  the top of a box a third taller than itself — 67px of white under its last line, which inside
  a border reads as a render that failed. Cards centre in their cell like the agent strips
  already did, and the row floor rises with the dial so a scrub still moves nothing. In a berth,
  cards stop being stretched to a shared height and take their own: the dials stay level, which
  is the line a row is read along, and the shorter caption stops carrying 18px of hole.
- **The header fits a phone, and the footnotes fold.** At 390px five rows of chrome stood above
  the first session; three do now, declared rather than left to the wrap — the name and the tabs,
  the account, the age of the reading. Not two: the account's own row is 255px and the age is 92
  against 346 of usable width, and the reset countdowns are the only words on the page that
  appear nowhere else. The two footnotes under the fleet were four and nine lines of prose at the
  foot of a page nobody scrolled there for; each prints its fact and folds what follows from it
  behind a native disclosure. Every word is still on the page, the fact is still what
  `aria-describedby` hands to a reader who meets `! 3h ago` before its legend, and the fold is a
  thumb-sized target like the six controls beside it.
- **A replay holds still.** Dragging the handle used to redraw the whole page at every step: the
  banner naming the minute was inserted into the flow on the first touch and taken back out on
  the way to live, so the page dropped a line going in and rose one coming out — and behind it
  the flat grid gave each row the height of whatever was in it, with half-height agent strips
  among full-height dials, so a session appearing between two minutes moved every node under it.
  The banner has a place kept for it now: live, the same box says `● live` in the page's grey,
  and entering a replay swaps a line rather than adding one. That line is served up and never
  raised or lowered by the script, so a serve too young to have taken a reading — every serve,
  for its first minute — does not answer the page with an empty record and take a painted line
  back off it. Every node behind the scrubber gets a cell of one size, an agent included: it
  keeps the shape that is honest, its text and no dial it could never fill, and gives up only
  the height. The floor of a row is the tallest card the record can produce, and captions are
  clamped to two lines to keep it so — a waiting reason is free text with no length limit, and
  one free to wrap is a card free to take its row and every row under it.
  What still moves, measured on the demo: the account's gauges leave the header on replay and
  are drawn again above the replayed fleet, which inserts their row — 22px on a laptop, and on a
  phone a wrapped header row as well. Their place is argued where they are rendered (a past
  reading may not stand above the banner that dates it) and was left alone. On a phone the
  banner also wraps to three lines where the live line takes one, another 53px. And a scrub that
  takes the grid from one row to two pushes what is under it, which is what a grid does.
- **The scrubber and its buttons are drawn by the page.** The one control this view is spent
  touching was whatever the browser had: a fat grey groove on one engine, a blue pill on
  another. Both engines now get the same thin rail and the same standing thumb, the focus ring
  `appearance:none` takes away is given back to the handle and to both buttons, and Play carries
  what it is doing in an attribute as well as in its word — a stopped replay no longer
  screenshots as a running one.
- **The line under the handle is a line, not a paragraph.** It was three of technical prose
  under the hand of whoever is dragging — one on a laptop now, two on a phone. What it says is
  what this record covers, how many readings are in it,
  and the two words that qualify them: `undated, ungrouped`. Their paragraph — and the clause
  saying the range ends where this page last asked for the record rather than at this minute —
  is the title of that line and a span a screen reader reaches. The words stay on screen because
  the reader this matters to is on a phone, which has no hover and no keyboard; an ungrouped map
  that says nothing about being ungrouped reads as a rendering that broke.
- **`serve --demo` invents thirty days of journal instead of seven, and gives them a shape.** The
  two long ranges drew the same seven columns as each other on the one serve built to show the
  page full. Daily cost now varies the way a fleet's does — quiet weekends, ordinary weekdays, and
  a day something big shipped — and it is still a function of the day and nothing else, so two
  reads of one demo are the same answer and a capture can be re-taken. The two calendar days the
  ring reaches into are left unscaled, so the journal and the record behind the scrubber never
  price a minute they both hold differently. The invented seven-day window rolls once a week
  rather than climbing for a month.
- **`/api/history?range=` carries `from` and `to`**, the window the reader charged its records
  against. Every day of the range is in it, including the ones nothing was written in, which is
  what the charts need to draw the range that was asked for.
- **`health.covered`, `health.unfilable` and `health.drift` are counted over the sessions a
  status line could write for.** `tarmac list --json` and `/api/fleet` carry a new
  `health.chainable` beside them, the size of that population, and it is the denominator the
  coverage line prints. `health.sessions` is unchanged and still counts every entry on the fleet,
  agents included, which is what the summary line reports. On a fleet of terminals the two are
  equal and nothing moves. And when the printed denominator is smaller than the fleet, both
  coverage lines say who they left out — `(2 agent(s) draw no frame)` — so the banner and the
  rows under it cannot disagree on how many are missing.

### Fixed

- **The 7d and 30d charts are drawn over the days they asked for, not the days on disk.** A serve
  whose journal was younger than the range drew one column alone in the middle of an empty plot,
  and the identical picture at both ranges. Every day of the range has a slot now, a day nothing
  was written in draws nothing in its own place, the axis names each day at 7d and each fifth date
  at 30d, and the stretch in front of a young journal says once, quietly, `no readings before
  <date>` — the oldest trace in the window, which is all this can see. The bar cap goes from 24px
  to 48px, so seven daily bars fill the panel rather than leaving a third of it empty, and the
  per-column total is dropped at 30d where thirty of them are noise — a tap still prices any
  column. Nothing the window feeds is unbounded any more: the grids are capped, the axis is drawn
  over what the grid covers rather than over what the window claims, and the tick walk has a
  ceiling — a window off the wire used to come back as tens of thousands of labels a frame.
- **The quota chart no longer paints the end of a range nobody read to.** With the axis running to
  the close of the window, the end dot sat against the right edge and the last five-hour bar ran
  there too: on a week a serve was up for one day of, thirteen unmeasured hours drawn at the
  height of a peak reached that morning. The dot sits on the curve's own last point and the last
  window closes with the record, which is the rule this chart already kept for a turnover it
  slept through.
- **A background agent no longer sends you to run `tarmac install`.** An agent session has no TUI
  and never draws a frame, so no status line can ever file a snapshot for it. Counted among the
  blind, one agent beside one chained terminal was enough to raise `statusline chained on 1/2
  sessions, run tarmac install and give them one TUI frame`: remediation that is already done and
  cannot succeed for the entry that raised it. The map made this call a while ago and refuses to
  print those words on an agent strip. The fleet-wide line in `tarmac list` and on the dashboard
  now counts the same way. Which entries are agents is read off `kind`, and if nothing on the
  fleet calls itself `interactive` the word moved rather than every terminal going background, so
  every entry counts again. The rows are untouched: an agent is still on the table, still on the
  map, and still shows whatever its snapshot published if one exists.
- **The generated statusline wrapper parses under zsh.** With no statusline to chain, the wrapper
  prints the model name, and it did so with `printf '%s\n' "${rest%%'"'*}"`. That is a quoted
  pattern inside a quoted expansion, and zsh reads the inner quote as an ordinary character: it
  reaches the end of the file with a `"` still open, refuses the whole script, and every frame
  gets a parse error instead of a status line. No POSIX sh does that, and no distribution ships
  zsh as `/bin/sh`. Linking it there is one command though, and a wrapper that does not parse is a
  status line that never prints and a snapshot that is never written, so nothing in tarmac reads
  anything for that session. The cut lands in a variable of its own now, and the variable is
  quoted where it is printed. Dropping the outer quotes parses too and is the wrong fix: unquoted,
  the shell splits `Fable 5` into two arguments and prints it on two lines, and a `*` in a display
  name is expanded against the working directory. zsh is in the portability matrix now, so the
  real script is run under it the way it is run under dash, ksh, bash and busybox.

- **A snapshot directory that has gone read-only stays silent under zsh too.** A redirection the
  shell cannot perform is reported by the shell itself, not by `printf`, so the `2>/dev/null` has
  to be in force before the failing open is attempted. On the simple command that held for every
  POSIX sh here and not for zsh, which printed `permission denied` on the terminal drawing the
  status line, once per frame. The redirection sits on a group around the write now, and the group
  is entered before the write inside it is attempted. Exit code and display are unchanged.

## [0.9.0] - 2026-09-06

### Added

- **`tarmac serve --demo`, so the first run is not an empty screen.** One session and no record
  yet renders as a one-row table over three charts with nothing in them, which is the first
  thing most people ever see of this tool. `--demo` serves an invented fleet instead — eight
  sessions across five projects, with a day of history behind them and a week of journal under
  that — so the map, the replay and every range of the curves are worth looking at from the
  first second. The week is that same invented day again, played through the same code the live
  record is, so the newest journal day and the record behind the scrubber are the same readings
  minute for minute; it is answered through the seam a real journal is answered through, so
  there is no second rendering path, and `30d` shows the seven days there are rather than
  inventing the rest, and the page says the days under those two pills were invented rather than
  counting them off a disk it never opened. It reads no fleet and writes nothing: no `claude` spawned, no snapshot
  directory opened, no temp file swept, and no journal file whatever `--history-days` says,
  which it reports rather than dropping in silence. Its
  own settings are still resolved, so a port or a trusted host set in a config file applies. It
  runs no sampler either, so the day and the week it starts with are the ones it keeps. A `demo data` badge
  sits beside the title on every
  view, and the terminal says the same under the URL, so a screenshot of it cannot pass for a
  real fleet by accident. The invented fleet feeds the same structures the two real sources are
  parsed into, so there is no second parsing path to keep in step with the first. `serve`
  without the flag is unchanged.

- **The history view says what its empty charts are waiting for.** A serve that started a minute
  ago has nothing in its ring, and all three charts said so with "no readings in this range"
  painted onto a canvas: a true verdict, in ink nobody can select or hear read out, about a page
  that has done nothing wrong. Where the curves will be, the view now says what is coming and
  how long it takes. One reading a minute, so the context lines start within a minute or two and
  the cost bars fill an hour at a time, with `serve --demo` named there for anyone who would
  rather not wait. Text only, read off the record the view already has. It goes when the record
  holds a number, which is the same question the charts ask, rather than when the ring holds a
  sample: a serve running before `install`, or with no session open, records a sample a minute
  carrying nothing, and counting those would have put the page back to explaining nothing sixty
  seconds in. The ring only, never over a failed read, and never where the journal is off: an
  empty `30d` still reads as a journal that was not running rather than as a minute of patience,
  a serve that has stopped answering is not something to wait for, and a serve with no journal
  is already being told so by the box above.

### Fixed

- **A named pipe in the snapshot directory no longer freezes every surface.** The snapshot reader
  opened every `*.json` it listed without asking what wears the name, and `readFileSync` on a FIFO
  waits for a writer that need never come — so one pipe there stopped `tarmac list`, `/`, `/live`,
  `/map`, `/history`, `/api/fleet` and the sampler alike, this being the loop under all of them.
  The kind is asked before the open now, as the journal reader has asked it since the same defect
  was fixed on the colder path: only a regular file is read, and a directory, a link or a pipe
  wearing a snapshot's name is stepped over and counted, on its own line rather than among the
  unreadable payloads — a pipe somebody left in a directory is not a schema that moved, and
  "check for a newer tarmac" is advice for the other one. A dangling symlink, which used to be
  skipped in the silence a deleted snapshot is skipped in, is one of those names now: a state
  that lasts is not a race that passes. The check before the open is a race and stays one, and
  the cost of losing it is bounded at one blocked read on a directory somebody is racing.

- **A first run raises one empty-state box, not two.** With no `history.days` set and a ring a
  minute old, the history view said "History is off." and "Nothing to draw yet." at once: two
  blocks on one screen, on exactly the fresh install the second of them was written for. The
  first wins wherever it applies, because it names a cause and the key that turns the journal on.
  Which leaves the second for the serve whose journal is on and still young, and no longer for
  the default one, where the sentence about the missing journal says the useful half already.
- **A named pipe in the journal directory no longer hangs the range read.** `fs.readFile` on a
  FIFO waits for someone to write to the other end, and the journal directory belongs to whoever
  owns the machine — so a FIFO wearing a day file's name stopped the range read dead, and with it
  the `/api/history?range=` request waiting on that read and every request that joined it inside
  the cached minute. The page fetching it sets no timeout of its own, so the charts sat on a
  spinner with nothing to report. Two changes, and each stands without the other. A day file's
  kind is now asked before it is opened, and only a regular file is read: anything else, a link
  included, is counted in `coverage.skipped` and stepped over, so the rest of the range is served
  as usual. And the request itself has a deadline of thirty seconds, past which it answers `504`
  naming the directory nothing came back from, rather than waiting. A read that outlived its
  request is abandoned, never restarted — nothing can cancel a blocked open — so a directory that
  has stopped answering costs one read, and the answer is served to whoever is asking if it
  lands. The READER is what this fixes. A FIFO wearing today's name still stops the writer, since
  `appendFileSync` blocks on one too and that block is synchronous, which no deadline can fire
  through.

- **`--yes=false` no longer means yes.** Every boolean flag accepted an `=value` suffix and threw
  the value away, so `tarmac install --yes=false` ran as `--yes` and skipped the typed
  confirmation, and `tarmac serve --demo=false` served the demo. A boolean handed a value is now
  refused by name — `tarmac: --yes takes no value` — in the same family as the unknown-option
  refusal. Reading `=false` as false was the other option and is not what happens: a parser this
  strict about a typo does not guess at truthiness. The flag on its own is unchanged.

- **An empty session id is absent, not a name.** An entry from `claude agents --json` carrying
  `sessionId: ""` passed the type check that reads it, and the empty string travelled on as an
  id — through the fleet and into the journal as `sid: ""` — while discovery health had already
  counted the same entry as one that carries no session id. It reads `null` at the parser now,
  and the same nameless entry is no longer counted twice — as carrying no id, and again on the
  fleet banner as one that would never be filed.

## [0.8.1] — 2026-08-30

### Changed

- Author and copyright holder now read `adrrr` in `package.json` and `LICENSE`, the account
  that publishes this package. No code change, same `dist/`.

## [0.8.0] — 2026-08-29

### Added

- **The curves.** A third view on `/history`, beside the table and the map, drawing what moved
  rather than what is: context per session, cost per project, and the account's two windows, over
  24h out of the ring or 7 and 30 days out of the journal. One fetch per range and `<canvas>`
  after that, no library and no runtime dependency. A context line is per session and breaks where
  the session did, so a recycle at three in the morning reads as a break and never as a cliff; a
  minute nobody read is a hole rather than a fall to zero, and stays one through the decimation
  the plot needs, which keeps the highest reading in each pixel and leaves a pixel holding a
  missing minute missing. Lines that gained fifteen points or more over the last three hours are
  drawn full and labelled and the rest of the fleet stays behind them, climbing being measured
  against the oldest reading in that window rather than the one at its edge, so a session that
  started after breakfast is not hidden by its own age. Over a week or a month it is one band per
  project instead, on the hour maxima, and a project the range has no context for gets no band. Cost is stacked bars built in a fixed
  order, so a project keeps its colour and its place in the column from Monday to Sunday, with the
  legend ranked by what each one spent; at 24h the ring's running totals are differenced per
  session id, from each session's own first reading in the range, floored at zero and started
  again at every new id, so neither a pre-existing session nor the nightly recycle can draw a
  spike or a refund. Background agents are counted in the cost and left off the context, having no
  terminal to draw a statusline frame with. Quota is the seven-day line over the five-hour window,
  a sawtooth at 24h and a skyline of window highs beyond it, each bar its own window's high; a
  turnover the serve slept through is faint and marked `≈` rather than drawn as a firm line
  through a minute nobody measured, and the `≈` survives the month where the names are dropped.
  Percentages are floored, as the header's gauges are. No hover: a tap puts a cursor on a chart, every number on the card becomes that
  moment's, and `Back to now` undoes it; a tap on a legend key isolates its series, including a
  project whose basename is the empty string. An hour with no readings at all reads as `no
  reading` rather than as `$0.00`, and a project nothing ever published a cost for is a dash
  rather than a zero. Without
  `history.days` the two longer ranges are refused, the view says which key turns them on, and
  that sentence is rendered by the server so a browser with JavaScript off still gets it. One
  chart per screen on a phone, with the range bar pinned under the thumb and every control it
  adds carrying a 44px target; in the dark scheme the fills are drawn back to 55% and the lines
  are not.
- **One owner for the journal directory.** The retention is a property of that directory and the
  process applying it was whichever `serve` started last: a `serve --history-days 1` started to
  try the setting out swept twenty-nine days a thirty-day serve was keeping, in four seconds, and
  both of them then wrote a line a minute into the same files. The first journaling `serve` now
  takes a `.lock` in `history/`, writes its pid there and touches it on every tick, whether or not
  that tick could read the fleet. A second one keeps no journal at all: it names the pid holding
  the directory, writes nothing, sweeps nothing, and serves the dashboard as it always did.
  Ownership is re-read on every tick rather than assumed from startup, so a serve whose lock was
  reclaimed while it was quiet stops writing instead of appending into somebody else's journal and
  sweeping it with a retention nobody there set; a directory that was simply erased, which is how
  a journal is thrown away, is taken back rather than lost. A lock is reclaimed when its pid is no
  longer a process, or when nothing has touched it for five minutes, which is what tells a live
  owner from a pid the machine has since handed to a stranger; and it is released on the way out,
  Ctrl-C, `SIGTERM` and `SIGHUP` included, each of them re-raised so a supervisor still sees the
  signal it sent rather than an exit code standing in for it. (#133)

- **The journal, read back by range.** `GET /api/history?range=7d` and `?range=30d` read the day
  files `serve` writes and answer with them aggregated: one entry per local hour, carrying the
  highest context each session reached in it, the last cost measured for it and the state it was
  left in, plus the highest each plan window reached; one entry per day, carrying what each
  project spent on it; the readings where a plan window turned over; and what the range covered.
  A project's cost for a day is, per session id, the highest cost read that day less the lowest,
  which is the only figure a session recycled at three in the morning and a session left open
  across midnight both agree on, and which a cost that drops mid-day cannot turn negative. A line that will not parse, that parses into something which is
  not a reading, or that carries a clock outside the range asked for is counted and stepped over
  rather than failing the whole range: a volume that fills mid-record leaves half a line behind
  and the next minute glues itself on, and one torn line may not cost a reader the month. Inside
  a reading the same rule holds one level down, so a `rate_limits` the source did not shape as
  two windows costs that minute its two window figures and not the fleet written beside them.
  The route is unchanged without a `range`, and
  `range=24h` is the name of that: the ring, in memory, no file opened. An unknown range is
  refused and the refusal names the ones that work; a `serve` keeping no journal answers
  `{"enabled": false}` rather than an empty week, so a page can tell an off journal from a quiet
  fleet. Each range is read at most once a minute and shared between requests, so a page that
  polls does not put a month of files through the thread that samples the fleet. (#3, #134)

- **A fleet journal on disk, off unless you ask for it.** `serve` has always held 24 hours of
  readings in memory and lost them with the process, so the questions that are about movement
  rather than about now, whether a context is climbing fast enough to recycle a session tonight,
  what last week cost, which project burns the most, had nowhere to be asked. Set
  `history.days` and `serve` appends one JSON line a minute to
  `<state>/tarmac/history/YYYY-MM-DD.jsonl`, beside the snapshots in a directory nothing else
  writes to or sweeps. The line is the sample the in-memory record keeps, out of the same
  serialiser minus one field: session id, project basename, kind, state, context and cost, plus
  the account's rate limits. No session name, no working directory, and not the reason a waiting
  session gave, which is free text off `claude agents --json`: the ring may hold it in memory on
  loopback, a file that sits in a home directory for thirty days may not. The line is built by an
  allowlist naming each field, so a field added to the ring does not reach the disk until someone
  decides it should. It is bounded by the retention you set, applied at startup and once a local
  day, and by a hard cap of 256 MB that nothing configures: past it the journal stops rather
  than fills a disk, and says so. A write it could not make costs one line, is reported once
  rather than once a minute, and never brings down a serve that runs unattended for hours.
  The default does not move: with no key set, nothing of the fleet is written down, which is
  what the README promises everyone who never asked otherwise. `TARMAC_HISTORY_DAYS` and
  `--history-days N` set it too, on `serve` alone, since `list` samples nothing. (#3)

### Fixed

- **`--help` now says that it exists.** It is answerable on every command, and it appeared in no
  option list and on no synopsis line: the flag a reader reaches for before any other was, in the
  help's own account of itself, not a flag. The parity check between the help and the parser
  exempts the flags every command takes, on the stated grounds that the option list documents them
  once — and nothing held that claim, so the exemption hid exactly the defect the check exists to
  catch. It is asserted now. The same check could not see a short spelling at all, in either
  direction, which is why `-v` sat inside the exemption alongside it; it reads both spellings.
  (#113)

## [0.7.0] — 2026-08-27

### Added

- **`--version` (`-v`), on any command.** It is the first thing anyone types to find out what
  they are running, and it was `tarmac: unknown option: --version`, exit 1. It now prints the
  version and nothing else — bare, so a script can read it — and exits 0, before any command
  has begun: `tarmac install --version` answers rather than printing a plan and waiting for a
  typed word. The number is read from the `package.json` beside the CLI rather than written
  into the code, so what it reports is the build in hand — which is the whole question when
  `npx` may have served a cached one. (#110)

### Changed

- **The README, the manual and `PUBLISHING.md` were rewritten sentence by sentence.** The pages
  were accurate and slow to read: sentences carrying three clauses apiece, and dashes standing in
  for the punctuation that would have said what each clause was doing. No claim moved and no code
  fence changed a byte; what changed is how long it takes to reach the claim. The README is the
  npm page, so it is the half of this a reader of the registry ever sees. `PUBLISHING.md` lost
  its first-publish checklist along the way, which demanded the version be `0.1.0` and asserted
  that `package.json` carries no `repository`, `homepage` or `bugs` field, all three of which it
  has. `REPORT.md` went with it: a self-declared history of the repository naming twelve paths
  that no longer exist.

### Fixed

- **The page keeps one clock, and names it.** The summary line dated the fleet with an ISO
  instant in UTC while the replay banner, the line under the handle and the scrubber's
  `aria-valuetext` spelled their minute on the machine's clock. Nothing contradicted itself on
  screen — replay hides the live fragment — but the first surface carrying both, an export or a
  screenshot with the header in it, showed a fleet apparently living in two time zones. Every
  minute the replay prints is UTC now, "yesterday" counts UTC's midnight, and each of them says
  `UTC` where a reader meets it: an unlabelled one reads as the reader's own clock, which is the
  same lie facing the other way. (#40)
- **A long project name no longer cuts the session name in half on a phone.** The strip flexed
  the session onto the first line on a basis of 0, so a 40-character project left it 44.6px of
  column at 390px: the id broke across two lines, the state pill dropped alone underneath, and a
  strip nominally 63px tall stood at 105.7 — on exactly the fleets whose checkout names are
  long. Nothing overflowed and no promise was broken; what degraded was the triage density the
  strip exists for. The name's own width is the floor it wraps at now — beside the project where
  it fits on one line, under it whole where it does not — which is 84.7px measured in the same
  place. The trade, measured rather than assumed: a session name longer than one full line, the
  background-agent case, now keeps a line of its own at every width where it used to compress
  back beside the project. Names that fit on one line are unchanged. (#108)

## [0.6.0] — 2026-08-23

### Added

- **`serve --trust-host <host>`, for the reverse proxy the Host guard had no answer for.** A
  proxy — `tailscale serve`, caddy, nginx — forwards the `Host` the browser typed, and none of
  them present a loopback one, so a dashboard put on a phone that way was a 403 on every page
  and every API call, with nothing supported to do about it. The flag names a host to answer
  besides loopback, once per host, and the list can be set from `TARMAC_TRUST_HOST` or
  `"trustHosts"` in `config.json` like every other setting, flag beating environment beating
  file. `serve` prints the names it will answer to and whose decision that was, next to the
  port and the threshold. Opt-in and nothing else: with no host named the guard is what it was,
  down to the sentence it refuses with. A name is matched whole — no wildcard is accepted into
  the list and none is honoured against a request, and a name is never read as a prefix or a
  suffix, so trusting `example.ts.net` is never trusting `sub.example.ts.net` or
  `example.ts.net.somewhere-else.com`. The port is not part of the name on either side, since a
  proxy presents `:8443` on one setup and nothing at all on 443 and the port in a `Host` header
  is picked by whoever sends it; case is not part of it either. What the flag costs is in the
  manual next to the flag: anyone who can make a browser send that `Host` reads this fleet's
  working directories, session ids and costs, and tarmac cannot tell them from you.
  `Sec-Fetch-Site` is untouched — a trusted `Host` does not make a cross-site page
  same-origin. (#105)

- **The account's two plan windows are shown by `list` as well as by the page, and the readings
  behind them are counted.** The statusline payload carries `rate_limits.five_hour` and
  `rate_limits.seven_day`, the reader has always kept them and the page has drawn them; `tarmac
  list`, which is the whole product for anyone who never starts a `serve`, showed neither. It
  now prints one line under the fleet totals — `account  5h 17% resets in 2h 14m · 7d 42%
  resets in 3d 11h · as of 7m` — once for the fleet rather than once per row, because a rate
  limit belongs to the account every session is spending from and a column of them would be the
  same two numbers repeated down the table. Dated the way the AS OF column dates a context
  reading, always and with the same `!` past the same threshold, since the percentage is exactly
  as old as the frame that wrote it while the countdown beside it is recomputed on every read. A
  fleet whose snapshots carry no rate limits reads `5h — no reading`, and a window whose shape
  moved `5h — schema drift`; neither is ever `0%`. The five-hour window leads both surfaces,
  being the one a reader can act on inside the day, and the seven-day one stands beside it at
  the same weight rather than behind a flag. (#4)

- **A number picked out of readings that disagree says so, on both surfaces.** The account
  arrives once per session, so a fleet holds as many readings as it has snapshots and exactly
  one of them is drawn: the freshest, which was the right rule and a silent one. Two conditions
  now decide whether the others were the same account, and neither is the percentage — a number
  that grew between two frames is the ordinary fleet. The first is the reset: `resets_at` is
  where a window ends, so readings naming the same one are a single allowance seen at several
  moments. The second is that both windows are still OPEN at the moment the fleet was read: a
  session that idles keeps the frame it last drew and the five-hour window rolls over four or
  five times a day, so an overnight snapshot names a window that ended hours ago — one reading
  being old, which its age and its `!` already say, and without this rule any fleet with a
  session idle longer than the current window would carry the warning permanently. What is left
  is what nothing else on either surface can say: `the 5h window is read differently by 1 of 2
  readings — the freshest is shown`. Whether two windows open at once means two accounts signed
  in or something stranger is published nowhere tarmac reads, so it is counted and never
  diagnosed. (#4)

- **The account shown is the freshest reading that measured something, and ties no longer
  depend on what printed first.** A session that has just started is guaranteed to be the
  youngest snapshot on the machine, and it is the one likeliest to carry `used_percentage: null`
  — the documented "no turn yet" shape. Freshest alone let it win and blank an account three
  other sessions were reporting, `— no reading` said of a fleet that had one; the reading is now
  the youngest that read a number, falling back to the youngest of all so that a fleet which
  really measured nothing still says so. Two readings of the same age are settled on the session
  id, the rule `preferred()` already applies to two snapshot files of one mtime: `rows` is sorted
  on a key that is not total, so equal-aged readings kept whatever order `claude agents --json`
  emitted them in, and both the number drawn and the count printed beside it moved with it. And
  the denominator counts readings that MEASURED the account: `{}`, `[]` and a pair of nulls said
  nothing, and counting them turned a coin flip into a reassuring "1 of 4". (#4)

### Changed

- **The offline banner waits for a second consecutive missed poll, and every control carries a
  44px target on a touchscreen.** From a UX audit of the dashboard read on a phone. The banner
  frames the table off and says the fleet cannot be read, which is the wrong thing to shout
  when a radio drops one request for a tunnel or a handover between cells and the next lands
  five seconds later; it now needs two misses in a row, and the age in the header keeps
  counting meanwhile, so nothing on the page claims to be fresher than it is. In a row means in
  a row in TIME: a hidden tab asks for nothing, so a count cleared only by a successful poll
  would keep a miss from before a phone was locked and spend it on the wake-up poll, which is
  the likeliest miss of the session. A miss further back than a few poll intervals starts the
  count again. A stalled request
  is the exception and still speaks at once: twenty seconds of silence from a connection the
  server accepted is not a dropped packet, and a miss after that keeps the banner up rather
  than taking it back down. The rule is the page's at every width, not the phone's. Alongside
  it, the tabs, `Play` and the way back out of a replay grow an invisible tappable box of at
  least 44px wherever `pointer: coarse` matches, computed per control rather than copied — one
  inset for all three left the way out of a replay at 41px, and the arithmetic that chose them
  was wrong by the border until the pseudo-elements were measured in a browser: an overlay's
  containing block is its ancestor's padding box, so all four targets were laid out at 43.2px
  while the sum read 45.2. The overlay is drawn nowhere, so nothing it covers moves; on the table
  that holds for the whole page, measured rather than asserted — at 1280px all 81 boxes come out
  at the position and size they had before, to two decimals, and the only difference is one node
  that was not there, a span around the ISO stamp wrapped round text already drawn in that exact
  place. `/map` is where something does move, and it is meant: `REPLAY` is written above the
  scrubber at EVERY width, not only on a phone, so a desktop replay bar goes from 47.8px to
  74.1px. A control nobody could name was the defect being fixed, and naming it for a finger and
  not for a mouse would have been two different pages.

- **On a phone a session is a two-line strip, not a card of eight labelled lines.** Same audit.
  A card was 234px, so two and a half sessions filled a phone and "is anything waiting on me"
  cost four screens of scrolling — on the surface whose whole point is being read from a pocket.
  Under 46rem the row now folds into the line the map has always printed under a docked agent:
  who and in what state, then `ctx 65% · Opus 5 · medium · $20.79 · up 15h`, about 63px a
  session. Nothing is dropped. The labels that go are the ones whose values wear their own name,
  a `$`, a `%`, a model, a state that is a word; the two that do not get one back in the strip's
  own words. Nothing is reordered either — the columns are placed in the order `renderRow`
  emits them, and the one `order` that is not a column is the zero-height break that keeps the
  numbers on a line of their own. CSS and nothing else: every `data-label` is still on the cell,
  the markup a desktop reads is untouched, and so is every JSON surface. What the fold costs is
  in the manual beside it: at this width the column names are off the screen and no pseudo-element
  hides them for a screen reader — both ways of doing that were measured against a browser's
  accessibility tree and neither reads in the right place — so a phone reads the strip as
  `beacon, beacon-8c, waiting · permission prompt, ctx 65%, Opus 5, medium, $20.79, up 15h`,
  named for five values of eight. A background session's
  name is its prompt, so it wraps rather than being cut, and it stays beside the project in the
  page's grey rather than becoming the strip's title.

- **The scrubber has a name, and on a phone it stays under the thumb.** A button reading `Play`
  and a slider at the foot of a map, with nothing saying what they move, is a control nobody
  touches; it now carries a visible `REPLAY` above it. The word says what the pair is and never
  how much of the day it holds — a serve ten minutes old has seen ten minutes, and the sentence under the
  handle is what states the range. Under 46rem, while a replay is running, the scrubber pins to
  the bottom of the viewport: the map is several screens tall on a phone, so dragging the
  handle at its foot meant scrubbing blind and scrolling up to see what changed. The sentence
  under it is pinned with it rather than folded away — two of the three things it says are
  properties of the record and not of its range, and one of them is that the past is drawn
  ungrouped, which a phone replaying is exactly the moment to be told. The summary line drops
  its ISO
  timestamp at the same width, which the header already says in words as `updated 3s ago`; the
  stamp stays in the markup, so a wide window and anything reading the HTML keep the exact
  second.

- **The wait guard now reads the two shapes it was written to catch and did not.** `#84` moved
  twenty-two hand-typed deadlines onto one derived constant, but the guard it left behind polices
  `fetch` lines and a shadowed `NET_DEADLINE_MS` only, so the very forms two of those defects
  arrived in walked past it: a deadline-shaped parameter default (`timeoutMs = 4000`, the pre-fix
  shape of `rawGet` and `historyUntil`) and a positional budget handed to a shared helper
  (`waitForOutput(child, /marker/, 20_000)`). Both are the recurrence path, because both are how
  the next helper gets written. `test/scan-waits.ts` reads a default by its NAME, since an age a
  test hands its own fixture is data and not a bound, and reads a positional number inside the argument
  list it belongs to, counting brackets rather than matching them: `assert.equal(await rawGet(port,
  host), 403)` closes the call before a number that is the assertion's, and reporting those five
  call sites would have been a rule people turn off. `test/sweep.ts`'s `waitFor` joins the rule its
  own docstring was citing, and `test/sweep-perf.test.ts` drops the 60_000 it typed to get past the
  10s default. One exemption, file-deep and asserted from both sides: the file where a deadline is
  the subject rather than the tool may still hand a wait a number, because that is what proving one
  fires looks like. (#85)

- **The suite's fallback deadline is held to the magnitude its design rests on.** `#84` argued
  that a fallback longer than the runner's own timeout is the hang wearing a green disguise, taken
  whenever the flag cannot be read and then never firing first, but nothing asserted
  it: `NO_RUNNER_DEADLINE_MS` mutated to `200_000`, longer than `npm test`'s own 120s, survived the
  whole suite on an `isFinite && > 0`. It is now measured against the `--test-timeout` in
  `package.json`'s test script, which is where that number actually lives. Beside it, the absurd
  input the halving reaches: `--test-timeout=1` floored to `0`, and a zero is not a short deadline
  but two different absences: `AbortSignal.timeout(0)` aborts a request before it is sent, and
  `timeout: 0` on `http.request` means no timeout at all, leaving `rawGet` waiting forever on the
  silent server it is tested against. The halving now floors to one millisecond. (#86)

- **The disclaimer above says which sections it disclaims.** Issue references from `0.3.0` on
  resolve in this repository's tracker, and the note dismissed all of them as history the tracker
  does not carry: a reader following it would drop `#47`, `#52`, `#59`, `#69`–`#71` and everything since as
  unresolvable. The clause is still true of `0.2.0` and below, where the changelog's `#20` is
  the snapshots path and this repository's is the uninstall plan, so it is bounded rather than
  deleted. (#75)

- **A published CHANGELOG section can no longer be rewritten by a merge.** A release inserts its
  dated heading beneath `## [Unreleased]` rather than renaming it, so the `### Changed` block
  under it never moves. Its bullets simply come to belong to the new section. A branch cut
  before that commit appends its own entry after the very same `### Changed`, against context
  the release left untouched, and the 3-way merge therefore parks it inside the section that has
  just shipped: no conflict, nothing to review. The merged tree then claims a tarball already on
  the registry contains a change it does not. It happened twice in one morning, green both times,
  and hand review was the only thing that caught it.
  `test/changelog.test.ts` now reads every `vX.Y.Z` tag and requires the section in the working
  tree to be what `git show vX.Y.Z:CHANGELOG.md` says it was, heading and date included, naming the
  version and the likely cause when it is not. The tags are the only record of what a version
  actually said, so the guard is worth exactly what it can read, and it says so: no tags is a
  failure rather than a skip, and every dated section from 0.2.0, the release that tagging began
  at, must carry the tag that published it, so a checkout holding only some of them cannot check only
  some of the sections and call that success. CI fetches them with `fetch-depth: 0`, which is not
  interchangeable with `fetch-tags: true`: above depth zero that setting leaves git's tag
  auto-follow, which at depth 1 reaches the tag on the single commit fetched: nothing on an
  ordinary push, and the new tag on the push right after a release, the worse of the two failures
  because it is the quiet one. The three 0.1.x releases predate tagging and are named as the one
  thing nothing here can vouch for. (#81)

- **A second capture of one build is tagged behind a double dash.** `agents-<version>--<tag>.json`,
  where the manual said `-<tag>`: with one separator, a tag and a dotless prerelease are the same
  name, and the lazy rule that read `agents-2.1.226-rc.1.json` correctly read
  `agents-2.1.232-rc.json` as build `2.1.232` wearing a tag. A single dash now belongs to the
  version, and a name that keeps neither shape fails the suite with the naming rule rather than
  parsing into a build nobody captured. The one tagged fixture in the repo is renamed; no
  published Claude Code carries a prerelease today, so nothing else moves. (#50)

- **`tarmac list` keeps its columns inside a terminal.** Four of them carry a string the tool
  did not choose the length of: the project, the state (an unrecognised status word, or the
  free text a `waiting` session gives), the model and the effort. One long value in any of
  them pushed every row past 190 columns, wrapping the whole table on an 80-column terminal.
  Each of the four now has a cap, with an ellipsis marking where a value was cut, so the worst
  fleet a source can hand the renderer stays within 120 code points a row (display width is
  the wider question, see #80). The page is unchanged: it wraps in CSS and has never needed
  one. (#49)

### Fixed

- **A request the page gave up on is retired, not merely dropped.** The manual has always said
  an answer to a request already abandoned is discarded, and it was true only once a newer poll
  had started. Between the twenty-second stall being declared and the next poll going out, the
  dead request was still the current one: its answer, when it came, was swapped in and stamped
  `updated 0s ago` — a body read before the stall wearing the freshest label on the page, which
  is the confusion the empty-answer rule beside it exists to prevent. The generation moves when
  the page gives up, so the window is gone.

- **A long name no longer takes the phone's table sideways.** The manual promises that a name
  with no length limit costs a width and never a scroll bar, and the narrow layout had never
  held it: laid out at 320, 360, 390 and 430px against a fleet whose project name was 51
  characters, the document came out 830px wide at every one of them — a table you scroll
  sideways to read the left edge of, on the surface that exists to be read from a pocket. Both
  values that can arrive as one unbroken token, a project (a directory's basename) and a
  background session's name (a prompt), now break where they have to, and the waiting reason
  inside the state pill wraps rather than holding one unbreakable line. Measured in a browser
  rather than read off the stylesheet, which is how it was missed: nothing in the sheet looked
  wrong.

- **The suite's deadlines are the runner's, not a number typed next to each wait.** Every wait
  under `test/` on a socket or on a child's output carried one of its own: 4000ms written out
  at nineteen `fetch` calls, on `rawGet`'s socket deadline and on a poll budget, 20s on the
  helper both serve harnesses block on and once more longhand in `cli-list`. With four suites
  running at once, both requests in `cli-config.test.ts` aborted on a server that was answering
  them: a loopback request took more than four seconds because the machine was busy, on
  ephemeral ports that could not collide, so a laptop on battery or a CI runner with noisy
  neighbours turned a correct suite red at random. They share one deadline now, half of
  whatever `--test-timeout` the run is under, 60s beneath `npm test`'s 120s, read in both
  spellings node uses, because on node 22 the spaced one is all that ever reaches
  a test file, and a fallback longer than the runner's own timeout would be the inversion of
  the whole point. Half, so the request loses the race and the failure names the URL instead of
  shrugging `test timed out after 120000ms`. A file run on its own gets a finite fallback: node
  gives it no per-test timeout at all, and neither does `--test-timeout=0`. Dropping the
  deadlines and leaning on the runner was the tempting reading of the report and it is the
  wrong one. A test the runner times out is marked failed, but the socket left pending keeps
  the file's process alive, and a file whose test timed out at 3s was measured still running
  half a minute later, waiting to be killed from outside. The static guard that keeps every
  `fetch` in the suite bounded now insists on the shared constant rather than on any literal,
  and refuses a local redeclaration of its name, since copying the neighbouring call is how all
  nineteen came to be written. The seventeen requests in `server.test.ts` were never seen to
  fail; they move because one rule the suite can check beats seventeen numbers that agree by
  coincidence. The cost, named: a route that hangs now takes 60s to report where 4000ms used to
  do it, and only ever on a run that is already failing. (#73)

## [0.5.0] — 2026-08-18

### Changed

- **The map groups its nodes by working directory.** One frame — a berth — per directory,
  labelled with its project, the sessions of that directory as cards inside it and the agents
  docked underneath as strips. It replaces a flat grid in which an agent was merely placed next
  to a session and had to name its own directory to be checked, on a page where the grid wraps
  wherever the viewport says. What the frame claims is exactly one thing: these nodes were read
  in the same directory. **It is not a parentage** — `claude agents --json` publishes nothing
  that ties an agent to whoever dispatched it, so no label, no position and no line inside a
  berth says one node asked for another, and a berth holding two sessions and two agents makes
  no claim about which of the four asked for which. An agent whose directory matches no session
  gets a berth of its own instead of being filed last; a node whose directory the source did
  not publish gets one labelled `no directory`, because two directories nobody could read are
  not the same directory. The berths come in the fleet's own order, each taken at its first
  node, so a session halted on a human still lifts itself — and now its frame — to the front.
  Inside a berth a card is headed by its session name, the project having moved to the label
  above it. The grouping is keyed on the directory and never on the label, because two
  checkouts of `atlas` answer to one word — which is also why replays stay flat: the record
  keeps a project name and never the directory it was read in, and it is not being widened
  until a frame could be earned. The line under the scrubber says so, where a reader reaching
  for the handle is looking. (#58)

- **A background agent is drawn as a strip on the map, not as a small dial.** It was a card at
  three quarters scale, which meant a context ring on a session that has no terminal to draw a
  statusline frame with — a gauge that can never fill, captioned "not chained", the words of a
  fault someone could go and fix. The strip carries what the source really publishes about an
  agent: its state, the kind it calls itself, and the prompt it was named after,
  with the state in the same glyph and a three-pixel accent down its left edge. Nothing is
  claimed where the source published nothing — not a percentage, not a dash. What it did
  publish is printed inline and labelled, `ctx 41% · Fable 5 · max`, dated when the reading is
  stale: the three come out of one snapshot, and a strip has neither a ring nor a column header
  to say which quantity its number is. Replays draw them the same way. (#58)

- **The two configuration tables agree about where the snapshots are read from.** The README's
  named the path frozen into the installed wrapper, the manual's named the XDG default; each is
  true in one case, and read side by side they contradict each other. Both cells now carry the
  split the resolver actually makes — the wrapper's own path when there is an install to ask
  it, the XDG state directory when there is not. (#69)

- **The listening sentence says what `serve` turns away.** "Any request a browser does not mark
  same-origin" was a notch wider than the check: a request marked `none`, and one carrying no
  `Sec-Fetch-Site` header at all, are both served — which is what makes a local `curl` work.
  The README and the manual now name what is refused, a request a browser marks as coming from
  another origin, and the manual names the header and the carve-out. (#70)

- **The manual's install walkthrough shows the line you answer.** The block ended at
  `undo tarmac uninstall` and stopped one line short of the prompt that follows it, which is
  the step the whole section is about. (#71)

## [0.4.1] — 2026-08-18

### Added

- **The statusline payload of Claude Code 2.1.232 is captured**, so the shape-check footnote
  goes quiet on the build most fleets are running. The `agents` half of the pair has been
  frozen since #44; this is the other half, and every field name tarmac reads off a payload is
  now one it has been seen carrying on 2.1.232. (#53)

### Changed

- **The session blocked on you is read first, and pulses in its own colour.** 0.4.0 gave
  `waiting` a glyph, a hue and a caption, and left two places treating it as something else.
  The sort ranked it by how busy it is, the question that put it in the `unknown` bucket —
  one rank under a fleet that is mostly busy, which on the map is under the fold, on the one
  row that has STOPPED and will not start again until someone answers it. It leads now:
  busy, unknown and idle are the fleet reporting on itself, and a fleet holds one or two
  waiting sessions at a time, so what it displaces moves down a row. The halo — the pulse
  that means a reading just landed — stroked the busy hue under a lone idle override, which
  was already the admission that its colour was never a pure freshness token, and it was
  never extended: an unrecognised status pulsed green, and since 0.4.0 a waiting session did
  too, in the hue of the one thing it is certainly not doing. Its PRESENCE is the freshness
  signal; its colour now follows the node, off the same four states as the glyph under the
  name, and the suite compares the two palettes rather than listing the hues twice. (#47)

- **The two amber banners that never left the dashboard are footnotes now.** A normal fleet
  carried both at all times. The first counted readings past the freshness threshold — but a
  statusline is only written when a terminal draws a frame, so a fleet that mostly idles has
  most of its readings past it at any hour: the steady state, restated on every poll. The
  second named Claude Code versions no fixture covers — true, and a maintainer's job, up on
  every user's page until a release ships the capture. A box that is always there is not a
  warning, it is wallpaper, and wallpaper is what teaches a reader to skip the boxes that do
  need them. **The freshness banner now appears for one shape only**: not one reading anywhere
  is fresh, AND at least one of the cold ones belongs to a session that is busy right now. A
  busy session redraws its status line, so a fleet where nothing has been written while
  something is plainly working is the writer stopped — an uninstalled wrapper, an unwritable
  snapshot directory — where an idle fleet past the threshold is just the night. One fresh
  reading anywhere ends it, and so does a fleet with nobody busy, and so does a reading the
  filesystem dates in the future: its age cannot be computed, and a file that may have been
  written a second ago is not evidence that nothing was. **The dating is unchanged,
  and is what carries this now**: the thin amber arc, the `! 3h ago` beside the value, the `!`
  in the AS OF column — every reading still says its own age, one by one, which is the surface
  the banner was talking over. The threshold that put those marks there is named in the
  footnote, because a `!` you cannot argue with is worse than no `!` — and it stands down on
  the one screen where the banner already names it, rather than following the alarm with its
  own excuse. Both views point at the footnote with `aria-describedby`, so a reader going
  through the markup is not left meeting `! 3h ago` on every row before anything says what
  threshold put it there. The shape-check keeps
  every word it had, at a footnote's weight, under the fleet rather than over it. Amber is
  left to what needs the reader: a refresh that is failing, a schema that moved, a column that
  is hiding something. `tarmac list` is untouched — a one-shot dump has no top of the page to
  occupy, and its `!` line is the legend for the marks in the column. (#53)

- **The README shows the thing.** Three badges and then prose: the map, the scrubber and the
  gauges could not be seen without installing, which is the wrong bet for a tool whose whole
  output is a screen. Under the badges is a GIF of the map replaying a day — the handle
  dragged from one end of the record to the other, sessions coming and going, the five-hour
  window filling and rolling over — and the map section carries a screenshot with all four
  session states in it. Both follow the reader's colour scheme — the operating system's, which
  is not always the one their GitHub theme is set to — so a browser only ever fetches one of
  each. The quickstart moved above the long prose, the sections are ordered so the depth
  is below the first screen, and nothing was cut. Every capture is taken of an invented fleet
  (`scripts/demo-fleet.ts`) served through the real collector and the real renderer, because
  a screenshot of a real machine carries working directories, prompts and costs. (#52)

- **The README is the tour again, and the manual holds the depth.** #52 put the captures, the
  order and the anchors in place and cut nothing, so the sections were as long as they had
  always been: a page that had to be read to the end to be trusted, and was not being read to
  the end. The depth has moved rather than gone — the dashboard's front door, the install
  contract past the first confirmation, the command and option table, the map's per-node rules,
  the scrubber, the rate-limit gauges, the CI matrix and the Node versions are all in
  `docs/MANUAL.md`, each under a section that already existed or, for the three the manual did
  not have (`serve`'s listener, the commands, developing), under one that now does. What stays
  on the README is what a reader decides on: the pitch, the quickstart, the two surfaces tarmac
  reads and how each one degrades, the map with its two captures, the install ritual, the three
  settings, and "what it deliberately does not do" untouched. Every link points at the section
  that took the prose. 1714 words of README prose down to 997, no fact dropped on the way.
  (#59)

- **The README stops promising no history at all.** The ring (#35) and the scrubber (#36)
  shipped, and a running `serve` has held the day it has seen ever since. The bullet under
  "What it deliberately does not do" was half true — `tarmac list` is still a snapshot — and
  it now names the boundary that is actually kept: nothing on disk, and nothing outliving the
  serve that read it. (#48)

## [0.4.0] — 2026-08-17

### Added

- **The session that is blocked on you, drawn as such.** `claude agents --json` reports
  `status: "waiting"` with a `waitingFor` naming the answer it is halted on — a permission
  prompt, an input, a sandbox or worker request, an open dialog. Tarmac collapsed all of it
  into the amber "a word tarmac does not know", beside a banner saying so, over a fleet where
  nothing was wrong with the tool and something was wanted from the reader. It is a state of
  its own now: a fourth glyph and hue on the map, with the reason captioned under the session
  name; the reason beside the word in both tables, where `list` no longer prefixes it with the
  `?` that means "unrecognised"; and the field kept in the ring, so a replayed minute still
  says what that minute was blocked on. The boolean underneath is unchanged and deliberately
  so — "is this session working" has no honest answer here, and `false` would read as calm on
  the one session that needs you. The signal is as good as the surface and no better: a
  session that asked its question in prose still reports `idle`, and inferring more would mean
  reading a transcript. (#44)

- **The account's two rate-limit windows, drawn at the top of the page.** The five-hour and
  seven-day allowances the statusline payload has been carrying all along — used percentage, and
  the reset spelled as the time left rather than as an epoch. They are page-level because that is
  what a rate limit is: one account, which every session below is spending from. The number is
  authoritative and the bar is a glance, the same bargain the context column makes. The countdown
  is recomputed from the moment the fleet was read, so the polled fragment keeps it counting down;
  a reset already behind the reading that reported it says `reset was due 20m ago` rather than a
  countdown with a minus sign, because the percentage beside it belongs to a window that has since
  rolled over. Sessions can disagree about the account — they carry the same number at different
  ages — and the freshest reading wins, the fleet model's own rule, with a snapshot dated after
  the clock that read it refused rather than believed. Past the freshness threshold the pair is
  dated `! 40m ago`, once for the two: the percentage is as old as its snapshot while the
  countdown moves every poll, and undated the two would read as one moment. Nothing measured is
  never a zero — no snapshot carrying limits at all, and a window whose percentage is present and
  null, both read `— no reading` on a dotted rail; a window that is gone, or holding something
  that is not a percentage, reads `— schema drift`; and a reset further from the reading than the
  longest window can be (the same field in milliseconds, or the `0` an unset field so often is) is
  refused rather than rendered as `resets in 19656250d`. The gauges live in the shell so a poll
  cannot move them, and their numbers ride up out of the fragment on every swap so they are never
  as old as the tab. On replay they come down and sit with the fleet they belong to, under the
  banner that dates it, counted from the sample's own minute — which is what makes the five-hour
  window watchable, draining and refilling across a day. (#37)

- **A scrubber under the map that replays the day the serve has seen.** Drag it and the dials
  render the fleet as it was at that minute; a play button walks the readings, one every 100ms
  — one a second for a reader who asked their system for less motion — and stops at the end
  rather than looping. The record comes from `GET /api/history`, fetched on load and again
  when a tab that has been away comes back, so a drag is a lookup in samples the page already
  holds and not a request, let alone a `claude agents --json`, per position. Only the map view
  asks for it: the table has no scrubber, and a full ring is megabytes. A replay is never allowed to pass for the present: a sticky
  banner names the minute it is showing and carries one button back to live, the live fragment
  — map, totals, timestamp and warnings, all of them about now — is hidden while the past is
  up, **halos stay off** because a sample never "just landed", and a session absent from a
  minute is absent from the map rather than a dial at zero. Agents replay as the ring holds
  them: kind and numbers, no name. The live poll keeps running underneath, so returning to the
  present is instant and a page left on replay does not rot; a tab that has been away picks up
  the minutes it missed, though never under a reader who has taken hold of the handle, and a
  refresh that fails leaves the record the page already had. The banner carries `role="status"`
  and the minute travels with the handle as its `aria-valuetext`, because a yellow box is
  nothing to a reader who cannot see it. The range says what it really covers — a serve ten
  minutes old offers ten minutes, and a record whose every reading failed says so instead of
  reading like a serve that has just started — along with how many minutes have no reading.
  Because the ring keeps each reading and never how old that reading was, a replayed arc gets
  a weight of its own rather than the solid one of a fresh reading or the amber one of a stale
  reading, and the line under the scrubber says why.
  All of it lives in the page shell rather than in the polled fragment, which is what keeps a
  refresh from dragging the reader back to the present every five seconds. With JavaScript off
  there is no scrubber at all. (#36)

- **A day of what `serve` already read, on `GET /api/history`.** The dashboard read the whole
  fleet on every request and forgot it on the next one; it now also reads it on a timer of its
  own — one sample a minute into a ring of 1440 slots, after which the oldest minute falls off
  — and hands that ring back as `{ since, cadence, samples, missed }`. Per session and per
  minute: `sid`, `project`, `kind`, `state`, `ctxState`, `ctxPct`, `costUsd`, with the
  account's rate limits beside them as the payload carries them. In memory and nowhere else,
  by design: a fleet journal on disk would outlive the process that wrote it and is the one
  file this tool promised never to write, so the record starts when the serve starts and
  `since` says so out loud — and once the ring has begun dropping minutes, `since` moves with
  it rather than going on naming an hour the record no longer holds. **No name enters the
  ring, for any kind of session** — a background
  session is named after its prompt, which the live surfaces may show and a retained day of
  readings may not, and a test pins it. A reading that failed, or one still running when the
  next tick came, is a counted slot in `missed` rather than a dead timer, a second `claude`
  process or a dead serve; the route itself never collects, so asking about the past cannot
  spawn anything in the present. One minute and 24 hours are the product: no flag, no
  environment variable, no config key. (#35)

## [0.3.0] — 2026-08-16

### Added

- **A map view of the fleet, on `GET /map`.** One node per session — the arc is its context,
  the arc's weight is how much that reading may be believed, the shape by the name is its
  state, and a single halo says a measured reading for it landed moments ago — a percentage
  nobody took gets a dotted, empty dial and no halo at all, however new the file it came in. It is a view over the
  fleet model the table already renders and opens no second source: `claude agents --json`
  for the sessions, the statusline snapshots for the readings, the snapshots' own timing for
  the pulse. The state and the reading stay two different clocks — a busy session with a
  two-hour-old snapshot is drawn as both live and stale, never as one or the other — and a
  reading the freshness threshold calls stale never pulses, even with `--stale-after` set
  below the pulse window. Background agents (`kind` on the discovery payload, carried but
  never interpreted until now) are placed *beside* the session sharing their working
  directory rather than nested inside it: nesting would make this page show a smaller fleet
  than the table beside it, and an edge would claim a parentage `claude agents --json` does
  not publish. `interactive` is the only kind any captured payload contains, so a fleet in
  which nothing calls itself that is read as a renamed kind rather than as a machine gone
  entirely background — and every node prints whatever it does call itself. Both views are
  rendered into the same `/live` fragment and the tabs are plain links, so they cannot show
  readings of different ages, the view survives a reload, and the page still needs no
  client-side rules. No history and no scrubber. (#5)
- `kind` now travels on every fleet row, so it is also a new field on `GET /api/fleet` and on
  `list --json`. Carried verbatim from `claude agents --json`, never interpreted outside the
  map. (#5)

### Fixed

- **A background agent's state is read.** `claude agents --json` prints those sessions with
  none of the keys an interactive one carries: no `pid`, no `status` — their word is under
  `state`. Reading only `status` made every background agent on the page an amber "unknown"
  and raised `N session(s) report a status tarmac does not know` on a fleet where nothing was
  wrong. `status` still wins wherever both are present. `working` and `done` join the two words
  the mapping already knew; `failed`, `stopped`, `blocked` and `waiting` deliberately do not,
  because "not working" is the least interesting true thing about a failed agent and reads as
  calm on one that is waiting for you — unknown is the bucket whose node prints the word
  itself, so those keep it. A word tarmac has never seen is still `null`, never "idle". (#5)
- `! 0m ago` on both surfaces. A `--stale-after` under a minute — legal, and the example the
  map's own pulse window is documented against — dated a thirty-second reading with the "!"
  that means past the threshold and the "0m" that means brand new, in the same breath. Under
  a minute the age now reads `<1m` rather than rounding itself into a contradiction.
- **The uninstall plan looks at the prune marker before promising to remove it.** It printed
  "tarmac's prune marker is removed" without ever asking what was at that path — so it said it
  to everyone whose install had **no marker at all** (nothing stamps one until the first frame
  that sweeps — a frame away in ordinary use, but never on a machine that installs and draws no
  status line, and never again once a snapshots directory is emptied by hand), and to anyone
  whose marker was a symlink or a directory, which `removePruneMarker` refuses by design because
  `unlink` takes a link and not its target. Same class as issue #15, one branch over: the plan now carries what
  is really on disk (`marker: 'file' | 'not-a-file' | 'none' | null`, read with the same
  `lstat().isFile()` question the removal asks) and says which of the four it is. Three of them
  are "it stays", each for its own reason. The deed is unchanged. (issue #23)
- **The sweep's own deletions no longer count as unreadable snapshots.** A snapshot file listed
  by `readdir` and gone by the time it was read landed in `snapshotsUnreadable`, and `list` and
  `serve` printed "schema may have moved, check for a newer tarmac" — tarmac driving its own
  format-drift warning off its own housekeeping. Measured at up to **2675** phantom unreadable on
  one read of a 20 000-file directory, and `list --watch` and `serve` redraw often enough to be
  inside that window every hour. An `ENOENT` there is now skipped in silence; a file that is
  corrupt, half-written or truly unreadable still counts, as it must. (issue #17)
- **The hourly sweep no longer happens inside a frame.** Amortization made the sweep cheap on
  average, and the average was never the problem: the ONE frame that swept paid for the whole
  backlog at once. On an install that had never pruned — 20 000 snapshots, half of them dead —
  that frame measured **0.6-0.9 s**, a directory walk plus ten thousand unlinks in front of the
  status line. It rendered, and it exited 0, so nothing in the suite could see it: every test
  asked what the sweep *did*, none asked what the frame *cost*. The frame now dates the marker
  and hands the walk to a detached child: **16.7 ms** on the same stock, with the ordinary frames
  around it unchanged at ~11 ms, and the backlog gone a moment later. (Figures from
  `test/sweep-perf.test.ts`, which prints its own on whatever machine runs it.) Bounding the work per
  sweep was the alternative and it only spreads the same cost — one capped batch an hour, over
  weeks of frames that each still stop to walk the directory. Nothing on the nominal path (a
  frame with no sweep due) changed at all: it is still one `find` on one marker file. Two
  things follow, and both are stated in the manual: a `ps` during that first sweep shows a
  stray `find` that belongs to tarmac, and snapshots disappear shortly *after* the frame
  rather than by the time the line is drawn — which also means a chained status line reading
  the same directory now runs beside the sweep rather than after it, and can see a cold
  snapshot vanish mid-frame. (#8)
- **The uninstall plan no longer promises a removal it cannot make.** With the wrapper
  hand-deleted and a usable `backup.json` left behind — a state `uninstall` still works
  through — nothing says where the snapshots are, so nothing there is opened or removed. The
  plan filled that gap with the directory it *would* have computed and printed "tarmac's prune
  marker is removed" beside it: a promise about a path nobody had established. The unknown now
  travels in the plan (`snapshots: string | null`, the same `null` `uninstall` acts on) and the
  plan says `unknown` instead of guessing. No destructive consequence either way — the failure
  was a promise, not a deletion. (issue #15)
- `uninstall` now removes the wrapper-owned `.tarmac-last-prune` housekeeping marker while
  preserving every snapshot file. A foreign `statusLine` keeps both the wrapper and marker,
  and settings restoration completes before marker cleanup can fail. (#9)
- **The wrapper now writes exactly what it can delete.** The writer took any `session_id` of
  8 to 64 characters of `[0-9A-Za-z-]`; the amortized sweep, the legacy purge and the temp
  reaper each matched a different, hand-copied set. That diverged in both directions at once.
  A session id wider than a UUID was filed and then invisible to the sweep — one dead file per
  session per night, forever, for that session, with nothing saying so. And the sweep's glob
  was written with `?`, which matches a leading dot, so a `.bcdefgh-….json` **that the writer
  could never have produced** was unlinked by a status line — the same reach the legacy purge
  had inside `~/.claude`. Both were one divergent constant, and there is now one: a session id
  is the UUID Claude Code emits, 8-4-4-4-12 hexadecimal in either case, read by the writer, by
  the sweep, by the purge and by the reaper from `SID_GLOB`. Written as an enumeration of the
  sixteen digits rather than as `[0-9a-fA-F]`, because a bracket RANGE is collated by the
  locale: under `en_US.UTF-8`, bash, ksh and BSD `find` all read `a-f` as reaching `é` and
  fullwidth `ａ`, while the regex derived from the same string is ASCII code points — one
  constant meaning two sets depending on the `LANG` of whoever's terminal drew the frame.

  The alignment is towards the **writer**, not the deleters. Widening a deleter to the old
  charset would have put every stem of eight characters or more within reach of `rm`, in a
  directory the manual invites you to share with another statusline and that people keep in
  git; a name is not provenance. The cost of the direction chosen is named: a session whose id
  is not a UUID now gets no snapshot, and appears in `list` as a live session with `absent`
  telemetry — a state the fleet join already has, on screen, rather than a leak on disk.
  Two residues on any machine that ran an earlier version, stated rather than glossed: a
  snapshot filed under a non-UUID name is still read but will never be swept, and a temp file
  left under one, `.tarmac-<sid>.<pid>.tmp`, is no longer collected at all — coverage lost
  over the existing stock, not just a sweep that skips it. Neither gets a migration: the shape
  has never been observed (every fixture here, every transcript Claude Code names), and these
  would be files of installs never published. And the cost is now *said*: `list` and `serve` no longer answer a session of that
  kind with "run `tarmac install` and give them one TUI frame" — advice already taken, which
  no frame can satisfy. They report how many session ids the wrapper will never file, which is
  the difference between telemetry that is late and telemetry that is not coming. (#7)

## [0.2.0] - 2026-08-14

### Added

- `repository`, `homepage` and `bugs` links in `package.json` — the npm page now points at
  the public repository ([github.com/adrrr/tarmac](https://github.com/adrrr/tarmac)), which
  is also where issues live from this release on.

### Changed

- **Breaking (path).** Snapshots moved out of `~/.claude`, to
  `$XDG_STATE_HOME/tarmac/snapshots` — `~/.local/state/tarmac/snapshots` when that variable
  is unset or not absolute. `~/.claude` is commonly a git repository (dotfiles, config
  sync), and the wrapper rewrites `<session>.json` at every frame of every session: the
  first sync after an install committed eight runtime payloads, and every one after that
  diffed them forever. The wrapper and `backup.json` stay under `~/.claude/tarmac/` — they
  are stable, and the backup is the undo path. `install` clears the old directory (payloads,
  temp files, prune marker; a file it did not write is never touched and keeps the directory)
  and prints how many, where, and — when `~/.claude` is a git repository — the `.gitignore`
  line worth adding. Nothing is copied across: a snapshot is a reading of the frame that
  wrote it, and every live session writes a fresh one within seconds. **Anything other than
  tarmac reading that directory must follow the move**: `tarmac list --json` reports the
  effective path as `health.snapshotsDir`, `tarmac serve` prints it on startup, and the
  install plan names it. `--snapshots-dir`, `TARMAC_SNAPSHOTS_DIR` and `"snapshotsDir"` are
  unchanged and still win over the default. (#20)

### Fixed

- With nothing configured, `list` and `serve` now take the snapshots directory from the
  **installed wrapper** instead of recomputing it. The wrapper carries an absolute path frozen
  at install time; a reader that recomputed it would disagree with the writer whenever the two
  processes see different environments — `XDG_STATE_HOME` exported in an interactive shell and
  absent from a LaunchAgent, a systemd user unit, cron, or `sudo` without `-E`. The symptom
  would have been `statusline chained on 0/N sessions`: a healthy, empty fleet, which is the
  one failure a fleet monitor may not have. Nothing new is stored, and an install left by an
  earlier version is read as it stands. (#20)
- `uninstall`'s plan now names the snapshots directory it leaves behind, like `install`'s
  does — the path is no longer guessable from the one above it. (#20)
- The `.gitignore` pattern the install hint prints is now relative to the repository it names,
  so it is a line git actually honours. A fixed `tarmac/snapshots/` was correct for a
  `.claude` repository and matched nothing at all from a home that is one. (#20)
- A missing snapshots directory is no longer silent when an install froze that path into the
  wrapper: silence is now reserved for the case it was always about, no install at all. (#20)
- The install plan says when it is about to point the wrapper at a **different** directory
  than the one it writes to today — a relocation left payloads behind with nothing to collect
  them, and said nothing. (#20)

## [0.1.2] — 2026-08-13

### Fixed

- Snapshots no longer accumulate forever. The chained wrapper now prunes `<session>.json`
  files no frame has rewritten in 48h — a live session restamps its own on every frame, so
  mtime is what separates the dead from the living. Amortized like the design it replaces:
  one `find` on a single marker file per frame, one sweep per hour, and only names shaped
  like the session id it writes — never a `settings.json` next to them, never a
  subdirectory, never a directory or symlink wearing that name. Nothing pruned them before,
  and a fleet recycling its sessions nightly grew one dead file per session per night. (#19)
- A snapshot directory that has become read-only no longer prints `cannot create …:
  Permission denied` on the terminal on every frame. Redirections are applied left to right,
  so the wrapper's `> "$tmp" 2>/dev/null` opened the temp file while stderr was still the
  terminal, and the shell's own message was printed before the `2>` could swallow it — under
  every shell, not only dash. The display and the exit code were never affected, which is
  why only stderr itself ever showed it. (#23)

## [0.1.1] — 2026-08-10

### Fixed

- `serve`: a busy **default** port (4477) now walks up to the next free port instead of
  dying — a port named explicitly with `--port` still refuses, with a `--port` hint in
  the message. Only the default nobody chose ever moves. (#16)
- `install`: a failed install now unwinds what it created and restores the bytes of
  anything it overwrote — including through a valid symlink, the dotfiles case — instead
  of leaving a half-written tree behind. The original error is what propagates. (#18)

## [0.1.0] — 2026-08-09

Initial release.

### Added

- `tarmac list` — one-shot fleet table from `claude agents --json` plus chained-statusline
  snapshots; `--watch` redraws every 5s and dates every reading.
- `tarmac serve` — local dashboard on `127.0.0.1:4477` (`/`, `/live`, `/api/fleet`).
- `tarmac install` / `tarmac uninstall` — chain and unchain `statusLine.command`: the plan
  is printed before anything changes, confirmation is a typed word (`--yes`, in writing,
  for scripts), and uninstall restores the exact previous command from its backup.
- Snapshot schema guard pinned to per-version fixtures of Claude Code's real payloads.
