import { useTitle } from '../lib/api.ts'
import { OwnBoard } from '../play/own-board.tsx'

export default function Own() {
  useTitle('Soal sendiri')
  return <OwnBoard />
}
