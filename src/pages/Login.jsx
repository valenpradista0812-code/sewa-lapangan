import { useState } from 'react';

export default function Login({ onSwitchToRegister, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Email wajib diisi.');
      return;
    }
    if (!password.trim()) {
      setError('Password wajib diisi.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const result = await onLoginSuccess(role, email.trim(), password);
      if (result && !result.ok) {
        setError(result.message || 'Login gagal.');
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat login.');
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    if (role === 'admin') return 'Login Admin';
    if (role === 'petugas') return 'Login Petugas';
    return 'Login Penyewa';
  };

  return (
    <>
      <main className="main-content">
        <div className="auth-card">
          <h1 className="auth-title">{getTitle()}</h1>
          <p className="auth-subtitle">
            {role === 'penyewa'
              ? 'Masuk untuk memesan lapangan olahraga.'
              : 'Masuk ke panel pengelolaan lapangan.'}
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-role">
                Masuk sebagai
              </label>
              <select
                id="login-role"
                className="form-select"
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  setError('');
                }}
              >
                <option value="admin">Admin</option>
                <option value="petugas">Petugas</option>
                <option value="penyewa">Penyewa</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                className="form-input"
                placeholder="Masukkan email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className="form-input"
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <p className="auth-divider-text">Belum punya akun penyewa?</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={onSwitchToRegister}
          >
            Daftar akun baru
          </button>
        </div>
      </main>

      <footer className="wireframe-footer">
        Sistem Informasi Penyewaan Lapangan Olahraga
      </footer>
    </>
  );
}
