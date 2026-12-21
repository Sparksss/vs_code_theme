# NeonLock Implementation Plan

> **For agentic workers:** implement task by task with superpowers:executing-plans.

**Goal:** a complete, installable VS Code color theme called NeonLock.

**Architecture:** a palette file holds the colors, two mapping files say where each color
goes, and a build script writes the JSON file VS Code loads. No runtime code.

**Tech stack:** Node (built-in test runner), no dependencies. `vsce` through `npx` for packaging.

**Spec:** `docs/superpowers/specs/2026-12-21-neonlock-theme-design.md`

## Global constraints

- Hex values appear only in `src/palette.mjs`, copied from the spec.
- Borders are transparent, except focus outlines and drag/resize markers.
- `engines.vscode` is `^1.90.0`; checked on 1.151.1.
- Nothing is committed unless the owner asks.

## Review focus

- A misspelled setting name, which VS Code silently ignores: compare with the names inside the installed VS Code.
- Someone edits the palette but forgets to build: a test compares the generated file.
- A highlight that hides the text under it: overlay colors must be see-through.
- Text unreadable on filled areas (buttons, badges, selected rows, input errors): contrast test per pair.
- Terminal programs printing "black" text on the dark panel: `ansiBrightBlack` must be readable.

## Task 1: Theme and its checks

**Files:** `test/theme.test.mjs`, `test/helpers.mjs`, `src/palette.mjs`, `src/workbench.mjs`,
`src/syntax.mjs`, `src/theme.mjs`, `scripts/build.mjs`, `themes/neonlock-color-theme.json`, `package.json`

**Interfaces**
- `palette`: object of name to `#RRGGBB`; `alpha(hex: string, percent: number): string` gives `#RRGGBBAA`
- `workbench: Record<string, string>`, `TRANSPARENT: string`
- `tokenColors: TokenRule[]`, `semanticTokenColors: Record<string, string>`
- `theme`: the complete theme object; `serialize(theme): string` is the exact file content
- Test helpers: `contrast(a, b): number`, `flatten(overlay, base): string`, `colorOf(scopes: string[]): string`

- [ ] Write the checks from the spec and the review focus; run `npm test`; they fail because `src/` is missing.
- [ ] Add the palette, mappings and build script; run `npm run build`, then `npm test`; all pass.
- [ ] Compare every setting name with the installed VS Code; none unknown.

## Task 2: Samples

**Files:** `samples/` with Java, SQL, YAML, XML, JSON, Dockerfile, Markdown

- [ ] Write one sample per language, touching every rule in the spec's table.
- [ ] Color them with VS Code's own syntax engine; the results match the spec's tables.

## Task 3: Guide, packaging, preview

**Files:** `README.md`, `docs/GUIDE.md`, `CHANGELOG.md`, `LICENSE`, `.vscodeignore`, `.gitignore`, `.vscode/launch.json`

- [ ] Write the guide: how a theme works, change a color, find what colors something, install, publish.
- [ ] `npm run package` creates `neonlock-0.1.0.vsix` containing only what VS Code needs.
- [ ] Install it into a separate, temporary VS Code profile and look at code, terminal, diff, search and command palette. Fix what looks wrong.
