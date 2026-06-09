export function jsonStringFromStringArray(values: string[]) {
  return JSON.stringify(values)
}

export function stringArrayFromJson(value: string) {
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : []
  } catch {
    return []
  }
}
