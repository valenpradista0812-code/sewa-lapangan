import { useState } from 'react';

export default function Register({ onSwitchToLogin, onRegisterSuccess }) {
  const [formData, setFormData] = useState({
    namaLengkap: '',
    email: '',
    nomorTelepon: '',
    password: '',
    konfirmasiPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setError('');
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.namaLengkap.trim() || !formData.email.trim()) {
      setError('Nama lengkap dan email wajib diisi.');
      return;
    }
    if (formData.password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }
    if (formData.password !== formData.konfirmasiPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const res = await onRegisterSuccess(formData);
      if (res && !res.ok) {
        setError(res.message || 'Registrasi gagal.');
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat registrasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="main-content">
      <div className="auth-card" style={{ maxWidth: '420px' }}>
        <h1 className="auth-title">Daftar Akun</h1>
        <p className="auth-subtitle">
          Buat akun penyewa untuk melakukan pemesanan lapangan.
        </p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-nama">
              Nama lengkap
            </label>
            <input
              id="reg-nama"
              name="namaLengkap"
              type="text"
              className="form-input"
              placeholder="Masukkan nama lengkap"
              value={formData.namaLengkap}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              Email
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              className="form-input"
              placeholder="Masukkan email"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-telepon">
              Nomor telepon
            </label>
            <input
              id="reg-telepon"
              name="nomorTelepon"
              type="tel"
              className="form-input"
              placeholder="Masukkan nomor telepon"
              value={formData.nomorTelepon}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">
              Password
            </label>
            <input
              id="reg-password"
              name="password"
              type="password"
              className="form-input"
              placeholder="Masukkan password"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-confirm">
              Konfirmasi password
            </label>
            <input
              id="reg-confirm"
              name="konfirmasiPassword"
              type="password"
              className="form-input"
              placeholder="Konfirmasi password"
              value={formData.konfirmasiPassword}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Mendaftarkan...' : 'Daftar'}
          </button>
        </form>

        <p className="auth-divider-text">Sudah punya akun?</p>
        <button
          type="button"
          className="btn-secondary"
          onClick={onSwitchToLogin}
        >
          Kembali ke login
        </button>
      </div>
    </main>
  );
}
