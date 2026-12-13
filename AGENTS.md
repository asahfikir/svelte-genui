# svelte-genui — Agents & Project Guidelines

This repository hosts **svelte-genui**, an open-source, theme-agnostic Generative UI library for **Svelte 5**, accompanied by a framework-agnostic TypeScript core (`@svelte-genui/core`) and an interactive playground (`apps/playground`).

## Repository Layout

- `packages/core/` (`@svelte-genui/core`) — Zero-Svelte TypeScript core: streaming/hybrid parser (`parseGenUI`), tolerant `propRepair` & validator, XSS-safe Markdown renderer, and `buildSystemPrompt()`.
- `packages/svelte/` (`svelte-genui`) — Svelte 5 component library: `<GenUIRenderer>`, `<GenUIProvider>`, typed component registry overrides, 10 built-in interactive blocks, MIT Heroicons SVGs, pure SVG charts, and 3-tier `@layer genui` CSS token presets.
- `apps/playground/` — SvelteKit interactive GenUI Studio with live theme switching (`neutral`, `parchment`, `glass-slate`, `shadcn`), token dials, streaming chunk simulator, system prompt inspector, and action telemetry.
- `docs/` — Prompt templates and agent skills (e.g., `docs/hermes-skill.md`).
- `design-log/` — Numbered Design Logs (`NNN-short-slug.md`) documenting decisions, Q&A, architecture, and implementation results.

## Commands

- Install dependencies: `bun install`
- Run tests: `bun test`
- Typecheck packages & playground: `bun run check`
- Run playground dev server: `bun run dev:playground`
- Build static playground: `bun run build:playground`

## Architecture & Conventions

- **Package Runtime**: Always use **Bun** and **Svelte 5 Runes** (`$props`, `$state`, `$derived`). Keep `packages/core` free of DOM/Svelte dependencies and `packages/svelte` free of heavy runtime charting or markdown third-party dependencies.
- **3-Tier Theme Safety**:
  1. All built-in styles live inside `@layer genui { ... }` and consume `--genui-*` CSS custom properties, never forcing host styles.
  2. Consumers may pass `unstyled={true}` and custom `classes` slots (`GenUIClassSlots`).
  3. Consumers may replace any block component cleanly via `registry={extendRegistry({ ... })}`.
- **XSS Safety**: Always escape HTML before introducing Markdown tags (`packages/core/src/markdown.ts`). Only permit `http://` and `https://` links.
- **Attribution**: Preserve Heroicons MIT attribution in `NOTICE` and `README.md`.

## Design Log Methodology

This repository follows the [Design-Log Methodology](https://github.com/yoavaa/design-log-methodology) inside `design-log/`:

- **Read Before You Write**: Read `design-log/` files before designing or editing code to restore decisions and current status.
- **Design Before Implementation**: Draft or update a numbered `design-log/NNN-short-slug.md` with the 10 standard sections (`Decisions for the Implementer (TL;DR)`, `Background`, `Problem`, `Prior Art / Adjacent Mechanisms`, `Questions and Answers`, `Design`, `Implementation Plan`, `Examples`, `Trade-offs`, `Implementation Results`) before writing production code.
- **Immutable Design Section**: Once implementation begins, freeze `Design` and record discoveries, deviations, and verification results inside `Implementation Results`.
