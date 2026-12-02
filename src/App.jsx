import { useState, useCallback, useEffect } from 'react';
import Navbar from './components/Navbar';
import SidebarPetugas from './components/SidebarPetugas';
import SidebarAdmin from './components/SidebarAdmin';
import Login from './pages/Login';
import Register from './pages/Register';
import { getCurrentLogTime } from './utils/bookingUtils';
import api from './services/api';

// Halaman Role Penyewa
import DaftarLapangan from './pages/DaftarLapangan';
import JadwalLapangan from './pages/JadwalLapangan';
import FormBooking from './pages/FormBooking';
import RiwayatBooking from './pages/RiwayatBooking';
import BuktiBooking from './pages/BuktiBooking';

// Halaman Role Petugas
import DashboardPetugas from './pages/petugas/DashboardPetugas';
import JadwalPetugas from './pages/petugas/JadwalPetugas';
import DaftarBookingPetugas from './pages/petugas/DaftarBookingPetugas';
import BookingAtasNama from './pages/petugas/BookingAtasNama';
import DetailBookingPetugas from './pages/petugas/DetailBookingPetugas';
import BuktiBookingPetugas from './pages/petugas/BuktiBookingPetugas';

// Halaman Role Admin
import DashboardAdmin from './pages/admin/DashboardAdmin';
import ManajemenJenisLapangan from './pages/admin/ManajemenJenisLapangan';
import ManajemenLapangan from './pages/admin/ManajemenLapangan';
import ManajemenTarif from './pages/admin/ManajemenTarif';
import ManajemenUser from './pages/admin/ManajemenUser';
import DataBookingAdmin from './pages/admin/DataBookingAdmin';
import RekapPendapatan from './pages/admin/RekapPendapatan';
import AuditLog from './pages/admin/AuditLog';

const INITIAL_JENIS = [
  { kode: 'JNS-01', nama: 'Futsal' },
  { kode: 'JNS-02', nama: 'Badminton' },
  { kode: 'JNS-03', nama: 'Basket' },
];

const INITIAL_COURTS = [
  {
    id: 1,
    nama: 'Futsal A1',
    jenis: 'Futsal',
    jamBuka: '08.00',
    jamTutup: '22.00',
    jamLampu: '18.00',
    status: 'Aktif',
  },
  {
    id: 2,
    nama: 'Badminton B1',
    jenis: 'Badminton',
    jamBuka: '08.00',
    jamTutup: '22.00',
    jamLampu: '18.00',
    status: 'Aktif',
  },
  {
    id: 3,
    nama: 'Basket C1',
    jenis: 'Basket',
    jamBuka: '08.00',
    jamTutup: '22.00',
    jamLampu: '18.00',
    status: 'Aktif',
  },
];

const INITIAL_TARIF = [
  {
    id: 1,
    lapangan: 'Futsal A1',
    weekdaySiang: 120000,
    weekdayLampu: 150000,
    weekendSiang: 150000,
    weekendLampu: 180000,
  },
  {
    id: 2,
    lapangan: 'Badminton B1',
    weekdaySiang: 50000,
    weekdayLampu: 60000,
    weekendSiang: 60000,
    weekendLampu: 75000,
  },
  {
    id: 3,
    lapangan: 'Basket C1',
    weekdaySiang: 75000,
    weekdayLampu: 90000,
    weekendSiang: 90000,
    weekendLampu: 110000,
  },
];

const INITIAL_USERS = [
  {
    id: 1,
    nama: 'Siti Aminah',
    email: 'siti@email.com',
    telepon: '0812 3456 7890',
    role: 'Penyewa',
    status: 'Aktif',
  },
  {
    id: 2,
    nama: 'Dedi',
    email: 'dedi.petugas@email.com',
    telepon: '0813 2222 3333',
    role: 'Petugas',
    status: 'Aktif',
  },
  {
    id: 3,
    nama: 'Rina',
    email: 'rina.admin@email.com',
    telepon: '0811 9999 0000',
    role: 'Admin',
    status: 'Aktif',
  },
];

const INITIAL_BOOKINGS = [
  {
    kode: 'BKG-0142',
    penyewa: 'Siti Aminah',
    kontak: '0812 3456 7890 · siti@email.com',
    tanggalSingkat: '16 Jul 2026',
    tanggalLengkap: '16 Juli 2026',
    lapangan: 'Badminton B1',
    waktu: '18.00–20.00',
    durasi: '2 jam',
    tarifPerJam: 'Rp60.000',
    total: 'Rp120.000',
    status: 'Lunas',
  },
  {
    kode: 'BKG-0141',
    penyewa: 'Budi Santoso',
    kontak: '0813 1111 2222',
    tanggalSingkat: '16 Jul 2026',
    tanggalLengkap: '16 Juli 2026',
    lapangan: 'Futsal A1',
    waktu: '10.00–11.00',
    durasi: '1 jam',
    tarifPerJam: 'Rp150.000',
    total: 'Rp150.000',
    status: 'Menunggu pembayaran',
  },
  {
    kode: 'BKG-0140',
    penyewa: 'Rina Marlina',
    kontak: '0857 4444 5555',
    tanggalSingkat: '16 Jul 2026',
    tanggalLengkap: '16 Juli 2026',
    lapangan: 'Basket C1',
    waktu: '16.00–18.00',
    durasi: '2 jam',
    tarifPerJam: 'Rp90.000',
    total: 'Rp180.000',
    status: 'Lunas',
  },
  {
    kode: 'BKG-0139',
    penyewa: 'Andi Wijaya',
    kontak: '0812 7777 8888',
    tanggalSingkat: '16 Jul 2026',
    tanggalLengkap: '16 Juli 2026',
    lapangan: 'Futsal A1',
    waktu: '18.00–20.00',
    durasi: '2 jam',
    tarifPerJam: 'Rp150.000',
    total: 'Rp300.000',
    status: 'Menunggu pembayaran',
  },
  {
    kode: 'BKG-0138',
    penyewa: 'Dewi Lestari',
    kontak: '0819 3333 4444',
    tanggalSingkat: '16 Jul 2026',
    tanggalLengkap: '16 Juli 2026',
    lapangan: 'Badminton B1',
    waktu: '14.00–15.00',
    durasi: '1 jam',
    tarifPerJam: 'Rp60.000',
    total: 'Rp60.000',
    status: 'Dibatalkan',
  },
];

const INITIAL_LOGS = [
  {
    waktu: '16 Jul · 19.15',
    user: 'Dedi · Petugas',
    aktivitas: 'Konfirmasi pembayaran',
    objek: 'BKG-0142',
    ringkasan: 'Status diubah menjadi Lunas',
  },
  {
    waktu: '16 Jul · 18.40',
    user: 'Rina · Admin',
    aktivitas: 'Update tarif',
    objek: 'Futsal A1',
    ringkasan: 'Tarif lampu diubah ke Rp150.000',
  },
  {
    waktu: '16 Jul · 17.20',
    user: 'Dedi · Petugas',
    aktivitas: 'Buat booking',
    objek: 'BKG-0141',
    ringkasan: 'Booking walk-in Budi Santoso',
  },
  {
    waktu: '16 Jul · 16.05',
    user: 'Rina · Admin',
    aktivitas: 'Edit lapangan',
    objek: 'Badminton B1',
    ringkasan: 'Jam mulai lampu diatur 18.00',
  },
  {
    waktu: '16 Jul · 14.30',
    user: 'Siti · Penyewa',
    aktivitas: 'Buat booking',
    objek: 'BKG-0142',
    ringkasan: 'Badminton B1 · 18.00–20.00',
  },
  {
    waktu: '16 Jul · 11.10',
    user: 'Dedi · Petugas',
    aktivitas: 'Batalkan booking',
    objek: 'BKG-0138',
    ringkasan: 'Slot 14.00–15.00 dibuka kembali',
  },
];

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('admin');
  const [currentUser, setCurrentUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('login');

  const [jenisList, setJenisList] = useState(INITIAL_JENIS);
  const [courts, setCourts] = useState(INITIAL_COURTS);
  const [tarifList, setTarifList] = useState(INITIAL_TARIF);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_LOGS);

  const [filterJenisJadwal, setFilterJenisJadwal] = useState('Semua jenis');
  const [draftBooking, setDraftBooking] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(INITIAL_BOOKINGS[0]);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }, []);

  const fetchAllData = useCallback(async () => {
    try {
      const [jenisRes, courtsRes, tarifRes, usersRes, bookingsRes, logsRes] =
        await Promise.all([
          api.jenis.getAll(),
          api.courts.getAll(),
          api.tarif.getAll(),
          api.users.getAll(),
          api.bookings.getAll(),
          api.auditLogs.getAll(),
        ]);

      if (jenisRes.success && jenisRes.data) setJenisList(jenisRes.data);
      if (courtsRes.success && courtsRes.data) setCourts(courtsRes.data);
      if (tarifRes.success && tarifRes.data) setTarifList(tarifRes.data);
      if (usersRes.success && usersRes.data) setUsers(usersRes.data);
      if (bookingsRes.success && bookingsRes.data) {
        setBookings(bookingsRes.data);
        if (bookingsRes.data.length > 0) {
          setSelectedBooking((prev) => prev || bookingsRes.data[0]);
        }
      }
      if (logsRes.success && logsRes.data) setAuditLogs(logsRes.data);
    } catch (err) {
      console.warn('Gagal memuat data dari API backend, menggunakan data lokal:', err);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    async function loadData() {
      try {
        const [jenisRes, courtsRes, tarifRes, usersRes, bookingsRes, logsRes] =
          await Promise.all([
            api.jenis.getAll(),
            api.courts.getAll(),
            api.tarif.getAll(),
            api.users.getAll(),
            api.bookings.getAll(),
            api.auditLogs.getAll(),
          ]);

        if (ignore) return;
        if (jenisRes.success && jenisRes.data) setJenisList(jenisRes.data);
        if (courtsRes.success && courtsRes.data) setCourts(courtsRes.data);
        if (tarifRes.success && tarifRes.data) setTarifList(tarifRes.data);
        if (usersRes.success && usersRes.data) setUsers(usersRes.data);
        if (bookingsRes.success && bookingsRes.data) {
          setBookings(bookingsRes.data);
          if (bookingsRes.data.length > 0) {
            setSelectedBooking((prev) => prev || bookingsRes.data[0]);
          }
        }
        if (logsRes.success && logsRes.data) setAuditLogs(logsRes.data);
      } catch (err) {
        console.warn('Gagal memuat data dari API backend, menggunakan data lokal:', err);
      }
    }

    loadData();
    return () => {
      ignore = true;
    };
  }, []);

  const addAuditLog = useCallback(
    (aktivitas, objek, ringkasan, actorOverride) => {
      const actor =
        actorOverride ||
        `${currentUser?.nama || 'Sistem'} · ${
          userRole === 'admin'
            ? 'Admin'
            : userRole === 'petugas'
            ? 'Petugas'
            : 'Penyewa'
        }`;
      setAuditLogs((prev) => [
        {
          waktu: getCurrentLogTime(),
          user: actor,
          aktivitas,
          objek,
          ringkasan,
        },
        ...prev,
      ]);
    },
    [currentUser, userRole]
  );

  const handleLoginSuccess = async (selectedRole, emailInput, passwordInput) => {
    if (!emailInput || !passwordInput) {
      const msg = 'Email dan password wajib diisi.';
      showToast(msg, 'error');
      return { ok: false, message: msg };
    }

    try {
      const res = await api.auth.login(selectedRole, emailInput, passwordInput);
      if (res.success && res.data) {
        const loggedUser = res.data;
        const roleLower = loggedUser.role.toLowerCase();
        setUserRole(roleLower);
        setCurrentUser(loggedUser);
        setIsLoggedIn(true);

        if (roleLower === 'admin') setCurrentPage('admin-dashboard');
        else if (roleLower === 'petugas') setCurrentPage('petugas-dashboard');
        else setCurrentPage('daftar-lapangan');

        showToast(`Selamat datang, ${loggedUser.nama}!`);
        fetchAllData();
        return { ok: true };
      } else {
        const msg = res.message || 'Login gagal. Periksa kembali email dan password.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }
    } catch {
      // Fallback lokal jika backend tidak terjangkau
      const matchedUser = users.find(
        (u) =>
          u.role.toLowerCase() === selectedRole.toLowerCase() &&
          u.email.toLowerCase() === emailInput.toLowerCase()
      );

      if (!matchedUser) {
        const msg = 'Email tidak terdaftar untuk peran yang dipilih.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      if (matchedUser.password && matchedUser.password !== passwordInput) {
        const msg = 'Password salah.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      if (matchedUser.status === 'Nonaktif') {
        const msg = 'Akun Anda berstatus Nonaktif. Hubungi Admin.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      setUserRole(selectedRole);
      setCurrentUser(matchedUser);
      setIsLoggedIn(true);
      if (selectedRole === 'admin') setCurrentPage('admin-dashboard');
      else if (selectedRole === 'petugas') setCurrentPage('petugas-dashboard');
      else setCurrentPage('daftar-lapangan');

      showToast(`Selamat datang, ${matchedUser.nama}!`);
      return { ok: true };
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setCurrentPage('login');
    showToast('Anda telah keluar dari sistem.');
  };

  const handleRegisterUser = async (newUser) => {
    try {
      const res = await api.auth.register(newUser);
      if (res.success && res.data) {
        showToast(`Pendaftaran berhasil untuk ${newUser.namaLengkap}. Silakan login.`);
        await fetchAllData();
        setCurrentPage('login');
        return { ok: true };
      } else {
        const msg = res.message || 'Pendaftaran gagal.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }
    } catch {
      const created = {
        id: Date.now(),
        nama: newUser.namaLengkap,
        email: newUser.email,
        telepon: newUser.nomorTelepon,
        password: newUser.password,
        role: 'Penyewa',
        status: 'Aktif',
      };
      setUsers((prev) => [...prev, created]);
      addAuditLog(
        'Registrasi user',
        created.nama,
        `Akun penyewa baru (${created.email})`,
        `${created.nama} · Penyewa`
      );
      showToast(`Pendaftaran berhasil untuk ${created.nama}. Silakan login.`);
      setCurrentPage('login');
      return { ok: true };
    }
  };

  const handleUpdateStatus = async (kode, newStatus) => {
    const actor =
      currentUser?.nama || (userRole === 'admin' ? 'Admin' : 'Petugas');
    try {
      await api.bookings.updateStatus(kode, newStatus, actor);
    } catch (err) {
      console.warn('Gagal update status di backend:', err);
    }

    setBookings((prev) =>
      prev.map((b) => (b.kode === kode ? { ...b, status: newStatus } : b))
    );
    if (selectedBooking?.kode === kode) {
      setSelectedBooking((prev) => ({ ...prev, status: newStatus }));
    }
    const act =
      newStatus === 'Dibatalkan'
        ? 'Batalkan booking'
        : newStatus === 'Lunas'
        ? 'Konfirmasi pembayaran'
        : 'Update status booking';
    addAuditLog(act, kode, `Status diubah menjadi ${newStatus}`);
    showToast(`Status booking ${kode} diperbarui menjadi ${newStatus}.`);
    fetchAllData();
  };

  const handleCreateBooking = async (newBkg, nextPage) => {
    try {
      const res = await api.bookings.create({
        ...newBkg,
        user_id: currentUser?.id || null,
      });
      if (res.success && res.data) {
        setBookings((prev) => [res.data, ...prev]);
        setSelectedBooking(res.data);
        showToast(`Booking ${res.data.kode} berhasil disimpan!`);
      } else {
        showToast(res.message || 'Booking ditolak oleh sistem.', 'error');
        return;
      }
    } catch {
      setBookings((prev) => [newBkg, ...prev]);
      setSelectedBooking(newBkg);
      showToast(`Booking ${newBkg.kode} berhasil disimpan!`);
    }

    addAuditLog(
      'Buat booking',
      newBkg.kode,
      `${newBkg.lapangan} · ${newBkg.waktu} (${newBkg.penyewa})`
    );
    fetchAllData();
    setCurrentPage(nextPage);
  };

  return (
    <div className="app-wrapper">
      <Navbar
        isLoggedIn={isLoggedIn}
        userRole={userRole}
        currentUser={currentUser}
        activePage={currentPage}
        onNavigate={(page) => {
          if (page === 'jadwal') setFilterJenisJadwal('Semua jenis');
          setCurrentPage(page);
        }}
        onLogout={handleLogout}
      />

      {toast && (
        <div
          className={`toast-banner ${
            toast.type === 'error' ? 'toast-error' : ''
          } no-print`}
          role="status"
        >
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
          >
            ✕
          </button>
        </div>
      )}

      {/* BELUM LOGIN */}
      {!isLoggedIn && currentPage === 'login' && (
        <Login
          onSwitchToRegister={() => setCurrentPage('register')}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {!isLoggedIn && currentPage === 'register' && (
        <Register
          onSwitchToLogin={() => setCurrentPage('login')}
          onRegisterSuccess={handleRegisterUser}
        />
      )}

      {/* ROLE: PENYEWA */}
      {isLoggedIn && userRole === 'penyewa' && (
        <>
          {currentPage === 'daftar-lapangan' && (
            <DaftarLapangan
              courts={courts}
              jenisList={jenisList}
              tarifList={tarifList}
              onLihatJadwal={(jenis) => {
                setFilterJenisJadwal(jenis);
                setCurrentPage('jadwal');
              }}
            />
          )}
          {currentPage === 'jadwal' && (
            <JadwalLapangan
              initialJenis={filterJenisJadwal}
              courts={courts}
              jenisList={jenisList}
              tarifList={tarifList}
              bookings={bookings}
              onSelectSlot={(slot) => {
                setDraftBooking(slot);
                setCurrentPage('form-booking');
              }}
            />
          )}
          {currentPage === 'form-booking' && (
            <FormBooking
              initialData={draftBooking}
              courts={courts}
              tarifList={tarifList}
              bookings={bookings}
              currentUser={currentUser}
              onBack={() => setCurrentPage('jadwal')}
              onSaveBooking={(newBkg) =>
                handleCreateBooking(newBkg, 'bukti-booking')
              }
              onNotify={showToast}
            />
          )}
          {currentPage === 'riwayat' && (
            <RiwayatBooking
              bookings={bookings}
              currentUser={currentUser}
              onCancelBooking={(kode) => handleUpdateStatus(kode, 'Dibatalkan')}
              onViewReceipt={(item) => {
                setSelectedBooking(item);
                setCurrentPage('bukti-booking');
              }}
            />
          )}
          {currentPage === 'bukti-booking' && (
            <BuktiBooking
              booking={selectedBooking}
              onBack={() => setCurrentPage('riwayat')}
            />
          )}
        </>
      )}

      {/* ROLE: PETUGAS */}
      {isLoggedIn && userRole === 'petugas' && (
        <div className="petugas-layout">
          <SidebarPetugas
            activePage={currentPage}
            onNavigate={(page) => setCurrentPage(page)}
          />

          <main className="petugas-main">
            {currentPage === 'petugas-dashboard' && (
              <DashboardPetugas
                bookings={bookings}
                onNavigate={(page) => setCurrentPage(page)}
                onOpenDetail={(item) => {
                  setSelectedBooking(item);
                  setCurrentPage('petugas-detail-booking');
                }}
              />
            )}
            {currentPage === 'petugas-jadwal' && (
              <JadwalPetugas
                courts={courts}
                jenisList={jenisList}
                bookings={bookings}
                onSelectEmptySlot={(slot) => {
                  setDraftBooking(slot);
                  setCurrentPage('petugas-booking-baru');
                }}
              />
            )}
            {currentPage === 'petugas-daftar-booking' && (
              <DaftarBookingPetugas
                bookings={bookings}
                onNavigate={(page) => setCurrentPage(page)}
                onOpenDetail={(item) => {
                  setSelectedBooking(item);
                  setCurrentPage('petugas-detail-booking');
                }}
                onUpdateStatus={handleUpdateStatus}
              />
            )}
            {currentPage === 'petugas-booking-baru' && (
              <BookingAtasNama
                initialSlot={draftBooking}
                courts={courts}
                tarifList={tarifList}
                bookings={bookings}
                currentUser={currentUser}
                onCancel={() => setCurrentPage('petugas-dashboard')}
                onCreateBooking={(newBkg) =>
                  handleCreateBooking(newBkg, 'petugas-detail-booking')
                }
                onNotify={showToast}
              />
            )}
            {currentPage === 'petugas-detail-booking' && (
              <DetailBookingPetugas
                key={selectedBooking?.kode}
                booking={selectedBooking}
                currentUser={currentUser}
                onBack={() => setCurrentPage('petugas-daftar-booking')}
                onUpdateStatus={handleUpdateStatus}
                onPrintReceipt={(item) => {
                  setSelectedBooking(item);
                  setCurrentPage('petugas-bukti-booking');
                }}
              />
            )}
            {currentPage === 'petugas-bukti-booking' && (
              <BuktiBookingPetugas
                booking={selectedBooking}
                currentUser={currentUser}
                onBack={() => setCurrentPage('petugas-detail-booking')}
              />
            )}
          </main>
        </div>
      )}

      {/* ROLE: ADMIN */}
      {isLoggedIn && userRole === 'admin' && (
        <div className="petugas-layout">
          <SidebarAdmin
            activePage={currentPage}
            onNavigate={(page) => setCurrentPage(page)}
          />

          <main className="petugas-main">
            {currentPage === 'admin-dashboard' && (
              <DashboardAdmin
                bookings={bookings}
                courts={courts}
                users={users}
                onNavigate={(page) => setCurrentPage(page)}
              />
            )}
            {currentPage === 'admin-jenis-lapangan' && (
              <ManajemenJenisLapangan
                jenisList={jenisList}
                setJenisList={setJenisList}
                courts={courts}
                onLog={addAuditLog}
                onNotify={showToast}
              />
            )}
            {currentPage === 'admin-lapangan' && (
              <ManajemenLapangan
                courts={courts}
                setCourts={setCourts}
                jenisList={jenisList}
                onLog={addAuditLog}
                onNotify={showToast}
              />
            )}
            {currentPage === 'admin-tarif' && (
              <ManajemenTarif
                tarifList={tarifList}
                setTarifList={setTarifList}
                courts={courts}
                onLog={addAuditLog}
                onNotify={showToast}
              />
            )}
            {currentPage === 'admin-user' && (
              <ManajemenUser
                users={users}
                setUsers={setUsers}
                onLog={addAuditLog}
                onNotify={showToast}
              />
            )}
            {currentPage === 'admin-data-booking' && (
              <DataBookingAdmin bookings={bookings} courts={courts} />
            )}
            {currentPage === 'admin-rekap-pendapatan' && (
              <RekapPendapatan
                bookings={bookings}
                courts={courts}
                onNotify={showToast}
              />
            )}
            {currentPage === 'admin-audit-log' && (
              <AuditLog auditLogs={auditLogs} users={users} />
            )}
          </main>
        </div>
      )}
    </div>
  );
}
