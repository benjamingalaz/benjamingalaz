"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../lens.js");

const pixels = (...runs) => Uint8ClampedArray.from(runs.flatMap(([rgb, n, a = 255]) => Array(n).fill([...rgb, a]).flat()));

test("OKLab goes there and back", () => {
  for (const rgb of [[0, 0, 0], [255, 255, 255], [221, 138, 86], [15, 49, 59], [0, 0, 255], [1, 2, 3]]) assert.deepEqual(L.toRgb(L.toLab(rgb)), rgb);
  assert.ok(Math.abs(L.toLab([255, 255, 255])[0] - 1) < 1e-4);
});

test("contrast matches the WCAG extremes", () => {
  assert.equal(Math.round(L.contrast([0, 0, 0], [255, 255, 255])), 21);
  assert.equal(L.contrast([9, 9, 9], [9, 9, 9]), 1);
});

test("flat colors come back exactly, with their share", () => {
  const p = L.palette(pixels([[15, 49, 59], 700], [[246, 238, 218], 200], [[221, 138, 86], 100]), 3);
  assert.deepEqual(p.map((c) => L.hex(c.rgb)), ["#0f313b", "#f6eeda", "#dd8a56"]);
  assert.deepEqual(p.map((c) => c.share), [0.7, 0.2, 0.1]);
});

test("a small accent survives a big background", () => {
  const p = L.palette(pixels([[15, 49, 59], 5000], [[20, 55, 66], 4900], [[221, 138, 86], 100]), 3);
  assert.ok(p.some((c) => L.hex(c.rgb) === "#dd8a56"));
});

test("asks for more colors than there are", () => {
  assert.equal(L.palette(pixels([[10, 20, 30], 50]), 8).length, 1);
});

test("transparent pixels do not count", () => {
  assert.equal(L.palette(pixels([[200, 0, 0], 10, 0]), 4).length, 0);
  assert.equal(L.palette(pixels([[200, 0, 0], 10, 0], [[0, 90, 0], 5]), 4).length, 1);
});

test("readable pairs all pass, strongest first", () => {
  const pairs = L.readable(L.palette(pixels([[15, 49, 59], 7], [[246, 238, 218], 2], [[221, 138, 86], 1]), 3));
  assert.ok(pairs.length > 0 && pairs.every((p) => p.ratio >= 4.5));
  assert.deepEqual(pairs.map((p) => p.ratio), pairs.map((p) => p.ratio).sort((a, b) => b - a));
});

test("values keeps the order of light and dark, in few tones", () => {
  const d = L.values(pixels([[0, 0, 0], 1], [[15, 49, 59], 1], [[221, 138, 86], 1], [[255, 255, 255], 1]), 4);
  const tones = [d[0], d[4], d[8], d[12]];
  assert.deepEqual(tones, [...tones].sort((a, b) => a - b));
  assert.deepEqual([tones[0], tones[3]], [0, 255]);
});

test("exports CSS", () => {
  assert.equal(L.css([{ rgb: [1, 2, 3] }]), ":root {\n  --color-1: #010203;\n}");
});
