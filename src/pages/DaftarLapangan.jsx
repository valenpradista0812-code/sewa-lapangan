import { useState } from 'react';
import { formatRupiah, getStatusBadgeClass, getCourtImageUrl } from '../utils/bookingUtils';

export default function DaftarLapangan({
  courts,
  jenisList,
  tarifList,
  onLihatJadwal,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJenis, setSelectedJenis] = useState('Semua jenis');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [appliedJenis, setAppliedJenis] = useState('Semua jenis');

  const handleCari = (e) => {
    e.preventDefault();
    setAppliedSearch(searchQuery);
    setAppliedJenis(selectedJenis);
  };

  const activeCourts = courts.filter((c) => c.status === 'Aktif');

  const filteredLapangan = activeCourts.filter((item) => {
    const q = (appliedSearch || searchQuery).toLowerCase();
    const j = appliedJenis !== 'Semua jenis' ? appliedJenis : selectedJenis;
    const matchNama = item.nama.toLowerCase().includes(q);
    const matchJenis = j === 'Semua jenis' || item.jenis === j;
    return matchNama && matchJenis;
  });

  const getTarifLabel = (namaLapangan) => {
    const t = tarifList.find((item) => item.lapangan === namaLapangan);
    const harga = t ? t.weekdayLampu : 60000;
    return `${formatRupiah(harga)} / jam`;
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Daftar lapangan</h1>
        <p className="page-subtitle">
          Pilih lapangan, lihat jadwal, lalu lakukan booking.
        </p>
      </div>

      <form className="filter-bar" onSubmit={handleCari}>
        <div className="filter-item-grow">
          <label className="form-label">Cari lapangan</label>
          <input
            type="text"
            className="form-input"
            placeholder="Masukkan nama lapangan"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setAppliedSearch(e.target.value);
            }}
          />
        </div>

        <div className="filter-item-medium">
          <label className="form-label">Jenis lapangan</label>
          <select
            className="form-select"
            value={selectedJenis}
            onChange={(e) => {
              setSelectedJenis(e.target.value);
              setAppliedJenis(e.target.value);
            }}
          >
            <option value="Semua jenis">Semua jenis</option>
            {jenisList.map((j) => (
              <option key={j.kode} value={j.nama}>
                {j.nama}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-item-btn">
          <button type="submit" className="btn-primary">
            Cari
          </button>
        </div>
      </form>

      {filteredLapangan.length === 0 ? (
        <div className="panel-box" style={{ textAlign: 'center', color: '#64748b' }}>
          Tidak ada lapangan aktif yang sesuai dengan pencarian.
        </div>
      ) : (
        <div className="court-grid">
          {filteredLapangan.map((lapangan) => (
            <div key={lapangan.id} className="court-card">
              <div
                className="court-image-placeholder"
                data-jenis={lapangan.jenis.toLowerCase()}
                style={
                  lapangan.foto && lapangan.foto !== 'lapangan-default.jpg'
                    ? {
                        backgroundImage: `url(${getCourtImageUrl(lapangan.foto)})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : undefined
                }
              >
                <span className="court-image-tag">{lapangan.jenis}</span>
                <span>{lapangan.nama}</span>
              </div>
              <div className="court-card-body">
                <h2 className="court-name">
                  <span>{lapangan.nama}</span>
                  <span className={getStatusBadgeClass(lapangan.status)}>
                    {lapangan.status}
                  </span>
                </h2>
                <p className="court-meta">Jenis: {lapangan.jenis}</p>
                <p className="court-meta">
                  Buka {lapangan.jamBuka}–{lapangan.jamTutup} • Lampu mulai {lapangan.jamLampu}
                </p>
                <p className="court-price">{getTarifLabel(lapangan.nama)}</p>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ marginTop: 'auto' }}
                  onClick={() => onLihatJadwal(lapangan.jenis)}
                >
                  Lihat jadwal
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="info-banner">
        Tarif menyesuaikan weekday/weekend dan penggunaan lampu. Harga akhir
        ditampilkan pada form booking.
      </div>
    </div>
  );
}
