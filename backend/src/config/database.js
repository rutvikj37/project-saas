const { Sequelize } = require('sequelize');
const env = require('./env');
const logger = require('./logger');

const sequelize = new Sequelize(env.db.name, env.db.user, env.db.password, {
  host: env.db.host,
  port: env.db.port,
  dialect: env.db.dialect,
  timezone: '+00:00',
  logging: env.nodeEnv === 'development' ? (msg) => logger.debug(msg) : false,
  dialectOptions: {
    charset: 'utf8mb4',
  },
  define: {
    underscored: true,
    timestamps: true,
  },
  pool: {
    max: 15,
    min: 2,
    acquire: 30000,
    idle: 10000,
  },
});

module.exports = sequelize;
