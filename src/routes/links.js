// REST API for links: /api/links
const { Router } = require('express');
const config = require('../config');
const repo = require('../repository');
const { generateCode } = require('../shortcode');
const { ApiError, linkNotFound } = require('../errors');
const requireJson = require('../middleware/requireJson');
const {
  checkBodyFields, validateUrl, validateAlias, parsePagination,
} = require('../validation');

const router = Router();
const MAX_GENERATION_ATTEMPTS = 5;

// Database row (snake_case) -> API object (camelCase) as in the Link schema
function toLink(row) {
  return {
    code: row.code,
    shortUrl: `${config.baseUrl}/${row.code}`,
    url: row.url,
    clicks: row.clicks,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

// Inserts a link with a random code. If the code is already taken (very unlikely),
// the database rejects it with a UNIQUE violation and a new code is tried.
async function createWithGeneratedCode(url) {
  for (let attempt = 1; attempt <= MAX_GENERATION_ATTEMPTS; attempt += 1) {
    try {
      return await repo.create(generateCode(), url);
    } catch (err) {
      if (err.code !== repo.UNIQUE_VIOLATION) throw err;
    }
  }
  throw new Error('Could not generate a unique code');
}

async function createWithAlias(alias, url) {
  try {
    return await repo.create(alias, url);
  } catch (err) {
    if (err.code === repo.UNIQUE_VIOLATION) {
      throw new ApiError(409, 'ALIAS_TAKEN', `Alias '${alias}' is already taken`);
    }
    throw err;
  }
}

// POST /api/links — create a link
router.post('/', requireJson, async (req, res) => {
  checkBodyFields(req.body, ['url', 'alias']);
  const url = validateUrl(req.body.url);
  const alias = validateAlias(req.body.alias);

  const row = alias ? await createWithAlias(alias, url) : await createWithGeneratedCode(url);

  res.status(201).location(`/api/links/${row.code}`).json(toLink(row));
});

// GET /api/links — list of links
router.get('/', async (req, res) => {
  const { limit, offset } = parsePagination(req.query);
  const { rows, total } = await repo.list(limit, offset);
  res.json({ items: rows.map(toLink), total, limit, offset });
});

// GET /api/links/{code} — one link
router.get('/:code', async (req, res) => {
  const row = await repo.findByCode(req.params.code);
  if (!row) throw linkNotFound(req.params.code);
  res.json(toLink(row));
});

// PATCH /api/links/{code} — change the target URL
router.patch('/:code', requireJson, async (req, res) => {
  checkBodyFields(req.body, ['url']);
  const url = validateUrl(req.body.url);
  const row = await repo.updateUrl(req.params.code, url);
  if (!row) throw linkNotFound(req.params.code);
  res.json(toLink(row));
});

// DELETE /api/links/{code} — delete a link
router.delete('/:code', async (req, res) => {
  const deleted = await repo.remove(req.params.code);
  if (deleted === 0) throw linkNotFound(req.params.code);
  res.status(204).end();
});

module.exports = router;
