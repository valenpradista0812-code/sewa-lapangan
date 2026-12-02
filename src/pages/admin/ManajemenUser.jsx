import { useState, useRef } from 'react';
import { getStatusBadgeClass } from '../../utils/bookingUtils';
import api from '../../services/api';

export default function ManajemenUser({ users, setUsers, onLog, onNotify }) {
  const inputRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('Semua role');

  const [formUser, setFormUser] = useState({
    id: null,
    nama: '',
    email: '',
    telepon: '',
    role: 'Petugas',
    password: '',
    status: 'Aktif',
  });

  const filteredUsers = users.filter((u) => {
    const matchRole = roleFilter === 'Semua role' || u.role === roleFilter;
    const matchText =
      u.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchRole && matchText;
  });

  const handleEdit = (u) => {
    setFormUser({
      id: u.id,
      nama: u.nama,
      email: u.email,
      telepon: u.telepon,
      role: u.role,
      password: '••••••••',
      status: u.status,
    });
    inputRef.current?.focus();
  };

  const handleReset = () => {
    setFormUser({
      id: null,
      nama: '',
      email: '',
      telepon: '',
      role: 'Petugas',
      password: '',
      status: 'Aktif',
    });
    inputRef.current?.focus();
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formUser.nama.trim() || !formUser.email.trim()) {
      onNotify?.('Nama lengkap dan email wajib diisi.', 'error');
      return;
    }

    if (formUser.id) {
      api.users.update(formUser.id, formUser).catch(() => {});
      setUsers(
        users.map((u) => (u.id === formUser.id ? { ...u, ...formUser } : u))
      );
      onLog?.('Edit user', formUser.nama, `Role ${formUser.role}, status ${formUser.status}`);
      onNotify?.(`Data user ${formUser.nama} berhasil diperbarui.`);
    } else {
      api.users.create(formUser).then((res) => {
        if (res.success && res.data) {
          setUsers((prev) => prev.map((u) => u.email === formUser.email ? res.data : u));
        }
      }).catch(() => {});
      setUsers([...users, { ...formUser, id: Date.now() }]);
      onLog?.('Tambah user', formUser.nama, `Role ${formUser.role} (${formUser.email})`);
      onNotify?.(`User ${formUser.nama} berhasil ditambahkan.`);
    }
    handleReset();
  };

  const toggleUserStatus = (user) => {
    const nextStatus = user.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
    api.users.toggleStatus(user.id).catch(() => {});
    setUsers(
      users.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
    );
    onLog?.('Ubah status user', user.nama, `Status diubah ke ${nextStatus}`);
    onNotify?.(`Status akun ${user.nama} diubah menjadi ${nextStatus}.`);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Manajemen user</h1>
        <p className="page-subtitle">
          Kelola akun penyewa, petugas operasional, dan administrator.
        </p>
      </div>

      <div className="filter-bar">
        <div className="filter-item-grow">
          <label className="form-label">Cari nama / email</label>
          <input
            type="text"
            className="form-input"
            placeholder="Ketik nama atau alamat email"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ width: '180px' }}>
          <label className="form-label">Role</label>
          <select
            className="form-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="Semua role">Semua role</option>
            <option value="Penyewa">Penyewa</option>
            <option value="Petugas">Petugas</option>
            <option value="Admin">Admin</option>
          </select>
        </div>

        <div style={{ width: '150px' }}>
          <button
            type="button"
            className="btn-primary"
            onClick={handleReset}
          >
            + Tambah user
          </button>
        </div>
      </div>

      <div className="table-responsive">
        <table className="wireframe-table">
          <thead>
            <tr>
              <th>Nama</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u.id}>
                <td>
                  <strong>{u.nama}</strong>
                </td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>
                  <span className={getStatusBadgeClass(u.status)}>
                    {u.status}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="action-link"
                    onClick={() => handleEdit(u)}
                  >
                    Edit
                  </button>
                  <span style={{ margin: '0 8px', color: '#cbd5e1' }}>·</span>
                  <button
                    type="button"
                    className="action-link"
                    onClick={() => toggleUserStatus(u)}
                  >
                    {u.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form className="admin-form-box" onSubmit={handleSave}>
        <h2 className="admin-form-title">
          {formUser.id
            ? `Edit user (${formUser.nama})`
            : 'Form tambah / edit user'}
        </h2>

        <div className="form-grid-3">
          <div className="form-group">
            <label className="form-label">Nama lengkap</label>
            <input
              ref={inputRef}
              type="text"
              className="form-input"
              placeholder="Nama lengkap"
              value={formUser.nama}
              onChange={(e) =>
                setFormUser({ ...formUser, nama: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              placeholder="nama@email.com"
              value={formUser.email}
              onChange={(e) =>
                setFormUser({ ...formUser, email: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Nomor telepon</label>
            <input
              type="text"
              className="form-input"
              placeholder="0812 3456 7890"
              value={formUser.telepon}
              onChange={(e) =>
                setFormUser({ ...formUser, telepon: e.target.value })
              }
            />
          </div>
        </div>

        <div className="form-grid-3">
          <div className="form-group">
            <label className="form-label">Role</label>
            <select
              className="form-select"
              value={formUser.role}
              onChange={(e) =>
                setFormUser({ ...formUser, role: e.target.value })
              }
            >
              <option value="Penyewa">Penyewa</option>
              <option value="Petugas">Petugas</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="Minimal 8 karakter"
              value={formUser.password}
              onChange={(e) =>
                setFormUser({ ...formUser, password: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={formUser.status}
              onChange={(e) =>
                setFormUser({ ...formUser, status: e.target.value })
              }
            >
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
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
            style={{ width: '150px' }}
          >
            Simpan user
          </button>
        </div>
      </form>

      <div className="info-banner">
        Akun dengan status Nonaktif tidak dapat melakukan login ke sistem.
      </div>
    </div>
  );
}
