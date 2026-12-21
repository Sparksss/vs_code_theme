import { writeFileSync } from "node:fs";
import { serialize, theme } from "../src/theme.mjs";

const file = new URL("../themes/neonlock-color-theme.json", import.meta.url);
writeFileSync(file, serialize(theme));
console.log(`Built NeonLock: ${Object.keys(theme.colors).length} window colors, ${theme.tokenColors.length} syntax rules`);
