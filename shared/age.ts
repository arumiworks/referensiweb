/** How a board looks depends on who stands in front of it. */
export type Band = 'early' | 'middle' | 'teen'
export const bandOf = (grades: readonly number[]): Band => {
  if (!grades.length) return 'middle'
  const mean = grades.reduce((a, b) => a + b, 0) / grades.length
  return mean <= 2.5 ? 'early' : mean < 7 ? 'middle' : 'teen'
}
