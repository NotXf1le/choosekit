export function parseSemIfLimit(args) {
  if (args.some((arg) => arg.startsWith("--limit="))) {
    throw new TypeError("Pass --limit and its value separately, e.g. --limit 2.");
  }
  const index = args.indexOf("--limit");
  if (index === -1) return undefined;
  if (index !== args.lastIndexOf("--limit")) {
    throw new TypeError("--limit can only be specified once.");
  }

  const value = args[index + 1];
  const limit = Number(value);
  if (!/^\d+$/.test(value ?? "") || !Number.isSafeInteger(limit) || limit < 1) {
    throw new TypeError("--limit must be a positive integer.");
  }
  return limit;
}
