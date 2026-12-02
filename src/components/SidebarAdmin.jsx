
export default function SidebarAdmin({ activePage, onNavigate }) {
  const menuItems = [
    { id: 'admin-dashboard', label: 'Dashboard' },
    { id: 'admin-jenis-lapangan', label: 'Jenis lapangan' },
    { id: 'admin-lapangan', label: 'Lapangan' },
    { id: 'admin-tarif', label: 'Tarif' },
    { id: 'admin-user', label: 'User' },
    { id: 'admin-data-booking', label: 'Data booking' },
    { id: 'admin-rekap-pendapatan', label: 'Rekap pendapatan' },
    { id: 'admin-audit-log', label: 'Audit log' },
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
        Role: <strong>Admin</strong>
      </div>
    </aside>
  );
}