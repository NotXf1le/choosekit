export function parseSemIfLimit(args) {
  const index = args.indexOf("--limit");
  if (index === -1) return undefined;

  const value = args[index + 1];
  const limit = Number(value);
  if (!/^\d+$/.test(value ?? "") || !Number.isSafeInteger(limit) || limit < 1) {
    throw new TypeError("--limit must be a positive integer.");
  }
  return limit;
}
