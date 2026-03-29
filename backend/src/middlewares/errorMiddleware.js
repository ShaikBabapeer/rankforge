const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

const errorHandler = (error, req, res, next) => {
  const status = error.status || 500;
  res.status(status).json({
    message: error.message || 'Unexpected server error',
    stack: process.env.NODE_ENV === 'production' ? undefined : error.stack
  });
};

module.exports = {
  notFound,
  errorHandler
};
