import { useState } from 'react';
import {
  formatRupiah,
  parseRupiah,
  parseIndonesianDate,
  getMonthStartLong,
  getMonthEndLong,
  toIsoDate,
  fromIsoDate,
} from '../../utils/bookingUtils';
import api from '../../services/api';

export default function RekapPendapatan({ bookings, courts, onNotify }) {
  const [tglMulai, setTglMulai] = useState(() => getMonthStartLong());
  const [tglSelesai, setTglSelesai] = useState(() => getMonthEndLong());
  const [lapangan, setLapangan] = useState('Semua lapangan');

  const startDate = parseIndonesianDate(tglMulai);
  const endDate = parseIndonesianDate(tglSelesai);

  const filteredBookings = bookings.filter((b) => {
    const matchCourt =
      lapangan === 'Semua lapangan' || b.lapangan === lapangan;
    if (!matchCourt) return false;
    if (startDate && endDate) {
      const bDate = parseIndonesianDate(b.tanggalLengkap || b.tanggalSingkat);
      if (bDate) {
        return bDate >= startDate && bDate <= endDate;
      }
    }
    return true;
  });

  const targetCourts = courts.filter(
    (c) => lapangan === 'Semua lapangan' || c.nama === lapangan
  );

  const rows = targetCourts.map((court) => {
    const courtBookings = filteredBookings.filter(
      (b) => b.lapangan === court.nama
    );
    const paidBookings = courtBookings.filter(
      (b) => b.status === 'Lunas' || b.status === 'Selesai'
    );
    const total = paidBookings.reduce((s, b) => s + parseRupiah(b.total), 0);
    return {
      lapangan: court.nama,
      jenis: court.jenis,
      jumlah: courtBookings.length,
      lunas: paidBookings.length,
      total,
    };
  });

  const totalBookingCount = rows.reduce((s, r) => s + r.jumlah, 0);
  const totalLunasCount = rows.reduce((s, r) => s + r.lunas, 0);
  const totalPendingCancel = totalBookingCount - totalLunasCount;
  const totalRevenue = rows.reduce((s, r) => s + r.total, 0);

  const handleExport = (ext) => {
    // Catat ke Audit Log
    api.auditLogs
      .create({
        aktor: 'Admin',
        aksi: `Ekspor laporan pendapatan (${lapangan}, ${tglMulai} - ${tglSelesai}) format ${ext.toUpperCase()}`,
      })
      .catch(() => {});

    if (ext === 'pdf') {
      window.print();
      onNotify?.('Laporan PDF siap dicetak / disimpan.');
      return;
    }

    const BOM = '\uFEFF';
    const header = 'Lapangan,Jenis,Jumlah Booking,Lunas/Selesai,Pendapatan\n';
    const body = rows
      .map(
        (r) => `"${r.lapangan}","${r.jenis}",${r.jumlah},${r.lunas},${r.total}`
      )
      .join('\n');
    const blob = new Blob([BOM + header + body], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rekap-pendapatan-${lapangan
      .toLowerCase()
      .replace(/\s+/g, '-')}.${ext === 'xls' ? 'csv' : ext}`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.(`Laporan ${ext.toUpperCase()} berhasil diunduh.`);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Rekap pendapatan</h1>
        <p className="page-subtitle">
          Laporan pemasukan sewa lapangan ({tglMulai} – {tglSelesai}).
        </p>
      </div>

      <form
        className="filter-bar"
        onSubmit={(e) => {
          e.preventDefault();
          onNotify?.(`Menampilkan rekap untuk ${lapangan}.`);
        }}
      >
        <div style={{ width: '185px' }}>
          <label className="form-label">Tanggal mulai</label>
          <input
            type="date"
            className="form-input"
            value={toIsoDate(tglMulai)}
            onChange={(e) => setTglMulai(fromIsoDate(e.target.value))}
          />
        </div>

        <div style={{ width: '185px' }}>
          <label className="form-label">Tanggal selesai</label>
          <input
            type="date"
            className="form-input"
            value={toIsoDate(tglSelesai)}
            onChange={(e) => setTglSelesai(fromIsoDate(e.target.value))}
          />
        </div>

        <div style={{ width: '210px' }}>
          <label className="form-label">Lapangan</label>
          <select
            className="form-select"
            value={lapangan}
            onChange={(e) => setLapangan(e.target.value)}
          >
            <option value="Semua lapangan">Semua lapangan</option>
            {courts.map((c) => (
              <option key={c.id} value={c.nama}>
                {c.nama}
              </option>
            ))}
          </select>
        </div>

        <div style={{ width: '130px' }}>
          <button type="submit" className="btn-primary">
            Tampilkan
          </button>
        </div>
      </form>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Booking tercatat</div>
          <div className="stat-value">{totalBookingCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Transaksi lunas</div>
          <div className="stat-value">{totalLunasCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Menunggu / batal</div>
          <div className="stat-value">{totalPendingCancel}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total pendapatan</div>
          <div className="stat-value">{formatRupiah(totalRevenue)}</div>
        </div>
      </div>

      <div className="section-header-row">
        <h2 className="section-heading">Rekap per lapangan</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '120px', height: '36px' }}
            onClick={() => handleExport('pdf')}
          >
            🖨️ Cetak / PDF
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '120px', height: '36px' }}
            onClick={() => handleExport('csv')}
          >
            Ekspor CSV
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '125px', height: '36px' }}
            onClick={() => handleExport('xls')}
          >
            Ekspor Excel
          </button>
        </div>
      </div>

      <div className="table-responsive">
        <table className="wireframe-table">
          <thead>
            <tr>
              <th>Lapangan</th>
              <th>Jenis</th>
              <th>Jumlah booking</th>
              <th>Lunas / Selesai</th>
              <th>Pendapatan</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.lapangan}>
                <td>
                  <strong>{row.lapangan}</strong>
                </td>
                <td>{row.jenis}</td>
                <td>{row.jumlah}</td>
                <td>{row.lunas}</td>
                <td>{formatRupiah(row.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="info-banner">
        Total pendapatan menghitung transaksi dengan status Lunas dan Selesai pada rentang tanggal yang dipilih.
      </div>
    </div>
  );
}
