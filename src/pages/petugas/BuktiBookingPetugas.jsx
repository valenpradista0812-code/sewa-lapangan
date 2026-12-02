import { getStatusBadgeClass, getTodayLong } from '../../utils/bookingUtils';

export default function BuktiBookingPetugas({ booking, currentUser, onBack }) {
  const data = booking || {
    kode: 'BKG-0142',
    status: 'Lunas',
    penyewa: 'Siti Aminah',
    lapangan: 'Badminton B1',
    tanggalLengkap: getTodayLong(),
    waktu: '18.00–20.00',
    durasi: '2 jam',
    tarifPerJam: 'Rp60.000',
    total: 'Rp120.000',
  };

  return (
    <div>
      <div className="page-header no-print">
        <h1 className="page-title">Bukti booking</h1>
        <p className="page-subtitle">Pratinjau bukti booking untuk dicetak.</p>
      </div>

      <div className="receipt-wrapper">
        <div className="receipt-card">
          <h2 className="receipt-header-title">BUKTI BOOKING</h2>
          <p className="receipt-header-sub">Penyewaan Lapangan Olahraga</p>

          <div className="receipt-code">
            {data.kode} &nbsp;•&nbsp;{' '}
            <span className={getStatusBadgeClass(data.status)}>
              {data.status.toUpperCase()}
            </span>
          </div>

          <div className="table-responsive">
            <table className="wireframe-table receipt-table">
              <thead>
                <tr>
                  <th style={{ width: '35%' }}>Keterangan</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Nama penyewa</td>
                  <td>{data.penyewa}</td>
                </tr>
                <tr>
                  <td>Lapangan</td>
                  <td>{data.lapangan}</td>
                </tr>
                <tr>
                  <td>Tanggal</td>
                  <td>{data.tanggalLengkap}</td>
                </tr>
                <tr>
                  <td>Waktu / durasi</td>
                  <td>
                    {data.waktu} / {data.durasi}
                  </td>
                </tr>
                <tr>
                  <td>Tarif</td>
                  <td>
                    {data.durasi} × {data.tarifPerJam || 'Rp60.000'}
                  </td>
                </tr>
                <tr>
                  <td>Total dibayar</td>
                  <td>
                    <strong>{data.total}</strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="receipt-footer-note">
            <div>
              Diterbitkan: {data.tanggalLengkap} &nbsp;•&nbsp; Petugas:{' '}
              {currentUser?.nama || 'Dedi'}
            </div>
            <div>Tunjukkan bukti ini kepada petugas saat kedatangan.</div>
          </div>
        </div>

        <div
          className="no-print"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '20px',
          }}
        >
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '150px' }}
            onClick={onBack}
          >
            Kembali
          </button>
          <button
            type="button"
            className="btn-primary"
            style={{ width: '215px' }}
            onClick={() => window.print()}
          >
            Cetak bukti booking
          </button>
        </div>
      </div>
    </div>
  );
}
