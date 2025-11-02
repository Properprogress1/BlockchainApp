require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');
const Database = require('./database');
const EventListener = require('./eventListener');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
const db = new Database();

// Load contract ABI
const contractArtifact = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'artifacts', 'contracts', 'AssetRegistry.sol', 'AssetRegistry.json'))
);
const contractABI = contractArtifact.abi;

// Initialize provider and event listener
let provider;
let eventListener;

async function initializeBlockchain() {
  try {
    // Determine network and provider
    const network = process.env.NETWORK || 'localhost';
    
    if (network === 'localhost' || network === 'hardhat') {
      provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
    } else if (network === 'sepolia') {
      provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
    } else {
      throw new Error(`Unsupported network: ${network}`);
    }

    const contractAddress = process.env.CONTRACT_ADDRESS;
    if (!contractAddress) {
      throw new Error('CONTRACT_ADDRESS not set in .env file');
    }

    console.log(`Connected to ${network} network`);
    console.log(`Contract address: ${contractAddress}`);

    // Initialize event listener
    eventListener = new EventListener(provider, contractAddress, contractABI, db);

    // Sync historical events
    console.log('\nSyncing historical events...');
    await eventListener.syncLastBlocks(1000);

    // Start listening for new events
    eventListener.startListening();

    console.log('\n✅ Blockchain connection initialized');
  } catch (error) {
    console.error('Error initializing blockchain:', error.message);
    console.log('\n⚠️  Server will start but blockchain features may not work');
  }
}

// Initialize blockchain connection
initializeBlockchain();

// ============================================
// API Routes
// ============================================

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: 'connected',
    blockchain: eventListener?.isListening ? 'listening' : 'not listening'
  });
});

/**
 * GET /api/assets
 * Get all registered assets
 */
app.get('/api/assets', async (req, res) => {
  try {
    const startTime = Date.now();
    const assets = await db.getAllAssets();
    const responseTime = Date.now() - startTime;

    res.json({
      success: true,
      count: assets.length,
      responseTime: `${responseTime}ms`,
      data: assets
    });
  } catch (error) {
    console.error('Error fetching assets:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/assets/:assetId/transfers
 * Get all transfers for a specific asset
 */
app.get('/api/assets/:assetId/transfers', async (req, res) => {
  try {
    const startTime = Date.now();
    const { assetId } = req.params;
    const transfers = await db.getTransfersByAssetId(assetId);
    const responseTime = Date.now() - startTime;

    res.json({
      success: true,
      assetId: assetId,
      count: transfers.length,
      responseTime: `${responseTime}ms`,
      data: transfers
    });
  } catch (error) {
    console.error('Error fetching transfers:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/owners/:address/assets
 * Get all assets owned by a specific address
 */
app.get('/api/owners/:address/assets', async (req, res) => {
  try {
    const startTime = Date.now();
    const { address } = req.params;
    const assets = await db.getAssetsByOwner(address);
    const responseTime = Date.now() - startTime;

    res.json({
      success: true,
      owner: address,
      count: assets.length,
      responseTime: `${responseTime}ms`,
      data: assets
    });
  } catch (error) {
    console.error('Error fetching assets by owner:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/search/asset/:assetId
 * Search for asset by ID
 */
app.get('/api/search/asset/:assetId', async (req, res) => {
  try {
    const startTime = Date.now();
    const { assetId } = req.params;
    const asset = await db.searchByAssetId(assetId);
    const responseTime = Date.now() - startTime;

    if (!asset) {
      return res.status(404).json({
        success: false,
        error: 'Asset not found'
      });
    }

    // Get transfers for this asset
    const transfers = await db.getTransfersByAssetId(assetId);

    res.json({
      success: true,
      responseTime: `${responseTime}ms`,
      data: {
        asset,
        transfers
      }
    });
  } catch (error) {
    console.error('Error searching asset:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/search/owner/:address
 * Search for assets by owner address
 */
app.get('/api/search/owner/:address', async (req, res) => {
  try {
    const startTime = Date.now();
    const { address } = req.params;
    const assets = await db.searchByOwner(address);
    const responseTime = Date.now() - startTime;

    res.json({
      success: true,
      owner: address,
      count: assets.length,
      responseTime: `${responseTime}ms`,
      data: assets
    });
  } catch (error) {
    console.error('Error searching by owner:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/search/daterange
 * Search events by date range
 * Query params: start (unix timestamp), end (unix timestamp)
 */
app.get('/api/search/daterange', async (req, res) => {
  try {
    const startTime = Date.now();
    const { start, end } = req.query;

    if (!start || !end) {
      return res.status(400).json({
        success: false,
        error: 'Both start and end timestamps are required'
      });
    }

    const events = await db.searchByDateRange(parseInt(start), parseInt(end));
    const responseTime = Date.now() - startTime;

    res.json({
      success: true,
      dateRange: {
        start: new Date(parseInt(start) * 1000).toISOString(),
        end: new Date(parseInt(end) * 1000).toISOString()
      },
      count: events.length,
      responseTime: `${responseTime}ms`,
      data: events
    });
  } catch (error) {
    console.error('Error searching by date range:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/analytics
 * Get analytics summary
 */
app.get('/api/analytics', async (req, res) => {
  try {
    const startTime = Date.now();
    
    const totalAssets = await db.getTotalAssetsCount();
    const totalTransfers = await db.getTotalTransfersCount();
    const topOwners = await db.getTopActiveOwners(3);
    const activityByPeriod = await db.getActivityByTimePeriod();
    
    const responseTime = Date.now() - startTime;

    res.json({
      success: true,
      responseTime: `${responseTime}ms`,
      data: {
        totalAssets,
        totalTransfers,
        topOwners,
        activityByPeriod
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/sync
 * Manually trigger event sync
 */
app.post('/api/sync', async (req, res) => {
  try {
    if (!eventListener) {
      return res.status(503).json({
        success: false,
        error: 'Event listener not initialized'
      });
    }

    const { blocks } = req.body;
    const blockCount = blocks || 1000;

    const result = await eventListener.syncLastBlocks(blockCount);

    res.json({
      success: true,
      message: 'Sync completed',
      data: result
    });
  } catch (error) {
    console.error('Error syncing events:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log('\nAvailable endpoints:');
  console.log('  GET  /api/health');
  console.log('  GET  /api/assets');
  console.log('  GET  /api/assets/:assetId/transfers');
  console.log('  GET  /api/owners/:address/assets');
  console.log('  GET  /api/search/asset/:assetId');
  console.log('  GET  /api/search/owner/:address');
  console.log('  GET  /api/search/daterange?start=<timestamp>&end=<timestamp>');
  console.log('  GET  /api/analytics');
  console.log('  POST /api/sync');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  
  if (eventListener) {
    eventListener.stopListening();
  }
  
  await db.close();
  process.exit(0);
});
