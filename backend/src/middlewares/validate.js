import { ClientError, InvariantError } from '../exceptions/index.js';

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
