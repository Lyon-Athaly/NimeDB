import { useState } from 'react'
import Icon from '../components/Icon'
import { Modal } from '../components/UI'
import { useApp } from '../context/AppContext'

export default function StudioPage() {
  const { campaigns, createCampaign } = useApp()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ title: '', studio: '', format: 'TV', synopsis: '', startDate: '', endDate: '' })
  const totalImpressions = campaigns.reduce((sum, campaign) => sum + Number(campaign.impressions || 0), 0)
  const totalClicks = campaigns.reduce((sum, campaign) => sum + Number(campaign.clicks || 0), 0)
  const averageCtr = totalImpressions > 0 ? totalClicks / totalImpressions * 100 : 0
  const activeCampaigns = campaigns.filter((campaign) => campaign.status === 'Aktif').length

  const submit = (event) => {
    event.preventDefault()
    if (!form.title.trim()) return
    createCampaign(form.title.trim())
    setModalOpen(false)
    setForm({ title: '', studio: '', format: 'TV', synopsis: '', startDate: '', endDate: '' })
  }

  return (
    <div className="studio-page">
      <section className="studio-hero"><div className="container"><div><span className="eyebrow">NimeDB for Studios</span><h1>Promosikan anime kepada audiens yang tepat.</h1><p>Kelola kampanye, pantau performa, dan bangun percakapan bersama komunitas anime aktif.</p><button className="button primary" onClick={() => setModalOpen(true)}><Icon name="plus" /> Buat Kampanye</button></div><div className="studio-visual"><span className="studio-chart-bar b1" /><span className="studio-chart-bar b2" /><span className="studio-chart-bar b3" /><span className="studio-chart-bar b4" /><Icon name="chart" size={42} /></div></div></section>
      <div className="container studio-content">
        <div className="studio-heading"><div><h2>Dashboard Promosi</h2><p>Ringkasan performa kampanye selama 30 hari terakhir.</p></div><select><option>30 hari terakhir</option><option>90 hari terakhir</option></select></div>
        <section className="campaign-stats"><article><span><Icon name="eye" /></span><div><small>Total impresi</small><strong>{totalImpressions}</strong></div></article><article><span><Icon name="users" /></span><div><small>Klik kampanye</small><strong>{totalClicks}</strong></div></article><article><span><Icon name="chart" /></span><div><small>Rata-rata CTR</small><strong>{averageCtr.toFixed(1)}%</strong></div></article><article><span><Icon name="bookmark" /></span><div><small>Kampanye aktif</small><strong>{activeCampaigns}</strong></div></article></section>
        <section className="campaign-table-card"><header><div><h3>Kampanye anime</h3><p>Pantau dan kelola anime yang sedang dipromosikan.</p></div><button className="button secondary small" onClick={() => setModalOpen(true)}><Icon name="plus" /> Kampanye baru</button></header><div className="campaign-table-wrap"><table><thead><tr><th>Judul anime</th><th>Status</th><th>Impresi</th><th>Klik</th><th>CTR</th><th /></tr></thead><tbody>{campaigns.map((campaign) => <tr key={`${campaign.title}-${campaign.status}`}><td><span className="campaign-icon"><Icon name="play" /></span><strong>{campaign.title}</strong></td><td><span className={`campaign-status ${campaign.status.toLowerCase().replaceAll(' ', '-')}`}>{campaign.status}</span></td><td>{campaign.impressions}</td><td>{campaign.clicks}</td><td><strong>{campaign.ctr}</strong></td><td><button className="icon-button"><Icon name="settings" size={17} /></button></td></tr>)}</tbody></table></div></section>
      </div>

      {modalOpen && <Modal title="Ajukan Kampanye Anime" onClose={() => setModalOpen(false)} wide><form className="campaign-form" onSubmit={submit}><div className="form-grid two"><label><span>Judul anime</span><input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Judul resmi anime" /></label><label><span>Nama studio</span><input value={form.studio} onChange={(event) => setForm({ ...form, studio: event.target.value })} placeholder="Nama studio / produser" /></label></div><div className="form-grid two"><label><span>Format</span><select value={form.format} onChange={(event) => setForm({ ...form, format: event.target.value })}><option>TV</option><option>Movie</option><option>ONA</option><option>OVA</option></select></label><label><span>Materi promosi</span><button type="button" className="upload-field"><Icon name="upload" /> Pilih gambar banner</button></label></div><label><span>Sinopsis singkat</span><textarea rows={5} value={form.synopsis} onChange={(event) => setForm({ ...form, synopsis: event.target.value })} placeholder="Ceritakan keunikan anime ini..." /></label><div className="form-grid two"><label><span>Tanggal mulai</span><input type="date" value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} /></label><label><span>Tanggal selesai</span><input type="date" value={form.endDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} /></label></div><div className="form-note"><Icon name="bell" /><p>Tim moderator akan meninjau kelengkapan data sebelum kampanye ditayangkan.</p></div><div className="form-actions"><button type="button" className="button ghost" onClick={() => setModalOpen(false)}>Batal</button><button className="button primary" disabled={!form.title.trim()}><Icon name="send" /> Ajukan Kampanye</button></div></form></Modal>}
    </div>
  )
}
