import { useState } from 'react'
import Icon from '../components/Icon'
import { Logo } from '../components/UI'
import { useApp } from '../context/AppContext'

export default function AuthPage({ mode, navigate }) {
  const { login, register } = useApp()
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const isLogin = mode === 'login'
  const isRegister = mode === 'register'

  const submit = (event) => {
    event.preventDefault()
    setError('')
    if (!form.email.includes('@')) return setError('Masukkan alamat email yang valid.')
    if (mode === 'forgot') {
      setSent(true)
      return
    }
    if (form.password.length < 8) return setError('Password minimal 8 karakter.')
    if (isLogin && form.email === 'demo@nimedb.id' && form.password !== 'nimedb123') return setError('Email atau password salah. Silakan periksa kembali.')
    if (isRegister) {
      if (!form.name.trim() || !form.username.trim()) return setError('Nama dan username wajib diisi.')
      if (form.email === 'demo@nimedb.id') return setError('Email sudah pernah digunakan. Silakan masuk atau gunakan email lain.')
      if (form.password !== form.confirmPassword) return setError('Konfirmasi password belum sama.')
      register(form)
    } else login(form)
    navigate('/')
  }

  if (mode === 'forgot' && sent) {
    return (
      <div className="auth-page"><div className="auth-success"><span><Icon name="send" size={28} /></span><h1>Periksa email kamu</h1><p>Kami telah mengirim tautan reset password ke <strong>{form.email}</strong>. Tautan berlaku selama 30 menit.</p><button className="button primary full" onClick={() => navigate('/login')}>Kembali ke halaman masuk</button></div></div>
    )
  }

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <button onClick={() => navigate('/')}><Logo /></button>
        <div className="auth-visual-copy"><span className="eyebrow">Komunitas anime Indonesia</span><h2>Simpan setiap cerita yang ingin kamu ingat.</h2><p>Buat list, bagikan review, dan temukan teman diskusi dengan minat yang sama.</p><div className="auth-proof"><div className="avatar-stack"><span>AN</span><span>RO</span><span>SF</span><span>+284K</span></div><span>member sudah bergabung</span></div></div>
        <div className="auth-art"><span className="auth-moon" /><span className="auth-ring one" /><span className="auth-ring two" /><span className="auth-star s1">✦</span><span className="auth-star s2">✦</span></div>
      </section>
      <section className="auth-form-side">
        <div className="auth-mobile-logo"><Logo /></div>
        <form className="auth-form" onSubmit={submit}>
          <header><span className="eyebrow">{isLogin ? 'Selamat datang kembali' : isRegister ? 'Bergabung dengan NimeDB' : 'Pulihkan akun'}</span><h1>{isLogin ? 'Masuk ke akunmu' : isRegister ? 'Buat akun baru' : 'Lupa password?'}</h1><p>{isLogin ? 'Lanjutkan perjalanan animemu hari ini.' : isRegister ? 'Mulai susun daftar tontonanmu secara gratis.' : 'Masukkan email dan kami akan mengirim tautan untuk membuat password baru.'}</p></header>
          {error && <div className="form-error"><Icon name="flag" size={17} />{error}</div>}
          {isRegister && <div className="form-grid two"><label><span>Nama lengkap</span><input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Nama lengkap" /></label><label><span>Username</span><input value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} placeholder="Username unik" /></label></div>}
          <label><span>Email</span><div className="input-with-icon"><Icon name="user" /><input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="nama@email.com" /></div></label>
          {mode !== 'forgot' && <label><span>Password</span><div className="input-with-icon"><Icon name="lock" /><input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Minimal 8 karakter" /><button type="button" onClick={() => setShowPassword((value) => !value)}><Icon name={showPassword ? 'eye' : 'eye'} /></button></div></label>}
          {isRegister && <label><span>Konfirmasi password</span><div className="input-with-icon"><Icon name="lock" /><input type={showPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} placeholder="Ulangi password" /></div></label>}
          {isLogin && <div className="auth-options"><label><input type="checkbox" /> Ingat saya</label><button type="button" onClick={() => navigate('/forgot-password')}>Lupa password?</button></div>}
          <button className="button primary full auth-submit">{isLogin ? 'Masuk' : isRegister ? 'Buat Akun' : 'Kirim Tautan Reset'} <Icon name="chevronRight" /></button>
          {isLogin && <div className="demo-credentials"><strong>Akun demo</strong><span>Email: demo@nimedb.id</span><span>Password: nimedb123</span></div>}
          <p className="auth-switch">{isLogin ? 'Belum punya akun?' : isRegister ? 'Sudah punya akun?' : 'Sudah ingat password?'} <button type="button" onClick={() => navigate(isLogin ? '/register' : '/login')}>{isLogin ? 'Daftar sekarang' : 'Masuk di sini'}</button></p>
        </form>
      </section>
    </div>
  )
}
