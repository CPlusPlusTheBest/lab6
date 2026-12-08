// Error with an HTTP status and a machine-readable code.
// Every error response has the same shape: { "error": CODE, "message": text }
class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function linkNotFound(code) {
  return new ApiError(404, 'NOT_FOUND', `Link '${code}' not found`);
}

module.exports = { ApiError, linkNotFound };
