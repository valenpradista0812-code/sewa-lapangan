import {
  formatRupiah,
  parseRupiah,
  getStatusBadgeClass,
  getTodayWithDay,
} from '../../utils/bookingUtils';

export default function DashboardAdmin({
  bookings,
  courts,
  users,
  onNavigate,
}) {
  const totalBooking = bookings.length;
  const activeCourtsCount = courts.filter((c) => c.status === 'Aktif').length;
  const totalUsers = users.length;
  const totalPendapatan = bookings
    .filter((b) => b.status === 'Lunas')
    .reduce((acc, b) => acc + parseRupiah(b.total), 0);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard admin</h1>
        <p className="page-subtitle">Ringkasan sistem · {getTodayWithDay()}</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total booking</div>
          <div className="stat-value">{totalBooking}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Lapangan aktif</div>
          <div className="stat-value">{activeCourtsCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total user</div>
          <div className="stat-value">{totalUsers}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pendapatan lunas</div>
          <div className="stat-value">{formatRupiah(totalPendapatan)}</div>
        </div>
      </div>

      <div className="section-header-row">
        <h2 className="section-heading">Booking terbaru</h2>
      </div>

      <div className="table-responsive">
        <table className="wireframe-table">
          <thead>
            <tr>
              <th>Kode / penyewa</th>
              <th>Lapangan</th>
              <th>Jadwal</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.slice(0, 4).map((b) => (
              <tr key={b.kode}>
                <td>
                  <strong>{b.kode}</strong> · {b.penyewa}
                </td>
                <td>{b.lapangan}</td>
                <td>
                  {b.tanggalSingkat} · {b.waktu}
                </td>
                <td>{b.total}</td>
                <td>
                  <span className={getStatusBadgeClass(b.status)}>
                    {b.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer-row">
        <span>Menampilkan {Math.min(4, bookings.length)} transaksi terakhir</span>
        <button
          type="button"
          className="action-link"
          onClick={() => onNavigate('admin-data-booking')}
        >
          Lihat semua data booking →
        </button>
      </div>

      <div className="info-banner">
        Admin mengelola master data jenis lapangan, lapangan, tarif per jam,
        akun pengguna, serta laporan pendapatan dan audit log.
      </div>
    </div>
  );
}
