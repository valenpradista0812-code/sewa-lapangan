import { useState } from 'react';
import {
  formatRupiah,
  checkSlotOverlap,
  getShortDate,
  detectDayType,
  calculateBookingCost,
  getTodayLong,
  toIsoDate,
  fromIsoDate,
} from '../../utils/bookingUtils';

export default function BookingAtasNama({
  initialSlot,
  courts,
  tarifList,
  bookings,
  currentUser,
  onCancel,
  onCreateBooking,
  onNotify,
}) {
  const activeCourts = courts.filter((c) => c.status === 'Aktif');
  const [penyewa, setPenyewa] = useState('');
  const [lapangan, setLapangan] = useState(
    initialSlot?.lapangan || activeCourts[0]?.nama || 'Badminton B1'
  );
  const initialDate = initialSlot?.tanggal || getTodayLong();
  const [tanggal, setTanggal] = useState(initialDate);
  const [jamMulai, setJamMulai] = useState(initialSlot?.jamMulai || '18.00');
  const [jamSelesai, setJamSelesai] = useState(
    initialSlot?.jamSelesai || '20.00'
  );
  const [tipeHari, setTipeHari] = useState(() => detectDayType(initialDate));

  const courtObj = courts.find((c) => c.nama === lapangan);
  const tarifObj = tarifList.find((t) => t.lapangan === lapangan);

  // Generate hour options from court operating hours
  const jamBukaNum = courtObj ? parseInt(String(courtObj.jamBuka || '08.00').replace(':', '.').split('.')[0], 10) : 8;
  const jamTutupNum = courtObj ? parseInt(String(courtObj.jamTutup || '22.00').replace(':', '.').split('.')[0], 10) : 22;

  const jamMulaiOptions = [];
  for (let h = jamBukaNum; h < jamTutupNum; h++) {
    jamMulaiOptions.push(`${String(h).padStart(2, '0')}.00`);
  }

  const jamMulaiNum = parseInt(String(jamMulai).replace(':', '.').split('.')[0], 10) || jamBukaNum;
  const jamSelesaiOptions = [];
  for (let h = jamMulaiNum + 1; h <= jamTutupNum; h++) {
    jamSelesaiOptions.push(`${String(h).padStart(2, '0')}.00`);
  }

  const {
    isValidTime,
    durasi,
    totalBiaya,
    avgTarifPerJam: tarifPerJam,
  } = calculateBookingCost(courtObj, tarifObj, jamMulai, jamSelesai, tipeHari);

  const conflict = isValidTime
    ? checkSlotOverlap(bookings, lapangan, tanggal, jamMulai, jamSelesai)
    : null;

  const handleTanggalChange = (val) => {
    setTanggal(val);
    setTipeHari(detectDayType(val));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!penyewa.trim()) {
      onNotify?.('Nama & kontak penyewa wajib diisi.', 'error');
      return;
    }
    if (!isValidTime) {
      onNotify?.('Jam selesai harus lebih besar dari jam mulai (08.00–22.00).', 'error');
      return;
    }
    if (conflict) {
      onNotify?.(
        `Jadwal tidak tersedia. Bentrok dengan ${conflict.kode} (${conflict.waktu}).`,
        'error'
      );
      return;
    }

    const namaBersih = penyewa.split('(')[0].trim() || 'Penyewa Walk-in';
    const newBooking = {
      kode: `BKG-0${Math.floor(145 + Math.random() * 800)}`,
      penyewa: namaBersih,
      kontak: penyewa,
      lapangan,
      tanggalSingkat: getShortDate(tanggal),
      tanggalLengkap: tanggal,
      waktu: `${jamMulai}–${jamSelesai}`,
      durasi: `${durasi} jam`,
      tarifPerJam: formatRupiah(tarifPerJam),
      total: formatRupiah(totalBiaya),
      status: 'Menunggu pembayaran',
    };
    onCreateBooking(newBooking);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Booking atas nama penyewa</h1>
        <p className="page-subtitle">
          Input pemesanan langsung di loket atau melalui telepon.
        </p>
      </div>

      <div className="booking-layout">
        <form className="panel-box" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Penyewa (Nama & nomor telepon)</label>
            <input
              type="text"
              className="form-input"
              placeholder="Contoh: Budi Santoso (0812 9988 7766)"
              value={penyewa}
              onChange={(e) => setPenyewa(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Lapangan</label>
            <select
              className="form-select"
              value={lapangan}
              onChange={(e) => setLapangan(e.target.value)}
            >
              {activeCourts.map((c) => (
                <option key={c.id} value={c.nama}>
                  {c.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Tanggal</label>
              <input
                type="date"
                className="form-input"
                value={toIsoDate(tanggal)}
                onChange={(e) => handleTanggalChange(fromIsoDate(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Kategori hari</label>
              <select
                className="form-select"
                value={tipeHari}
                onChange={(e) => setTipeHari(e.target.value)}
              >
                <option value="Weekday">Weekday (Senin–Jumat)</option>
                <option value="Weekend">Weekend (Sabtu–Minggu)</option>
              </select>
            </div>
          </div>

          <div className="time-row">
            <div className="form-group">
              <label className="form-label">Jam mulai</label>
              <select
                className="form-select"
                value={jamMulai}
                onChange={(e) => {
                  const val = e.target.value;
                  setJamMulai(val);
                  const newStart = parseInt(val.split('.')[0], 10);
                  const curEnd = parseInt(jamSelesai.split('.')[0], 10);
                  if (curEnd <= newStart) {
                    setJamSelesai(`${String(newStart + 1).padStart(2, '0')}.00`);
                  }
                }}
              >
                {jamMulaiOptions.map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Jam selesai</label>
              <select
                className="form-select"
                value={jamSelesai}
                onChange={(e) => setJamSelesai(e.target.value)}
              >
                {jamSelesaiOptions.map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Durasi (otomatis)</label>
            <input
              type="text"
              className="form-input"
              readOnly
              value={isValidTime ? `${durasi} jam` : 'Waktu tidak valid'}
            />
          </div>

          <div
            className={`availability-box ${
              !isValidTime || conflict ? 'unavailable' : ''
            }`}
          >
            {!isValidTime
              ? 'Jam sewa harus berada di rentang operasional 08.00–22.00.'
              : conflict
              ? `Tidak tersedia · Bentrok dengan ${conflict.kode} (${conflict.waktu})`
              : `Tersedia · ${tanggal} pukul ${jamMulai}–${jamSelesai}`}
          </div>

          <div className="booking-actions">
            <button
              type="button"
              className="btn-secondary"
              style={{ width: '150px' }}
              onClick={onCancel}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn-primary"
              style={{ width: '215px' }}
            >
              Simpan booking
            </button>
          </div>
        </form>

        <div className="panel-box">
          <h2 className="summary-title">Ringkasan biaya</h2>
          <div className="summary-text" style={{ marginBottom: '20px' }}>
            <div>{lapangan}</div>
            <div>
              {tanggal} · {jamMulai}–{jamSelesai}
            </div>
            <div>
              {tipeHari} · Lampu mulai {courtObj?.jamLampu || '18.00'}
            </div>
          </div>

          <div className="summary-row">
            <span>Tarif per jam</span>
            <span>{formatRupiah(tarifPerJam)}</span>
          </div>
          <div className="summary-row">
            <span>Durasi</span>
            <span>{durasi} jam</span>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <span>{formatRupiah(totalBiaya)}</span>
          </div>

          <div className="summary-text">Status awal: Menunggu pembayaran</div>
        </div>
      </div>

      <div className="info-banner">
        Booking yang dibuat oleh petugas otomatis tercatat dengan nama petugas
        yang sedang login ({currentUser?.nama || 'Dedi'}).
      </div>
    </div>
  );
}
