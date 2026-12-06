import { useEffect, useMemo, useState } from 'react'
import AnimeCard from '../components/AnimeCard'
import Icon from '../components/Icon'
import { EmptyState, PageState } from '../components/UI'
import { useApp } from '../context/AppContext'
import { getAnimeList } from '../services/api'

const statusOptions = [
  { value: 'CURRENT', label: 'Sedang tayang' },
  { value: 'FINISHED', label: 'Selesai' },
  { value: 'UPCOMING', label: 'Akan datang' },
  { value: 'TBA', label: 'Belum diumumkan' },
]

const typeOptions = ['TV', 'MOVIE', 'OVA', 'ONA', 'SPECIAL', 'MUSIC']
const validSorts = ['rating', 'popularity', 'newest', 'title', 'updated']

export default function DiscoverPage({ navigate, searchParams }) {
  const { animeData, catalogTotal } = useApp()
  const initialSort = searchParams.get('sort') === 'popular' ? 'popularity' : searchParams.get('sort')
  const [search, setSearch] = useState(searchParams.get('search') || searchParams.get('q') || '')
  const [genre, setGenre] = useState(searchParams.get('genre') || '')
  const [status, setStatus] = useState('')
  const [type, setType] = useState('')
  const [year, setYear] = useState(searchParams.get('year') || '')
  const [sort, setSort] = useState(validSorts.includes(initialSort) ? initialSort : 'rating')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState({ data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [reloadToken, setReloadToken] = useState(0)

  const genres = useMemo(
    () => [...new Map(animeData.flatMap((anime) => anime.genreDetails).map((item) => [item.slug, item])).values()].sort((a, b) => a.name.localeCompare(b.name)),
    [animeData],
  )
  const years = useMemo(
    () => [...new Set(animeData.map((anime) => anime.year).filter(Boolean))].sort((a, b) => b - a),
    [animeData],
  )

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setLoading(true)
      setError('')

      try {
        const response = await getAnimeList(
          { page, limit: 20, q: search.trim(), genre, status, type, year, sort },
          { signal: controller.signal },
        )
        setResult(response)
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Katalog gagal dimuat.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 300)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [search, genre, status, type, year, sort, page, reloadToken])

  const updateFilter = (setter, value) => {
    setter(value)
    setPage(1)
  }

  const resetFilters = () => {
    setSearch('')
    setGenre('')
    setStatus('')
    setType('')
    setYear('')
    setSort('rating')
    setPage(1)
  }

  const activeFilters = Number(Boolean(genre)) + Number(Boolean(status)) + Number(Boolean(type)) + Number(Boolean(year))

  const filters = (
    <>
      <div className="filter-group">
        <label>Genre</label>
        <div className="filter-checkboxes">
          {genres.map((item) => (
            <label key={item.slug} className="check-row">
              <input type="checkbox" checked={genre === item.slug} onChange={() => updateFilter(setGenre, genre === item.slug ? '' : item.slug)} />
              <span className="custom-check"><Icon name="check" size={13} /></span>{item.name}
            </label>
          ))}
        </div>
      </div>
      <div className="filter-group"><label>Status</label><select value={status} onChange={(event) => updateFilter(setStatus, event.target.value)}><option value="">Semua status</option>{statusOptions.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}</select></div>
      <div className="filter-group"><label>Tipe</label><select value={type} onChange={(event) => updateFilter(setType, event.target.value)}><option value="">Semua tipe</option>{typeOptions.map((item) => <option value={item} key={item}>{item}</option>)}</select></div>
      <div className="filter-group"><label>Tahun rilis</label><select value={year} onChange={(event) => updateFilter(setYear, event.target.value)}><option value="">Semua tahun</option>{years.map((item) => <option key={item}>{item}</option>)}</select></div>
      <button className="button ghost full" onClick={resetFilters}><Icon name="reset" /> Reset filter</button>
    </>
  )

  return (
    <div className="page-container container discover-page">
      <div className="page-heading discover-heading">
        <div><span className="eyebrow">Katalog NimeDB</span><h1>Jelajahi Anime</h1><p>Temukan anime asli berdasarkan judul, genre, tahun, dan rating.</p></div>
        <div className="catalog-count"><strong>{catalogTotal}</strong><span>judul tersinkronisasi</span></div>
      </div>

      <div className="discover-toolbar">
        <form className="catalog-search" onSubmit={(event) => event.preventDefault()}>
          <Icon name="search" />
          <input value={search} onChange={(event) => updateFilter(setSearch, event.target.value)} placeholder="Cari judul anime..." />
          {search && <button type="button" onClick={() => updateFilter(setSearch, '')}><Icon name="close" size={17} /></button>}
        </form>
        <button className="button secondary mobile-filter-trigger" onClick={() => setFilterOpen((open) => !open)}><Icon name="filter" /> Filter {activeFilters > 0 && <span>{activeFilters}</span>}</button>
        <label className="sort-control"><span>Urutkan</span><select value={sort} onChange={(event) => updateFilter(setSort, event.target.value)}><option value="rating">Rating tertinggi</option><option value="popularity">Paling populer</option><option value="newest">Tahun terbaru</option><option value="title">Judul A-Z</option><option value="updated">Terakhir diperbarui</option></select></label>
      </div>

      {filterOpen && <div className="mobile-filter-panel">{filters}</div>}

      <div className="discover-layout">
        <aside className="filter-sidebar">
          <div className="filter-sidebar-title"><h3>Filter</h3>{activeFilters > 0 && <span>{activeFilters} aktif</span>}</div>
          {filters}
        </aside>

        <section className="catalog-results">
          <div className="result-summary">
            <p>Menampilkan <strong>{result.data.length}</strong> dari <strong>{result.meta.total}</strong> hasil {search && <>untuk “<strong>{search}</strong>”</>}</p>
            {genre && <div className="active-filter-chips"><button onClick={() => updateFilter(setGenre, '')}>{genre}<Icon name="close" size={13} /></button></div>}
          </div>

          {error ? (
            <PageState type="error" title="Katalog gagal dimuat" description={error} action="Coba lagi" onAction={() => setReloadToken((value) => value + 1)} />
          ) : loading ? (
            <PageState title="Memuat katalog" description="Mengambil data anime dari NimeDB API..." />
          ) : result.data.length ? (
            <>
              <div className="anime-grid four-columns">
                {result.data.map((anime) => <AnimeCard key={anime.id} anime={anime} navigate={navigate} />)}
              </div>
              {result.meta.totalPages > 1 && (
                <div className="catalog-pagination">
                  <button className="button secondary small" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}><Icon name="chevronLeft" /> Sebelumnya</button>
                  <span>Halaman <strong>{page}</strong> dari <strong>{result.meta.totalPages}</strong></span>
                  <button className="button secondary small" disabled={page >= result.meta.totalPages} onClick={() => setPage((value) => value + 1)}>Berikutnya <Icon name="chevronRight" /></button>
                </div>
              )}
            </>
          ) : (
            <EmptyState icon="search" title="Anime tidak ditemukan" description="Coba ubah kata kunci atau kurangi filter yang dipilih." action="Reset pencarian" onAction={resetFilters} />
          )}
        </section>
      </div>
    </div>
  )
}
