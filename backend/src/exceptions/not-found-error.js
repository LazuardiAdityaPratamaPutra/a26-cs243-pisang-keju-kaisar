import ClientError from './client-error.js';

class NotFoundError extends ClientError {
  constructor(pesan, kode = 'TIDAK_DITEMUKAN') {
    super(pesan, 404, kode);
    this.name = 'NotFoundError';
  }
}

export default NotFoundError;
