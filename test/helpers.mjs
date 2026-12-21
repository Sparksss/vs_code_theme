const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function luminance(hex) {
  const [r, g, b] = channels(hex)
    .map((c) => c / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two opaque colors, from 1 (same) to 21 (black on white). */
export function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** The opaque color you see when a possibly see-through color lies on an opaque one. */
export function flatten(overlay, base) {
  const opacity = overlay.length === 9 ? parseInt(overlay.slice(7), 16) / 255 : 1;
  const under = channels(base);
  const mixed = channels(overlay).map((c, i) => Math.round(c * opacity + under[i] * (1 - opacity)));
  return "#" + mixed.map((c) => c.toString(16).padStart(2, "0")).join("").toUpperCase();
}

const matches = (selector, scope) => scope === selector || scope.startsWith(selector + ".");

/** Matches a selector such as "source.sql keyword" and scores it; null when it does not match. */
function score(selector, scopes) {
  const parts = selector.split(" ");
  const target = parts.pop();
  let depth = scopes.length - 1;
  while (depth >= 0 && !matches(target, scopes[depth])) depth--;
  if (depth < 0) return null;
  let parent = depth - 1;
  for (const part of [...parts].reverse()) {
    while (parent >= 0 && !matches(part, scopes[parent])) parent--;
    if (parent < 0) return null;
    parent--;
  }
  return [depth, target.split(".").length, parts.length];
}

/** Finds a token's color the way VS Code does: innermost scope first, then the most specific rule. */
export function colorOf(theme, scopes) {
  let best = { rank: [-1, 0, 0], color: theme.colors["editor.foreground"] };
  for (const rule of theme.tokenColors) {
    if (!rule.settings.foreground) continue;
    for (const selector of [rule.scope].flat()) {
      const rank = score(selector, scopes);
      if (!rank) continue;
      const firstDifference = rank.findIndex((value, i) => value !== best.rank[i]);
      if (firstDifference === -1 || rank[firstDifference] > best.rank[firstDifference]) {
        best = { rank, color: rule.settings.foreground };
      }
    }
  }
  return best.color;
}
