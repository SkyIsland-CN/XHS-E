export function maskSecret(input: string, head = 6, tail = 4): string {
  const value = input.trim()
  if (!value) return ""
  if (value.length <= head + tail) return "•".repeat(Math.max(8, value.length))
  return `${value.slice(0, head)}…${value.slice(-tail)}`
}

