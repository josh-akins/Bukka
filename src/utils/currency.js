const NAIRA_SYMBOL = String.fromCodePoint(0x20a6);

export function formatNaira(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "Pending";
  }

  return NAIRA_SYMBOL + value.toLocaleString("en-NG");
}
