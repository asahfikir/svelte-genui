# 001 — `svelte-genui`: Theme-Agnostic Svelte 5 Generative UI Architecture

**Status**: Completed & Verified (2026-12-13)

---

## 1. Decisions for the Implementer (TL;DR)

- **Repository & Package Split**: Standalone Bun workspace monorepo at `/home/asahfikir/Personal/svelte-genui` containing:
  - `@svelte-genui/core` (`packages/core`) — zero-Svelte TypeScript parser, streaming detector, `propRepair` validator, XSS-safe Markdown renderer, and `buildSystemPrompt()`.
  - `svelte-genui` (`packages/svelte`) — Svelte 5 renderer (`<GenUIRenderer>`, `<GenUIProvider>`), typed registry (`extendRegistry`), 10 interactive blocks, Heroicons MIT SVGs, pure inline SVG charts, and `@layer genui` CSS token presets.
  - `apps/playground` — Static SvelteKit GenUI Studio for testing themes, token dials, streaming chunks, prompts, and action events.
- **Dual Wire Formats**: Support both **Markdown + fenced ` ```genui ` JSON blocks** (works out of the box with Hermes / conversational LLMs via system prompt/skill) AND **direct JSON object/array payloads** (works directly with tool-call/structured API outputs).
- **3-Tier Theme Safety**:
  1. `@layer genui` CSS custom properties (`--genui-*`) with built-in presets (`neutral`, `parchment`, `glass-slate`, `shadcn-bridge`).
  2. `unstyled` + `classes` slot overrides (`GenUIClassSlots`).
  3. Full block replacement via `extendRegistry(...)`.
- **Icons & Charts**: MIT-licensed Heroicons SVG paths embedded cleanly (`packages/svelte/src/icons.ts` with `NOTICE` attribution) and zero-dependency inline SVG charts (`bar`, `horizontal-bar`, `line`, KPI sparklines).
- **First Consumer**: High Hrothgar (`AgentChatDrawer` & `TaskDetailDrawer`) using `theme="glass-slate"`, with `theme="parchment"` modeled to fit warm editorial light dashboards cleanly as well.

---

## 2. Background

After implementing safe Markdown rendering in High Hrothgar (`design-log/002`), long agent diagnostics (KPI stats, multi-column metrics, service health lists, follow-up commands) remain static prose rather than interactive UI. Inspiration from React's `alexandephilia/momo_genui` highlighted an ecosystem gap in Svelte 5: a clean, streaming-safe Generative UI library that respects host app styling across completely different environments (dark frosted glass in High Hrothgar vs. warm cream parchment editorial dashboards vs. arbitrary open-source Tailwind/shadcn Svelte apps).

---

## 3. Problem

If a Generative UI library hardcodes its visual theme or couples tightly to one AI backend (like Next.js + Gemini + React), consumers either get broken contrast on light/dark host themes or have to fork internal CSS. Conversely, asking an agent to emit arbitrary raw HTML breaks security, and asking an LLM to emit 230+ component schemas wastes prompt tokens.

---

## 4. Prior Art / Adjacent Mechanisms

- `alexandephilia/momo_genui` — Showcases dual Markdown+GenUI composition, multi-pass `propRepair` validation for messy LLM JSON, multi-theme tokens (`Porcelain Light` / `Obsidian Dark`), and an interactive Playground Studio.
- `high-hrothgar/src/lib/utils/markdown.ts` — Verified XSS-safe block+inline Markdown renderer used as the base for `@svelte-genui/core`'s `markdown.ts`.
- **Warm Editorial Light Dashboards** — Warm parchment light UI (`#fdfaf4`, warm amber accents, serif headings, crisp borders) requiring non-intrusive styling that looks native alongside editorial cards.

---

## 5. Questions and Answers

1. **Where does the library live and what is it called?**
   - Standalone repo at `~/Personal/svelte-genui` (`@svelte-genui/core` + `svelte-genui` + `apps/playground`), designed for open-source sharing on GitHub and immediate consumption in High Hrothgar and external Svelte dashboards.
2. **Which wire formats are supported?**
   - Both **Markdown + fenced ` ```genui ` JSON blocks** and **direct JSON arrays/objects** (`GenUIBlockInput[]`).
3. **Icons and charts?**
   - MIT Heroicons SVGs with attribution (`NOTICE`) + pure lightweight inline SVG charts (zero external D3/Chart.js runtime dependencies).
4. **How are themes prevented from clashing with host apps?**
   - `@layer genui` rules + `--genui-*` tokens + `unstyled`/`classes` slots + `extendRegistry` component overrides.

---

## 6. Design (Frozen)

```mermaid
flowchart LR
    Input["AI Output: Markdown+```genui``` OR GenUIBlockInput[]"] --> Parser["@svelte-genui/core parseGenUI()"]
    Parser -->|"text outside fences"| MD["MarkdownSegment -> renderMarkdown()"]
    Parser -->|"unclosed fence"| Stream["StreamingSegment -> StreamingBlock"]
    Parser -->|"closed fence / JSON"| Repair["repairAndValidateBlock() (aliases + coercion)"]
    Repair -->|"valid"| Block["BlockSegment -> BlockSwitch -> Registry[type]"]
    Repair -->|"invalid"| Fallback["FallbackSegment -> FallbackBlock"]
    Block -->|"user interaction"| Action["onAction({ action, label, payload, blockType })"]
```

### V1 10-Block Catalog
1. `metric_grid` — KPI cards with delta, trend, tone, inline SVG sparkline.
2. `data_table` — Searchable, sortable table with numeric alignment and optional row click action.
3. `status_list` — Service/check rows with status badge, expandable detail, and inline action.
4. `tabs` — Interactive multi-tab panels supporting Markdown text and recursive nested GenUI blocks.
5. `callout` — Tone-aware banner with Markdown body and action triggers.
6. `chart` — Pure inline SVG `'bar' | 'horizontal-bar' | 'line'` with hover tooltip readout.
7. `timeline` — Chronological event/execution rail.
8. `key_value` — Copyable metadata/spec grid.
9. `code_block` — Copyable code/command card with optional `runAction` trigger.
10. `action_bar` — Structured follow-up/decision buttons emitting `onAction`.

---

## 7. Implementation Plan

1. Scaffold `/home/asahfikir/Personal/svelte-genui` (`package.json`, `LICENSE`, `NOTICE`, `README.md`, `AGENTS.md`, `docs/hermes-skill.md`, `design-log/001`).
2. Implement `@svelte-genui/core` (`types.ts`, `markdown.ts`, `repair.ts`, `parser.ts`, `prompt.ts`, unit tests).
3. Implement `svelte-genui` (`icons.ts`, `Icon.svelte`, `registry.ts`, `context.ts`, `@layer genui` base + 4 themes, 10 block components + `GenUIRenderer` + `GenUIProvider`).
4. Build `apps/playground` Studio with theme switcher, token dials, streaming simulator, prompt generator, and action log.
5. Wire `svelte-genui` into High Hrothgar (`AgentChatDrawer`, `TaskDetailDrawer`, `MockRuntimeAdapter`) and verify both repos + deploy staging `/hq/next/`.

---

## 8. Examples

- **✓** Streaming an incomplete ```` ```genui\n{"type": "data_table" ```` renders `"Streaming data_table..."` without crashing JSON.parse, then snaps cleanly into a sortable table once closing ```` ``` ```` arrives.
- **✓** Same diagnostic payload renders natively in High Hrothgar with `theme="glass-slate"` and in warm editorial light dashboards with `theme="parchment"`.
- **❌** Never inject unescaped `<script>` or `javascript:` URLs through `markdown.ts` or block text helpers.

---

## 9. Trade-offs

- **Curated 10-block V1 catalog vs. 200+ components**: Keeps LLM system prompts concise (~1.5K tokens instead of 20K+) and achieves high schema accuracy, while `extendRegistry` lets host apps register domain-specific custom blocks anytime.
- **Zero-dependency pure SVG charts vs. D3/Chart.js**: Eliminates bundle bloat and React-centric dependencies; covers bars, horizontal bars, lines, and sparklines cleanly, while custom D3 blocks can always be plugged into `extendRegistry`.

---

## 10. Implementation Results

- **Completed Monorepo (`2026-12-13`)**:
  - Created `@svelte-genui/core` (`packages/core`), `svelte-genui` (`packages/svelte`), `apps/playground`, `LICENSE`, `NOTICE` (Heroicons MIT attribution), `README.md`, `AGENTS.md`, and `docs/hermes-skill.md`.
  - Implemented all 10 interactive blocks (`metric_grid`, `data_table`, `status_list`, `tabs`, `callout`, `chart`, `timeline`, `key_value`, `code_block`, `action_bar`) backed by Heroicons MIT inline SVGs, pure inline SVG charts, and `@layer genui` tokens (`neutral`, `parchment`, `glass-slate`, `shadcn`).
  - Added `isBuiltinBlock` type guard and unit-suffix numeric parsing (`"120ms"` -> `120`) in `@svelte-genui/core`.
- **Verification**:
  - `bun test`: **8 pass, 0 fail** (`31 expect()` assertions in `packages/core/src/__tests__/core.test.ts`).
  - `bun run check`: `@svelte-genui/core` (`tsc --noEmit`), `svelte-genui` (`svelte-check`: 0 errors, 0 warnings), and `svelte-genui-playground` (`svelte-check`: 0 errors, 0 warnings) all passed.
  - `bun run build:playground`: built static Studio cleanly in 2.19s (`apps/playground/build/`).
