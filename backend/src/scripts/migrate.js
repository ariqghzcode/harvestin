const { execSync } = require('child_process');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const { testDatabaseConnection, sequelize } = require('../config/database');
const { setupMinioBucket } = require('./setupMinio');
const { runSeeder } = require('../seeders/initialSeeder');

async function runFullMigration() {
  console.log('🌾 ====================================================');
  console.log('🌾  HarvestIn - Sequelize Database Migration & Setup  ');
  console.log('🌾 ====================================================');

  try {
    // 1. Check PostgreSQL Connection
    console.log('\n[1/4] 🔌 Testing PostgreSQL connection...');
    const connected = await testDatabaseConnection();
    if (!connected) {
      throw new Error('Database connection failed. Ensure PostgreSQL is running on port ' + (process.env.DB_PORT || 5432));
    }

    // 2. Setup MinIO Object Storage (Bucket, Policies, Directories)
    console.log('\n[2/4] 🪣 Initializing MinIO Bucket & Folders (SPECIFICATION.md)...');
    await setupMinioBucket();

    // 3. Run Sequelize CLI Migrations
    console.log('\n[3/4] 📦 Running Sequelize CLI migrations (npx sequelize-cli db:migrate)...');
    const backendRoot = path.resolve(__dirname, '../..');
    execSync('npx sequelize-cli db:migrate', {
      cwd: backendRoot,
      stdio: 'inherit',
      env: process.env,
    });
    console.log('✓ All Sequelize migrations applied successfully.');

    // 4. Seed Initial Data
    console.log('\n[4/4] 🌱 Seeding baseline data for HarvestIn...');
    await runSeeder();

    console.log('\n🎉 ==========================================================');
    console.log('🎉  Sequelize Migration & Seeding Finished Successfully!    ');
    console.log('🎉  Database & MinIO are ready for HarvestIn operations.    ');
    console.log('🎉 ==========================================================\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  runFullMigration();
}

module.exports = { runFullMigration };
