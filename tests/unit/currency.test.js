import assert from "node:assert/strict";
import test from "node:test";
import { formatNaira } from "../../src/utils/currency.js";

test("formatNaira formats valid amounts with the Nigerian locale", () => {
  const naira = String.fromCodePoint(0x20a6);

  assert.equal(formatNaira(0), naira + "0");
  assert.equal(formatNaira(1800), naira + "1,800");
  assert.equal(formatNaira(1234.5678), naira + "1,234.568");
});

test("formatNaira preserves the pending fallback for invalid amounts", () => {
  assert.equal(formatNaira(Number.NaN), "Pending");
  assert.equal(formatNaira(Number.POSITIVE_INFINITY), "Pending");
  assert.equal(formatNaira(null), "Pending");
  assert.equal(formatNaira("1800"), "Pending");
});
