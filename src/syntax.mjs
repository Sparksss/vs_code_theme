import { palette as p } from "./palette.mjs";

const rule = (name, foreground, scope, fontStyle) => ({
  name,
  scope,
  settings: { ...(foreground && { foreground }), ...(fontStyle !== undefined && { fontStyle }) },
});

const code = [
  rule("Comments", p.comment, ["comment", "punctuation.definition.comment", "string.quoted.docstring"], "italic"),
  rule("Keywords", p.blue, ["keyword", "storage", "variable.language", "punctuation.definition.keyword"]),
  rule("Operators", p.text, ["keyword.operator"]),
  rule("Operators written as words", p.blue, [
    "keyword.operator.new",
    "keyword.operator.instanceof",
    "keyword.operator.expression",
    "keyword.operator.logical.python",
  ]),
  rule("Functions and methods", p.green, ["entity.name.function", "support.function", "meta.function-call.generic"]),
  rule("Types and annotations", p.violet, [
    "entity.name.type",
    "entity.name.class",
    "entity.other.inherited-class",
    "support.class",
    "support.type",
    "storage.type.java",
    "storage.type.generic.java",
    "storage.type.object.array.java",
    "storage.type.annotation",
    "punctuation.definition.annotation",
    "entity.name.function.decorator",
  ]),
  rule("Strings", p.sand, ["string", "punctuation.definition.string"]),
  rule("Escapes and patterns inside strings", p.orange, ["constant.character.escape", "string.regexp"]),
  rule("Numbers and constants", p.orange, ["constant", "variable.other.constant", "variable.other.enummember"]),
  rule("Variables and punctuation", p.text, [
    "variable",
    "punctuation",
    "meta.template.expression",
    "storage.modifier.import",
    "storage.modifier.package",
  ]),
  rule("Invalid", p.red, ["invalid"]),
];

const dataFiles = [
  rule("Keys and tags", p.aqua, ["support.type.property-name", "punctuation.support.type.property-name", "entity.name.tag"]),
  rule("Attributes", p.blue, ["entity.other.attribute-name"]),
  rule("Switches, anchors and entities", p.violet, [
    "source.json constant.language",
    "source.yaml constant.language",
    "keyword.control.flow.anchor.yaml punctuation.definition.anchor",
    "keyword.control.flow.alias.yaml punctuation.definition.alias",
    "variable.other.anchor.yaml",
    "variable.other.alias.yaml",
    "constant.character.entity",
    "constant.character.entity punctuation",
  ]),
  rule("Quiet separators", p.comment, [
    "source.json punctuation.separator",
    "source.yaml punctuation.separator",
    "source.sql keyword.operator",
    "punctuation.definition.tag",
    "punctuation.separator.namespace.xml",
  ]),
  rule("SQL data types", p.violet, ["source.sql storage.type"]),
  rule("SQL table and column names", p.text, ["constant.other.database-name.sql", "constant.other.table-name.sql"]),
];

const markdown = [
  rule("Markdown headings", p.blue, ["markup.heading", "markup.heading entity.name", "punctuation.definition.heading"], "bold"),
  rule("Markdown bold", p.white, ["markup.bold"], "bold"),
  rule("Markdown italic", p.white, ["markup.italic"], "italic"),
  rule("Markdown code", p.sand, ["markup.inline.raw", "markup.fenced_code.block punctuation.definition.markdown"]),
  rule("Markdown links", p.aqua, ["string.other.link", "markup.underline.link"]),
  rule("Markdown quotes", p.comment, ["markup.quote"]),
  rule("Markdown list markers", p.blue, ["punctuation.definition.list.begin"]),
  rule("Added lines", p.green, ["markup.inserted"]),
  rule("Changed lines", p.sand, ["markup.changed"]),
  rule("Deleted lines", p.red, ["markup.deleted"]),
];

/** Colors matched by text patterns. Works as soon as a file opens. */
export const tokenColors = [...code, ...dataFiles, ...markdown];

/** Colors matched by meaning. Used once a language extension has analysed the code. */
export const semanticTokenColors = {
  namespace: p.text,
  class: p.violet,
  interface: p.violet,
  enum: p.violet,
  record: p.violet,
  struct: p.violet,
  type: p.violet,
  typeParameter: p.violet,
  annotation: p.violet,
  annotationMember: p.aqua,
  decorator: p.violet,
  method: p.green,
  function: p.green,
  property: p.aqua,
  recordComponent: p.aqua,
  "property.static.readonly": p.orange,
  enumMember: p.orange,
  parameter: p.ice,
  variable: p.text,
  keyword: p.blue,
  modifier: p.blue,
};
