import { useMemo } from 'react'
import AnimeCard from '../components/AnimeCard'
import Icon from '../components/Icon'
import { EmptyState, PageState, PosterArt, Score, SectionHeader } from '../components/UI'
import { useApp } from '../context/AppContext'

export default function HomePage({ navigate }) {
  const {
    animeData,
    catalogTotal,
    catalogLoading,
    catalogError,
    reloadCatalog,
    myList,
    addToList,
    reviews,
    threads,
  } = useApp()

  const featured = animeData[0]
  const inList = featured ? myList.some((item) => item.animeId === featured.id) : false
  const highestRated = animeData.slice(0, 5)
  const recent = useMemo(
    () => [...animeData].sort((a, b) => (b.startDate || '').localeCompare(a.startDate || '')).slice(0, 6),
    [animeData],
  )
  const genreCount = new Set(animeData.flatMap((anime) => anime.genres)).size
  const ongoingCount = animeData.filter((anime) => anime.statusCode === 'CURRENT').length
  const finishedCount = animeData.filter((anime) => anime.statusCode === 'FINISHED').length
  const latestReviews = reviews
    .map((review) => ({ ...review, anime: animeData.find((anime) => anime.id === review.animeId) }))
    .filter((review) => review.anime)
    .slice(0, 3)

  if (catalogLoading && !featured) {
    return <PageState title="Memuat NimeDB" description="Mengambil katalog anime asli dari backend..." />
  }

  if (catalogError && !featured) {
    return <PageState type="error" title="Katalog tidak dapat dimuat" description={catalogError} action="Coba lagi" onAction={reloadCatalog} />
  }

  if (!featured) {
    return <PageState type="error" title="Katalog masih kosong" description="Sinkronkan data Kitsu dari backend terlebih dahulu." action="Buka Discover" onAction={() => navigate('/discover')} />
  }

  return (
    <>
      <section className="hero-section">
        <div className="hero-grid container">
          <div className="hero-copy">
            <div className="hero-kicker"><span /> Pilihan katalog NimeDB</div>
            <h1>Temukan cerita yang <em>tinggal lebih lama.</em></h1>
            <p>{featured.synopsis?.slice(0, 260)}{featured.synopsis?.length > 260 ? '…' : ''}</p>
            <div className="hero-meta">
              <Score value={featured.score} />
              <span>{featured.year || '—'}</span>
              <span>{featured.type}</span>
              <span>{featured.episodes ? `${featured.episodes} Episode` : 'Episode berjalan'}</span>
              {featured.ageRating && <span className="age-chip">{featured.ageRating}</span>}
            </div>
            <div className="hero-actions">
              <button className="button primary" onClick={() => navigate(`/anime/${featured.slug}`)}><Icon name="play" fill="currentColor" /> Lihat Detail</button>
              <button className={`button secondary ${inList ? 'success' : ''}`} onClick={() => !inList && addToList(featured.id, 'Watching')}>
                <Icon name={inList ? 'check' : 'plus'} /> {inList ? 'Sudah di List' : 'Tambah ke List'}
              </button>
            </div>
          </div>
          <button className="hero-art" type="button" onClick={() => navigate(`/anime/${featured.slug}`)} aria-label={`Buka ${featured.title}`}>
            <div className="hero-glow" />
            <PosterArt anime={featured} size="hero" />
            <div className="hero-floating-card top"><small>Peringkat rating</small><strong>{featured.rank ? `#${featured.rank}` : '—'}</strong></div>
            <div className="hero-floating-card bottom"><span className="pulse-dot" /><div><small>Status</small><strong>{featured.status}</strong></div></div>
          </button>
        </div>
      </section>

      <section className="stats-strip">
        <div className="container stats-grid">
          <div><strong>{catalogTotal}</strong><span>Judul tersinkronisasi</span></div>
          <div><strong>{genreCount}</strong><span>Genre tersedia</span></div>
          <div><strong>{ongoingCount}</strong><span>Sedang tayang</span></div>
          <div><strong>{finishedCount}</strong><span>Telah selesai</span></div>
        </div>
      </section>

      <section className="content-section container">
        <SectionHeader eyebrow="Pilihan terbaik" title="Rating tertinggi" description="Urutan berdasarkan skor katalog yang tersimpan di NimeDB." action="Lihat semua" onAction={() => navigate('/discover?sort=rating')} />
        <div className="anime-grid five-columns">
          {highestRated.map((anime, index) => <AnimeCard key={anime.id} anime={anime} navigate={navigate} rank={index + 1} />)}
        </div>
      </section>

      <section className="content-section section-tint">
        <div className="container">
          <SectionHeader eyebrow="Berdasarkan tanggal rilis" title="Rilisan terbaru di katalog" description="Judul terbaru dari data yang telah disinkronkan." action="Jelajahi katalog" onAction={() => navigate('/discover?sort=newest')} />
          <div className="anime-grid three-columns">
            {recent.map((anime) => <AnimeCard key={anime.id} anime={anime} navigate={navigate} wide />)}
          </div>
        </div>
      </section>

      <section className="content-section container community-layout">
        <div className="community-main">
          <SectionHeader eyebrow="Dari komunitas" title="Review terbaru" />
          {latestReviews.length ? (
            <div className="home-review-list">
              {latestReviews.map((review) => (
                <article className="home-review" key={review.id}>
                  <div className="review-head">
                    <span className="avatar">{review.avatar}</span>
                    <div><strong>{review.user}</strong><small>mereview <button onClick={() => navigate(`/anime/${review.anime.slug}`)}>{review.anime.title}</button></small></div>
                    <span className="review-score"><Icon name="star" size={14} fill="currentColor" /> {review.rating}</span>
                  </div>
                  <p>{review.text}</p>
                  <footer><span>{review.date}</span><span>♡ {review.likes} menyukai</span></footer>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState icon="star" title="Belum ada review" description="Review yang dibuat pengguna akan tampil di sini." />
          )}
        </div>

        <aside className="schedule-card">
          <div className="schedule-header"><div><span className="eyebrow">Data aktual</span><h3>Katalog tersinkronisasi</h3></div><Icon name="database" /></div>
          <div className="schedule-list">
            {recent.slice(0, 4).map((anime) => (
              <button key={anime.id} onClick={() => navigate(`/anime/${anime.slug}`)}>
                <span className="schedule-day">{anime.year || '—'}</span>
                <span className="schedule-copy"><strong>{anime.title}</strong><small>{anime.type} · {anime.status}</small></span>
                <Icon name="chevronRight" size={16} />
              </button>
            ))}
          </div>
          <button className="button secondary full" onClick={() => navigate('/discover')}>Buka semua anime</button>
        </aside>
      </section>

      <section className="forum-teaser section-tint">
        <div className="container">
          <SectionHeader eyebrow="Forum NimeDB" title="Diskusi komunitas" description="Thread yang dibuat pengguna akan muncul di bagian ini." action="Masuk ke forum" onAction={() => navigate('/forum')} />
          {threads.length ? (
            <div className="thread-teaser-grid">
              {threads.slice(0, 3).map((thread) => (
                <button key={thread.id} className="thread-teaser" onClick={() => navigate(`/forum/${thread.id}`)}>
                  <span className="thread-category">{thread.category}</span>
                  <h3>{thread.title}</h3>
                  <p>{thread.excerpt}</p>
                  <footer><span className="avatar tiny">{thread.avatar}</span><span>{thread.author}</span><span className="thread-metric"><Icon name="message" size={15} /> {thread.replies}</span></footer>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState icon="message" title="Belum ada diskusi" description="Buat thread pertama dari halaman forum." action="Buka forum" onAction={() => navigate('/forum')} />
          )}
        </div>
      </section>
    </>
  )
}
