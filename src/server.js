const app = require('./app');
const config = require('./config');
const { db, pgp } = require('./db');

const server = app.listen(config.port, () => {
  console.log(`Server listening on port ${config.port}, public URL ${config.baseUrl}`);
});

// Test connection just for the log: the server keeps running even if the DB is down
db.connect()
  .then((conn) => {
    console.log(`Connected to PostgreSQL ${conn.client.serverVersion}`);
    return conn.done();
  })
  .catch((err) => console.error(`Database unavailable: ${err.message}`));

// Graceful shutdown on docker compose stop/down
function shutdown(signal) {
  console.log(`${signal} received, shutting down...`);
  server.close(() => {
    pgp.end();
    process.exit(0);
  });
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
