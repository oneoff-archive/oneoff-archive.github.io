# ONEOFF

**Every piece is one of one.**

A quiet, timeless web archive for **ONEOFF** — matte obsidian void, titanium-gradient typography, and razor-sharp hairline geometry. No images, no dates, no counters, no fixed slots. Only finished objects enter the archive.

**Live:** https://oneoff-archive.github.io/

## Page

- **Hero** — `ONEOFF` · *“Every piece is one of one.”* · quiet vertical hairline scroll cue
- **00 / STATEMENT** — `말하지 않습니다. 만듭니다.` · *Silence. Then object.*
- **01 / TIER SYSTEM** — 5-row ledger, rendered from `data/archive.json`:

| Tier | House | Scope | Definition | Status |
| --- | --- | --- | --- | --- |
| TIER 0 | **ZERO** | 원점 | 제작자가 직접 만들거나 건넨 유일한 개체. | `NOT OPEN` |
| TIER I | **ARCHIVE** | 영구 소장 | 번호가 부여된 기준 원형. 판매하지 않음. | `NOT FOR SALE` |
| TIER II | **BESPOKE** | 단일 주문 | 한 사람을 위해 설계하고 제작. | `CLOSED` |
| TIER III | **NUMBERED** | 고유 번호 | 정해진 수량만 제작. 재발매 없음. | `FUTURE` |
| TIER IV | **EDITION** | 정규 발행 | 소수에게 허락된 에디션. | `FUTURE` |

- **02 / ARCHIVE** — `완성된 실물만 기록됩니다.` · *Only finished objects enter the archive.*
- **Footer** — `ONEOFF` · `EVERY PIECE IS ONE OF ONE.`

## Structure

```
index.html            semantic shell; default copy renders even before data loads
assets/css/style.css  matte obsidian, titanium type, hairline ledger
assets/js/app.js      renders copy and the tier ledger from data/archive.json
data/archive.json     statement, tier system, archive, footer
assets/favicon.svg    ONEOFF mark
```

## Notes

- Timeless by design: nothing on the page depends on the current date, and there are no timers or counters.
- The archive count is open and unbounded — no placeholder grid, no fixed slot total.
- The tier system (TIER 0 **ZERO** → TIER IV **EDITION**) lives in `data/archive.json` under `tierSystem`.
