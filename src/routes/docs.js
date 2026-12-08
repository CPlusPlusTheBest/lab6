// Swagger UI built from openapi.yaml when the server starts.
// The spec is not duplicated in the code: the same file is read from disk.
const fs = require('node:fs');
const path = require('node:path');
const { Router } = require('express');
const YAML = require('yaml');
const swaggerUi = require('swagger-ui-express');

const specPath = path.join(__dirname, '..', '..', 'openapi.yaml');
const spec = YAML.parse(fs.readFileSync(specPath, 'utf8'));

const router = Router();
router.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));

module.exports = router;
