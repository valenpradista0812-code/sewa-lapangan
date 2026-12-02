export default function Navbar({
  isLoggedIn,
  userRole,
  currentUser,
  activePage,
  onNavigate,
  onLogout,
}) {
  const displayName =
    currentUser?.nama ||
    (userRole === 'admin' ? 'Rina' : userRole === 'petugas' ? 'Dedi' : 'Siti Aminah');

  return (
    <header className="navbar no-print">
      <div
        className="navbar-brand"
        onClick={() => {
          if (!isLoggedIn) return;
          if (userRole === 'admin') onNavigate('admin-dashboard');
          else if (userRole === 'petugas') onNavigate('petugas-dashboard');
          else onNavigate('daftar-lapangan');
        }}
      >
        <span className="navbar-brand-dot" />
        SEWA LAPANGAN
      </div>

      {!isLoggedIn && (
        <div className="navbar-subtitle">Aplikasi penyewaan lapangan olahraga</div>
      )}

      {isLoggedIn && userRole === 'penyewa' && (
        <>
          <nav className="navbar-links">
            <button
              type="button"
              className={`nav-link ${activePage === 'daftar-lapangan' ? 'active' : ''}`}
              onClick={() => onNavigate('daftar-lapangan')}
            >
              Daftar lapangan
            </button>
            <button
              type="button"
              className={`nav-link ${activePage === 'jadwal' ? 'active' : ''}`}
              onClick={() => onNavigate('jadwal')}
            >
              Jadwal
            </button>
            <button
              type="button"
              className={`nav-link ${activePage === 'riwayat' ? 'active' : ''}`}
              onClick={() => onNavigate('riwayat')}
            >
              Riwayat booking
            </button>
          </nav>

          <div className="navbar-user">
            <span className="navbar-user-badge">{displayName}</span>
            <button type="button" className="btn-logout" onClick={onLogout}>
              Keluar
            </button>
          </div>
        </>
      )}

      {isLoggedIn && userRole === 'petugas' && (
        <>
          <div className="navbar-subtitle" style={{ marginRight: 0 }}>
            Panel operasional penyewaan lapangan
          </div>
          <div className="navbar-user">
            <span className="navbar-user-badge">Petugas · {displayName}</span>
            <button type="button" className="btn-logout" onClick={onLogout}>
              Keluar
            </button>
          </div>
        </>
      )}

      {isLoggedIn && userRole === 'admin' && (
        <>
          <div className="navbar-subtitle" style={{ marginRight: 0 }}>
            Administrasi sistem penyewaan lapangan
          </div>
          <div className="navbar-user">
            <span className="navbar-user-badge">Admin · {displayName}</span>
            <button type="button" className="btn-logout" onClick={onLogout}>
              Keluar
            </button>
          </div>
        </>
      )}
    </header>
  );
}
