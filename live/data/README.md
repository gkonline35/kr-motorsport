# KR Live data

The display (`index.html`) reads two kinds of files. The automatic updates only ever change these files, never the page code.

## calendar.json

`events` lists every event of the season:

- `id`: unique, e.g. `2027-wsk-sms-r1`
- `series`: `wsk-sms`, `wsk-open`, `aci`, `fia`, `cotf` or `cotf-winter`
- `name`, `round`, `track`
- `start` and `end`: `YYYY-MM-DD`
- `tz`: the time zone of the track, e.g. `Europe/Rome`, `Europe/Madrid`, `Europe/London`, `Asia/Bahrain`
- `classes`: the classes that get a countdown board (KR classes for that championship)
- `source`: the organiser page where the timetables, entry lists and groups are published
- `timing`: optional live timing, e.g. `{"type":"apex","ws":"wss://live-data.apex-timing.com:7433/"}`
- `results`: optional link to the organiser's results page for this event (where the groups are published too)
- `liveTiming`: optional link to the live timing page; without it the `timing.page` link is used
- `file`: `events/<id>.json` once the timetable is published, `null` before that

Screens show the next event that has not finished yet. Two events can run on the same weekend, so a screen can be pinned:

- `?series=wsk` follows all WSK events
- `?series=aci`, `?series=fia` or `?series=cotf` (which includes the Winter Series) follows one championship
- `?event=<id>` shows one event

## events/<id>.json

The calendar fields above, plus:

- `timetable`: the version label shown on screen, e.g. `"V3 · 27 Nov"`
- `drivers`: KR drivers by class, `{"OKNJ": [[702, "Henri", "Moehring"], ...], "MINI U10": [...]}`
- `entryList`: link to the organiser's full entry list. One link for all classes (`"https://..."`) or one per class (`{"OKNJ": "https://...pdf", "MINI U10": "..."}`). The race pages show it next to our drivers; without it they link to the organiser site.
- `groups.series`: qualifying series by driver, `{"OKNJ": {"702": 2}}`, which matches sessions with `extra` = `"Group 2"`
- `groups.heats`: heat letter by driver, `{"OKNJ": {"702": "B"}}`, which matches heats labelled `"Heat A–B"`
- `sessions`: every session of the timetable, **all classes**. Classes not in `classes` are hidden from the boards, but they are still used to measure delay.

Each session has these fields:

- `date`, `t` (`"HH:MM"` local track time), `dur` (minutes)
- `cls`: the class, or a list for admin items
- `sec`: one of `Free practice`, `Official free practice`, `Qualifying`, `Warm up`, `Heats`, `Prefinals`, `Finals`, `Admin`
- `label`: e.g. `"Free practice · turn 2"`, `"Timed practice 6’"`, `"Heat A–B"`, `"Prefinal A"`, `"FINAL"`
- `extra`, which is one of:
  - the group: `"All"`, `"Group 1"`, `"Odd numbers"`, `"Even numbers"`, or a number range like `"701–775"`
  - `"race"` for heats and prefinals (the screen then shows "pre-grid closes")
  - `"grid HH:MM"` for finals
  - for admin items, the place, e.g. `"Parc fermé"`

Write class names exactly as `OKN`, `OKNJ`, `OK`, `OKJ`, `MINI U10`, `MINI GR3` or `KZ2`.
