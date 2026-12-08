// Validation of input data. Each function either returns a clean value
// or throws ApiError, which the error handler turns into a JSON response.
const { ApiError } = require('./errors');

const ALIAS_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;
// Words used by server paths: such an alias would clash with /api, /docs, /health
const RESERVED_ALIASES = new Set(['api', 'docs', 'health']);
const MAX_URL_LENGTH = 2048;

// The body must be a JSON object with only the allowed fields.
// Fields formed by the server (code, clicks, createdAt...) cannot be sent by the client.
function checkBodyFields(body, allowedFields) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'INVALID_BODY', 'Request body must be a JSON object');
  }
  const unknown = Object.keys(body).filter((key) => !allowedFields.includes(key));
  if (unknown.length > 0) {
    throw new ApiError(400, 'INVALID_BODY', `Unknown or read-only fields: ${unknown.join(', ')}`);
  }
}

// Only absolute http/https URLs: javascript:, file:, ftp: and plain text are rejected
function validateUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ApiError(400, 'INVALID_URL', 'url is required and must be a string');
  }
  const url = value.trim();
  if (url.length > MAX_URL_LENGTH) {
    throw new ApiError(400, 'INVALID_URL', `url must be at most ${MAX_URL_LENGTH} characters`);
  }
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new ApiError(400, 'INVALID_URL', 'url must be an absolute http or https URL');
  }
  if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) {
    throw new ApiError(400, 'INVALID_URL', 'url must be an absolute http or https URL');
  }
  return url;
}

// alias is optional: undefined means "generate the code on the server"
function validateAlias(value) {
  if (value === undefined) return null;
  if (typeof value !== 'string' || !ALIAS_PATTERN.test(value)) {
    throw new ApiError(400, 'INVALID_ALIAS',
      'alias must be 3-32 characters: Latin letters, digits, "_" or "-"');
  }
  if (RESERVED_ALIASES.has(value.toLowerCase())) {
    throw new ApiError(409, 'ALIAS_RESERVED', `Alias '${value}' is reserved`);
  }
  return value;
}

// Query parameters always arrive as strings, so they are checked with a regexp
function parseIntegerParam(value, name, { min, max, fallback }) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    throw new ApiError(400, 'INVALID_QUERY', `${name} must be an integer`);
  }
  const number = Number(value);
  if (number < min || (max !== undefined && number > max)) {
    const range = max !== undefined ? `between ${min} and ${max}` : `at least ${min}`;
    throw new ApiError(400, 'INVALID_QUERY', `${name} must be ${range}`);
  }
  return number;
}

function parsePagination(query) {
  return {
    limit: parseIntegerParam(query.limit, 'limit', { min: 1, max: 100, fallback: 20 }),
    offset: parseIntegerParam(query.offset, 'offset', { min: 0, fallback: 0 }),
  };
}

module.exports = { checkBodyFields, validateUrl, validateAlias, parsePagination };
