import { semanticTokenColors, tokenColors } from "./syntax.mjs";
import { workbench } from "./workbench.mjs";

export const theme = {
  $schema: "vscode://schemas/color-theme",
  name: "NeonLock",
  type: "dark",
  semanticHighlighting: true,
  colors: workbench,
  tokenColors,
  semanticTokenColors,
};

/** The exact text of the theme file VS Code loads. */
export const serialize = (source) => JSON.stringify(source, null, 2) + "\n";
