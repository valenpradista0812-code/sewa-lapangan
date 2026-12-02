import { useState } from 'react';
import { getStatusBadgeClass } from '../../utils/bookingUtils';

export default function DaftarBookingPetugas({
  bookings,
  onNavigate,
  onOpenDetail,
  onUpdateStatus,
}) {
  const [filterTanggal, setFilterTanggal] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua status');
  const [searchText, setSearchText] = useState('');
  const [selectedKode, setSelectedKode] = useState(bookings[0]?.kode || '');

  const filteredList = bookings.filter((b) => {
    const matchTanggal =
      !filterTanggal.trim() ||
      b.tanggalLengkap.toLowerCase().includes(filterTanggal.trim().toLowerCase()) ||
      b.tanggalSingkat.toLowerCase().includes(filterTanggal.trim().toLowerCase());
    const matchStatus =
      filterStatus === 'Semua status' || b.status === filterStatus;
    const matchSearch =
      b.kode.toLowerCase().includes(searchText.toLowerCase()) ||
      b.penyewa.toLowerCase().includes(searchText.toLowerCase());
    return matchTanggal && matchStatus && matchSearch;
  });

  return (
    <div>
      <div className="petugas-topbar-row">
        <div>
          <h1 className="page-title">Daftar booking</h1>
          <p className="page-subtitle">
            Kelola seluruh transaksi booking penyewa.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          style={{ width: '195px' }}
          onClick={() => onNavigate('petugas-booking-baru')}
        >
          + Booking atas nama
        </button>
      </div>

      <form
        className="filter-bar"
        onSubmit={(e) => {
          e.preventDefault();
        }}
      >
        <div style={{ width: '175px' }}>
          <label className="form-label">Tanggal</label>
          <input
            type="text"
            className="form-input"
            placeholder="Semua tanggal"
            value={filterTanggal}
            onChange={(e) => setFilterTanggal(e.target.value)}
          />
        </div>

        <div style={{ width: '185px' }}>
          <label className="form-label">Status</label>
          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="Semua status">Semua status</option>
            <option value="Menunggu pembayaran">Menunggu pembayaran</option>
            <option value="Lunas">Lunas</option>
            <option value="Selesai">Selesai</option>
            <option value="Dibatalkan">Dibatalkan</option>
          </select>
        </div>

        <div className="filter-item-grow">
          <label className="form-label">Cari penyewa / kode</label>
          <input
            type="text"
            className="form-input"
            placeholder="Contoh: BKG-0142 atau Siti"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        <div style={{ width: '110px' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setFilterTanggal('');
              setFilterStatus('Semua status');
              setSearchText('');
            }}
          >
            Reset
          </button>
        </div>
      </form>

      <div className="table-responsive">
        <table className="wireframe-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Penyewa</th>
              <th>Lapangan</th>
              <th>Tanggal / Waktu</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredList.map((item) => (
              <tr
                key={item.kode}
                onClick={() => setSelectedKode(item.kode)}
                style={{
                  cursor: 'pointer',
                  backgroundColor:
                    selectedKode === item.kode ? '#e7effa' : undefined,
                }}
              >
                <td>
                  <strong>{item.kode}</strong>
                </td>
                <td>{item.penyewa}</td>
                <td>{item.lapangan}</td>
                <td>
                  {item.tanggalSingkat} · {item.waktu}
                </td>
                <td>
                  <span className={getStatusBadgeClass(item.status)}>
                    {item.status}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="action-link"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenDetail(item);
                    }}
                  >
                    Detail
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer-row">
        <span>
          Total {filteredList.length} data booking ditampilkan (baris terpilih:{' '}
          <strong>{selectedKode || '-'}</strong>)
        </span>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="button"
            className="btn-primary"
            style={{ width: '160px', height: '36px' }}
            disabled={!selectedKode}
            onClick={() => selectedKode && onUpdateStatus(selectedKode, 'Lunas')}
          >
            Konfirmasi lunas
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '120px', height: '36px' }}
            disabled={!selectedKode}
            onClick={() =>
              selectedKode && onUpdateStatus(selectedKode, 'Dibatalkan')
            }
          >
            Batalkan
          </button>
        </div>
      </div>
    </div>
  );
}
