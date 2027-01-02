import { type OwnQuestion, parseStore, STORE_KEY } from '../../shared/teacher-questions.ts'

export function loadOwn(): OwnQuestion[] {
  try {
    return parseStore(localStorage.getItem(STORE_KEY))
  } catch {
    return []
  }
}

export function saveOwn(questions: readonly OwnQuestion[]) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ questions }))
  } catch {
    /* The board still holds the questions until the page is closed. */
  }
}
