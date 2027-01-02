export interface Topic {
  code: string
  subject: string
  grade: number
  semester: number
  title: string
  hours: number
  goals: string[]
  outcomes: string[]
  note?: string
}
export interface Outcome {
  code: string
  phase: string
  element: string
  text: string
}
export interface CurriculumFile {
  code: string
  name: string
  kind: string
  levels: string[]
  topics: Topic[]
  outcomes: Outcome[]
}
export const phaseOf = (grade: number) => (grade <= 2 ? 'A' : grade <= 4 ? 'B' : grade <= 6 ? 'C' : 'D')
/** Same id as Pusat Modul uses in /peta/<id>, for example mtk-4. */
export const mapId = (subjectCode: string, grade: number) => `${subjectCode.toLowerCase()}-${grade}`
export const PUSAT_MODUL = 'https://pusat-modul.sigrakapp.workers.dev'
