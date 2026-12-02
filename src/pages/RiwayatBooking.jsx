import { useState } from 'react';
import { getStatusBadgeClass } from '../utils/bookingUtils';

export default function RiwayatBooking({
  bookings,
  currentUser,
  onCancelBooking,
  onViewReceipt,
}) {
  const [selectedStatus, setSelectedStatus] = useState('Semua status');
  const [bookingToCancel, setBookingToCancel] = useState(null);

  // Filter: hanya tampilkan booking milik penyewa yang sedang login
  const myBookings = bookings.filter((item) => {
    if (!currentUser) return false;
    // Cocokkan berdasarkan user_id (dari backend) atau nama penyewa (fallback)
    if (currentUser.id && item.user_id) {
      return String(item.user_id) === String(currentUser.id);
    }
    return item.penyewa?.toLowerCase() === currentUser.nama?.toLowerCase();
  });

  const filteredBookings = myBookings.filter((item) => {
    if (selectedStatus === 'Semua status') return true;
    return item.status === selectedStatus;
  });

  const handleConfirmCancel = () => {
    if (!bookingToCancel) return;
    onCancelBooking(bookingToCancel.kode);
    setBookingToCancel(null);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Riwayat booking saya</h1>
        <p className="page-subtitle">
          Riwayat booking atas nama <strong>{currentUser?.nama || '-'}</strong>.
          Booking dengan status <em>Menunggu pembayaran</em> dapat dibatalkan.
        </p>
      </div>

      <div className="filter-bar">
        <div style={{ width: '260px' }}>
          <label className="form-label">Status</label>
          <select
            className="form-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="Semua status">Semua status</option>
            <option value="Menunggu pembayaran">Menunggu pembayaran</option>
            <option value="Lunas">Lunas</option>
            <option value="Selesai">Selesai</option>
            <option value="Dibatalkan">Dibatalkan</option>
          </select>
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="panel-box" style={{ textAlign: 'center', color: '#64748b' }}>
          {myBookings.length === 0
            ? 'Belum ada booking. Lihat jadwal dan buat booking pertama Anda!'
            : 'Tidak ada booking dengan status yang dipilih.'}
        </div>
      ) : (
        <div className="table-responsive">
          <table className="wireframe-table">
            <thead>
              <tr>
                <th>Kode / tanggal</th>
                <th>Lapangan / waktu</th>
                <th>Total</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((item) => {
                const canCancel = item.status === 'Menunggu pembayaran';
                return (
                  <tr key={item.kode}>
                    <td>
                      <strong>{item.kode}</strong>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        {item.tanggalSingkat}
                      </div>
                    </td>
                    <td>
                      <div>{item.lapangan}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        {item.waktu} · {item.durasi}
                      </div>
                    </td>
                    <td>{item.total}</td>
                    <td>
                      <span className={getStatusBadgeClass(item.status)}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="action-link"
                        onClick={() => onViewReceipt(item)}
                      >
                        Lihat bukti
                      </button>
                      {canCancel && (
                        <>
                          <span style={{ margin: '0 8px', color: '#cbd5e1' }}>|</span>
                          <button
                            type="button"
                            className="action-link danger"
                            onClick={() => setBookingToCancel(item)}
                          >
                            Batalkan
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {bookingToCancel && (
        <div className="cancel-confirm-box">
          <h2 className="cancel-title">
            Batalkan booking {bookingToCancel.kode}?
          </h2>
          <div className="cancel-desc">
            <div>
              {bookingToCancel.lapangan} • {bookingToCancel.tanggalLengkap} •{' '}
              {bookingToCancel.waktu}
            </div>
            <div>
              Booking yang dibatalkan tidak dapat digunakan kembali. Slot akan tersedia
              untuk penyewa lain.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ width: '150px' }}
              onClick={() => setBookingToCancel(null)}
            >
              Kembali
            </button>
            <button
              type="button"
              className="btn-primary"
              style={{ width: '170px', backgroundColor: '#b91c1c' }}
              onClick={handleConfirmCancel}
            >
              Ya, batalkan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
