/**
 * Turns a price label such as "$29.99" or "Item total: $39.98" into a number.
 * Keeping the parsing in one place makes the assertions readable.
 */
function toAmount(text) {
  const match = String(text).replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  if (!match) {
    throw new Error(`No amount found in "${text}"`);
  }
  return Number(match[0]);
}

/** Rounds to 2 decimals so 39.979999 compares as 39.98. */
function round2(value) {
  return Math.round(value * 100) / 100;
}

module.exports = { toAmount, round2 };
