/** Safe descending sort for CMS rows with optional ISO date strings. */
export function sortBySubmittedAtDesc<T extends { submittedAt?: string }>(items: T[]): T[] {
  return [...(items ?? [])].sort((a, b) => {
    const left = a.submittedAt ?? ''
    const right = b.submittedAt ?? ''
    if (!left && !right) return 0
    if (!left) return 1
    if (!right) return -1
    return right.localeCompare(left)
  })
}

export function sortByUpdatedAtDesc<T extends { updatedAt?: string }>(items: T[]): T[] {
  return [...(items ?? [])].sort((a, b) => {
    const left = a.updatedAt ?? ''
    const right = b.updatedAt ?? ''
    if (!left && !right) return 0
    if (!left) return 1
    if (!right) return -1
    return right.localeCompare(left)
  })
}