import { useMemo, useState } from 'react'
import Icon from '../components/Icon'
import { EmptyState, PosterArt, Toggle } from '../components/UI'
import { useApp } from '../context/AppContext'

const tabs = ['All', 'Watching', 'Completed', 'Plan to Watch', 'On Hold', 'Dropped']

export default function MyListPage({ navigate }) {
  const { animeData, myList, listIsPublic, setListIsPublic, updateListItem, removeFromList } = useApp()
  const [activeTab, setActiveTab] = useState('All')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('updated')

  const items = useMemo(() => {
    const normalized = search.toLowerCase().trim()
    return myList
      .map((record) => ({ ...record, anime: animeData.find((anime) => anime.id === record.animeId) }))
      .filter((record) => record.anime)
      .filter((record) => activeTab === 'All' || record.status === activeTab)
      .filter((record) => !normalized || record.anime.title.toLowerCase().includes(normalized))
      .sort((a, b) => {
        if (sort === 'title') return a.anime.title.localeCompare(b.anime.title)
        if (sort === 'score') return b.score - a.score
        if (sort === 'progress') return (b.progress / Math.max(1, b.anime.episodes || b.progress)) - (a.progress / Math.max(1, a.anime.episodes || a.progress))
        return b.addedAt.localeCompare(a.addedAt)
      })
  }, [animeData, myList, activeTab, search, sort])

  const completed = myList.filter((item) => item.status === 'Completed').length
  const watching = myList.filter((item) => item.status === 'Watching').length
  const episodes = myList.reduce((sum, item) => sum + item.progress, 0)
  const scored = myList.filter((item) => item.score > 0)
  const average = scored.length ? scored.reduce((sum, item) => sum + item.score, 0) / scored.length : 0

  const counts = Object.fromEntries(tabs.map((tab) => [tab, tab === 'All' ? myList.length : myList.filter((item) => item.status === tab).length]))

  return (
    <div className="my-list-page">
      <section className="list-hero">
        <div className="container list-hero-grid">
          <div><span className="eyebrow">Koleksi pribadi</span><h1>My Anime List</h1><p>Catat progres, berikan skor, dan atur semua tontonanmu dalam satu tempat.</p></div>
          <div className="list-visibility"><div><Icon name={listIsPublic ? 'globe' : 'lock'} /><span><strong>{listIsPublic ? 'List publik' : 'List privat'}</strong><small>{listIsPublic ? 'Member lain dapat melihat status tontonanmu' : 'Hanya kamu yang dapat melihat list ini'}</small></span></div><Toggle checked={listIsPublic} onChange={setListIsPublic} /></div>
        </div>
      </section>

      <div className="container list-content">
        <section className="list-stats">
          <div><span className="stat-icon green"><Icon name="play" /></span><p><strong>{watching}</strong><span>Sedang ditonton</span></p></div>
          <div><span className="stat-icon cyan"><Icon name="check" /></span><p><strong>{completed}</strong><span>Selesai ditonton</span></p></div>
          <div><span className="stat-icon amber"><Icon name="star" /></span><p><strong>{average.toFixed(1)}</strong><span>Rata-rata skor</span></p></div>
          <div><span className="stat-icon purple"><Icon name="play" /></span><p><strong>{episodes}</strong><span>Episode ditonton</span></p></div>
        </section>

        <section className="list-panel">
          <div className="list-tabs">
            {tabs.map((tab) => <button key={tab} className={activeTab === tab ? 'active' : ''} onClick={() => setActiveTab(tab)}>{tab}<span>{counts[tab]}</span></button>)}
          </div>
          <div className="list-toolbar">
            <label className="inline-search"><Icon name="search" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari di list kamu..." /></label>
            <label className="inline-sort">Urutkan <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="updated">Baru ditambahkan</option><option value="title">Judul A-Z</option><option value="score">Skor saya</option><option value="progress">Progres</option></select></label>
          </div>

          {items.length ? (
            <div className="list-table-wrap">
              <table className="anime-list-table">
                <thead><tr><th>Anime</th><th>Status</th><th>Progres</th><th>Skor</th><th aria-label="Aksi" /></tr></thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.animeId}>
                      <td><button className="list-anime" onClick={() => navigate(`/anime/${item.anime.slug}`)}><PosterArt anime={item.anime} size="thumb" /><span><strong>{item.anime.title}</strong><small>{item.anime.type} · {item.anime.year || '—'} · {item.anime.genres.slice(0, 2).join(', ')}</small></span></button></td>
                      <td><select className={`status-select status-${item.status.toLowerCase().replaceAll(' ', '-')}`} value={item.status} onChange={(event) => updateListItem(item.animeId, { status: event.target.value })}><option>Watching</option><option>Completed</option><option>Plan to Watch</option><option>On Hold</option><option>Dropped</option></select></td>
                      <td>
                        <div className="episode-control"><button disabled={item.progress <= 0} onClick={() => updateListItem(item.animeId, { progress: Math.max(0, item.progress - 1) })}><Icon name="minus" size={15} /></button><span><strong>{item.progress}</strong> / {item.anime.episodes ?? '?'}</span><button disabled={Boolean(item.anime.episodes && item.progress >= item.anime.episodes)} onClick={() => updateListItem(item.animeId, { progress: item.anime.episodes ? Math.min(item.anime.episodes, item.progress + 1) : item.progress + 1, ...(item.anime.episodes && item.progress + 1 === item.anime.episodes ? { status: 'Completed' } : {}) })}><Icon name="plus" size={15} /></button></div>
                        <div className="mini-progress"><span style={{ width: `${item.anime.episodes ? (item.progress / item.anime.episodes) * 100 : 0}%` }} /></div>
                      </td>
                      <td><label className="score-select"><Icon name="star" fill="currentColor" size={15} /><select value={item.score} onChange={(event) => updateListItem(item.animeId, { score: Number(event.target.value) })}><option value="0">-</option>{Array.from({ length: 10 }, (_, index) => 10 - index).map((number) => <option value={number} key={number}>{number}</option>)}</select></label></td>
                      <td><button className="icon-button danger-hover" onClick={() => removeFromList(item.animeId)} aria-label={`Hapus ${item.anime.title}`}><Icon name="trash" size={17} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon="bookmark" title="Belum ada anime di sini" description={search ? 'Tidak ada judul yang cocok dengan pencarianmu.' : 'Tambahkan anime dari katalog untuk mulai menyusun daftar.'} action="Jelajahi anime" onAction={() => navigate('/discover')} />
          )}
        </section>
      </div>
    </div>
  )
}
