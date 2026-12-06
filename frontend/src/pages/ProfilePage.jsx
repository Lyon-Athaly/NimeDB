import AnimeCard from '../components/AnimeCard'
import Icon from '../components/Icon'
import { PosterArt, SectionHeader } from '../components/UI'
import { useApp } from '../context/AppContext'

export default function ProfilePage({ navigate }) {
  const { animeData, currentUser, myList, favorites, reviews, listIsPublic } = useApp()

  if (!currentUser) {
    return (
      <div className="container page-container auth-required">
        <span><Icon name="lock" size={30} /></span><h1>Masuk untuk melihat profil</h1><p>Profil, list, dan aktivitasmu akan tersedia setelah login.</p><button className="button primary" onClick={() => navigate('/login')}>Masuk ke NimeDB</button>
      </div>
    )
  }

  const favoriteAnime = favorites.map((id) => animeData.find((anime) => anime.id === id)).filter(Boolean)
  const completed = myList.filter((item) => item.status === 'Completed').length
  const episodes = myList.reduce((sum, item) => sum + item.progress, 0)
  const latest = myList.slice(0, 3).map((item) => ({ ...item, anime: animeData.find((anime) => anime.id === item.animeId) })).filter((item) => item.anime)
  const genreCounts = myList
    .map((item) => animeData.find((anime) => anime.id === item.animeId))
    .filter(Boolean)
    .flatMap((anime) => anime.genres)
    .reduce((counts, genre) => ({ ...counts, [genre]: (counts[genre] || 0) + 1 }), {})
  const genreRanking = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]).slice(0, 3)
  const highestGenreCount = genreRanking[0]?.[1] || 1

  return (
    <div className="profile-page">
      <section className="profile-cover"><div className="profile-cover-orb one" /><div className="profile-cover-orb two" /></section>
      <div className="container profile-container">
        <section className="profile-header-card">
          <span className="avatar profile-avatar">{currentUser.avatar}</span>
          <div className="profile-identity"><div><h1>{currentUser.username}</h1><span className="role-badge">{currentUser.role}</span></div><p>{currentUser.name} · Bergabung {currentUser.joined}</p><p className="profile-bio">{currentUser.bio}</p></div>
          <button className="button secondary"><Icon name="edit" size={17} /> Edit profil</button>
        </section>

        <section className="profile-stats">
          <div><strong>{myList.length}</strong><span>Total anime</span></div><div><strong>{completed}</strong><span>Selesai</span></div><div><strong>{episodes}</strong><span>Episode</span></div><div><strong>{reviews.filter((review) => review.mine).length}</strong><span>Review</span></div><div><strong>{favorites.length}</strong><span>Favorit</span></div>
        </section>

        <div className="profile-layout">
          <div className="profile-main-column">
            <section className="profile-section">
              <SectionHeader title="Anime favorit" action="Kelola favorit" onAction={() => navigate('/discover')} />
              {favoriteAnime.length ? <div className="anime-grid profile-favorites">{favoriteAnime.map((anime) => <AnimeCard key={anime.id} anime={anime} navigate={navigate} />)}</div> : <p className="muted">Belum ada anime favorit.</p>}
            </section>
            <section className="profile-section">
              <SectionHeader title="Aktivitas terbaru" />
              <div className="activity-list">
                {latest.map((item, index) => <article key={item.animeId}><span className="activity-line"><i /></span><PosterArt anime={item.anime} size="micro" /><div><p>{index === 0 ? 'Memperbarui progres' : index === 1 ? 'Memberi skor' : 'Menambahkan ke list'} <button onClick={() => navigate(`/anime/${item.anime.slug}`)}>{item.anime.title}</button></p><small>{index + 1} hari lalu</small></div>{index === 0 && <strong>Episode {item.progress}</strong>}</article>)}
              </div>
            </section>
          </div>

          <aside className="profile-side-column">
            <section><h3>Tentang</h3><div className="profile-detail"><Icon name="user" /><span><small>Nama</small><strong>{currentUser.name}</strong></span></div><div className="profile-detail"><Icon name="calendar" /><span><small>Bergabung</small><strong>{currentUser.joined}</strong></span></div><div className="profile-detail"><Icon name={listIsPublic ? 'globe' : 'lock'} /><span><small>Visibilitas list</small><strong>{listIsPublic ? 'Publik' : 'Privat'}</strong></span></div></section>
            <section><h3>Genre teratas</h3>{genreRanking.length ? <div className="genre-ranking">{genreRanking.map(([genre, count]) => <span key={genre}><i style={{ width: `${count / highestGenreCount * 100}%` }} />{genre} <strong>{count}</strong></span>)}</div> : <p className="muted">Tambahkan anime ke list untuk melihat statistik genre.</p>}</section>
          </aside>
        </div>
      </div>
    </div>
  )
}
