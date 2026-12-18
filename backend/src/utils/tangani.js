import { ClientError, ServerError } from '../exceptions/index.js';

export default function tangani(pesanGagal, handler) {
  return async (req, res, next) => {
    try {
      await handler(req, res);
    } catch (err) {
      if (err instanceof ClientError || err instanceof ServerError) {
        return next(err);
      }
      console.error(err);
      next(new ServerError(pesanGagal));
    }
  };
}
