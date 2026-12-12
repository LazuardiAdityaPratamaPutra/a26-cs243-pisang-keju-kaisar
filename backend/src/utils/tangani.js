import { ClientError, ServerError } from '../exceptions/index.js';

export default function tangani(pesanGagal, handler) {
  return async (req, res, next) => {
    try {
      await handler(req, res);
    } catch (err) {
      // ServerError yang sengaja dilempar (pesannya sudah ramah) diteruskan apa adanya
      if (err instanceof ClientError || err instanceof ServerError) {
        return next(err);
      }
      console.error(err);
      next(new ServerError(pesanGagal));
    }
  };
}
