import { useState } from 'react';
import { getStatusBadgeClass } from '../../utils/bookingUtils';

const PAGE_SIZE = 5;

export default function DataBookingAdmin({ bookings, courts }) {
  const [tanggal, setTanggal] = useState('');
  const [lapanganFilter, setLapanganFilter] = useState('Semua lapangan');
  const [statusFilter, setStatusFilter] = useState('Semua status');
  const [page, setPage] = useState(1);

  const filteredData = bookings.filter((b) => {
    const matchTgl =
      !tanggal.trim() ||
      b.tanggalLengkap.toLowerCase().includes(tanggal.trim().toLowerCase()) ||
      b.tanggalSingkat.toLowerCase().includes(tanggal.trim().toLowerCase());
    const matchLap =
      lapanganFilter === 'Semua lapangan' || b.lapangan === lapanganFilter;
    const matchStat =
      statusFilter === 'Semua status' || b.status === statusFilter;
    return matchTgl && matchLap && matchStat;
  });

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedData = filteredData.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Data booking</h1>
        <p className="page-subtitle">
          Seluruh riwayat pemesanan lapangan dari penyewa maupun petugas.
        </p>
      </div>

      <form
        className="filter-bar"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
        }}
      >
        <div style={{ width: '190px' }}>
          <label className="form-label">Tanggal</label>
          <input
            type="text"
            className="form-input"
            placeholder="Semua tanggal"
            value={tanggal}
            onChange={(e) => {
              setTanggal(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div style={{ width: '210px' }}>
          <label className="form-label">Lapangan</label>
          <select
            className="form-select"
            value={lapanganFilter}
            onChange={(e) => {
              setLapanganFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="Semua lapangan">Semua lapangan</option>
            {courts.map((c) => (
              <option key={c.id} value={c.nama}>
                {c.nama}
              </option>
            ))}
          </select>
        </div>

        <div style={{ width: '210px' }}>
          <label className="form-label">Status</label>
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="Semua status">Semua status</option>
            <option value="Lunas">Lunas</option>
            <option value="Menunggu pembayaran">Menunggu pembayaran</option>
            <option value="Dibatalkan">Dibatalkan</option>
          </select>
        </div>

        <div style={{ width: '120px' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setTanggal('');
              setLapanganFilter('Semua lapangan');
              setStatusFilter('Semua status');
              setPage(1);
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
              <th>Kode / penyewa</th>
              <th>Lapangan</th>
              <th>Tanggal / waktu</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.kode}>
                <td>
                  <strong>{item.kode}</strong> · {item.penyewa}
                </td>
                <td>{item.lapangan}</td>
                <td>
                  {item.tanggalSingkat} · {item.waktu}
                </td>
                <td>{item.total}</td>
                <td>
                  <span className={getStatusBadgeClass(item.status)}>
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer-row">
        <span>
          Total {filteredData.length} booking · Halaman {safePage} dari {totalPages}
        </span>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '110px', height: '34px' }}
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Sebelumnya
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '110px', height: '34px' }}
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Berikutnya
          </button>
        </div>
      </div>

      <div className="info-banner">
        Data booking bersifat historis dan tersinkronisasi langsung dengan modul
        Rekap pendapatan serta Audit log.
      </div>
    </div>
  );
}
