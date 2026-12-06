import { useEffect, useMemo, useState } from 'react'
import AnimeCard from '../components/AnimeCard'
import Icon from '../components/Icon'
import { EmptyState, PageState, PosterArt, SectionHeader, Stars } from '../components/UI'
import { useApp } from '../context/AppContext'
import { getAnimeDetail } from '../services/api'

function ReviewCard({ review, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(review.text)
  const [rating, setRating] = useState(review.rating)

  const save = () => {
    if (!text.trim()) return
    onUpdate(review.id, text.trim(), rating)
    setEditing(false)
  }

  return (
    <article className="review-card">
      <header>
        <span className="avatar">{review.avatar}</span>
        <div><strong>{review.user}</strong><span>{review.date} {review.edited && '· diedit'}</span></div>
        <span className="review-score"><Icon name="star" fill="currentColor" size={14} />{review.rating}/10</span>
      </header>
      {editing ? (
        <div className="inline-edit-form">
          <Stars value={rating} onChange={setRating} size={16} />
          <textarea value={text} onChange={(event) => setText(event.target.value)} />
          <div><button className="button ghost small" onClick={() => { setEditing(false); setText(review.text); setRating(review.rating) }}>Batal</button><button className="button primary small" onClick={save}>Simpan</button></div>
        </div>
      ) : <p>{review.text}</p>}
      <footer>
        <button><Icon name="heart" size={15} /> {review.likes} membantu</button>
        {review.mine && !editing && <span className="review-owner-actions"><button onClick={() => setEditing(true)}><Icon name="edit" size={14} /> Edit</button><button className="danger" onClick={() => onDelete(review.id)}><Icon name="trash" size={14} /> Hapus</button></span>}
      </footer>
    </article>
  )
}

export default function AnimeDetailPage({ slug, navigate }) {
  const {
    animeData,
    myList,
    favorites,
    reviews,
    threads,
    addToList,
    updateListItem,
    removeFromList,
    toggleFavorite,
    addReview,
    updateReview,
    deleteReview,
  } = useApp()
  const [anime, setAnime] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const [tab, setTab] = useState('overview')
  const [reviewText, setReviewText] = useState('')
  const [reviewRating, setReviewRating] = useState(0)
  const [showFullSynopsis, setShowFullSynopsis] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')

    getAnimeDetail(slug, { signal: controller.signal })
      .then(setAnime)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.status === 404 ? 'Anime tidak ditemukan.' : requestError.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [slug, reloadToken])

  const related = useMemo(() => {
    if (!anime) return []
    return animeData
      .filter((item) => item.id !== anime.id && item.genres.some((genre) => anime.genres.includes(genre)))
      .slice(0, 4)
  }, [anime, animeData])
  const listItem = anime ? myList.find((item) => item.animeId === anime.id) : null
  const isFavorite = anime ? favorites.includes(anime.id) : false
  const animeReviews = anime ? reviews.filter((review) => review.animeId === anime.id) : []
  const animeThreads = anime ? threads.filter((thread) => thread.animeId === anime.id) : []
  const localRatingAverage = animeReviews.length
    ? animeReviews.reduce((sum, review) => sum + review.rating, 0) / animeReviews.length
    : null

  if (loading) {
    return <PageState title="Memuat detail anime" description="Mengambil informasi terbaru dari NimeDB API..." />
  }

  if (error || !anime) {
    return <PageState type="error" title="Detail anime tidak tersedia" description={error} action="Coba lagi" onAction={() => setReloadToken((value) => value + 1)} />
  }

  const submitReview = (event) => {
    event.preventDefault()
    if (!reviewText.trim() || !reviewRating) return
    addReview(anime.id, reviewRating, reviewText.trim())
    setReviewText('')
    setReviewRating(0)
  }

  const episodeTotal = anime.episodes
  const progressPercent = episodeTotal ? Math.min(100, (listItem?.progress || 0) / episodeTotal * 100) : 0
  const infoRows = [
    ['Format', anime.type],
    ['Episode', episodeTotal ?? 'Belum diketahui'],
    ['Status', anime.status],
    ['Tayang', `${anime.season} ${anime.year || ''}`.trim()],
    ['Durasi', anime.duration],
    ['Studio', anime.studio],
    ['Rating usia', anime.ageRating || 'Belum tersedia'],
    ['Sumber', anime.source],
  ]

  return (
    <div className="anime-detail-page">
      <section className="detail-hero" style={{ '--detail-dark': anime.colors[0], '--detail-accent': anime.colors[1] }}>
        <div className="detail-hero-pattern"><span /><span /><span /></div>
        <div className="container detail-hero-content">
          <PosterArt anime={anime} size="detail" />
          <div className="detail-copy">
            <div className="detail-breadcrumb"><button onClick={() => navigate('/')}>Beranda</button><Icon name="chevronRight" size={14} /><button onClick={() => navigate('/discover')}>Anime</button><Icon name="chevronRight" size={14} /><span>{anime.title}</span></div>
            <div className="detail-tags"><span>{anime.status}</span><span>{anime.type}</span>{anime.ageRating && <span>{anime.ageRating}</span>}</div>
            <h1>{anime.title}</h1>
            {anime.japaneseTitle && <p className="japanese-title">{anime.japaneseTitle}</p>}
            <div className="detail-rating-row">
              <div className="big-score"><Icon name="star" fill="currentColor" size={23} /><strong>{anime.score ? anime.score.toFixed(2) : '—'}</strong><span>Skor katalog<br />sumber {anime.source}</span></div>
              <div><small>Peringkat</small><strong>{anime.rank ? `#${anime.rank}` : '—'}</strong></div>
              <div><small>Popularitas</small><strong>{anime.popularity ? `#${anime.popularity}` : '—'}</strong></div>
            </div>
            <div className="detail-actions">
              {listItem ? (
                <label className="status-select-button"><Icon name="check" /><select value={listItem.status} onChange={(event) => updateListItem(anime.id, { status: event.target.value })}><option>Watching</option><option>Completed</option><option>Plan to Watch</option><option>On Hold</option><option>Dropped</option></select></label>
              ) : (
                <button className="button primary" onClick={() => addToList(anime.id)}><Icon name="plus" /> Tambah ke My List</button>
              )}
              <button className={`button icon-text ${isFavorite ? 'favorite' : ''}`} onClick={() => toggleFavorite(anime.id)}><Icon name="heart" fill={isFavorite ? 'currentColor' : 'none'} /> {isFavorite ? 'Favorit' : 'Tambahkan Favorit'}</button>
            </div>
          </div>
        </div>
      </section>

      <div className="detail-tab-bar">
        <div className="container">
          {[['overview', 'Overview'], ['reviews', `Review (${animeReviews.length})`], ['discussion', `Diskusi (${animeThreads.length})`]].map(([value, label]) => <button key={value} className={tab === value ? 'active' : ''} onClick={() => setTab(value)}>{label}</button>)}
        </div>
      </div>

      <div className="container detail-content">
        {tab === 'overview' && (
          <div className="overview-layout">
            <div className="overview-main">
              <section className="detail-section">
                <h2>Sinopsis</h2>
                <p className={!showFullSynopsis ? 'synopsis-clamped' : ''}>{anime.synopsis || 'Sinopsis belum tersedia.'}</p>
                {anime.synopsis?.length > 500 && <button className="text-button inline" onClick={() => setShowFullSynopsis((value) => !value)}>{showFullSynopsis ? 'Tampilkan lebih sedikit' : 'Baca selengkapnya'} <Icon name="chevronDown" size={15} /></button>}
              </section>

              <section className="detail-section">
                <h2>Genre</h2>
                <div className="large-genre-chips">{anime.genreDetails.map((genre) => <button key={genre.slug} onClick={() => navigate(`/discover?genre=${genre.slug}`)}>{genre.name}</button>)}</div>
              </section>

              {anime.tags?.length > 0 && (
                <section className="detail-section">
                  <h2>Tema dan tag</h2>
                  <div className="large-genre-chips">{anime.tags.map((tag) => <span key={tag.slug}>{tag.name}</span>)}</div>
                </section>
              )}

              {anime.franchiseRelations?.length > 0 && (
                <section className="detail-section">
                  <h2>Franchise Map</h2>
                  <div className="discussion-thread-list">{anime.franchiseRelations.map((relation) => <button key={relation.id} onClick={() => navigate(`/anime/${relation.anime.slug}`)}><div><span className="thread-category">{relation.relationType}</span><h3>{relation.anime.title}</h3></div><Icon name="chevronRight" /></button>)}</div>
                </section>
              )}
            </div>

            <aside className="detail-sidebar">
              <section className="anime-info-card">
                <h3>Informasi</h3>
                {infoRows.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}
              </section>
              {listItem && (
                <section className="list-progress-card">
                  <div><h3>Progres Saya</h3><span>{listItem.status}</span></div>
                  <p><strong>{listItem.progress}</strong> / {episodeTotal ?? '?'} episode</p>
                  <div className="progress-track"><span style={{ width: `${progressPercent}%` }} /></div>
                  <div className="progress-actions"><button disabled={listItem.progress <= 0} onClick={() => updateListItem(anime.id, { progress: Math.max(0, listItem.progress - 1) })}><Icon name="minus" /></button><button onClick={() => updateListItem(anime.id, { progress: episodeTotal ? Math.min(episodeTotal, listItem.progress + 1) : listItem.progress + 1 })}><Icon name="plus" /> Tandai episode</button></div>
                  <button className="remove-list-link" onClick={() => removeFromList(anime.id)}>Hapus dari list</button>
                </section>
              )}
            </aside>
          </div>
        )}

        {tab === 'reviews' && (
          <div className="reviews-layout">
            <aside className="rating-summary-card">
              <span>Skor katalog</span>
              <strong>{anime.score ? anime.score.toFixed(1) : '—'}</strong>
              <Stars value={Math.round(anime.score || 0)} />
              <p>Sumber data: {anime.source}</p>
              {localRatingAverage !== null && <p>Rata-rata review lokal: <strong>{localRatingAverage.toFixed(1)}</strong></p>}
            </aside>
            <section className="review-feed">
              <form className="review-form" onSubmit={submitReview}>
                <div><h2>Tulis review</h2><span>Review ini disimpan secara lokal sampai API komunitas tersedia.</span></div>
                <Stars value={reviewRating} onChange={setReviewRating} size={18} />
                <textarea value={reviewText} onChange={(event) => setReviewText(event.target.value)} placeholder="Apa yang kamu sukai atau kurang sukai dari anime ini?" maxLength={800} />
                <footer><span>{reviewText.length}/800</span><button className="button primary small" disabled={!reviewText.trim() || !reviewRating}><Icon name="send" size={16} /> Publikasikan Review</button></footer>
              </form>
              <div className="review-list-heading"><h2>Review terbaru</h2></div>
              {animeReviews.length ? animeReviews.map((review) => <ReviewCard key={review.id} review={review} onUpdate={updateReview} onDelete={deleteReview} />) : <EmptyState icon="star" title="Belum ada review" description="Jadilah pengguna pertama yang membagikan pendapat untuk anime ini." />}
            </section>
          </div>
        )}

        {tab === 'discussion' && (
          <section className="anime-discussion">
            <div className="discussion-heading"><div><span className="eyebrow">Forum anime</span><h2>Diskusi {anime.title}</h2><p>Gunakan spoiler tag untuk pembahasan episode terbaru.</p></div><button className="button primary" onClick={() => navigate(`/forum?anime=${anime.id}`)}><Icon name="plus" /> Buat Thread</button></div>
            {animeThreads.length ? <div className="discussion-thread-list">{animeThreads.map((thread) => <button key={thread.id} onClick={() => navigate(`/forum/${thread.id}`)}><span className="avatar">{thread.avatar}</span><div><span className="thread-category">{thread.category}</span><h3>{thread.title}</h3><p>oleh {thread.author} · aktif {thread.lastActive}</p></div><span><Icon name="message" size={17} /> {thread.replies}</span><Icon name="chevronRight" /></button>)}</div> : <EmptyState icon="message" title="Belum ada diskusi" description="Mulai thread pertama untuk membahas anime ini." action="Buat thread" onAction={() => navigate(`/forum?anime=${anime.id}`)} />}
          </section>
        )}

        {related.length > 0 && (
          <section className="related-section">
            <SectionHeader title="Mungkin kamu juga suka" description="Rekomendasi awal berdasarkan genre yang serupa." />
            <div className="anime-grid four-columns">{related.map((item) => <AnimeCard key={item.id} anime={item} navigate={navigate} />)}</div>
          </section>
        )}
      </div>
    </div>
  )
}
