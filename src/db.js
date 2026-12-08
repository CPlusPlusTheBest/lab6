// pg-promise creates the connection pool lazily, so the server starts even without the DB
const pgp = require('pg-promise')();
const config = require('./config');

const db = pgp(config.db);

module.exports = { db, pgp };
