import { useState, useRef } from 'react';
import { getStatusBadgeClass, getCourtImageUrl } from '../../utils/bookingUtils';
import api from '../../services/api';

export default function ManajemenLapangan({
  courts,
  setCourts,
  jenisList,
  onLog,
  onNotify,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    namaLapangan: '',
    jenisLapangan: jenisList[0]?.nama || 'Futsal',
    foto: 'lapangan-default.jpg',
    status: 'Aktif',
    jamBuka: '08.00',
    jamTutup: '22.00',
    jamLampu: '17.00',
  });

  const handleEdit = (item) => {
    setFormData({
      id: item.id,
      namaLapangan: item.nama,
      jenisLapangan: item.jenis,
      foto: item.foto || 'lapangan-default.jpg',
      status: item.status,
      jamBuka: item.jamBuka || '08.00',
      jamTutup: item.jamTutup || '22.00',
      jamLampu: item.jamLampu || '17.00',
    });
    inputRef.current?.focus();
  };

  const handleReset = () => {
    setFormData({
      id: null,
      namaLapangan: '',
      jenisLapangan: jenisList[0]?.nama || 'Futsal',
      foto: 'lapangan-default.jpg',
      status: 'Aktif',
      jamBuka: '08.00',
      jamTutup: '22.00',
      jamLampu: '17.00',
    });
    inputRef.current?.focus();
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('foto', file);
      const res = await api.courts.uploadImage(fd);
      if (res.success && res.data?.filename) {
        setFormData((prev) => ({ ...prev, foto: res.data.filename }));
        onNotify?.('Gambar lapangan berhasil diunggah.');
      } else {
        onNotify?.(res.message || 'Gagal mengunggah gambar.', 'error');
      }
    } catch {
      onNotify?.('Gagal mengunggah gambar ke server.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.namaLapangan.trim()) {
      onNotify?.('Nama lapangan wajib diisi.', 'error');
      return;
    }

    const formattedItem = {
      id: formData.id || Date.now(),
      nama: formData.namaLapangan.trim(),
      jenis: formData.jenisLapangan,
      foto: formData.foto || 'lapangan-default.jpg',
      jamBuka: formData.jamBuka,
      jamTutup: formData.jamTutup,
      jamLampu: formData.jamLampu,
      status: formData.status,
    };

    if (formData.id) {
      api.courts.update(formData.id, formattedItem).catch(() => {});
      setCourts(courts.map((c) => (c.id === formData.id ? formattedItem : c)));
      onLog?.(
        'Edit lapangan',
        formattedItem.nama,
        `Jam lampu ${formattedItem.jamLampu}, status ${formattedItem.status}`
      );
      onNotify?.(`Lapangan ${formattedItem.nama} berhasil diperbarui.`);
    } else {
      api.courts.create(formattedItem).then((res) => {
        if (res.success && res.data) {
          setCourts((prev) => prev.map((c) => c.nama === formattedItem.nama ? res.data : c));
        }
      }).catch(() => {});
      setCourts([...courts, formattedItem]);
      onLog?.(
        'Tambah lapangan',
        formattedItem.nama,
        `Jenis ${formattedItem.jenis}`
      );
      onNotify?.(`Lapangan ${formattedItem.nama} berhasil ditambahkan.`);
    }
    handleReset();
  };

  const toggleStatus = (court) => {
    const nextStatus = court.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
    api.courts.toggleStatus(court.id).catch(() => {});
    setCourts(
      courts.map((c) => (c.id === court.id ? { ...c, status: nextStatus } : c))
    );
    onLog?.('Ubah status lapangan', court.nama, `Status diubah ke ${nextStatus}`);
    onNotify?.(`Status ${court.nama} diubah menjadi ${nextStatus}.`);
  };

  return (
    <div>
      <div className="petugas-topbar-row">
        <div>
          <h1 className="page-title">Manajemen lapangan</h1>
          <p className="page-subtitle">
            Kelola unit lapangan, jam operasional, dan jadwal lampu.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          style={{ width: '175px' }}
          onClick={handleReset}
        >
          + Tambah lapangan
        </button>
      </div>

      <div className="table-responsive">
        <table className="wireframe-table">
          <thead>
            <tr>
              <th>Nama lapangan</th>
              <th>Jenis</th>
              <th>Jam operasional</th>
              <th>Jam lampu</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {courts.map((c) => (
              <tr key={c.id}>
                <td>
                  <strong>{c.nama}</strong>
                </td>
                <td>{c.jenis}</td>
                <td>
                  {c.jamBuka}–{c.jamTutup}
                </td>
                <td>{c.jamLampu}</td>
                <td>
                  <span className={getStatusBadgeClass(c.status)}>
                    {c.status}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="action-link"
                    onClick={() => handleEdit(c)}
                  >
                    Edit
                  </button>
                  <span style={{ margin: '0 8px', color: '#cbd5e1' }}>·</span>
                  <button
                    type="button"
                    className="action-link"
                    onClick={() => toggleStatus(c)}
                  >
                    {c.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form className="admin-form-box" onSubmit={handleSave}>
        <h2 className="admin-form-title">
          {formData.id
            ? `Edit lapangan (${formData.namaLapangan})`
            : 'Form tambah / edit lapangan'}
        </h2>

        <div className="form-grid-2">
          <div className="form-group">
            <label className="form-label">Nama lapangan</label>
            <input
              ref={inputRef}
              type="text"
              className="form-input"
              placeholder="Contoh: Futsal A2"
              value={formData.namaLapangan}
              onChange={(e) =>
                setFormData({ ...formData, namaLapangan: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Jenis lapangan</label>
            <select
              className="form-select"
              value={formData.jenisLapangan}
              onChange={(e) =>
                setFormData({ ...formData, jenisLapangan: e.target.value })
              }
            >
              {jenisList.map((j) => (
                <option key={j.kode} value={j.nama}>
                  {j.nama}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label className="form-label">Foto lapangan (Unggah JPG/PNG/WEBP)</label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="form-input"
              onChange={handleFileUpload}
              disabled={uploading}
              style={{ padding: '6px' }}
            />
            {uploading && (
              <small style={{ color: '#64748b' }}>Mengunggah gambar...</small>
            )}
            {formData.foto && (
              <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img
                  src={getCourtImageUrl(formData.foto)}
                  alt={formData.namaLapangan || 'Preview'}
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  style={{ width: '56px', height: '40px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                />
                <small style={{ color: '#475569' }}>File: {formData.foto}</small>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value })
              }
            >
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>

        <div className="form-grid-3">
          <div className="form-group">
            <label className="form-label">Jam buka</label>
            <input
              type="text"
              className="form-input"
              value={formData.jamBuka}
              onChange={(e) =>
                setFormData({ ...formData, jamBuka: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Jam tutup</label>
            <input
              type="text"
              className="form-input"
              value={formData.jamTutup}
              onChange={(e) =>
                setFormData({ ...formData, jamTutup: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Jam mulai lampu</label>
            <input
              type="text"
              className="form-input"
              value={formData.jamLampu}
              onChange={(e) =>
                setFormData({ ...formData, jamLampu: e.target.value })
              }
            />
          </div>
        </div>

        <div className="form-actions-between">
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '130px' }}
            onClick={handleReset}
          >
            Batal
          </button>
          <button
            type="submit"
            className="btn-primary"
            style={{ width: '175px' }}
          >
            Simpan lapangan
          </button>
        </div>
      </form>

      <div className="info-banner">
        Lapangan berstatus Nonaktif tidak akan tampil pada halaman booking
        penyewa.
      </div>
    </div>
  );
}
