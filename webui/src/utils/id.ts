export function createId(prefix = "t"): string {
  const rand =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Math.random()}`.slice(2)
  return `${prefix}_${rand}`
}

