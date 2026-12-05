import ClientError from './client-error.js';

// 403: tindakan tidak diizinkan (contoh: mengubah data contoh)
class AuthorizationError extends ClientError {
  constructor(pesan, kode = 'AKSES_DITOLAK') {
    super(pesan, 403, kode);
    this.name = 'AuthorizationError';
  }
}

export default AuthorizationError;
