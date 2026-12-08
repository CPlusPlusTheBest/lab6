// Express application: middleware and routes.
// Order matters: Express checks them from top to bottom.
const express = require('express');
const healthRouter = require('./routes/health');
const docsRouter = require('./routes/docs');
const linksRouter = require('./routes/links');
const redirectRouter = require('./routes/redirect');
const { notFoundHandler, errorHandler } = require('./middleware/errors');

const app = express();

app.disable('x-powered-by');
// Parses JSON bodies only when Content-Type is application/json
app.use(express.json());

// Fixed paths first, so they are never treated as short codes
app.use(healthRouter);
app.use(docsRouter);
app.use('/api/links', linksRouter);
// /{code} last: it matches any single path segment
app.use(redirectRouter);

// Unknown routes and the error handler always go at the very end
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
