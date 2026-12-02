import { getStatusBadgeClass, getTodayWithDay } from '../../utils/bookingUtils';

export default function DashboardPetugas({
  bookings,
  onNavigate,
  onOpenDetail,
}) {
  const totalBooking = bookings.length;
  const menungguCount = bookings.filter((b) =>
    b.status.toLowerCase().includes('menunggu')
  ).length;
  const lunasCount = bookings.filter((b) => b.status === 'Lunas').length;
  const batalCount = bookings.filter((b) => b.status === 'Dibatalkan').length;

  const displayed = bookings.slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard petugas</h1>
        <p className="page-subtitle">Ringkasan operasional · {getTodayWithDay()}</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total booking tercatat</div>
          <div className="stat-value">{totalBooking}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Menunggu konfirmasi</div>
          <div className="stat-value">{menungguCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Lunas</div>
          <div className="stat-value">{lunasCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Dibatalkan</div>
          <div className="stat-value">{batalCount}</div>
        </div>
      </div>

      <div className="section-header-row">
        <h2 className="section-heading">Booking terbaru</h2>
        <button
          type="button"
          className="btn-primary"
          style={{ width: '195px', marginTop: 0 }}
          onClick={() => onNavigate('petugas-booking-baru')}
        >
          + Booking atas nama
        </button>
      </div>

      <div className="table-responsive">
        <table className="wireframe-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Penyewa</th>
              <th>Lapangan</th>
              <th>Waktu</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {displayed.map((item) => (
              <tr key={item.kode}>
                <td>
                  <strong>{item.kode}</strong>
                </td>
                <td>{item.penyewa}</td>
                <td>{item.lapangan}</td>
                <td>{item.waktu}</td>
                <td>
                  <span className={getStatusBadgeClass(item.status)}>
                    {item.status}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="action-link"
                    onClick={() => onOpenDetail(item)}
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
          Menampilkan {displayed.length} dari {totalBooking} booking tercatat
        </span>
        <button
          type="button"
          className="action-link"
          onClick={() => onNavigate('petugas-daftar-booking')}
        >
          Lihat semua booking →
        </button>
      </div>

      <div className="info-banner">
        Petugas dapat membuat booking langsung (walk-in / telepon) serta
        mengonfirmasi pembayaran sebelum status berubah menjadi Lunas.
      </div>
    </div>
  );
}
