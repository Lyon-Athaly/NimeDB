import { useMemo, useState } from 'react'
import AnimeCard from '../components/AnimeCard'
import Icon from '../components/Icon'
import { EmptyState, PosterArt, Score, SectionHeader, Stars } from '../components/UI'
import { useApp } from '../context/AppContext'
import { animeData } from '../data/animeData'

const infoLabels = [
  ['Format', 'type'],
  ['Episode', 'episodes'],
  ['Status', 'status'],
  ['Tayang', 'season'],
  ['Tahun', 'year'],
  ['Durasi', 'duration'],
  ['Studio', 'studio'],
  ['Rating usia', 'ageRating'],
]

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
        <button><Icon name="message" size={15} /> Balas</button>
        {review.mine && !editing && <span className="review-owner-actions"><button onClick={() => setEditing(true)}><Icon name="edit" size={14} /> Edit</button><button className="danger" onClick={() => onDelete(review.id)}><Icon name="trash" size={14} /> Hapus</button></span>}
      </footer>
    </article>
  )
}

export default function AnimeDetailPage({ anime, navigate }) {
  const {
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
  const [tab, setTab] = useState('overview')
  const [reviewText, setReviewText] = useState('')
  const [reviewRating, setReviewRating] = useState(0)
  const [showFullSynopsis, setShowFullSynopsis] = useState(false)
  const listItem = myList.find((item) => item.animeId === anime.id)
  const isFavorite = favorites.includes(anime.id)
  const animeReviews = reviews.filter((review) => review.animeId === anime.id)
  const animeThreads = threads.filter((thread) => thread.animeId === anime.id)
  const related = animeData.filter((item) => item.id !== anime.id && item.genres.some((genre) => anime.genres.includes(genre))).slice(0, 4)

  const ratingAverage = useMemo(() => {
    if (!animeReviews.length) return anime.score
    return animeReviews.reduce((sum, review) => sum + review.rating, 0) / animeReviews.length
  }, [animeReviews, anime.score])

  const submitReview = (event) => {
    event.preventDefault()
    if (!reviewText.trim() || !reviewRating) return
    addReview(anime.id, reviewRating, reviewText.trim())
    setReviewText('')
    setReviewRating(0)
  }

  return (
    <div className="anime-detail-page">
      <section className="detail-hero" style={{ '--detail-dark': anime.colors[0], '--detail-accent': anime.colors[1] }}>
        <div className="detail-hero-pattern"><span /><span /><span /></div>
        <div className="container detail-hero-content">
          <PosterArt anime={anime} size="detail" />
          <div className="detail-copy">
            <div className="detail-breadcrumb"><button onClick={() => navigate('/')}>Beranda</button><Icon name="chevronRight" size={14} /><button onClick={() => navigate('/discover')}>Anime</button><Icon name="chevronRight" size={14} /><span>{anime.title}</span></div>
            <div className="detail-tags"><span>{anime.status}</span><span>{anime.type}</span><span>{anime.ageRating}</span></div>
            <h1>{anime.title}</h1>
            <p className="japanese-title">{anime.japaneseTitle}</p>
            <p className="detail-tagline">{anime.tagline}</p>
            <div className="detail-rating-row">
              <div className="big-score"><Icon name="star" fill="currentColor" size={23} /><strong>{anime.score.toFixed(2)}</strong><span>Skor komunitas<br />{anime.members} member</span></div>
              <div><small>Peringkat</small><strong>#{anime.rank}</strong></div>
              <div><small>Popularitas</small><strong>#{anime.popularity}</strong></div>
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
                <p className={!showFullSynopsis ? 'synopsis-clamped' : ''}>{anime.synopsis} Dalam perjalanannya, setiap pilihan membuka fragmen sejarah baru dan menguji ikatan antaranggota kelompok. Dunia yang mereka cari ternyata menyimpan jawaban yang lebih dekat dengan kehidupan mereka sendiri.</p>
                <button className="text-button inline" onClick={() => setShowFullSynopsis((value) => !value)}>{showFullSynopsis ? 'Tampilkan lebih sedikit' : 'Baca selengkapnya'} <Icon name="chevronDown" size={15} /></button>
              </section>

              <section className="detail-section">
                <h2>Genre</h2>
                <div className="large-genre-chips">{anime.genres.map((genre) => <button key={genre} onClick={() => navigate(`/discover?search=${genre}`)}>{genre}</button>)}</div>
              </section>

              <section className="detail-section">
                <div className="section-title-row"><h2>Karakter utama</h2><button className="text-button">Lihat semua <Icon name="chevronRight" size={16} /></button></div>
                <div className="character-grid">
                  {[['Liora Vale', 'Kartografer bintang', 'LV'], ['Kael Ardan', 'Penjaga langit', 'KA'], ['Mina Sol', 'Ahli mekanik', 'MS'], ['Eiren', 'Pemandu misterius', 'EI']].map(([name, role, initials], index) => (
                    <article key={name}><span className={`character-avatar tone-${index + 1}`}>{initials}</span><div><strong>{name}</strong><small>{role}</small></div></article>
                  ))}
                </div>
              </section>
            </div>

            <aside className="detail-sidebar">
              <section className="anime-info-card">
                <h3>Informasi</h3>
                {infoLabels.map(([label, key]) => <div key={key}><span>{label}</span><strong>{key === 'season' ? `${anime.season} ${anime.year}` : anime[key]}</strong></div>)}
              </section>
              {listItem && (
                <section className="list-progress-card">
                  <div><h3>Progres Saya</h3><span>{listItem.status}</span></div>
                  <p><strong>{listItem.progress}</strong> / {anime.episodes} episode</p>
                  <div className="progress-track"><span style={{ width: `${Math.min(100, (listItem.progress / anime.episodes) * 100)}%` }} /></div>
                  <div className="progress-actions"><button disabled={listItem.progress <= 0} onClick={() => updateListItem(anime.id, { progress: Math.max(0, listItem.progress - 1) })}><Icon name="minus" /></button><button onClick={() => updateListItem(anime.id, { progress: Math.min(anime.episodes, listItem.progress + 1) })}><Icon name="plus" /> Tandai episode</button></div>
                  <button className="remove-list-link" onClick={() => removeFromList(anime.id)}>Hapus dari list</button>
                </section>
              )}
            </aside>
          </div>
        )}

        {tab === 'reviews' && (
          <div className="reviews-layout">
            <aside className="rating-summary-card">
              <span>Skor komunitas</span>
              <strong>{ratingAverage.toFixed(1)}</strong>
              <Stars value={Math.round(ratingAverage)} />
              <p>Berdasarkan {animeReviews.length + 1284} penilaian</p>
              {[10, 9, 8, 7, 6].map((rating, index) => <div className="rating-bar" key={rating}><span>{rating}</span><div><i style={{ width: `${[74, 62, 43, 25, 12][index]}%` }} /></div><small>{[38, 31, 19, 8, 4][index]}%</small></div>)}
            </aside>
            <section className="review-feed">
              <form className="review-form" onSubmit={submitReview}>
                <div><h2>Tulis review</h2><span>Bagikan pendapatmu dengan komunitas.</span></div>
                <Stars value={reviewRating} onChange={setReviewRating} size={18} />
                <textarea value={reviewText} onChange={(event) => setReviewText(event.target.value)} placeholder="Apa yang kamu sukai atau kurang sukai dari anime ini?" maxLength={800} />
                <footer><span>{reviewText.length}/800</span><button className="button primary small" disabled={!reviewText.trim() || !reviewRating}><Icon name="send" size={16} /> Publikasikan Review</button></footer>
              </form>
              <div className="review-list-heading"><h2>Review terbaru</h2><select><option>Terbaru</option><option>Paling membantu</option><option>Rating tertinggi</option></select></div>
              {animeReviews.length ? animeReviews.map((review) => <ReviewCard key={review.id} review={review} onUpdate={updateReview} onDelete={deleteReview} />) : <EmptyState icon="star" title="Belum ada review" description="Jadilah member pertama yang membagikan pendapat untuk anime ini." />}
            </section>
          </div>
        )}

        {tab === 'discussion' && (
          <section className="anime-discussion">
            <div className="discussion-heading"><div><span className="eyebrow">Forum anime</span><h2>Diskusi {anime.title}</h2><p>Gunakan spoiler tag untuk pembahasan episode terbaru.</p></div><button className="button primary" onClick={() => navigate(`/forum?anime=${anime.id}`)}><Icon name="plus" /> Buat Thread</button></div>
            {animeThreads.length ? <div className="discussion-thread-list">{animeThreads.map((thread) => <button key={thread.id} onClick={() => navigate(`/forum/${thread.id}`)}><span className="avatar">{thread.avatar}</span><div><span className="thread-category">{thread.category}</span><h3>{thread.title}</h3><p>oleh {thread.author} · aktif {thread.lastActive}</p></div><span><Icon name="message" size={17} /> {thread.replies}</span><Icon name="chevronRight" /></button>)}</div> : <EmptyState icon="message" title="Belum ada diskusi" description="Mulai thread pertama untuk membahas anime ini." action="Buat thread" onAction={() => navigate(`/forum?anime=${anime.id}`)} />}
          </section>
        )}

        <section className="related-section">
          <SectionHeader title="Mungkin kamu juga suka" description="Rekomendasi berdasarkan genre yang serupa." />
          <div className="anime-grid four-columns">{related.map((item) => <AnimeCard key={item.id} anime={item} navigate={navigate} />)}</div>
        </section>
      </div>
    </div>
  )
}
