import ClientError from './client-error.js';

class InvariantError extends ClientError {
  constructor(pesan, kode = 'INPUT_TIDAK_VALID') {
    super(pesan, 400, kode);
    this.name = 'InvariantError';
  }
}

export default InvariantError;
