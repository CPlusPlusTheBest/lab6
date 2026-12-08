const { ApiError } = require('../errors');

// Any path not handled by the routes above
function notFoundHandler(req, res) {
  res.status(404).json({ error: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found` });
}

// Error handler: Express recognises it by the 4 arguments and calls it
// for errors thrown in routes (Express 5 also catches rejected promises)
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.code, message: err.message });
  }
  // express.json() could not parse the body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'INVALID_JSON', message: 'Request body is not valid JSON' });
  }
  console.error(err);
  return res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Internal server error' });
}

module.exports = { notFoundHandler, errorHandler };
