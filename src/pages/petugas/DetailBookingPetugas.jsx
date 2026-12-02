import { useState } from 'react';
import { getStatusBadgeClass, getTodayLong } from '../../utils/bookingUtils';

export default function DetailBookingPetugas({
  booking,
  currentUser,
  onBack,
  onUpdateStatus,
  onPrintReceipt,
}) {
  const data = booking || {
    kode: 'BKG-0142',
    penyewa: 'Siti Aminah',
    kontak: '0812 3456 7890 · siti@email.com',
    lapangan: 'Badminton B1',
    tanggalLengkap: getTodayLong(),
    waktu: '18.00–20.00',
    durasi: '2 jam',
    total: 'Rp120.000',
    status: 'Lunas',
  };

  const [statusBaru, setStatusBaru] = useState(data.status);
  const [catatan, setCatatan] = useState('Pembayaran tunai di loket');

  const handleSimpanPerubahan = (e) => {
    e.preventDefault();
    onUpdateStatus(data.kode, statusBaru);
  };

  return (
    <div>
      <div className="petugas-topbar-row">
        <div>
          <h1 className="page-title">Detail booking · {data.kode}</h1>
          <p className="page-subtitle">
            Dibuat pada {data.tanggalLengkap} · Petugas:{' '}
            {currentUser?.nama || 'Dedi'}
          </p>
        </div>

        <button
          type="button"
          className="btn-secondary"
          style={{ width: '130px' }}
          onClick={onBack}
        >
          ← Kembali
        </button>
      </div>

      <div className="detail-grid">
        <div>
          <div className="panel-box" style={{ marginBottom: '20px' }}>
            <h2 className="summary-title" style={{ marginBottom: '4px' }}>
              {data.penyewa}
            </h2>
            <p className="page-subtitle" style={{ marginBottom: '18px' }}>
              {data.kontak || '0812 3456 7890 · siti@email.com'}
            </p>

            <div className="table-responsive">
              <table className="wireframe-table">
                <thead>
                  <tr>
                    <th style={{ width: '38%' }}>Keterangan</th>
                    <th>Detail</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Lapangan</td>
                    <td>{data.lapangan}</td>
                  </tr>
                  <tr>
                    <td>Jadwal</td>
                    <td>
                      {data.tanggalLengkap} · {data.waktu}
                    </td>
                  </tr>
                  <tr>
                    <td>Durasi</td>
                    <td>{data.durasi}</td>
                  </tr>
                  <tr>
                    <td>Total biaya</td>
                    <td>
                      <strong>{data.total}</strong>
                    </td>
                  </tr>
                  <tr>
                    <td>Status saat ini</td>
                    <td>
                      <span className={getStatusBadgeClass(data.status)}>
                        {data.status}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ width: '215px' }}
            onClick={() => onPrintReceipt(data)}
          >
            Cetak bukti booking
          </button>
        </div>

        <form className="panel-box" onSubmit={handleSimpanPerubahan}>
          <h2 className="summary-title">Tindakan booking</h2>
          <p className="page-subtitle" style={{ marginBottom: '18px' }}>
            Ubah status pembayaran atau batalkan jadwal booking.
          </p>

          <div className="form-group">
            <label className="form-label">Ubah status</label>
            <select
              className="form-select"
              value={statusBaru}
              onChange={(e) => setStatusBaru(e.target.value)}
            >
              <option value="Menunggu pembayaran">Menunggu pembayaran</option>
              <option value="Lunas">Lunas</option>
              <option value="Selesai">Selesai</option>
              <option value="Dibatalkan">Dibatalkan</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Catatan petugas (opsional)</label>
            <input
              type="text"
              className="form-input"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary">
            Simpan perubahan
          </button>
        </form>
      </div>

      <div className="info-banner">
        Jika booking diubah menjadi Dibatalkan, slot jadwal otomatis terbuka
        kembali untuk penyewa lain.
      </div>
    </div>
  );
}
