# Quick Start Guide

Get the Asset Registry system up and running in 5 minutes!

## Prerequisites

- Node.js v18+ installed
- Terminal/Command prompt

## Step-by-Step Setup

### 1. Install Dependencies (2 minutes)

```bash
npm install
```

### 2. Start Local Blockchain (Terminal 1)

```bash
npm run node
```

Keep this terminal running. You should see:
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/
```

### 3. Deploy Smart Contract (Terminal 2)

```bash
npm run deploy:local
```

You should see:
```
✅ Deployment completed successfully!
AssetRegistry deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### 4. Start Backend Server (Terminal 2)

```bash
npm run backend
```

You should see:
```
🚀 Server running on http://localhost:3000
✅ Event listener started successfully
```

### 5. Test the API (Terminal 3)

```bash
# Get all assets
curl http://localhost:3000/api/assets

# Get analytics
curl http://localhost:3000/api/analytics
```

### 6. Generate Analytics Report

```bash
npm run analyze
```

This creates:
- `analytics.json` - Data file
- `summary.md` - Report
- `*.png` - Charts

## What's Next?

### Run Tests
```bash
npm test
```

### Explore API Endpoints

- `GET /api/health` - Health check
- `GET /api/assets` - All assets
- `GET /api/assets/:id/transfers` - Asset transfers
- `GET /api/owners/:address/assets` - Assets by owner
- `GET /api/search/asset/:id` - Search asset
- `GET /api/search/owner/:address` - Search by owner
- `GET /api/search/daterange?start=X&end=Y` - Date range search
- `GET /api/analytics` - Analytics data
- `POST /api/sync` - Manual sync

### Interact with Smart Contract

```javascript
// Using Hardhat console
npx hardhat console --network localhost

const AssetRegistry = await ethers.getContractFactory("AssetRegistry");
const contract = await AssetRegistry.attach("CONTRACT_ADDRESS");

// Register an asset
await contract.registerAsset("My New Asset");

// Get total assets
const total = await contract.getTotalAssets();
console.log("Total assets:", total.toString());
```

## Troubleshooting

### "Cannot connect to blockchain"
- Make sure `npm run node` is running in Terminal 1
- Check that CONTRACT_ADDRESS is set in .env

### "Port 3000 already in use"
- Change PORT in .env file
- Or kill the process: `lsof -ti:3000 | xargs kill`

### "Module not found"
- Run `npm install` again
- Delete `node_modules` and run `npm install`

## Demo for Interview

### 1. Show Running Application
```bash
# Terminal 1: Blockchain
npm run node

# Terminal 2: Backend
npm run deploy:local && npm run backend

# Terminal 3: Test APIs
curl http://localhost:3000/api/assets | jq '.'
```

### 2. Demonstrate API Performance
```bash
# Show sub-second response times
time curl -s http://localhost:3000/api/search/asset/1 | jq '.responseTime'
```

### 3. Show Analytics
```bash
npm run analyze
open summary.md
open activity_chart.png
```

### 4. Run Tests
```bash
npm test
```

### 5. Explain Code
- Show `contracts/AssetRegistry.sol` - Smart contract
- Show `backend/server.js` - API endpoints
- Show `backend/eventListener.js` - Event handling
- Show `test/AssetRegistry.test.js` - Unit tests

## Need Help?

Check the full [README.md](./README.md) for detailed documentation.
