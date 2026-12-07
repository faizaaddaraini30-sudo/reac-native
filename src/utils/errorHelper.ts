import axios from 'axios';

interface ApiErrorResponse {
  message?: string;
}

export const getApiErrorMessage = (error: unknown): string | null => {
  // 1. Request dibatalkan
  if (axios.isCancel(error)) {
    return 'Permintaan dibatalkan.';
  }

  // 2. Bukan error dari Axios
  if (!axios.isAxiosError(error)) {
    return error instanceof Error
      ? error.message
      : 'Terjadi kesalahan yang tidak diketahui.';
  }

  // 3. Request mengalami timeout
  if (error.code === 'ECONNABORTED') {
    return 'Koneksi terlalu lambat (timeout). Silakan coba lagi.';
  }

  // 4. Server memberikan respons error
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data as ApiErrorResponse;

    const serverMsg = data?.message;

    if (status === 400) {
      return serverMsg || 'Data tidak valid (400).';
    }

    if (status === 401) {
      return 'Sesi berakhir / tidak berizin (401).';
    }

    if (status === 403) {
      return 'Akses fitur ditolak (403).';
    }

    if (status === 404) {
      return 'Data atau endpoint tidak ditemukan (404).';
    }

    if (status >= 500) {
      return 'Gangguan pada server. Coba lagi nanti.';
    }

    return serverMsg || `Kesalahan server (Kode: ${status}).`;
  }

  // 5. Tidak mendapatkan respons dari server
  if (error.request) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet.';
  }

  return error.message || 'Terjadi kesalahan yang tidak diketahui.';
};
