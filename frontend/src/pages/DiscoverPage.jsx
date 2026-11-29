import { useEffect, useMemo, useState } from 'react'
import AnimeCard from '../components/AnimeCard'
import Icon from '../components/Icon'
import { EmptyState } from '../components/UI'
import { animeData, genres } from '../data/animeData'

const statusOptions = ['Ongoing', 'Completed']
const typeOptions = ['TV', 'Movie', 'ONA']

export default function DiscoverPage({ navigate, searchParams }) {
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [selectedGenres, setSelectedGenres] = useState([])
  const [status, setStatus] = useState('')
  const [type, setType] = useState('')
  const [year, setYear] = useState(searchParams.get('year') || '')
  const [sort, setSort] = useState(searchParams.get('sort') || 'score')
  const [filterOpen, setFilterOpen] = useState(false)

  useEffect(() => setSearch(searchParams.get('search') || ''), [searchParams])

  const toggleGenre = (genre) => {
    setSelectedGenres((current) => current.includes(genre) ? current.filter((item) => item !== genre) : [...current, genre])
  }

  const resetFilters = () => {
    setSearch('')
    setSelectedGenres([])
    setStatus('')
    setType('')
    setYear('')
    setSort('score')
  }

  const results = useMemo(() => {
    const normalized = search.trim().toLowerCase()
    return animeData
      .filter((anime) => !normalized || anime.title.toLowerCase().includes(normalized) || anime.japaneseTitle.includes(search) || anime.genres.some((genre) => genre.toLowerCase().includes(normalized)))
      .filter((anime) => selectedGenres.length === 0 || selectedGenres.every((genre) => anime.genres.includes(genre)))
      .filter((anime) => !status || anime.status === status)
      .filter((anime) => !type || anime.type === type)
      .filter((anime) => !year || String(anime.year) === year)
      .sort((a, b) => {
        if (sort === 'title') return a.title.localeCompare(b.title)
        if (sort === 'year') return b.year - a.year
        if (sort === 'popular') return a.popularity - b.popularity
        return b.score - a.score
      })
  }, [search, selectedGenres, status, type, year, sort])

  const activeFilters = selectedGenres.length + Number(Boolean(status)) + Number(Boolean(type)) + Number(Boolean(year))

  const filters = (
    <>
      <div className="filter-group">
        <label>Genre</label>
        <div className="filter-checkboxes">
          {genres.map((genre) => (
            <label key={genre} className="check-row">
              <input type="checkbox" checked={selectedGenres.includes(genre)} onChange={() => toggleGenre(genre)} />
              <span className="custom-check"><Icon name="check" size={13} /></span>{genre}
            </label>
          ))}
        </div>
      </div>
      <div className="filter-group"><label>Status</label><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Semua status</option>{statusOptions.map((item) => <option key={item}>{item}</option>)}</select></div>
      <div className="filter-group"><label>Tipe</label><select value={type} onChange={(event) => setType(event.target.value)}><option value="">Semua tipe</option>{typeOptions.map((item) => <option key={item}>{item}</option>)}</select></div>
      <div className="filter-group"><label>Tahun rilis</label><select value={year} onChange={(event) => setYear(event.target.value)}><option value="">Semua tahun</option>{[2026, 2025, 2024].map((item) => <option key={item}>{item}</option>)}</select></div>
      <button className="button ghost full" onClick={resetFilters}><Icon name="reset" /> Reset filter</button>
    </>
  )

  return (
    <div className="page-container container discover-page">
      <div className="page-heading discover-heading">
        <div><span className="eyebrow">Katalog NimeDB</span><h1>Jelajahi Anime</h1><p>Temukan anime berdasarkan judul, genre, tahun, dan rating komunitas.</p></div>
        <div className="catalog-count"><strong>{animeData.length}+</strong><span>judul terkurasi</span></div>
      </div>

      <div className="discover-toolbar">
        <form className="catalog-search" onSubmit={(event) => event.preventDefault()}>
          <Icon name="search" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari judul, genre, atau kata kunci..." />
          {search && <button type="button" onClick={() => setSearch('')}><Icon name="close" size={17} /></button>}
        </form>
        <button className="button secondary mobile-filter-trigger" onClick={() => setFilterOpen((open) => !open)}><Icon name="filter" /> Filter {activeFilters > 0 && <span>{activeFilters}</span>}</button>
        <label className="sort-control"><span>Urutkan</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="score">Rating tertinggi</option><option value="popular">Paling populer</option><option value="year">Tahun terbaru</option><option value="title">Judul A-Z</option></select></label>
      </div>

      {filterOpen && <div className="mobile-filter-panel">{filters}</div>}

      <div className="discover-layout">
        <aside className="filter-sidebar">
          <div className="filter-sidebar-title"><h3>Filter</h3>{activeFilters > 0 && <span>{activeFilters} aktif</span>}</div>
          {filters}
        </aside>

        <section className="catalog-results">
          <div className="result-summary">
            <p>Menampilkan <strong>{results.length}</strong> hasil {search && <>untuk “<strong>{search}</strong>”</>}</p>
            {selectedGenres.length > 0 && <div className="active-filter-chips">{selectedGenres.map((genre) => <button key={genre} onClick={() => toggleGenre(genre)}>{genre}<Icon name="close" size={13} /></button>)}</div>}
          </div>
          {results.length ? (
            <div className="anime-grid four-columns">
              {results.map((anime) => <AnimeCard key={anime.id} anime={anime} navigate={navigate} />)}
            </div>
          ) : (
            <EmptyState icon="search" title="Anime tidak ditemukan" description="Coba ubah kata kunci atau kurangi filter yang dipilih." action="Reset pencarian" onAction={resetFilters} />
          )}
        </section>
      </div>
    </div>
  )
}
