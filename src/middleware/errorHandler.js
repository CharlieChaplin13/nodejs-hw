import { isHttpError } from 'http-errors';

export const errorHandler = (err, req, res, next) => {
  console.error('Error Middleware:', err);

  if (isHttpError(err)) {
    const status = err.statusCode || err.status || 500;
    return res.status(status).json({
      message: err.message || err.name,
    });
  };

  const isProd = process.env.NODE_ENV === 'production';

  res.status(500).json({
    message: isProd
    ? 'Oops, something went wrong!'
    : err.message || 'Internal Server Error',
  });
};
