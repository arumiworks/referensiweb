/** Subject keys used by IFPs. `map` lists the curriculum codes (from Pusat Modul) that belong to the subject. */
export const SUBJECTS = {
  matematika: { name: 'Matematika', map: ['MTK'], hue: 'blue' },
  'bahasa-indonesia': { name: 'Bahasa Indonesia', map: ['BIN'], hue: 'red' },
  ipas: { name: 'IPAS', map: ['IPAS'], hue: 'green' },
  ipa: { name: 'IPA', map: ['IPA'], hue: 'teal' },
  ips: { name: 'IPS', map: ['IPS'], hue: 'amber' },
  'bahasa-inggris': { name: 'Bahasa Inggris', map: ['BIG'], hue: 'violet' },
  pancasila: { name: 'Pendidikan Pancasila', map: ['PP'], hue: 'red' },
  pai: { name: 'PAI dan rumpunnya', map: ['PAI', 'FIK', 'AA', 'QH', 'SKI'], hue: 'green' },
  'bahasa-arab': { name: 'Bahasa Arab', map: ['BAR'], hue: 'teal' },
  informatika: { name: 'Informatika', map: ['INF'], hue: 'indigo' },
  kka: { name: 'Koding dan KA', map: ['KKA'], hue: 'indigo' },
  pjok: { name: 'PJOK', map: ['PJOK'], hue: 'orange' },
  seni: { name: 'Seni dan Budaya', map: ['SB', 'PKY'], hue: 'pink' },
  umum: { name: 'Lintas mapel', map: [], hue: 'slate' },
} as const
export type Subject = keyof typeof SUBJECTS
export const SUBJECT_KEYS = Object.keys(SUBJECTS) as [Subject, ...Subject[]]

/** How closely an IFP matches a classroom topic. */
export const LEVELS = { fondasi: 'PAUD', sd: 'SD/MI', smp: 'SMP/MTs', lanjut: 'Pengayaan' } as const
export const levelOf = (grade: number) => (grade < 1 ? 'fondasi' : grade < 7 ? 'sd' : grade < 10 ? 'smp' : 'lanjut')
export const gradeLabel = (grades: number[]) => {
  const g = [...grades].sort((a, b) => a - b)
  if (!g.length) return 'Semua kelas'
  if (g[0]! < 1) return g.length > 1 ? `PAUD sampai kelas ${g.at(-1)}` : 'PAUD'
  return g.length === 1 ? `Kelas ${g[0]}` : `Kelas ${g[0]} sampai ${g.at(-1)}`
}
