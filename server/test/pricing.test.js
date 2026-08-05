import assert from "node:assert/strict";
import { test } from "node:test";
import { estimatePrice } from "../src/db.js";

test("black & white A4 single copy uses base rate", () => {
  assert.equal(estimatePrice({ copies: 1, paperSize: "A4", colorMode: "bw" }), 20);
});

test("colour costs more than black & white", () => {
  const bw = estimatePrice({ copies: 1, paperSize: "A4", colorMode: "bw" });
  const color = estimatePrice({ copies: 1, paperSize: "A4", colorMode: "color" });
  assert.ok(color > bw);
});

test("A3 doubles the per-page price", () => {
  const a4 = estimatePrice({ copies: 2, paperSize: "A4", colorMode: "bw" });
  const a3 = estimatePrice({ copies: 2, paperSize: "A3", colorMode: "bw" });
  assert.equal(a3, a4 * 2);
});

test("price scales linearly with copies", () => {
  const one = estimatePrice({ copies: 1, paperSize: "A4", colorMode: "color" });
  const ten = estimatePrice({ copies: 10, paperSize: "A4", colorMode: "color" });
  assert.equal(ten, one * 10);
});
