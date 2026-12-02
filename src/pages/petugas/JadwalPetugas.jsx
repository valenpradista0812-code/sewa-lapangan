import { useState } from 'react';
import {
  getOperatingHoursForCourts,
  isCourtOpenAt,
  getSlotStatus,
  getTodayLong,
  toIsoDate,
  fromIsoDate,
} from '../../utils/bookingUtils';

export default function JadwalPetugas({
  courts,
  jenisList,
  bookings,
  onSelectEmptySlot,
}) {
  const todayLong = getTodayLong();
  const [tanggalInput, setTanggalInput] = useState(todayLong);
  const [jenisInput, setJenisInput] = useState('Semua jenis');
  const [appliedTanggal, setAppliedTanggal] = useState(todayLong);
  const [appliedJenis, setAppliedJenis] = useState('Semua jenis');

  const activeCourts = courts.filter(
    (c) =>
      c.status === 'Aktif' &&
      (appliedJenis === 'Semua jenis' || c.jenis === appliedJenis)
  );
  const operatingHours = getOperatingHoursForCourts(activeCourts);

  const handleApply = (e) => {
    e.preventDefault();
    setAppliedTanggal(tanggalInput.trim() || todayLong);
    setAppliedJenis(jenisInput);
  };

  const handleCellClick = (lapangan, status, slot) => {
    if (status !== 'Kosong') return;
    onSelectEmptySlot({
      lapangan,
      tanggal: appliedTanggal,
      jamMulai: slot.start,
      jamSelesai: slot.end,
    });
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Jadwal lapangan</h1>
        <p className="page-subtitle">
          Pantau ketersediaan slot ({appliedTanggal}) · Klik slot kosong untuk input booking penyewa.
        </p>
      </div>

      <form className="filter-bar" onSubmit={handleApply}>
        <div style={{ width: '200px' }}>
          <label className="form-label">Tanggal</label>
          <input
            type="date"
            className="form-input"
            value={toIsoDate(tanggalInput)}
            onChange={(e) => {
              const formatted = fromIsoDate(e.target.value);
              setTanggalInput(formatted);
              setAppliedTanggal(formatted);
            }}
          />
        </div>

        <div style={{ width: '200px' }}>
          <label className="form-label">Jenis lapangan</label>
          <select
            className="form-select"
            value={jenisInput}
            onChange={(e) => {
              setJenisInput(e.target.value);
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

        <div style={{ width: '165px' }}>
          <button type="submit" className="btn-primary">
            Tampilkan jadwal
          </button>
        </div>
      </form>

      <div className="legend-bar">
        <span className="legend-item">
          <span className="legend-swatch" style={{ backgroundColor: '#ffffff' }} />
          Kosong
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ backgroundColor: '#e2e8f0' }} />
          Terisi
        </span>
        <span>• Jam operasional: 08.00–22.00</span>
      </div>

      <div className="table-responsive">
        <table className="wireframe-table">
          <thead>
            <tr>
              <th style={{ width: '125px' }}>Jam</th>
              {activeCourts.map((court) => (
                <th key={court.id}>{court.nama}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {operatingHours.map((slot) => (
              <tr key={slot.jam}>
                <td>{slot.jam}</td>
                {activeCourts.map((court) => {
                  const isOpen = isCourtOpenAt(court, slot.startH, slot.endH);
                  const status = isOpen
                    ? getSlotStatus(
                        bookings,
                        court.nama,
                        appliedTanggal,
                        slot.startH,
                        slot.endH
                      )
                    : 'Tutup';
                  return (
                    <td
                      key={court.id}
                      className={status === 'Kosong' ? 'slot-empty' : 'slot-booked'}
                      onClick={() => handleCellClick(court.nama, status, slot)}
                    >
                      {status}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="info-banner">
        Klik slot kosong untuk langsung membuat booking atas nama penyewa pada jam tersebut.
      </div>
    </div>
  );
}
