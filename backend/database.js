const { Pool } = require('pg');
require('dotenv').config();

class Database {
  constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'asset_registry',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    this.pool.on('error', (err) => {
      console.error('Unexpected error on idle client', err);
    });

    this.connect();
  }

  async connect() {
    try {
      const client = await this.pool.connect();
      console.log('Connected to PostgreSQL database');
      client.release();
      await this.initializeTables();
    } catch (err) {
      console.error('Error connecting to database:', err);
      throw err;
    }
  }

  async initializeTables() {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // Create assets table
      await client.query(`
        CREATE TABLE IF NOT EXISTS assets (
          asset_id BIGINT PRIMARY KEY,
          owner_address VARCHAR(42) NOT NULL,
          description TEXT NOT NULL,
          registration_timestamp BIGINT NOT NULL,
          block_number BIGINT NOT NULL,
          transaction_hash VARCHAR(66) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Create transfers table
      await client.query(`
        CREATE TABLE IF NOT EXISTS transfers (
          id SERIAL PRIMARY KEY,
          asset_id BIGINT NOT NULL,
          from_owner VARCHAR(42) NOT NULL,
          to_owner VARCHAR(42) NOT NULL,
          transfer_timestamp BIGINT NOT NULL,
          block_number BIGINT NOT NULL,
          transaction_hash VARCHAR(66) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (asset_id) REFERENCES assets(asset_id)
        )
      `);

      // Create indexes for efficient querying
      await client.query('CREATE INDEX IF NOT EXISTS idx_assets_owner ON assets(owner_address)');
      await client.query('CREATE INDEX IF NOT EXISTS idx_assets_block ON assets(block_number)');
      await client.query('CREATE INDEX IF NOT EXISTS idx_transfers_asset ON transfers(asset_id)');
      await client.query('CREATE INDEX IF NOT EXISTS idx_transfers_from ON transfers(from_owner)');
      await client.query('CREATE INDEX IF NOT EXISTS idx_transfers_to ON transfers(to_owner)');
      await client.query('CREATE INDEX IF NOT EXISTS idx_transfers_block ON transfers(block_number)');
      await client.query('CREATE INDEX IF NOT EXISTS idx_transfers_timestamp ON transfers(transfer_timestamp)');

      await client.query('COMMIT');
      console.log('Database tables and indexes initialized');
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error creating tables:', err);
      throw err;
    } finally {
      client.release();
    }
  }

  // Insert a new asset registration
  async insertAsset(assetId, owner, description, timestamp, blockNumber, txHash) {
    const sql = `
      INSERT INTO assets 
      (asset_id, owner_address, description, registration_timestamp, block_number, transaction_hash)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (asset_id) DO UPDATE SET
        owner_address = EXCLUDED.owner_address,
        description = EXCLUDED.description,
        registration_timestamp = EXCLUDED.registration_timestamp,
        block_number = EXCLUDED.block_number,
        transaction_hash = EXCLUDED.transaction_hash
      RETURNING asset_id
    `;
    
    const result = await this.pool.query(sql, [assetId, owner, description, timestamp, blockNumber, txHash]);
    return result.rows[0].asset_id;
  }

  // Insert a new transfer
  async insertTransfer(assetId, fromOwner, toOwner, timestamp, blockNumber, txHash) {
    const sql = `
      INSERT INTO transfers 
      (asset_id, from_owner, to_owner, transfer_timestamp, block_number, transaction_hash)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id
    `;
    
    const result = await this.pool.query(sql, [assetId, fromOwner, toOwner, timestamp, blockNumber, txHash]);
    return result.rows[0].id;
  }

  // Update asset owner after transfer
  async updateAssetOwner(assetId, newOwner) {
    const sql = 'UPDATE assets SET owner_address = $1 WHERE asset_id = $2';
    const result = await this.pool.query(sql, [newOwner, assetId]);
    return result.rowCount;
  }

  // Get all assets
  async getAllAssets() {
    const sql = 'SELECT * FROM assets ORDER BY asset_id DESC';
    const result = await this.pool.query(sql);
    return result.rows;
  }

  // Get assets by owner
  async getAssetsByOwner(ownerAddress) {
    const sql = 'SELECT * FROM assets WHERE owner_address = $1 ORDER BY asset_id DESC';
    const result = await this.pool.query(sql, [ownerAddress]);
    return result.rows;
  }

  // Get transfers for a specific asset
  async getTransfersByAssetId(assetId) {
    const sql = 'SELECT * FROM transfers WHERE asset_id = $1 ORDER BY transfer_timestamp DESC';
    const result = await this.pool.query(sql, [assetId]);
    return result.rows;
  }

  // Search assets by asset ID
  async searchByAssetId(assetId) {
    const sql = `
      SELECT a.*, 
             (SELECT COUNT(*) FROM transfers WHERE asset_id = a.asset_id) as transfer_count
      FROM assets a
      WHERE a.asset_id = $1
    `;
    
    const result = await this.pool.query(sql, [assetId]);
    return result.rows[0];
  }

  // Search by owner address
  async searchByOwner(ownerAddress) {
    const sql = `
      SELECT a.*,
             (SELECT COUNT(*) FROM transfers WHERE asset_id = a.asset_id) as transfer_count
      FROM assets a
      WHERE a.owner_address = $1
      ORDER BY a.asset_id DESC
    `;
    
    const result = await this.pool.query(sql, [ownerAddress]);
    return result.rows;
  }

  // Search by date range
  async searchByDateRange(startTimestamp, endTimestamp) {
    const sql = `
      SELECT 'asset' as type, asset_id, owner_address as address, registration_timestamp as timestamp, block_number, transaction_hash
      FROM assets
      WHERE registration_timestamp BETWEEN $1 AND $2
      UNION ALL
      SELECT 'transfer' as type, asset_id, to_owner as address, transfer_timestamp as timestamp, block_number, transaction_hash
      FROM transfers
      WHERE transfer_timestamp BETWEEN $1 AND $2
      ORDER BY timestamp DESC
    `;
    
    const result = await this.pool.query(sql, [startTimestamp, endTimestamp]);
    return result.rows;
  }

  // Analytics: Get total assets count
  async getTotalAssetsCount() {
    const sql = 'SELECT COUNT(*) as count FROM assets';
    const result = await this.pool.query(sql);
    return parseInt(result.rows[0].count);
  }

  // Analytics: Get total transfers count
  async getTotalTransfersCount() {
    const sql = 'SELECT COUNT(*) as count FROM transfers';
    const result = await this.pool.query(sql);
    return parseInt(result.rows[0].count);
  }

  // Analytics: Get top active owners
  async getTopActiveOwners(limit = 3) {
    const sql = `
      SELECT 
        owner_address,
        COUNT(*) as transfer_count
      FROM (
        SELECT from_owner as owner_address FROM transfers
        UNION ALL
        SELECT to_owner as owner_address FROM transfers
      ) AS all_owners
      GROUP BY owner_address
      ORDER BY transfer_count DESC
      LIMIT $1
    `;
    
    const result = await this.pool.query(sql, [limit]);
    return result.rows.map(row => ({
      owner_address: row.owner_address,
      transfer_count: parseInt(row.transfer_count)
    }));
  }

  // Analytics: Get activity by time period
  async getActivityByTimePeriod() {
    const sql = `
      SELECT 
        TO_CHAR(TO_TIMESTAMP(registration_timestamp), 'YYYY-MM-DD') as date,
        COUNT(*) as count,
        'registration' as type
      FROM assets
      GROUP BY date
      UNION ALL
      SELECT 
        TO_CHAR(TO_TIMESTAMP(transfer_timestamp), 'YYYY-MM-DD') as date,
        COUNT(*) as count,
        'transfer' as type
      FROM transfers
      GROUP BY date
      ORDER BY date
    `;
    
    const result = await this.pool.query(sql);
    return result.rows.map(row => ({
      date: row.date,
      count: parseInt(row.count),
      type: row.type
    }));
  }

  // Get last processed block
  async getLastProcessedBlock() {
    const sql = `
      SELECT MAX(block_number) as last_block
      FROM (
        SELECT block_number FROM assets
        UNION ALL
        SELECT block_number FROM transfers
      ) AS all_blocks
    `;
    
    const result = await this.pool.query(sql);
    return parseInt(result.rows[0].last_block) || 0;
  }

  // Get all transfers
  async getAllTransfers() {
    const sql = 'SELECT * FROM transfers ORDER BY transfer_timestamp DESC';
    const result = await this.pool.query(sql);
    return result.rows;
  }

  async close() {
    await this.pool.end();
    console.log('PostgreSQL connection pool closed');
  }
}

module.exports = Database;
