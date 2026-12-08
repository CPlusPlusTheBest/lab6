// Following a short link: GET /{code}
const { Router } = require('express');
const repo = require('../repository');
const { linkNotFound } = require('../errors');

const router = Router();

// 302 Found: the browser does not cache it, so every visit reaches the server
// and the counter is incremented (with 301 repeated visits would be lost)
router.get('/:code', async (req, res) => {
  const row = await repo.registerClick(req.params.code);
  if (!row) throw linkNotFound(req.params.code);
  res.redirect(302, row.url);
});

module.exports = router;
