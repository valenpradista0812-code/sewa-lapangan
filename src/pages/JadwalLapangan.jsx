import { useState } from 'react';
import {
  getOperatingHoursForCourts,
  isCourtOpenAt,
  getSlotStatus,
  getNext7Days,
  getCourtImageUrl,
  getTodayLong,
  toIsoDate,
  fromIsoDate,
} from '../utils/bookingUtils';

export default function JadwalLapangan({
  initialJenis = 'Semua jenis',
  courts,
  jenisList,
  tarifList,
  bookings,
  onSelectSlot,
}) {
  const todayLong = getTodayLong();
  const [tanggalInput, setTanggalInput] = useState(todayLong);
  const [jenisInput, setJenisInput] = useState(initialJenis);
  const [appliedTanggal, setAppliedTanggal] = useState(todayLong);
  const [appliedJenis, setAppliedJenis] = useState(initialJenis);
  const [viewMode, setViewMode] = useState('harian'); // 'harian' | 'mingguan'
  const [weeklyCourtName, setWeeklyCourtName] = useState('');

  const activeCourts = courts.filter(
    (c) =>
      c.status === 'Aktif' &&
      (appliedJenis === 'Semua jenis' || c.jenis === appliedJenis)
  );

  const selectedWeeklyCourt =
    activeCourts.find((c) => c.nama === weeklyCourtName) || activeCourts[0];

  const operatingHours = getOperatingHoursForCourts(
    viewMode === 'mingguan' && selectedWeeklyCourt
      ? [selectedWeeklyCourt]
      : activeCourts
  );

  const weekDays = getNext7Days(appliedTanggal);

  const handleApplyFilter = (e) => {
    e.preventDefault();
    setAppliedTanggal(tanggalInput.trim() || todayLong);
    setAppliedJenis(jenisInput);
  };

  const handleSlotClick = (court, status, slot, targetTanggal = appliedTanggal) => {
    if (status !== 'Kosong') return;
    const tarifObj = tarifList.find((t) => t.lapangan === court.nama);
    onSelectSlot({
      lapangan: court.nama,
      tanggal: targetTanggal,
      jamMulai: slot.start,
      jamSelesai: slot.end,
      tarifPerJam: tarifObj ? tarifObj.weekdayLampu : 60000,
    });
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 className="page-title">Jadwal lapangan</h1>
          <p className="page-subtitle">
            {viewMode === 'harian'
              ? `Slot per jam (${appliedTanggal}) · Pilih slot kosong untuk melanjutkan booking.`
              : `Jadwal mingguan 7 hari (${selectedWeeklyCourt?.nama || '-'}) · Mulai ${appliedTanggal}.`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className={viewMode === 'harian' ? 'btn-primary' : 'btn-secondary'}
            style={{ width: '110px', height: '36px' }}
            onClick={() => setViewMode('harian')}
          >
            Harian
          </button>
          <button
            type="button"
            className={viewMode === 'mingguan' ? 'btn-primary' : 'btn-secondary'}
            style={{ width: '150px', height: '36px' }}
            onClick={() => setViewMode('mingguan')}
          >
            Mingguan (7 Hari)
          </button>
        </div>
      </div>

      <form className="filter-bar" onSubmit={handleApplyFilter}>
        <div style={{ width: '210px' }}>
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

        <div style={{ width: '210px' }}>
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

        {viewMode === 'mingguan' && activeCourts.length > 0 && (
          <div style={{ width: '210px' }}>
            <label className="form-label">Pilih lapangan</label>
            <select
              className="form-select"
              value={selectedWeeklyCourt?.nama || ''}
              onChange={(e) => setWeeklyCourtName(e.target.value)}
            >
              {activeCourts.map((c) => (
                <option key={c.id} value={c.nama}>
                  {c.nama}
                </option>
              ))}
            </select>
          </div>
        )}

        <div style={{ width: '165px' }}>
          <button type="submit" className="btn-primary">
            Tampilkan jadwal
          </button>
        </div>
      </form>

      {/* Gambar Lapangan yang diunggah Admin */}
      {activeCourts.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '12px',
            marginBottom: '18px',
          }}
        >
          {(viewMode === 'mingguan' && selectedWeeklyCourt ? [selectedWeeklyCourt] : activeCourts).map((court) => {
            const imgUrl = getCourtImageUrl(court.foto);
            return (
              <div
                key={court.id}
                style={{
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  backgroundColor: '#ffffff',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '8px 10px',
                }}
              >
                {imgUrl && (
                  <img
                    src={imgUrl}
                    alt={court.nama}
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    style={{
                      width: '54px',
                      height: '42px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                      flexShrink: 0,
                      border: '1px solid #e2e8f0',
                    }}
                  />
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>
                    {court.nama}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    {court.jenis} · {court.jamBuka || '08.00'}–{court.jamTutup || '22.00'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="legend-bar">
        <span className="legend-item">
          <span className="legend-swatch" style={{ backgroundColor: '#ffffff' }} />
          Kosong (klik untuk booking)
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ backgroundColor: '#e2e8f0' }} />
          Terisi
        </span>
      </div>

      {viewMode === 'harian' ? (
        <div className="table-responsive">
          <table className="wireframe-table">
            <thead>
              <tr>
                <th style={{ width: '130px' }}>Jam</th>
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
                        onClick={() => handleSlotClick(court, status, slot)}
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
      ) : (
        <div className="table-responsive">
          <table className="wireframe-table">
            <thead>
              <tr>
                <th style={{ width: '120px' }}>Jam</th>
                {weekDays.map((d) => (
                  <th key={d.tanggalLengkap}>{d.shortLabel}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {operatingHours.map((slot) => (
                <tr key={slot.jam}>
                  <td>{slot.jam}</td>
                  {weekDays.map((d) => {
                    const isOpen = selectedWeeklyCourt
                      ? isCourtOpenAt(selectedWeeklyCourt, slot.startH, slot.endH)
                      : false;
                    const status = isOpen
                      ? getSlotStatus(
                          bookings,
                          selectedWeeklyCourt.nama,
                          d.tanggalLengkap,
                          slot.startH,
                          slot.endH
                        )
                      : 'Tutup';
                    return (
                      <td
                        key={d.tanggalLengkap}
                        className={status === 'Kosong' ? 'slot-empty' : 'slot-booked'}
                        onClick={() =>
                          selectedWeeklyCourt &&
                          handleSlotClick(selectedWeeklyCourt, status, slot, d.tanggalLengkap)
                        }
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
      )}

      <div className="info-banner">
        Slot terisi tidak dapat dipilih. Sistem menolak booking yang tumpang tindih pada
        lapangan dan tanggal yang sama.
      </div>
    </div>
  );
}
