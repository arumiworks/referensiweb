import { describe, expect, it } from 'vitest'
import { questionMaker } from '../shared/questions.ts'
import { canPlay, ownIfp, parseStore, problemOf, readyQuestion } from '../shared/teacher-questions.ts'

describe('teacher questions', () => {
  it('keeps only complete questions from the device store', () => {
    const raw = JSON.stringify({
      questions: [
        { q: 'Ibu kota Jawa Timur?', options: ['Surabaya', 'Malang', 'Kediri'] },
        { q: '', options: ['A', 'B'] },
        { q: 'Sama', options: ['Ya', 'Ya'] },
        { pupil: 'Bima', score: 3 },
      ],
    })
    expect(parseStore(raw)).toEqual([{ q: 'Ibu kota Jawa Timur?', options: ['Surabaya', 'Malang', 'Kediri'] }])
    expect(parseStore('bukan json')).toEqual([])
    expect(parseStore(null)).toEqual([])
  })
  it('asks for two different answers', () => {
    expect(problemOf({ q: '2 + 2', options: ['4'] })).toBe('Isi paling sedikit dua jawaban yang berbeda.')
    expect(readyQuestion({ q: '  2 + 2  ', options: ['4', ' 5 ', ''] })).toEqual({ q: '2 + 2', options: ['4', '5'] })
  })
  it('lets a class play quiz and tug from two questions', () => {
    const questions = [
      { q: 'Planet terdekat dari Matahari?', options: ['Merkurius', 'Venus', 'Mars'] },
      { q: 'Hasil 9 × 3?', options: ['27', '18', '36', '21'] },
    ]
    expect(canPlay(questions)).toBe(true)
    expect(canPlay(questions.slice(0, 1))).toBe(false)
    const next = questionMaker(ownIfp(questions), () => 0.3)
    for (let i = 0; i < 8; i++) {
      const q = next()
      expect(q.options).toContain(q.answer)
      expect(new Set(q.options).size).toBe(q.options.length)
    }
  })
})
