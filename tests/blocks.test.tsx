import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FilterRail } from '../web/components/blocks/filter-rail.tsx'
import { GameTiles } from '../web/components/blocks/game-tiles.tsx'
import { MediaEmpty, MediaGrid } from '../web/components/blocks/media-grid.tsx'
import { NoticeLine, PageMessage } from '../web/components/blocks/page-message.tsx'
import { Pager } from '../web/components/blocks/pager.tsx'
import { SearchField } from '../web/components/blocks/search-field.tsx'
import { SideSheet } from '../web/components/blocks/side-sheet.tsx'
import { TopicList } from '../web/components/blocks/topic-list.tsx'
import { Button } from '../web/components/ui/button.tsx'

afterEach(cleanup)
const press = (name: string | RegExp, role = 'button') => fireEvent.click(screen.getByRole(role, { name }))
const subjects = [
  { id: 'ipas', name: 'IPAS' },
  { id: 'matematika', name: 'Matematika' },
]

describe('the pieces of a page', () => {
  it('picks a class and a subject, and takes a class away again', () => {
    const grade = vi.fn(),
      subject = vi.fn(),
      more = vi.fn()
    render(<FilterRail brand={<p>Pusat IFP</p>} grade="5" onGrade={grade} subjects={subjects} subject="ipas" onSubject={subject} onMore={more} />)
    press('PAUD', 'radio')
    press('Kelas 5', 'radio')
    expect(grade.mock.calls).toEqual([['0'], ['']])
    press('Matematika', 'radio')
    press('Semua mapel', 'radio')
    press('Lainnya', 'radio')
    expect(subject.mock.calls).toEqual([['matematika'], ['']])
    expect(more).toHaveBeenCalledOnce()
  })
  it('marks Lainnya for a subject that is not in the list, and opens the sheet again', () => {
    const subject = vi.fn(),
      more = vi.fn()
    render(<FilterRail brand={null} grade="" onGrade={() => {}} subjects={subjects} subject="seni" onSubject={subject} onMore={more} />)
    expect(screen.getByRole('radio', { name: 'Lainnya' }).getAttribute('aria-checked')).toBe('true')
    press('Lainnya', 'radio')
    expect(more).toHaveBeenCalledOnce()
    expect(subject).not.toHaveBeenCalled()
  })
  it('shows eight media at most, each one large link', () => {
    render(
      <MemoryRouter>
        <MediaGrid
          items={Array.from({ length: 9 }, (_, i) => ({ id: `m${i}`, to: `/ifp/m${i}`, title: `Media ${i}`, line: 'Kelas 5, 3 permainan', picture: null }))}
        />
      </MemoryRouter>,
    )
    expect(screen.getAllByRole('link')).toHaveLength(8)
    expect(screen.getByRole('link', { name: /Media 0/ }).getAttribute('href')).toBe('/ifp/m0')
  })
  it('turns the page, and stops at both ends', () => {
    const go = vi.fn(),
      { rerender } = render(<Pager page={1} pages={3} onPage={go} label="Halaman katalog" />)
    press('Sebelumnya')
    press('Berikutnya')
    expect(go.mock.calls).toEqual([[2]])
    rerender(<Pager page={3} pages={3} onPage={go} label="Halaman katalog" />)
    press('Berikutnya')
    expect(go).toHaveBeenCalledOnce()
  })
  it('empties the search field', () => {
    const change = vi.fn()
    render(<SearchField value="air" onChange={change} />)
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'awan' } })
    press('Kosongkan pencarian')
    expect(change.mock.calls).toEqual([['awan'], ['']])
  })
  it('opens a sheet and closes it with the large button', () => {
    render(
      <SideSheet trigger={<Button>Panduan guru</Button>} title="Panduan guru" about="Tarik tambang">
        <p>Sebelum main</p>
      </SideSheet>,
    )
    expect(screen.queryByText('Sebelum main')).toBeNull()
    press('Panduan guru')
    const sheet = screen.getByRole('dialog', { name: 'Panduan guru' })
    expect(within(sheet).getByText('Sebelum main')).toBeTruthy()
    press('Tutup')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('chooses a game', () => {
    const choose = vi.fn()
    render(
      <GameTiles
        label="Permainan"
        value="tug"
        onChange={choose}
        items={[
          { id: 'tug', name: 'Tarik tambang', picture: null },
          { id: 'sort', name: 'Pilah', picture: null },
        ]}
      />,
    )
    expect(screen.getByRole('radio', { name: 'Tarik tambang' }).getAttribute('aria-checked')).toBe('true')
    press('Pilah', 'radio')
    expect(choose).toHaveBeenCalledWith('sort')
  })
  it('opens one topic at a time', () => {
    render(
      <TopicList
        rows={[
          { id: 'a', title: 'Siklus air', line: '2 media', content: 'Isi pertama' },
          { id: 'b', title: 'Cuaca', line: '1 media', content: 'Isi kedua' },
        ]}
        first="a"
      />,
    )
    press(/Cuaca/)
    expect(screen.queryByText('Isi pertama')).toBeNull()
    expect(screen.getByText('Isi kedua')).toBeTruthy()
  })
  it('says what is wrong and what to do', () => {
    render(
      <>
        <PageMessage
          title="Halaman ini tidak ada"
          body="Buka katalog untuk mencari media lain."
          action={
            <Button asChild>
              <a href="/">Katalog</a>
            </Button>
          }
        />
        <MediaEmpty title="Belum ada media yang cocok" body="Pilih kelas lain." />
        <NoticeLine>Belum diperiksa guru.</NoticeLine>
      </>,
    )
    expect(screen.getByRole('link', { name: 'Katalog' })).toBeTruthy()
    expect(screen.getByRole('status').textContent).toContain('Belum ada media')
    expect(screen.getByRole('note').textContent).toBe('Belum diperiksa guru.')
  })
})
