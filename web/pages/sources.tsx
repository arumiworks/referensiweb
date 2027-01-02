import { useState } from 'react'
import { Link } from 'react-router'
import type { Source } from '../../shared/ifp.ts'
import type { Mode } from '../../shared/modes.ts'
import { MODES } from '../../shared/modes.ts'
import { PageMessage } from '../components/blocks/page-message.tsx'
import { SearchField } from '../components/blocks/search-field.tsx'
import { TopicList } from '../components/blocks/topic-list.tsx'
import { Icon } from '../components/icon.tsx'
import { Button } from '../components/ui/button.tsx'
import { useApi, useTitle } from '../lib/api.ts'

export default function Sources() {
  useTitle('Sumber')
  const { data, error, retry } = useApi<{ items: { site: string; url: string; checked: string; note?: string; items: Source[] }[] }>('/sources')
  const [q, setQ] = useState('')
  if (error) return <PageMessage title="Daftar sumber belum bisa dimuat" body={error.message} action={<Button onClick={retry}>Coba lagi</Button>} />
  if (!data) return <p className="grid h-dvh place-items-center bg-background text-[1.75rem] text-muted-foreground">Memuat sumber</p>
  const all = data.items.flatMap((s) => s.items),
    n = (k: Source['fit']) => all.filter((x) => x.fit === k).length,
    find = q.trim().toLowerCase()
  const shown = data.items.map((s) => ({ ...s, items: s.items.filter((x) => !find || x.title.toLowerCase().includes(find)) })).filter((s) => s.items.length)
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background px-12 py-10 text-foreground">
      <p>
        <Link to="/" className="inline-flex items-center gap-3 font-display text-[1.5rem] font-bold no-underline">
          <Icon name="return" size="2rem" />
          Katalog
        </Link>
      </p>
      <h1 className="mt-6 font-display text-[2.75rem] leading-none font-extrabold">Sumber</h1>
      <p className="mt-4 max-w-[60rem] text-[1.75rem] leading-snug text-muted-foreground">
        Kami mendata {all.length} judul dari {data.items.length} situs. Untuk {n('same')} judul, topik dan cara bermainnya serupa. Untuk {n('topic')} judul,
        topiknya sama tetapi cara bermainnya berbeda. Ada {n('none')} judul yang tidak kami ambil.
      </p>
      <p className="mt-4 max-w-[60rem] text-[1.75rem] leading-snug text-muted-foreground">
        Kami mencocokkan dari judul dan keterangan di katalog tiap situs, tanpa membuka permainannya. Isi, kode, dan gambar di sini buatan sendiri.
      </p>
      <div className="mt-8">
        <SearchField value={q} onChange={setQ} label="Cari judul" />
      </div>
      {shown.length === 0 && <p className="mt-8 text-[1.75rem] text-muted-foreground">Judul itu tidak ada. Coba kata lain.</p>}
      <div className="mt-8 min-h-0 flex-1 overflow-y-auto pb-4">
        <TopicList
          {...(find && shown[0] ? { first: shown[0].site } : {})}
          rows={shown.map((s) => ({
            id: s.site,
            title: s.site,
            line: `${s.items.length} judul`,
            content: (
              <div className="text-[1.5rem] leading-snug">
                <p className="mb-4 text-muted-foreground">
                  <a href={s.url}>Buka situs {s.site}</a>, dilihat{' '}
                  {new Date(s.checked).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
                <ul>
                  {s.items.map((x, i) => (
                    <li key={i} className="grid min-h-16 items-center gap-x-8 border-t-[3px] border-border py-3 sm:grid-cols-2">
                      <span>{x.title}</span>
                      <span className="text-muted-foreground">
                        {x.ifp ? (
                          <>
                            <Link className="inline-flex min-h-16 items-center" to={x.mode ? `/main/${x.ifp}/${x.mode}` : `/ifp/${x.ifp}`}>
                              {x.mode ? MODES[x.mode as Mode].name : 'Buka media'}
                            </Link>
                            {x.fit === 'topic' ? ', cara bermain berbeda' : ''}
                          </>
                        ) : (
                          x.why
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ),
          }))}
        />
      </div>
    </div>
  )
}
