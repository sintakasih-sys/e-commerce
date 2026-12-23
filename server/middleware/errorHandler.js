export const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    message: `Endpoint tidak ditemukan: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler = (err, req, res, next) => {
  console.error('[Server Error]', err.message);

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({
      message: messages.join('. '),
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      message: 'Format ID dokumen tidak valid.',
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'Data';
    return res.status(409).json({
      message: `${field} sudah terdaftar atau digunakan.`,
    });
  }

  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || 'Terjadi kesalahan internal pada server LemariOri.',
  });
};
