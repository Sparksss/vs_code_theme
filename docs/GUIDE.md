# How NeonLock works

## The idea

A VS Code theme is a JSON file with no program code. VS Code reads it and paints. It has three layers:

| Layer | What it colors | In this project |
|---|---|---|
| `colors` | The window: sidebar, tabs, terminal, pop-ups | `src/workbench.mjs` |
| `tokenColors` | Code, matched by text patterns. Works in every file at once | `src/syntax.mjs` |
| `semanticTokenColors` | Code, matched by meaning, once a language extension has analysed it | `src/syntax.mjs` |

When both code layers color the same word, the semantic layer wins. That is why Java colors can
change slightly a few seconds after a file opens: the Java extension has finished loading.

```text
src/palette.mjs ──> src/workbench.mjs ──┐
      │             src/borders.mjs ────┼──> src/theme.mjs ──> themes/neonlock-color-theme.json
      └───────────> src/syntax.mjs ─────┘      (npm run build)
```

Do not edit the file in `themes/` by hand. The next build overwrites it.

## Change a color

1. Open `src/palette.mjs` and change a value, for example `blue: "#2EC4FF"`.
2. Run `npm run build`.
3. Run `npm test`. It fails if a color became hard to read.

To change where a color is used, edit the mapping instead. For example, for green tabs, set
`"tab.activeForeground": p.green` in `src/workbench.mjs`.

## See your change

Open this project in VS Code and press **F5**. A second window opens with the samples.
Choose NeonLock there with **Preferences: Color Theme**. After each build, run
**Developer: Reload Window** in that second window.

## Find out what colors something

- **Code:** run **Developer: Inspect Editor Tokens and Scopes** and click a word. It shows the
  names to use in `src/syntax.mjs`, and which rule won.
- **Window:** run **Developer: Generate Color Theme From Current Settings** for a list of setting
  names, or see the [official list](https://code.visualstudio.com/api/references/theme-color).

A more specific name beats a general one: `keyword.operator` beats `keyword`.

## What the colors mean

| Color | In code | In the window |
|---|---|---|
| blue | keywords, XML attributes | active, focused, clickable |
| green | functions and methods | added, passed |
| aqua | keys, tags, Java fields | – |
| violet | types, annotations, `true`/`null` in data files | – |
| sand | strings | modified, warnings |
| orange | numbers, constants | conflicts |
| ice | parameters (semantic layer) | hovered buttons and links |
| red | invalid code | errors, deleted |

## Borders

`src/borders.mjs` lists every border NeonLock hides. To bring one back, remove it from that list
and give it a color in `src/workbench.mjs`. The "no borders" test will then fail, so add the
name to `ACTIVE_OUTLINES` or adjust the test.

The outlines that remain show keyboard focus, and where something lands while you drag or resize.

## Settings that suit it

These are optional and go in your `settings.json`:

```json
{
  "editor.fontLigatures": true,
  "editor.cursorBlinking": "smooth",
  "editor.guides.bracketPairs": false,
  "window.titleBarStyle": "custom"
}
```

## Install it

Run `npm run package`. It builds, tests and creates `neonlock-0.1.0.vsix`. In VS Code, open the
Extensions view and choose **⋯ > Install from VSIX…**.

## Publish it

1. Create a publisher at <https://marketplace.visualstudio.com/manage>.
2. In `package.json`, change `publisher` from the placeholder `neonlock` to your publisher ID, and add
   a `repository` link if the code is public.
3. Add a PNG icon of at least 128×128 pixels and set `"icon": "icon.png"`. Add `!icon.png` to `.vscodeignore`.
4. Update `version` and `CHANGELOG.md`.
5. Run `npm run package`, then upload the `.vsix` file on the publisher page.

Uploading by hand avoids access tokens. Publishing makes the extension public.
