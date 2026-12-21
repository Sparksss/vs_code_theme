import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { alpha, palette } from "../src/palette.mjs";
import { serialize, theme } from "../src/theme.mjs";
import { ACTIVE_OUTLINES, TRANSPARENT } from "../src/workbench.mjs";
import { colorOf, contrast, flatten } from "./helpers.mjs";

const root = new URL("../", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("package.json", root), "utf8"));
const { colors } = theme;

function assertReadable(foreground, background, minimum, label) {
  const ratio = contrast(foreground, background);
  assert.ok(ratio >= minimum, `${label}: contrast ${ratio.toFixed(2)}, needs ${minimum}`);
}

describe("palette", () => {
  it("contains only #RRGGBB colors", () => {
    for (const [name, hex] of Object.entries(palette)) assert.match(hex, /^#[0-9A-F]{6}$/, name);
  });

  it("alpha() adds transparency and rejects impossible values", () => {
    assert.equal(alpha("#2EC4FF", 0), "#2EC4FF00");
    assert.equal(alpha("#2EC4FF", 50), "#2EC4FF80");
    assert.equal(alpha("#2EC4FF", 100), "#2EC4FFFF");
    assert.throws(() => alpha("#2EC4FF", 101), RangeError);
    assert.throws(() => alpha("#2EC4FF", -1), RangeError);
  });

  it("gets lighter from panel to popup to line", () => {
    const steps = [palette.panel, palette.editor, palette.popup, palette.line];
    for (let i = 1; i < steps.length; i++) assert.ok(contrast(steps[i], "#000000") > contrast(steps[i - 1], "#000000"));
  });
});

describe("readability", () => {
  const code = ["text", "blue", "green", "aqua", "violet", "sand", "orange", "ice", "red"];
  for (const name of code) {
    it(`${name} is readable on the editor, current line and selection`, () => {
      for (const area of ["editor", "line", "select"]) assertReadable(palette[name], palette[area], 4.5, `${name} on ${area}`);
    });
  }

  it("comments are readable", () => {
    assertReadable(palette.comment, palette.editor, 4.5, "comment on editor");
    assertReadable(palette.comment, palette.line, 4.5, "comment on line");
    assertReadable(palette.comment, palette.select, 3, "comment on select");
  });

  it("line numbers are visible", () => {
    assertReadable(colors["editorLineNumber.foreground"], colors["editor.background"], 3, "line number");
  });

  const pairs = [
    ["button.foreground", "button.background"],
    ["button.secondaryForeground", "button.secondaryBackground"],
    ["badge.foreground", "badge.background"],
    ["activityBarBadge.foreground", "activityBarBadge.background"],
    ["sideBar.foreground", "sideBar.background"],
    ["statusBar.foreground", "statusBar.background"],
    ["statusBar.debuggingForeground", "statusBar.debuggingBackground"],
    ["statusBarItem.remoteForeground", "statusBarItem.remoteBackground"],
    ["tab.activeForeground", "tab.activeBackground"],
    ["tab.inactiveForeground", "tab.inactiveBackground"],
    ["list.activeSelectionForeground", "list.activeSelectionBackground"],
    ["input.foreground", "input.background"],
    ["input.placeholderForeground", "input.background"],
    ["inputValidation.errorForeground", "inputValidation.errorBackground"],
    ["inputValidation.warningForeground", "inputValidation.warningBackground"],
    ["inputValidation.infoForeground", "inputValidation.infoBackground"],
    ["editorSuggestWidget.selectedForeground", "editorSuggestWidget.selectedBackground"],
    ["notifications.foreground", "notifications.background"],
    ["terminal.foreground", "terminal.background"],
    ["terminal.ansiBrightBlack", "terminal.background"],
    ["editorCursor.background", "editorCursor.foreground"],
  ];
  for (const [foreground, background] of pairs) {
    it(`${foreground} is readable on its background`, () => {
      assertReadable(colors[foreground], colors[background], 4.5, foreground);
    });
  }

  it("text stays readable under search and diff highlights", () => {
    const highlights = [
      "editor.findMatchBackground",
      "editor.findMatchHighlightBackground",
      "editor.wordHighlightBackground",
      "editor.wordHighlightStrongBackground",
      "editor.selectionHighlightBackground",
      "diffEditor.insertedTextBackground",
      "diffEditor.removedTextBackground",
    ];
    for (const key of highlights) {
      assert.equal(colors[key]?.length, 9, `${key} must be see-through`);
      assertReadable(palette.text, flatten(colors[key], palette.editor), 4.5, `text under ${key}`);
    }
  });
});

describe("no borders", () => {
  it("every border is transparent unless it marks focus or dragging", () => {
    const borders = Object.keys(colors).filter((key) => /border/i.test(key) && !ACTIVE_OUTLINES.includes(key));
    assert.ok(borders.length > 100, "border settings are missing");
    for (const key of borders) assert.equal(colors[key], TRANSPARENT, key);
  });

  it("keyboard focus stays visible", () => {
    assert.equal(colors.focusBorder, palette.blue);
    assert.equal(colors["list.focusOutline"], palette.blue);
  });

  it("form controls stand out from the areas they sit on", () => {
    for (const key of ["input.background", "checkbox.background", "dropdown.background"]) {
      for (const area of ["panel", "editor", "popup"]) assert.notEqual(colors[key], palette[area], `${key} on ${area}`);
    }
  });
});

describe("coverage", () => {
  const areas = [
    "activityBar", "badge", "breadcrumb", "button", "charts", "checkbox", "commandCenter", "debugConsole",
    "debugIcon", "debugToolBar", "diffEditor", "dropdown", "editor", "editorBracketHighlight", "editorCursor",
    "editorError", "editorGroupHeader", "editorGutter", "editorHoverWidget", "editorInlayHint", "editorLineNumber",
    "editorOverviewRuler", "editorStickyScroll", "editorSuggestWidget", "editorWarning", "editorWidget",
    "gitDecoration", "input", "inputValidation", "list", "menu", "merge", "minimap", "notifications", "panel",
    "panelTitle", "peekViewEditor", "peekViewResult", "peekViewTitle", "progressBar", "quickInput", "scrollbarSlider", "settings", "sideBar", "statusBar",
    "symbolIcon", "tab", "terminal", "testing", "textLink", "titleBar", "toolbar", "tree",
  ];
  for (const area of areas) {
    it(`colors ${area}`, () => {
      const visible = Object.entries(colors).filter(([key, value]) => key.startsWith(area + ".") && value !== TRANSPARENT);
      assert.ok(visible.length > 0);
    });
  }

  it("does not use the misspelled peekView.background", () => assert.equal(colors["peekView.background"], undefined));

  it("marks active icons and tabs blue in both the classic and the new VS Code interface", () => {
    const active = [
      "activityBar.foreground", "panelTitle.activeForeground", "tab.activeForeground",
      "modernActivityBarItem.activeForeground", "modernTab.activeForeground", "modernEditorTab.activeForeground",
    ];
    for (const key of active) assert.equal(colors[key], palette.blue, key);
  });

  it("sets all 16 terminal colors", () => {
    for (const name of ["Black", "Red", "Green", "Yellow", "Blue", "Magenta", "Cyan", "White"]) {
      assert.ok(colors[`terminal.ansi${name}`], name);
      assert.ok(colors[`terminal.ansiBright${name}`], `Bright${name}`);
    }
  });

  it("uses only valid colors", () => {
    const valid = /^#[0-9A-F]{6}([0-9A-F]{2})?$/;
    for (const [key, value] of Object.entries(colors)) assert.match(value ?? "missing", valid, key);
    for (const rule of theme.tokenColors) {
      if (rule.settings.foreground) assert.match(rule.settings.foreground, valid, rule.name);
      else assert.ok(rule.settings.fontStyle !== undefined, `${rule.name} sets nothing`);
    }
    for (const [key, value] of Object.entries(theme.semanticTokenColors)) assert.match(value ?? "missing", valid, key);
  });
});

describe("syntax", () => {
  const cases = [
    ["Java keyword", "blue", ["source.java", "keyword.control.java"]],
    ["Java modifier", "blue", ["source.java", "storage.modifier.java"]],
    ["Java primitive type", "blue", ["source.java", "storage.type.primitive.java"]],
    ["Java class name", "violet", ["source.java", "entity.name.type.class.java"]],
    ["Java used type", "violet", ["source.java", "storage.type.java"]],
    ["Java annotation", "violet", ["source.java", "storage.type.annotation.java"]],
    ["Java method", "green", ["source.java", "entity.name.function.java"]],
    ["Java string", "sand", ["source.java", "string.quoted.double.java"]],
    ["Java number", "orange", ["source.java", "constant.numeric.decimal.java"]],
    ["Java null", "orange", ["source.java", "constant.language.java"]],
    ["Java operator", "text", ["source.java", "keyword.operator.assignment.java"]],
    ["Java variable", "text", ["source.java", "variable.other.object.java"]],
    ["SQL keyword", "blue", ["source.sql", "keyword.other.DML.sql"]],
    ["SQL function", "green", ["source.sql", "support.function.aggregate.sql"]],
    ["SQL created table", "green", ["source.sql", "meta.create.sql", "entity.name.function.sql"]],
    ["SQL type", "violet", ["source.sql", "storage.type.sql"]],
    ["SQL table", "text", ["source.sql", "constant.other.database-name.sql"]],
    ["SQL column", "text", ["source.sql", "constant.other.table-name.sql"]],
    ["SQL string", "sand", ["source.sql", "string.quoted.single.sql"]],
    ["SQL number", "orange", ["source.sql", "constant.numeric.sql"]],
    ["SQL operator", "comment", ["source.sql", "keyword.operator.comparison.sql"]],
    ["JSON key", "aqua", ["source.json", "string.json", "support.type.property-name.json"]],
    ["JSON key quote", "aqua", ["source.json", "string.json", "support.type.property-name.json", "punctuation.support.type.property-name.begin.json"]],
    ["JSON text", "sand", ["source.json", "string.quoted.double.json"]],
    ["JSON number", "orange", ["source.json", "constant.numeric.json"]],
    ["JSON true", "violet", ["source.json", "constant.language.json"]],
    ["JSON colon", "comment", ["source.json", "punctuation.separator.dictionary.key-value.json"]],
    ["YAML key", "aqua", ["source.yaml", "string.unquoted.plain.yaml", "entity.name.tag.yaml"]],
    ["YAML text", "sand", ["source.yaml", "string.unquoted.plain.out.yaml"]],
    ["YAML number", "orange", ["source.yaml", "string.unquoted.plain.out.yaml", "constant.numeric.integer.decimal.yaml"]],
    ["YAML true", "violet", ["source.yaml", "string.unquoted.plain.out.yaml", "constant.language.boolean.yaml"]],
    ["YAML anchor", "violet", ["source.yaml", "keyword.control.flow.anchor.yaml", "variable.other.anchor.yaml"]],
    ["YAML alias star", "violet", ["source.yaml", "keyword.control.flow.alias.yaml", "punctuation.definition.alias.yaml"]],
    ["XML tag", "aqua", ["text.xml", "meta.tag.xml", "entity.name.tag.localname.xml"]],
    ["XML attribute", "blue", ["text.xml", "meta.tag.xml", "entity.other.attribute-name.localname.xml"]],
    ["XML value", "sand", ["text.xml", "meta.tag.xml", "string.quoted.double.xml"]],
    ["XML entity", "violet", ["text.xml", "constant.character.entity.xml"]],
    ["XML entity sign", "violet", ["text.xml", "constant.character.entity.xml", "punctuation.definition.constant.xml"]],
    ["XML bracket", "comment", ["text.xml", "meta.tag.xml", "punctuation.definition.tag.xml"]],
    ["Markdown code fence", "sand", ["text.html.markdown", "markup.fenced_code.block.markdown", "punctuation.definition.markdown"]],
    ["bracket in Markdown code", "text", ["text.html.markdown", "markup.fenced_code.block.markdown", "meta.embedded.block.java", "punctuation.definition.parameters.begin.bracket.round.java"]],
    ["Comment", "comment", ["source.java", "comment.line.double-slash.java", "punctuation.definition.comment.java"]],
  ];
  for (const [label, name, scopes] of cases) {
    it(`${label} is ${name}`, () => assert.equal(colorOf(theme, scopes), palette[name]));
  }

  it("Java fields, parameters, constants and methods get different colors", () => {
    const semantic = theme.semanticTokenColors;
    const kinds = ["property", "parameter", "property.static.readonly", "method", "variable"];
    assert.equal(theme.semanticHighlighting, true);
    assert.equal(new Set(kinds.map((kind) => semantic[kind])).size, kinds.length);
  });

  it("only comments are italic, apart from Markdown emphasis", () => {
    const italic = theme.tokenColors.filter((rule) => rule.settings.fontStyle?.includes("italic"));
    assert.deepEqual(italic.map((rule) => rule.name), ["Comments", "Markdown italic"]);
  });
});

describe("package", () => {
  it("points to an existing theme file", () => {
    const [entry] = manifest.contributes.themes;
    assert.equal(entry.label, theme.name);
    assert.equal(entry.uiTheme, "vs-dark");
    assert.ok(existsSync(new URL(entry.path, root)));
  });

  it("theme file is up to date (run: npm run build)", () => {
    const file = new URL(manifest.contributes.themes[0].path, root);
    assert.equal(readFileSync(file, "utf8"), serialize(theme));
  });
});
