import { isHttpError } from 'http-errors';

export const errorHandler = (err, req, res, next) => {
  console.error('Error Middleware:', err);

  if (isHttpError()) {
    return res.status(err.status).json({
      message: err.message,
    });
  };

  const isProd = process.env.NODE_ENV === 'production';

  res.status(500).json({
    message: isProd
    ? 'Oops, something went wrong!'
    : err.stack,
  });
};
