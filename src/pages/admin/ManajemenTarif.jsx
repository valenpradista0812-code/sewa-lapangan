import { useState, useRef } from 'react';
import { formatRupiah } from '../../utils/bookingUtils';
import api from '../../services/api';

export default function ManajemenTarif({
  tarifList,
  setTarifList,
  courts,
  onLog,
  onNotify,
}) {
  const inputRef = useRef(null);
  const [lapangan, setLapangan] = useState(
    tarifList[0]?.lapangan || courts[0]?.nama || 'Futsal A1'
  );
  const [tipeHari, setTipeHari] = useState('Weekday (Senin–Jumat)');
  const [kondisiLampu, setKondisiLampu] = useState('Lampu (18.00–22.00)');
  const [tarifPerJam, setTarifPerJam] = useState('150000');

  const getTarifValue = (item, hari, lampu) => {
    const isWeekday = hari.toLowerCase().includes('weekday');
    const isLampu = lampu.toLowerCase().includes('lampu') && !lampu.toLowerCase().includes('tanpa');
    if (isWeekday && !isLampu) return item.weekdaySiang;
    if (isWeekday && isLampu) return item.weekdayLampu;
    if (!isWeekday && !isLampu) return item.weekendSiang;
    return item.weekendLampu;
  };

  const handleEditRow = (t) => {
    setLapangan(t.lapangan);
    setTarifPerJam(String(getTarifValue(t, tipeHari, kondisiLampu)));
    inputRef.current?.focus();
  };

  const handleReset = () => {
    setLapangan(courts[0]?.nama || 'Futsal A1');
    setTipeHari('Weekday (Senin–Jumat)');
    setKondisiLampu('Lampu (18.00–22.00)');
    setTarifPerJam('150000');
    inputRef.current?.focus();
  };

  const handleDeleteRow = (t) => {
    setTarifList(tarifList.filter((item) => item.id !== t.id));
    onLog?.('Hapus tarif', t.lapangan, 'Data tarif lapangan dihapus');
    onNotify?.(`Tarif untuk ${t.lapangan} dihapus.`);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const numericVal = Number(tarifPerJam || 0);
    if (numericVal <= 0) {
      onNotify?.('Tarif per jam harus lebih besar dari 0.', 'error');
      return;
    }

    const isWeekday = tipeHari.toLowerCase().includes('weekday');
    const isLampu =
      kondisiLampu.toLowerCase().includes('lampu') &&
      !kondisiLampu.toLowerCase().includes('tanpa');

    const exists = tarifList.find((item) => item.lapangan === lapangan);
    if (exists) {
      const updatedItem = {
        ...exists,
        weekdaySiang: isWeekday && !isLampu ? numericVal : exists.weekdaySiang,
        weekdayLampu: isWeekday && isLampu ? numericVal : exists.weekdayLampu,
        weekendSiang: !isWeekday && !isLampu ? numericVal : exists.weekendSiang,
        weekendLampu: !isWeekday && isLampu ? numericVal : exists.weekendLampu,
      };
      api.tarif.update(exists.id, updatedItem).catch(() => {});
      setTarifList(
        tarifList.map((item) => (item.id === exists.id ? updatedItem : item))
      );
    } else {
      setTarifList([
        ...tarifList,
        {
          id: Date.now(),
          lapangan,
          weekdaySiang: numericVal,
          weekdayLampu: numericVal,
          weekendSiang: numericVal,
          weekendLampu: numericVal,
        },
      ]);
    }

    onLog?.(
      'Update tarif',
      lapangan,
      `${tipeHari} (${kondisiLampu}) diubah ke ${formatRupiah(numericVal)}`
    );
    onNotify?.(
      `Tarif ${lapangan} berhasil diperbarui menjadi ${formatRupiah(numericVal)}/jam.`
    );
  };

  return (
    <div>
      <div className="petugas-topbar-row">
        <div>
          <h1 className="page-title">Manajemen tarif</h1>
          <p className="page-subtitle">
            Atur tarif sewa per jam berdasarkan hari dan penggunaan lampu.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          style={{ width: '160px' }}
          onClick={handleReset}
        >
          + Tambah tarif
        </button>
      </div>

      <div className="table-responsive">
        <table className="wireframe-table">
          <thead>
            <tr>
              <th>Lapangan</th>
              <th>Weekday / Siang</th>
              <th>Weekday / Lampu</th>
              <th>Weekend / Siang</th>
              <th>Weekend / Lampu</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {tarifList.map((t) => (
              <tr key={t.id}>
                <td>
                  <strong>{t.lapangan}</strong>
                </td>
                <td>{formatRupiah(t.weekdaySiang)}</td>
                <td>{formatRupiah(t.weekdayLampu)}</td>
                <td>{formatRupiah(t.weekendSiang)}</td>
                <td>{formatRupiah(t.weekendLampu)}</td>
                <td>
                  <button
                    type="button"
                    className="action-link"
                    onClick={() => handleEditRow(t)}
                  >
                    Edit
                  </button>
                  <span style={{ margin: '0 8px', color: '#cbd5e1' }}>·</span>
                  <button
                    type="button"
                    className="action-link danger"
                    onClick={() => handleDeleteRow(t)}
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
        <h2 className="admin-form-title">Form tambah / edit tarif</h2>

        <div className="form-grid-2">
          <div className="form-group">
            <label className="form-label">Lapangan</label>
            <select
              className="form-select"
              value={lapangan}
              onChange={(e) => setLapangan(e.target.value)}
            >
              {courts.map((c) => (
                <option key={c.id} value={c.nama}>
                  {c.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Tipe hari</label>
            <select
              className="form-select"
              value={tipeHari}
              onChange={(e) => setTipeHari(e.target.value)}
            >
              <option value="Weekday (Senin–Jumat)">Weekday (Senin–Jumat)</option>
              <option value="Weekend (Sabtu–Minggu)">Weekend (Sabtu–Minggu)</option>
            </select>
          </div>
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label className="form-label">Kondisi lampu</label>
            <select
              className="form-select"
              value={kondisiLampu}
              onChange={(e) => setKondisiLampu(e.target.value)}
            >
              <option value="Tanpa lampu (08.00–18.00)">
                Tanpa lampu (08.00–18.00)
              </option>
              <option value="Lampu (18.00–22.00)">Lampu (18.00–22.00)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Tarif per jam (Rp)</label>
            <input
              ref={inputRef}
              type="number"
              className="form-input"
              value={tarifPerJam}
              onChange={(e) => setTarifPerJam(e.target.value)}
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
            style={{ width: '160px' }}
          >
            Simpan tarif
          </button>
        </div>
      </form>

      <div className="info-banner">
        Perubahan tarif berlaku untuk transaksi booking baru dan tidak mengubah
        total biaya transaksi yang sudah tersimpan.
      </div>
    </div>
  );
}
