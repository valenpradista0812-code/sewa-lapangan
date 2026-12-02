export function formatRupiah(angka) {
  return 'Rp' + Number(angka || 0).toLocaleString('id-ID');
}

export function parseRupiah(str) {
  if (typeof str === 'number') return str;
  const digits = String(str || '').replace(/[^\d]/g, '');
  return parseInt(digits, 10) || 0;
}

export function getStatusBadgeClass(status) {
  const s = (status || '').toLowerCase();
  if (s === 'lunas' || s === 'aktif') return 'status-badge status-lunas';
  if (s.includes('menunggu')) return 'status-badge status-menunggu';
  if (s === 'dibatalkan' || s === 'nonaktif') return 'status-badge status-dibatalkan';
  if (s === 'selesai') return 'status-badge status-selesai';
  return 'status-badge status-selesai';
}

export function parseHour(timeStr) {
  if (!timeStr) return 0;
  const cleaned = String(timeStr).replace(':', '.');
  return parseInt(cleaned.split('.')[0], 10) || 0;
}

export function checkSlotOverlap(bookings, lapangan, tanggalLengkap, jamMulai, jamSelesai) {
  const start = parseHour(jamMulai);
  const end = parseHour(jamSelesai);
  if (end <= start) return null;

  return bookings.find((b) => {
    if (b.status === 'Dibatalkan') return false;
    if (b.lapangan !== lapangan) return false;
    if (b.tanggalLengkap.toLowerCase() !== tanggalLengkap.toLowerCase()) return false;

    const parts = b.waktu.split('–');
    if (parts.length < 2) return false;
    const bStart = parseHour(parts[0]);
    const bEnd = parseHour(parts[1]);

    return start < bEnd && end > bStart;
  });
}

export const OPERATING_HOURS = Array.from({ length: 14 }, (_, idx) => {
  const startH = 8 + idx;
  const endH = startH + 1;
  const pad = (h) => String(h).padStart(2, '0') + '.00';
  return {
    jam: `${pad(startH)}–${pad(endH)}`,
    start: pad(startH),
    end: pad(endH),
    startH,
    endH,
  };
});

export function getOperatingHoursForCourts(courts = []) {
  const openHours = courts.map((c) => parseHour(c.jamBuka || '08.00')).filter((h) => h > 0);
  const closeHours = courts.map((c) => parseHour(c.jamTutup || '22.00')).filter((h) => h > 0);
  const minOpen = openHours.length > 0 ? Math.min(...openHours) : 8;
  const maxClose = closeHours.length > 0 ? Math.max(...closeHours) : 22;
  const count = Math.max(1, maxClose - minOpen);
  const pad = (h) => String(h).padStart(2, '0') + '.00';
  return Array.from({ length: count }, (_, idx) => {
    const startH = minOpen + idx;
    const endH = startH + 1;
    return {
      jam: `${pad(startH)}–${pad(endH)}`,
      start: pad(startH),
      end: pad(endH),
      startH,
      endH,
    };
  });
}

export function isCourtOpenAt(court, startH, endH) {
  const openH = parseHour(court?.jamBuka || '08.00');
  const closeH = parseHour(court?.jamTutup || '22.00');
  return startH >= openH && endH <= closeH;
}

const MONTH_MAP_ID = {
  januari: 0,
  februari: 1,
  maret: 2,
  april: 3,
  mei: 4,
  juni: 5,
  juli: 6,
  agustus: 7,
  september: 8,
  oktober: 9,
  november: 10,
  desember: 11,
};

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function parseIndonesianDate(tanggalStr) {
  if (!tanggalStr) return null;
  const isoMatch = String(tanggalStr).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }
  const parts = String(tanggalStr).trim().split(/\s+/);
  if (parts.length >= 3) {
    const day = parseInt(parts[0], 10);
    const monthIdx = MONTH_MAP_ID[parts[1].toLowerCase()];
    const year = parseInt(parts[2], 10);
    if (!Number.isNaN(day) && monthIdx !== undefined && !Number.isNaN(year)) {
      return new Date(year, monthIdx, day);
    }
  }
  const d = new Date(tanggalStr);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function toIsoDate(tanggalStr) {
  const d = parseIndonesianDate(tanggalStr) || new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function fromIsoDate(isoStr) {
  if (!isoStr) return getTodayLong();
  const d = parseIndonesianDate(isoStr);
  return d ? formatLongDate(d) : getTodayLong();
}

export function detectDayType(tanggalStr) {
  const d = parseIndonesianDate(tanggalStr);
  if (!d) return 'Weekday';
  const day = d.getDay();
  return day === 0 || day === 6 ? 'Weekend' : 'Weekday';
}

const DAY_NAMES_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

const SHORT_MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatLongDate(dateObj = new Date()) {
  const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
  return `${d.getDate()} ${MONTH_NAMES_ID[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatShortDate(dateObj = new Date()) {
  const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
  return `${d.getDate()} ${SHORT_MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
}

export function getTodayLong() {
  return formatLongDate(new Date());
}

export function getTodayShort() {
  return formatShortDate(new Date());
}

export function getTodayWithDay() {
  const now = new Date();
  return `${DAY_NAMES_ID[now.getDay()]}, ${formatLongDate(now)}`;
}

export function getMonthStartLong() {
  const now = new Date();
  return `01 ${MONTH_NAMES_ID[now.getMonth()]} ${now.getFullYear()}`;
}

export function getMonthEndLong() {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return `${String(lastDay).padStart(2, '0')} ${MONTH_NAMES_ID[now.getMonth()]} ${now.getFullYear()}`;
}

export function getNext7Days(startTanggalStr) {
  const base = parseIndonesianDate(startTanggalStr) || new Date();
  const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const label = `${d.getDate()} ${MONTH_NAMES_ID[d.getMonth()]} ${d.getFullYear()}`;
    return {
      tanggalLengkap: label,
      shortLabel: `${days[d.getDay()]}, ${d.getDate()} ${MONTH_NAMES_ID[d.getMonth()].slice(0, 3)}`,
    };
  });
}

export function calculateBookingCost(court, tarifObj, jamMulai, jamSelesai, tipeHari = 'Weekday') {
  const startH = parseHour(jamMulai);
  const endH = parseHour(jamSelesai);
  const openH = parseHour(court?.jamBuka || '08.00');
  const closeH = parseHour(court?.jamTutup || '22.00');
  const lampuStart = parseHour(court?.jamLampu || '17.00');

  const isValidTime = endH > startH && startH >= openH && endH <= closeH;
  if (!isValidTime) {
    return {
      isValidTime: false,
      durasi: 0,
      totalBiaya: 0,
      avgTarifPerJam: 0,
      siangHours: 0,
      lampuHours: 0,
      usesLampu: false,
      openH,
      closeH,
      lampuStart,
    };
  }

  const isWeekend = tipeHari === 'Weekend';
  const tarifSiang = tarifObj
    ? Number(isWeekend ? tarifObj.weekendSiang : tarifObj.weekdaySiang)
    : 50000;
  const tarifLampu = tarifObj
    ? Number(isWeekend ? tarifObj.weekendLampu : tarifObj.weekdayLampu)
    : 60000;

  let totalBiaya = 0;
  let siangHours = 0;
  let lampuHours = 0;

  for (let h = startH; h < endH; h += 1) {
    if (h >= lampuStart) {
      totalBiaya += tarifLampu;
      lampuHours += 1;
    } else {
      totalBiaya += tarifSiang;
      siangHours += 1;
    }
  }

  const durasi = endH - startH;
  return {
    isValidTime: true,
    durasi,
    totalBiaya,
    avgTarifPerJam: Math.round(totalBiaya / durasi),
    siangHours,
    lampuHours,
    usesLampu: lampuHours > 0,
    openH,
    closeH,
    lampuStart,
  };
}

export function getCourtImageUrl(foto) {
  if (!foto) return null;
  if (foto.startsWith('http://') || foto.startsWith('https://')) return foto;
  if (foto.startsWith('/uploads/')) return `http://localhost:5000${foto}`;
  return `http://localhost:5000/uploads/${foto}`;
}

export function getSlotStatus(bookings, lapanganNama, tanggal, slotStartH, slotEndH) {
  const found = bookings.find((b) => {
    if (b.status === 'Dibatalkan') return false;
    if (b.lapangan !== lapanganNama) return false;
    if (b.tanggalLengkap.toLowerCase() !== tanggal.toLowerCase()) return false;

    const parts = b.waktu.split('–');
    if (parts.length < 2) return false;
    const bStart = parseHour(parts[0]);
    const bEnd = parseHour(parts[1]);
    return slotStartH < bEnd && slotEndH > bStart;
  });

  if (!found) return 'Kosong';
  const firstName = found.penyewa.split(' ')[0];
  return `Terisi · ${firstName}`;
}

export function getShortDate(tanggalLengkap) {
  const map = {
    januari: 'Jan',
    februari: 'Feb',
    maret: 'Mar',
    april: 'Apr',
    mei: 'Mei',
    juni: 'Jun',
    juli: 'Jul',
    agustus: 'Agu',
    september: 'Sep',
    oktober: 'Okt',
    november: 'Nov',
    desember: 'Des',
  };
  const parts = (tanggalLengkap || '').trim().split(/\s+/);
  if (parts.length >= 3) {
    const mon = map[parts[1].toLowerCase()] || parts[1].slice(0, 3);
    return `${parts[0]} ${mon} ${parts[2]}`;
  }
  return tanggalLengkap || getTodayShort();
}

export function getCurrentLogTime() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${now.getDate()} ${SHORT_MONTHS_ID[now.getMonth()]} · ${hh}.${mm}`;
}

