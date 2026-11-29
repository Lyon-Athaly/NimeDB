import Icon from '../components/Icon'

export default function NotFoundPage({ navigate }) {
  return <div className="not-found container"><span>404</span><h1>Halaman tidak ditemukan</h1><p>Mungkin halaman telah dipindahkan atau alamat yang kamu masukkan kurang tepat.</p><button className="button primary" onClick={() => navigate('/')}><Icon name="home" /> Kembali ke beranda</button></div>
}
