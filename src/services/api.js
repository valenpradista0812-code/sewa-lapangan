const API_BASE = 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  try {
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    if (config.body && typeof config.body !== 'string') {
      config.body = JSON.stringify(config.body);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || `Request failed (${response.status})`,
        data: null,
      };
    }

    return data;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error);
    return {
      success: false,
      message: error.message || 'Tidak dapat terhubung ke server backend.',
      data: null,
    };
  }
}

export const api = {
  // Authentication
  auth: {
    login: (role, email, password) =>
      request('/auth/login', {
        method: 'POST',
        body: { role, email, password },
      }),
    register: ({ namaLengkap, email, nomorTelepon, password }) =>
      request('/auth/register', {
        method: 'POST',
        body: { namaLengkap, email, nomorTelepon, password },
      }),
  },

  // Users
  users: {
    getAll: () => request('/users'),
    create: (userData) =>
      request('/users', {
        method: 'POST',
        body: userData,
      }),
    update: (id, userData) =>
      request(`/users/${id}`, {
        method: 'PUT',
        body: userData,
      }),
    toggleStatus: (id) =>
      request(`/users/${id}/status`, {
        method: 'PATCH',
      }),
    delete: (id) =>
      request(`/users/${id}`, {
        method: 'DELETE',
      }),
  },

  // Jenis Lapangan
  jenis: {
    getAll: () => request('/jenis'),
    create: (jenisData) =>
      request('/jenis', {
        method: 'POST',
        body: jenisData,
      }),
    update: (kode, jenisData) =>
      request(`/jenis/${kode}`, {
        method: 'PUT',
        body: jenisData,
      }),
    delete: (kode) =>
      request(`/jenis/${kode}`, {
        method: 'DELETE',
      }),
  },

  // Lapangan
  courts: {
    getAll: (params = '') => request(`/lapangan${params ? `?${params}` : ''}`),
    getById: (id) => request(`/lapangan/${id}`),
    create: (courtData) =>
      request('/lapangan', {
        method: 'POST',
        body: courtData,
      }),
    update: (id, courtData) =>
      request(`/lapangan/${id}`, {
        method: 'PUT',
        body: courtData,
      }),
    toggleStatus: (id) =>
      request(`/lapangan/${id}/status`, {
        method: 'PATCH',
      }),
    delete: (id) =>
      request(`/lapangan/${id}`, {
        method: 'DELETE',
      }),
    uploadImage: async (formData) => {
      try {
        const response = await fetch(`${API_BASE}/lapangan/upload`, {
          method: 'POST',
          body: formData,
        });
        return await response.json();
      } catch (err) {
        return { success: false, message: err.message, data: null };
      }
    },
  },

  // Tarif
  tarif: {
    getAll: () => request('/tarif'),
    update: (id, tarifData) =>
      request(`/tarif/${id}`, {
        method: 'PUT',
        body: tarifData,
      }),
  },

  // Bookings
  bookings: {
    getAll: (params = '') => request(`/bookings${params ? `?${params}` : ''}`),
    getByKode: (kode) => request(`/bookings/${kode}`),
    create: (bookingData) =>
      request('/bookings', {
        method: 'POST',
        body: bookingData,
      }),
    updateStatus: (kode, status, aktor) =>
      request(`/bookings/${kode}/status`, {
        method: 'PATCH',
        body: { status, aktor },
      }),
  },

  // Audit Logs
  auditLogs: {
    getAll: () => request('/audit-logs'),
    create: (logData) =>
      request('/audit-logs', {
        method: 'POST',
        body: logData,
      }),
  },
};

export default api;
