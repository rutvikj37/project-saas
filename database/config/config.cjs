const path = require('path');
require(path.resolve(__dirname, '../../backend/node_modules/dotenv')).config({
  path: path.resolve(__dirname, '../../backend/.env'),
});

const common = {
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'techx_projecthub',
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  dialect: 'mysql',
  timezone: '+00:00',
  dialectOptions: {
    charset: 'utf8mb4',
  },
  define: {
    underscored: true,
    timestamps: true,
  },
};

module.exports = {
  development: {
    ...common,
    logging: false,
  },
  test: {
    ...common,
    database: process.env.DB_NAME_TEST || 'techx_projecthub_test',
    logging: false,
  },
  production: {
    ...common,
    logging: false,
    pool: {
      max: 20,
      min: 2,
      acquire: 30000,
      idle: 10000,
    },
  },
};
