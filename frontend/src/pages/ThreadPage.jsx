import { useState } from 'react'
import Icon from '../components/Icon'
import { EmptyState } from '../components/UI'
import { useApp } from '../context/AppContext'
import { animeData } from '../data/animeData'

function ThreadPost({ post, index, onQuote, onEdit, onDelete, onReport }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(post.text)

  const save = () => {
    if (!text.trim()) return
    onEdit(post.id, text.trim())
    setEditing(false)
  }

  return (
    <article className="thread-post">
      <aside><span className="avatar large">{post.avatar}</span><strong>{post.user}</strong><small>{post.mine ? 'Member' : 'Kontributor'}</small><span className="member-level">Level {index + 7}</span></aside>
      <div className="post-content">
        <header><span>#{index + 1}</span><time>{post.date}</time>{post.edited && <small>· diedit</small>}</header>
        {editing ? <div className="post-edit"><textarea value={text} onChange={(event) => setText(event.target.value)} /><div><button className="button ghost small" onClick={() => { setEditing(false); setText(post.text) }}>Batal</button><button className="button primary small" onClick={save}>Simpan</button></div></div> : <p className="post-text">{post.text}</p>}
        <footer><button onClick={() => onQuote(post)}><Icon name="quote" size={15} /> Kutip</button>{post.mine ? <><button onClick={() => setEditing(true)}><Icon name="edit" size={15} /> Edit</button><button className="danger" onClick={() => onDelete(post.id)}><Icon name="trash" size={15} /> Hapus</button></> : <button onClick={onReport}><Icon name="flag" size={15} /> Laporkan</button>}</footer>
      </div>
    </article>
  )
}

export default function ThreadPage({ thread, navigate }) {
  const { addReply, editPost, deletePost, notify } = useApp()
  const [reply, setReply] = useState('')
  const anime = animeData.find((item) => item.id === thread.animeId)
  const posts = thread.posts?.length ? thread.posts : [{ id: `${thread.id}-opening`, user: thread.author, avatar: thread.avatar, date: thread.lastActive, text: thread.excerpt, mine: false }]

  const quote = (post) => {
    const excerpt = post.text.length > 120 ? `${post.text.slice(0, 120)}…` : post.text
    setReply((value) => `> ${post.user}: ${excerpt}\n\n${value}`)
    document.getElementById('reply-box')?.focus()
  }

  const submit = (event) => {
    event.preventDefault()
    if (!reply.trim()) return
    addReply(thread.id, reply.trim())
    setReply('')
  }

  return (
    <div className="thread-page container page-container">
      <div className="thread-breadcrumb"><button onClick={() => navigate('/forum')}><Icon name="chevronLeft" /> Kembali ke forum</button>{anime && <><span>/</span><button onClick={() => navigate(`/anime/${anime.id}`)}>{anime.title}</button></>}</div>
      <header className="thread-header"><div><span className="thread-category">{thread.category}</span><h1>{thread.title}</h1><p>Dimulai oleh <strong>{thread.author}</strong> · {thread.views} kali dilihat · aktif {thread.lastActive}</p></div><button className="button secondary small"><Icon name="bookmark" /> Ikuti thread</button></header>

      {posts.length ? <div className="thread-posts">{posts.map((post, index) => <ThreadPost key={post.id} post={post} index={index} onQuote={quote} onEdit={(postId, text) => editPost(thread.id, postId, text)} onDelete={(postId) => deletePost(thread.id, postId)} onReport={() => notify('Laporan telah dikirim ke moderator')} />)}</div> : <EmptyState title="Belum ada postingan" description="Jadilah orang pertama yang membalas thread ini." />}

      <form className="reply-form" onSubmit={submit}>
        <div className="reply-form-head"><span className="avatar">FA</span><div><h2>Tulis balasan</h2><p>Gunakan bahasa yang sopan dan tandai spoiler jika diperlukan.</p></div></div>
        <textarea id="reply-box" value={reply} onChange={(event) => setReply(event.target.value)} rows={7} placeholder="Tulis balasanmu di sini..." />
        <footer><button type="button" className="button ghost" onClick={() => setReply('')}>Batal</button><button className="button primary" disabled={!reply.trim()}><Icon name="send" /> Kirim Balasan</button></footer>
      </form>
    </div>
  )
}
