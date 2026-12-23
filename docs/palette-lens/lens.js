/* Color work with no page attached. Works in a browser and in Node.
   Colors are [r, g, b] from 0 to 255, or OKLab [L, a, b] where L goes from 0 to 1. */
"use strict";

const linear = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gamma = (v) => {
  const s = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
  return Math.min(255, Math.max(0, Math.round(s * 255)));
};

// OKLab, by Björn Ottosson: https://bottosson.github.io/posts/oklab/
function toLab([r, g, b]) {
  r = linear(r); g = linear(g); b = linear(b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function toRgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    gamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    gamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    gamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

const hex = (rgb) => "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
// Hue counts more than lightness: a shadow of a color is still that color, an accent is not.
const HUE = 2;
const dist2 = (p, q) => (p[0] - q[0]) ** 2 + HUE * ((p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2);

/** Groups similar pixels into at most 4096 weighted points, so big images stay fast. */
function histogram(data) {
  const bins = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const bin = bins.get(key) ?? { sum: [0, 0, 0], n: 0 };
    for (let k = 0; k < 3; k++) bin.sum[k] += data[i + k];
    bin.n++;
    bins.set(key, bin);
  }
  return [...bins.values()].map((b) => ({ lab: toLab(b.sum.map((v) => v / b.n)), n: b.n }));
}

/** Palette of up to `count` colors from RGBA pixels, largest share first. Same image, same answer. */
function palette(data, count) {
  const points = histogram(data);
  if (!points.length) return [];
  const total = points.reduce((s, p) => s + p.n, 0);

  // First center: the most common color. Next ones: far from what we have, and not negligible.
  // The square root keeps small accents in play next to huge backgrounds.
  let centers = [points.reduce((a, b) => (b.n > a.n ? b : a)).lab];
  while (centers.length < Math.min(count, points.length)) {
    let best = null, top = 0;
    for (const p of points) {
      const score = Math.min(...centers.map((c) => dist2(c, p.lab))) * Math.sqrt(p.n);
      if (score > top) { top = score; best = p.lab; }
    }
    if (!best) break;
    centers.push(best);
  }

  // The same square root while grouping, or big flat areas drag every color toward them.
  let groups;
  for (let round = 0; round < 24; round++) {
    groups = centers.map(() => ({ sum: [0, 0, 0], weight: 0, n: 0 }));
    for (const p of points) {
      let near = 0;
      for (let i = 1; i < centers.length; i++) if (dist2(centers[i], p.lab) < dist2(centers[near], p.lab)) near = i;
      const w = Math.sqrt(p.n);
      for (let k = 0; k < 3; k++) groups[near].sum[k] += p.lab[k] * w;
      groups[near].weight += w;
      groups[near].n += p.n;
    }
    const next = groups.map((g, i) => (g.n ? g.sum.map((v) => v / g.weight) : centers[i]));
    const shift = Math.max(...next.map((c, i) => dist2(c, centers[i])));
    centers = next;
    if (shift < 1e-8) break;
  }
  return centers
    .map((lab, i) => ({ rgb: toRgb(lab), lab, share: groups[i].n / total }))
    .filter((c) => c.share > 0)
    .sort((a, b) => b.share - a.share);
}

/** WCAG contrast ratio, from 1 to 21. */
function contrast(a, b) {
  const lum = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Text and background pairs that reach `min`, strongest first. */
function readable(colors, min = 4.5) {
  const out = [];
  for (const back of colors) for (const text of colors) {
    if (back === text) continue;
    const ratio = contrast(back.rgb, text.rgb);
    if (ratio >= min) out.push({ back, text, ratio });
  }
  return out.sort((a, b) => b.ratio - a.ratio);
}

/** Replaces color by lightness, in `steps` flat tones: the squint test. Edits `data` in place. */
function values(data, steps) {
  for (let i = 0; i < data.length; i += 4) {
    const L = toLab([data[i], data[i + 1], data[i + 2]])[0];
    const tone = Math.min(steps - 1, Math.floor(L * steps)) / (steps - 1);
    data[i] = data[i + 1] = data[i + 2] = Math.round(tone * 255);
  }
  return data;
}

const css = (colors) => `:root {\n${colors.map((c, i) => `  --color-${i + 1}: ${hex(c.rgb)};`).join("\n")}\n}`;

const api = { contrast, css, hex, palette, readable, toLab, toRgb, values };
if (typeof module !== "undefined") module.exports = api;
else globalThis.Lens = api;
