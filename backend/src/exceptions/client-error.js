// kode untuk kesalahan dari sisi pengguna
class ClientError extends Error {
  constructor(pesan, statusCode = 400, kode = 'INPUT_TIDAK_VALID') {
    super(pesan);
    this.name = 'ClientError';
    this.statusCode = statusCode;
    this.kode = kode;
  }
}

export default ClientError;
