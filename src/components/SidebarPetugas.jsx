
export default function SidebarPetugas({ activePage, onNavigate }) {
  const menuItems = [
    { id: 'petugas-dashboard', label: 'Dashboard' },
    { id: 'petugas-jadwal', label: 'Jadwal lapangan' },
    { id: 'petugas-daftar-booking', label: 'Daftar booking' },
    { id: 'petugas-booking-baru', label: 'Booking baru' },
  ];

  return (
    <aside className="petugas-sidebar no-print">
      <div className="sidebar-menu">
        {menuItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`sidebar-item ${activePage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="sidebar-role-badge">
        Role: <strong>Petugas</strong>
      </div>
    </aside>
  );
}