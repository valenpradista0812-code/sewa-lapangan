import { useState } from 'react';

const PAGE_SIZE = 10;

export default function AuditLog({ auditLogs, users }) {
  const [tanggal, setTanggal] = useState('');
  const [userFilter, setUserFilter] = useState('Semua user');
  const [aktivitasFilter, setAktivitasFilter] = useState('Semua aktivitas');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);

  const normalizedLogs = auditLogs.map((log) => ({
    waktu: log.waktu || '-',
    user: log.user || log.aktor || '-',
    aktivitas: log.aktivitas || log.aksi || '-',
    objek: log.objek || '-',
    ringkasan: log.ringkasan || log.aksi || '-',
  }));

  const filteredLogs = normalizedLogs.filter((log) => {
    const matchTgl =
      !tanggal.trim() ||
      log.waktu.toLowerCase().includes(tanggal.trim().toLowerCase()) ||
      log.aktivitas.toLowerCase().includes(tanggal.trim().toLowerCase()) ||
      log.user.toLowerCase().includes(tanggal.trim().toLowerCase());
    const matchUser =
      userFilter === 'Semua user' ||
      log.user.toLowerCase().includes(userFilter.toLowerCase());
    const matchAct =
      aktivitasFilter === 'Semua aktivitas' ||
      log.aktivitas.toLowerCase().includes(aktivitasFilter.toLowerCase());
    return matchTgl && matchUser && matchAct;
  });

  const sortedLogs =
    sortDir === 'asc' ? [...filteredLogs].reverse() : filteredLogs;

  const totalPages = Math.max(1, Math.ceil(sortedLogs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedLogs = sortedLogs.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Audit log</h1>
        <p className="page-subtitle">
          Catatan jejak aktivitas perubahan data dan transaksi pada sistem.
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
          <label className="form-label">Filter waktu</label>
          <input
            type="text"
            className="form-input"
            placeholder="Contoh: 16 Jul"
            value={tanggal}
            onChange={(e) => {
              setTanggal(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div style={{ width: '210px' }}>
          <label className="form-label">User</label>
          <select
            className="form-select"
            value={userFilter}
            onChange={(e) => {
              setUserFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="Semua user">Semua user</option>
            {users.map((u) => (
              <option key={u.id} value={u.nama}>
                {u.nama} ({u.role})
              </option>
            ))}
          </select>
        </div>

        <div style={{ width: '220px' }}>
          <label className="form-label">Aktivitas</label>
          <select
            className="form-select"
            value={aktivitasFilter}
            onChange={(e) => {
              setAktivitasFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="Semua aktivitas">Semua aktivitas</option>
            <option value="Buat booking">Buat booking</option>
            <option value="Konfirmasi pembayaran">Konfirmasi pembayaran</option>
            <option value="Batalkan booking">Batalkan booking</option>
            <option value="Update tarif">Update tarif</option>
            <option value="Edit lapangan">Edit lapangan</option>
            <option value="Tambah">Tambah data</option>
          </select>
        </div>

        <div style={{ width: '160px' }}>
          <label className="form-label">Urutkan</label>
          <select
            className="form-select"
            value={sortDir}
            onChange={(e) => {
              setSortDir(e.target.value);
              setPage(1);
            }}
          >
            <option value="desc">Terbaru dulu</option>
            <option value="asc">Terlama dulu</option>
          </select>
        </div>

        <div style={{ width: '120px' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setTanggal('');
              setUserFilter('Semua user');
              setAktivitasFilter('Semua aktivitas');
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
              <th>Waktu</th>
              <th>User / role</th>
              <th>Aktivitas</th>
              <th>Objek</th>
              <th>Ringkasan</th>
            </tr>
          </thead>
          <tbody>
            {paginatedLogs.map((log, idx) => (
              <tr key={`${log.waktu}-${idx}`}>
                <td>{log.waktu}</td>
                <td>{log.user}</td>
                <td>
                  <strong>{log.aktivitas}</strong>
                </td>
                <td>{log.objek}</td>
                <td>{log.ringkasan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer-row">
        <span>
          Menampilkan {paginatedLogs.length} dari {filteredLogs.length} catatan
          aktivitas · Halaman {safePage}/{totalPages}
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
        Audit log tercatat otomatis oleh sistem dan tidak dapat diubah atau
        dihapus secara manual.
      </div>
    </div>
  );
}
