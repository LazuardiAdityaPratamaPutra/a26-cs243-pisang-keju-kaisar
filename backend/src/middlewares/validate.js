import { ClientError, InvariantError } from '../exceptions/index.js';

// validate(schema)            -> memeriksa req.body
// validate(schema, 'query')   -> memeriksa req.query
// validate(schema, 'params')  -> memeriksa req.params
// Hasil yang sudah bersih (angka sudah jadi angka) disimpan di req.valid[sumber]
export default function validate(schema, sumber = 'body') {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[sumber] ?? {}, {
      abortEarly: true,
      convert: true,
      stripUnknown: true,
    });

    if (error) {
      return next(
        error instanceof ClientError
          ? error
          : new InvariantError(error.message),
      );
    }

    req.valid = { ...req.valid, [sumber]: value };
    next();
  };
}
