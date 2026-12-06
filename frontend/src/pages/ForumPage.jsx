import { useMemo, useState } from 'react'
import Icon from '../components/Icon'
import { EmptyState, Modal } from '../components/UI'
import { useApp } from '../context/AppContext'

const forumCategories = [
  { name: 'General', icon: 'message', description: 'Obrolan umum seputar anime' },
  { name: 'Episode', icon: 'play', description: 'Bahas episode terbaru' },
  { name: 'Theory', icon: 'compass', description: 'Teori dan analisis cerita' },
  { name: 'Recommendation', icon: 'star', description: 'Temukan tontonan berikutnya' },
]

export default function ForumPage({ navigate, searchParams }) {
  const { animeData, threads, addThread } = useApp()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [modalOpen, setModalOpen] = useState(Boolean(searchParams.get('anime')))
  const [form, setForm] = useState({ animeId: searchParams.get('anime') || '', title: '', category: 'Discussion', text: '' })
  const activeMembers = [...new Map(threads.map((thread) => [thread.author, { name: thread.author, avatar: thread.avatar }])).values()].slice(0, 4)

  const filtered = useMemo(() => {
    const normalized = query.toLowerCase().trim()
    return threads.filter((thread) => (category === 'All' || thread.category === category) && (!normalized || thread.title.toLowerCase().includes(normalized) || thread.excerpt.toLowerCase().includes(normalized)))
  }, [threads, query, category])

  const submit = (event) => {
    event.preventDefault()
    if (!form.title.trim() || !form.text.trim()) return
    const id = addThread({ ...form, title: form.title.trim(), text: form.text.trim() })
    setModalOpen(false)
    navigate(`/forum/${id}`)
  }

  return (
    <div className="forum-page">
      <section className="forum-hero">
        <div className="container forum-hero-content">
          <div><span className="eyebrow">Komunitas NimeDB</span><h1>Ruang Diskusi Anime</h1><p>Bagikan pendapat, temukan teori baru, dan bertemu sesama penggemar.</p><button className="button primary" onClick={() => setModalOpen(true)}><Icon name="plus" /> Buat Thread Baru</button></div>
          <div className="forum-hero-visual"><span className="chat-bubble b1">Diskusi episode</span><span className="chat-bubble b2">Teori & analisis</span><span className="chat-bubble b3">Rekomendasi anime</span><div className="forum-orb"><Icon name="message" size={43} /></div></div>
        </div>
      </section>

      <div className="container forum-content">
        <section className="forum-category-grid">
          {forumCategories.map((item) => <button key={item.name} onClick={() => setCategory(item.name === 'General' ? 'All' : item.name)} className={category === item.name || (item.name === 'General' && category === 'All') ? 'active' : ''}><span><Icon name={item.icon} /></span><div><strong>{item.name}</strong><small>{item.description}</small></div><em>{item.name === 'General' ? threads.length : threads.filter((thread) => thread.category === item.name).length}</em></button>)}
        </section>

        <div className="forum-layout">
          <section className="forum-main">
            <div className="forum-toolbar"><div><h2>Thread terbaru</h2><p>{filtered.length} percakapan ditemukan</p></div><label><Icon name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari diskusi..." /></label></div>
            {filtered.length ? (
              <div className="forum-thread-list">
                {filtered.map((thread) => {
                  const anime = animeData.find((item) => item.id === thread.animeId)
                  return (
                    <button key={thread.id} onClick={() => navigate(`/forum/${thread.id}`)}>
                      <span className="avatar">{thread.avatar}</span>
                      <div className="forum-thread-copy"><div><span className={`thread-category category-${thread.category.toLowerCase()}`}>{thread.category}</span>{anime && <span className="thread-anime">{anime.title}</span>}</div><h3>{thread.title}</h3><p>{thread.excerpt}</p><small>oleh <strong>{thread.author}</strong> · aktif {thread.lastActive}</small></div>
                      <div className="thread-numbers"><span><Icon name="message" />{thread.replies}<small>balasan</small></span><span><Icon name="eye" />{thread.views}<small>dilihat</small></span></div>
                    </button>
                  )
                })}
              </div>
            ) : <EmptyState icon="message" title="Diskusi tidak ditemukan" description="Coba gunakan kata kunci lain atau mulai thread baru." action="Buat thread" onAction={() => setModalOpen(true)} />}
          </section>

          <aside className="forum-sidebar">
            <section><h3>Panduan komunitas</h3><ol><li>Hormati pendapat member lain.</li><li>Gunakan penanda spoiler.</li><li>Hindari spam dan promosi pribadi.</li><li>Laporkan konten yang melanggar.</li></ol><button className="text-button">Baca panduan lengkap <Icon name="chevronRight" /></button></section>
            <section><h3>Kontributor forum</h3>{activeMembers.length ? <div className="active-members">{activeMembers.map((member) => <div key={member.name}><span className="avatar small">{member.avatar}</span><span><strong>{member.name}</strong><small>Pernah membuat thread</small></span></div>)}</div> : <p className="muted">Belum ada kontributor.</p>}</section>
          </aside>
        </div>
      </div>

      {modalOpen && (
        <Modal title="Buat Thread Baru" onClose={() => setModalOpen(false)} wide>
          <form className="thread-form" onSubmit={submit}>
            <div className="form-grid two"><label><span>Kategori</span><select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option>Discussion</option><option>Episode</option><option>Theory</option><option>Recommendation</option></select></label><label><span>Anime terkait <small>(opsional)</small></span><select value={form.animeId} onChange={(event) => setForm({ ...form, animeId: event.target.value })}><option value="">Diskusi umum</option>{animeData.map((anime) => <option value={anime.id} key={anime.id}>{anime.title}</option>)}</select></label></div>
            <label><span>Judul topik</span><input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Tulis judul yang jelas dan spesifik" maxLength={100} /><small>{form.title.length}/100</small></label>
            <label><span>Isi diskusi</span><textarea value={form.text} onChange={(event) => setForm({ ...form, text: event.target.value })} placeholder="Jelaskan topik yang ingin kamu diskusikan..." rows={7} /></label>
            <div className="form-actions"><button type="button" className="button ghost" onClick={() => setModalOpen(false)}>Batal</button><button className="button primary" disabled={!form.title.trim() || !form.text.trim()}><Icon name="send" /> Publikasikan Thread</button></div>
          </form>
        </Modal>
      )}
    </div>
  )
}
