const { Sequelize } = require('sequelize');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

let hasPostgis = false;

const sequelize = new Sequelize(
  process.env.DB_NAME || 'harvestin_db',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'test' || isProduction ? false : (msg) => console.log(`[SQL]: ${msg}`),
    pool: {
      max: 20,
      min: process.env.NODE_ENV === 'test' ? 0 : 2,
      acquire: 30000,
      idle: process.env.NODE_ENV === 'test' ? 500 : 10000,
    },
    define: {
      timestamps: true,
      underscored: false,
    },
  }
);

async function testDatabaseConnection() {
  try {
    await sequelize.authenticate();
    console.log('[DATABASE] PostgreSQL connected successfully.');

    // Attempt to verify/enable PostGIS extension if available
    try {
      await sequelize.query('CREATE EXTENSION IF NOT EXISTS postgis;');
      hasPostgis = true;
      console.log('[DATABASE] PostGIS extension verified/initialized.');
    } catch (extError) {
      hasPostgis = false;
      console.log('[DATABASE] PostGIS extension not installed in this PostgreSQL server; using PostgreSQL native spatial calculations.');
    }

    return true;
  } catch (error) {
    console.warn('[DATABASE] PostgreSQL connection warning (operating in mock fallback mode if DB not running):', error.message);
    return false;
  }
}

function getHasPostgis() {
  return hasPostgis;
}

module.exports = {
  sequelize,
  testDatabaseConnection,
  getHasPostgis,
};
