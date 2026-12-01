const app = require('./app');
const env = require('./config/env');
const logger = require('./config/logger');
const { sequelize } = require('./models');

async function start() {
  try {
    await sequelize.authenticate();
    logger.info(`MySQL connection established (${env.db.host}:${env.db.port}/${env.db.name})`);

    app.listen(env.port, () => {
      logger.info(`TechX ProjectHub API server listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    logger.error('Failed to connect to MySQL database on startup:', err);
    process.exit(1);
  }
}

start();
