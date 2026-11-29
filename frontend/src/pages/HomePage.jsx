import AnimeCard from '../components/AnimeCard'
import Icon from '../components/Icon'
import { PosterArt, Score, SectionHeader } from '../components/UI'
import { useApp } from '../context/AppContext'
import { animeData, weeklySchedule } from '../data/animeData'

export default function HomePage({ navigate }) {
  const { myList, addToList, reviews, threads } = useApp()
  const featured = animeData[0]
  const inList = myList.some((item) => item.animeId === featured.id)
  const trending = animeData.slice(0, 5)
  const seasonal = animeData.filter((anime) => anime.year === 2026).slice(1, 7)
  const latestReviews = reviews.slice(0, 3)

  return (
    <>
      <section className="hero-section">
        <div className="hero-grid container">
          <div className="hero-copy">
            <div className="hero-kicker"><span /> Pilihan editor minggu ini</div>
            <h1>Temukan cerita yang <em>tinggal lebih lama.</em></h1>
            <p>{featured.tagline} Ikuti perjalanan Liora dalam anime fantasi dengan rating tertinggi musim ini.</p>
            <div className="hero-meta">
              <Score value={featured.score} />
              <span>{featured.year}</span>
              <span>{featured.type}</span>
              <span>{featured.episodes} Episode</span>
              <span className="age-chip">{featured.ageRating}</span>
            </div>
            <div className="hero-actions">
              <button className="button primary" onClick={() => navigate(`/anime/${featured.id}`)}><Icon name="play" fill="currentColor" /> Lihat Detail</button>
              <button className={`button secondary ${inList ? 'success' : ''}`} onClick={() => !inList && addToList(featured.id, 'Watching')}>
                <Icon name={inList ? 'check' : 'plus'} /> {inList ? 'Sudah di List' : 'Tambah ke List'}
              </button>
            </div>
            <div className="hero-community">
              <div className="avatar-stack"><span>AN</span><span>RO</span><span>SF</span><span>+2K</span></div>
              <p><strong>2.184 member</strong> sedang menonton minggu ini</p>
            </div>
          </div>
          <button className="hero-art" type="button" onClick={() => navigate(`/anime/${featured.id}`)} aria-label={`Buka ${featured.title}`}>
            <div className="hero-glow" />
            <PosterArt anime={featured} size="hero" />
            <div className="hero-floating-card top"><small>Peringkat musim ini</small><strong>#1</strong></div>
            <div className="hero-floating-card bottom"><span className="pulse-dot" /><div><small>Episode terbaru</small><strong>Episode 8 tersedia</strong></div></div>
          </button>
        </div>
      </section>

      <section className="stats-strip">
        <div className="container stats-grid">
          <div><strong>12.8K</strong><span>Judul anime</span></div>
          <div><strong>284K</strong><span>Member aktif</span></div>
          <div><strong>1.6M</strong><span>Review komunitas</span></div>
          <div><strong>98K</strong><span>Diskusi aktif</span></div>
        </div>
      </section>

      <section className="content-section container">
        <SectionHeader eyebrow="Sedang ramai" title="Trending minggu ini" description="Anime yang paling banyak dibicarakan komunitas NimeDB." action="Lihat semua" onAction={() => navigate('/discover?sort=popular')} />
        <div className="anime-grid five-columns">
          {trending.map((anime, index) => <AnimeCard key={anime.id} anime={anime} navigate={navigate} rank={index + 1} />)}
        </div>
      </section>

      <section className="content-section section-tint">
        <div className="container">
          <SectionHeader eyebrow="Musim gugur 2026" title="Rilisan musim ini" description="Pilihan terbaru yang layak masuk daftar tontonanmu." action="Jelajahi musim" onAction={() => navigate('/discover?year=2026')} />
          <div className="anime-grid three-columns">
            {seasonal.map((anime) => <AnimeCard key={anime.id} anime={anime} navigate={navigate} wide />)}
          </div>
        </div>
      </section>

      <section className="content-section container community-layout">
        <div className="community-main">
          <SectionHeader eyebrow="Dari komunitas" title="Review terbaru" action="Lihat semua review" onAction={() => navigate(`/anime/${featured.id}`)} />
          <div className="home-review-list">
            {latestReviews.map((review) => {
              const anime = animeData.find((item) => item.id === review.animeId)
              return (
                <article className="home-review" key={review.id}>
                  <div className="review-head">
                    <span className="avatar">{review.avatar}</span>
                    <div><strong>{review.user}</strong><small>mereview <button onClick={() => navigate(`/anime/${anime.id}`)}>{anime.title}</button></small></div>
                    <span className="review-score"><Icon name="star" size={14} fill="currentColor" /> {review.rating}</span>
                  </div>
                  <p>{review.text}</p>
                  <footer><span>{review.date}</span><span>♡ {review.likes} menyukai</span></footer>
                </article>
              )
            })}
          </div>
        </div>

        <aside className="schedule-card">
          <div className="schedule-header"><div><span className="eyebrow">Jadwal tayang</span><h3>Minggu ini</h3></div><Icon name="calendar" /></div>
          <div className="schedule-list">
            {weeklySchedule.map((schedule) => {
              const anime = animeData.find((item) => item.id === schedule.animeId)
              return (
                <button key={anime.id} onClick={() => navigate(`/anime/${anime.id}`)}>
                  <span className="schedule-day">{schedule.day}</span>
                  <span className="schedule-copy"><strong>{anime.title}</strong><small>Episode {schedule.episode} · {schedule.time}</small></span>
                  <Icon name="chevronRight" size={16} />
                </button>
              )
            })}
          </div>
          <button className="button secondary full" onClick={() => navigate('/discover')}>Lihat kalender lengkap</button>
        </aside>
      </section>

      <section className="forum-teaser section-tint">
        <div className="container">
          <SectionHeader eyebrow="Forum NimeDB" title="Diskusi yang sedang aktif" description="Bagikan teori, ulasan episode, dan rekomendasi bersama komunitas." action="Masuk ke forum" onAction={() => navigate('/forum')} />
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
        </div>
      </section>
    </>
  )
}
