# NeonLock: design

Status: approved 2026-12-21

## Intent

A personal VS Code theme: very dark, lit by neon blue and green, with no borders.
The owner also wants to understand how a full theme is made, so the project must be
easy to read and change.

**Decided by the owner:** dark theme, near-black colors, neon green/blue, no borders,
the name NeonLock, blue as the leading color,
soft aqua for keys and tags in data files.
Everything else below is a proposal.

## Goals

- Cover the whole window, not only code: editor, sidebar, tabs, terminal, diffs,
  Git, debugger, search, notifications, pop-ups, Vim mode's cursor and selections.
- Good Java colors first, then SQL, YAML, XML, JSON, Dockerfile and Markdown.
- Each color defined in one place.
- Text stays readable, checked by automated tests.
- A guide for customizing, installing and publishing.

## Not included

- Light version, green-lead version, file icons.
- Glowing text. VS Code themes only support flat colors; a glow means modifying VS Code itself.
- Publishing. It needs the owner's own Marketplace account. The guide covers the steps.

## This would be a failure if

- neon is everywhere, so nothing stands out;
- panels or pop-ups blend together once the borders are gone;
- keyboard focus becomes invisible.

## Approaches

| Approach | Trade-off |
|---|---|
| **Palette file + small script (proposed)** | One extra step to regenerate, but each color lives in one place |
| One hand-written color file | No script, but the same color is repeated in dozens of places |
| Copy an existing theme | Quick, but inherits another author's choices and license terms |

## Palette

Backgrounds, from darkest to lightest. These replace borders.

| Name | Color | Used for |
|---|---|---|
| panel | `#040508` | sidebar, activity bar, inactive tabs, terminal, status bar |
| editor | `#07090D` | editor, active tab |
| popup | `#0D1118` | suggestions, hovers, menus, command palette, notifications |
| line | `#10151D` | current line, hovered rows |
| select | `#0B2636` | selected text, selected rows |

Foregrounds. Contrast is measured on the editor background.

| Name | Color | Contrast | In code | In the window |
|---|---|---|---|---|
| blue | `#2EC4FF` | 9.9 | keywords | cursor, active tab and icon, focus, links, badges, buttons |
| green | `#39FF88` | 15.0 | functions and methods | added lines, passed tests, success |
| aqua | `#5EDFCB` | 12.2 | JSON and YAML keys, XML tags, Java fields | – |
| violet | `#B49CFF` | 8.7 | types, annotations | – |
| sand | `#FFD58A` | 14.4 | strings | modified files, warnings |
| orange | `#FF9466` | 9.2 | numbers, constants | Git conflicts |
| ice | `#A5DCFF` | 13.6 | method parameters | hovered buttons |
| red | `#FF4D6D` | 6.2 | invalid code | errors, deleted lines |
| text | `#C9D4E0` | 13.3 | variables, punctuation | main text |
| comment | `#75869A` | 5.3 | comments | secondary text |
| lineNumber | `#5C6B7E` | 3.7 | – | line numbers only |

`lineNumber` is lighter than in the mockup, where line numbers measured only 2.7.

## Data and config files

Keys and tags get their own color, different from keywords. Dracula, Night Owl, One Dark Pro,
Tokyo Night, Kanagawa and Ayu Dark all do this for JSON and YAML keys (checked by running
their theme files through VS Code's own syntax engine).

| Part | Color |
|---|---|
| JSON and YAML keys, XML tags | aqua |
| XML attributes | blue |
| Text values | sand |
| Numbers | orange |
| `true`, `false`, `null` in JSON and YAML, YAML anchors and aliases, XML entities | violet |
| SQL keywords | blue |
| SQL functions, name of a table being created | green |
| SQL data types | violet |
| SQL table and column names | text |
| Operators, colons, tag brackets | comment grey |

## Rules

- **Neon means something.** In the window, blue marks what is active or focused.
  Green, sand and red show status. Everything else stays grey.
- **Borders are transparent.** Exceptions: a thin blue outline on the element with
  keyboard focus, and markers shown while dragging or resizing.
- **Pop-ups** use a lighter background plus VS Code's own shadow.
- **Italics** for comments only. No bold in code, except Markdown headings.
- **Semantic colors on**, so Java fields, parameters, constants and static members can
  be told apart when the Java extension is running.

## Files

```text
package.json                         extension description, build/test commands
src/palette.mjs                      the colors, and nothing else
src/workbench.mjs, src/borders.mjs   which color goes where in the window
src/syntax.mjs                       which color goes where in code
src/theme.mjs                        joins them into one theme
scripts/build.mjs                    writes the theme file
themes/neonlock-color-theme.json     generated, loaded by VS Code
test/theme.test.mjs                  automated checks
samples/                             Java, SQL, YAML, XML, JSON, Dockerfile, Markdown
.vscode/launch.json                  press F5 to preview
README.md                            overview and installation
docs/GUIDE.md                        how a theme works, customizing, publishing
CHANGELOG.md, LICENSE, .vscodeignore
```

No dependencies to install: the script and tests use Node only. Packaging uses
Microsoft's `vsce` tool through `npx`.

My calls: MIT license, version 0.1.0, and `neonlock` as a placeholder publisher ID, to be
replaced before publishing.

## Checks

Tests are written first and must fail before the theme exists.

- Every color is a valid hex value.
- Code colors reach contrast 4.5 on editor, current line and selection.
- Comments reach 4.5 on editor and current line, and 3 on selection.
- Line numbers reach 3 on editor.
- Every border setting is transparent, except the listed focus settings.
- Main areas of the window all have a color set.
- The theme file in the project matches what the script generates.
- SQL, YAML, JSON and XML samples get the colors in the table above.
- `package.json` points to a theme file that exists.

Then by eye: package it, open the samples in VS Code 1.151.1 (the installed version), and
look at the editor, terminal, a diff, search and the command palette.

## Done when

All checks pass, the packaged `.vsix` file installs in VS Code, NeonLock appears in the
theme list, and the guide explains how to change a color and see the result.
