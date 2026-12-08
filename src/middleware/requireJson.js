// Without the header Content-Type: application/json, express.json() does not
// parse the body and req.body stays undefined. Such a request gets 415.
const { ApiError } = require('../errors');

function requireJson(req, res, next) {
  if (!req.is('application/json')) {
    return next(new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json'));
  }
  return next();
}

module.exports = requireJson;
