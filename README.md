# ONEOFF — Archive

**Every piece is one of one.**

A dark, museum-grade web archive for **ONEOFF** — opened **DAY 001 · 2026.12.26 · Seoul**.

It records **NO.01 — NO.10**: concept renders, reference specs, honest provenance notes and the running day log.
All archive pieces are **not for sale**.

## Live

https://oneoff-archive.github.io/

## House System — 5 Tiers

ONEOFF runs a 5-tier house system, recorded on the archive page as **01 / TIER SYSTEM**:

| Tier | House | Scope | Status |
| --- | --- | --- | --- |
| TIER 0 | **ZERO** | 창립자 직접 수여 · 1 / 1 습작 — practice, experiments and failures logged as `ZERO-001`, `ZERO-002`…; owned only by those who bought from or were gifted by the Founder (창립자) | `FOUNDER ONLY · NOT OPEN` |
| TIER I | **ARCHIVE** | 비매품 · 1 / 1 원형 — `NO.01 — NO.10`, never for sale | `ACTIVE · NOT FOR SALE` |
| TIER II | **BESPOKE** | 1 / 1 주문 제작 — may collaborate with external artisans; invitation and review only | `CLOSED` |
| TIER III | **NUMBERED** | 극소량 한정 · 10–50점 — numbered, never reissued | `FUTURE` |
| TIER IV | **EDITION** | 입문 번호표 · 100–300점 — no discounts, no standing stock | `FUTURE` |

**0 · ZERO** is the start of the house: every practice piece and failed attempt before a work is promoted to ARCHIVE is logged there, not hidden. Unlike the upper tiers that may later draw on other artisans, a ZERO piece can be owned only by someone who bought it directly from the Founder (창립자) or received it as a gift.

## Structure

```
index.html            page shell (semantic, bilingual EN/KR editorial copy)
assets/css/style.css  obsidian gallery styling
assets/js/app.js      data-driven rendering, viewer toggle, modal, KST day counter
data/archive.json     all archive content (pieces, chronicle, provenance, origin)
assets/               NO.01 front / caseback renders — PNG master, WebP + JPEG web
```

## Notes

- `DAY 001` is calculated live in **Asia/Seoul** from 2026-12-26 (minimum 001).
- The house system (Tier 0 ZERO → Tier IV EDITION) lives in `data/archive.json` under `tierSystem`; section indices run 00 PROVENANCE → 01 TIER SYSTEM → 02 THE TEN → 03 CHRONICLE → 04 ORIGIN.
- NO.01 ships with a Front / Caseback viewer, reference specs and a real cost benchmark.
- NO.02 is an open study note. NO.03 — NO.10 remain sealed.

© 2026 ONEOFF · Seoul · Every piece is one of one.
