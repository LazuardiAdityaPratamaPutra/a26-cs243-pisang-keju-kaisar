// 500: kesalahan di server (database mati, bug, dst.)
class ServerError extends Error {
  constructor(pesan = 'Terjadi kesalahan di server.') {
    super(pesan);
    this.name = 'ServerError';
    this.statusCode = 500;
    this.kode = 'SERVER_ERROR';
  }
}

export default ServerError;
