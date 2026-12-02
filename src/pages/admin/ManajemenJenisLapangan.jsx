import { useState, useRef } from 'react';
import api from '../../services/api';

export default function ManajemenJenisLapangan({
  jenisList,
  setJenisList,
  courts,
  onLog,
  onNotify,
}) {
  const [namaJenis, setNamaJenis] = useState('');
  const [editKode, setEditKode] = useState(null);
  const inputRef = useRef(null);

  const getCourtCount = (jenisNama) =>
    courts.filter((c) => c.jenis === jenisNama).length;

  const handleEdit = (item) => {
    setEditKode(item.kode);
    setNamaJenis(item.nama);
    inputRef.current?.focus();
  };

  const handleReset = () => {
    setEditKode(null);
    setNamaJenis('');
    inputRef.current?.focus();
  };

  const handleSave = (e) => {
    e.preventDefault();
    const trimmed = namaJenis.trim();
    if (!trimmed) {
      onNotify?.('Nama jenis lapangan wajib diisi.', 'error');
      return;
    }

    if (editKode) {
      api.jenis.update(editKode, { nama: trimmed }).catch(() => {});
      setJenisList(
        jenisList.map((j) =>
          j.kode === editKode ? { ...j, nama: trimmed } : j
        )
      );
      onLog?.('Edit jenis lapangan', editKode, `Diubah menjadi ${trimmed}`);
      onNotify?.(`Jenis lapangan ${editKode} berhasil diperbarui.`);
    } else {
      const nextNum = String(jenisList.length + 1).padStart(2, '0');
      const newKode = `JNS-${nextNum}`;
      api.jenis.create({ kode: newKode, nama: trimmed }).catch(() => {});
      setJenisList([...jenisList, { kode: newKode, nama: trimmed }]);
      onLog?.('Tambah jenis lapangan', newKode, `Menambahkan ${trimmed}`);
      onNotify?.(`Jenis lapangan ${trimmed} berhasil ditambahkan.`);
    }
    setEditKode(null);
    setNamaJenis('');
  };

  const handleDelete = (item) => {
    if (getCourtCount(item.nama) > 0) {
      onNotify?.(
        `Tidak dapat menghapus "${item.nama}" karena masih memiliki lapangan aktif.`,
        'error'
      );
      return;
    }
    api.jenis.delete(item.kode).catch(() => {});
    setJenisList(jenisList.filter((j) => j.kode !== item.kode));
    onLog?.('Hapus jenis lapangan', item.kode, `Menghapus ${item.nama}`);
    onNotify?.(`Jenis lapangan ${item.nama} dihapus.`);
  };

  return (
    <div>
      <div className="petugas-topbar-row">
        <div>
          <h1 className="page-title">Manajemen jenis lapangan</h1>
          <p className="page-subtitle">
            Tambah, ubah, atau hapus kategori jenis lapangan olahraga.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          style={{ width: '195px' }}
          onClick={handleReset}
        >
          + Tambah jenis lapangan
        </button>
      </div>

      <div className="table-responsive">
        <table className="wireframe-table">
          <thead>
            <tr>
              <th style={{ width: '160px' }}>Kode</th>
              <th>Nama jenis</th>
              <th style={{ width: '180px' }}>Jumlah lapangan</th>
              <th style={{ width: '160px' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {jenisList.map((item) => (
              <tr key={item.kode}>
                <td>
                  <strong>{item.kode}</strong>
                </td>
                <td>{item.nama}</td>
                <td>{getCourtCount(item.nama)}</td>
                <td>
                  <button
                    type="button"
                    className="action-link"
                    onClick={() => handleEdit(item)}
                  >
                    Edit
                  </button>
                  <span style={{ margin: '0 8px', color: '#cbd5e1' }}>·</span>
                  <button
                    type="button"
                    className="action-link danger"
                    onClick={() => handleDelete(item)}
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form className="admin-form-box" onSubmit={handleSave}>
        <h2 className="admin-form-title">
          {editKode
            ? `Edit jenis lapangan (${editKode})`
            : 'Form tambah / edit jenis lapangan'}
        </h2>

        <div className="form-group">
          <label className="form-label">Nama jenis</label>
          <input
            ref={inputRef}
            type="text"
            className="form-input"
            placeholder="Contoh: Tenis meja"
            value={namaJenis}
            onChange={(e) => setNamaJenis(e.target.value)}
          />
        </div>

        <div className="form-actions-between">
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '130px' }}
            onClick={() => {
              setEditKode(null);
              setNamaJenis('');
            }}
          >
            Batal
          </button>
          <button
            type="submit"
            className="btn-primary"
            style={{ width: '160px' }}
          >
            Simpan jenis
          </button>
        </div>
      </form>

      <div className="info-banner">
        Jenis lapangan yang masih memiliki unit lapangan aktif tidak dapat
        dihapus.
      </div>
    </div>
  );
}
