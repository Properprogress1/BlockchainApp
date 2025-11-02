# Setup Instructions - PostgreSQL Version

## 🎯 Quick Setup (5 Steps)

### Step 1: Install PostgreSQL

**macOS:**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:**
Download from https://www.postgresql.org/download/windows/

### Step 2: Create Database

```bash
# Access PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE asset_registry;

# Exit
\q
```

### Step 3: Configure Environment

Create `.env` file in project root:

```env
# Blockchain Configuration
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/-SU6igeZ0VzPXu0wHbVcPcgUGv5VTrWd
PRIVATE_KEY=06d5a31616680a582eb80fb78b8b1f746a0aee00cc4a95e4604e51557852df21
ETHERSCAN_API_KEY=XJ1193AK8D4P54K6W857P9QCW4D8PAX9SI

# Contract Address (will be filled after deployment)
CONTRACT_ADDRESS=

# Backend Configuration
PORT=3000

# PostgreSQL Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=asset_registry
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD
DB_SSL=false

# Network Configuration
NETWORK=sepolia
START_BLOCK=0
```

**⚠️ IMPORTANT:** Replace `YOUR_POSTGRES_PASSWORD` with your actual PostgreSQL password!

### Step 4: Install Dependencies

```bash
npm install
```

This installs the `pg` (PostgreSQL client) package.

### Step 5: Run the Application

```bash
# Terminal 1: Start local blockchain (for testing)
npm run node

# Terminal 2: Deploy contract
npm run deploy:local

# Terminal 2: Start backend
npm run backend
```

Expected output:
```
Connected to PostgreSQL database
Database tables and indexes initialized
✅ Event listener started successfully
🚀 Server running on http://localhost:3000
```

---

## ✅ Verify Setup

### Test Database Connection

```bash
psql -U postgres -d asset_registry -c "SELECT version();"
```

### Test API

```bash
# Health check
curl http://localhost:3000/api/health

# Get all assets
curl http://localhost:3000/api/assets

# Get analytics
curl http://localhost:3000/api/analytics
```

### View Database Tables

```bash
psql -U postgres -d asset_registry

# List tables
\dt

# View assets
SELECT * FROM assets;

# View transfers
SELECT * FROM transfers;

# Exit
\q
```

---

## 🚀 Deploy to Sepolia Testnet

### 1. Update .env

```env
NETWORK=sepolia
```

### 2. Deploy Contract

```bash
npm run deploy
```

### 3. Start Backend

```bash
npm run backend
```

The backend will connect to Sepolia and sync events automatically.

---

## 📊 Run Analytics

```bash
npm run analyze
```

This generates:
- `analytics.json` - Data file
- `summary.md` - Report
- `activity_chart.png` - Activity trends
- `top_owners_chart.png` - Top owners
- `distribution_chart.png` - Event distribution

---

## 🧪 Run Tests

```bash
npm test
```

All 15 tests should pass.

---

## 📚 Documentation

- **[README.md](./README.md)** - Complete documentation
- **[POSTGRES_SETUP.md](./POSTGRES_SETUP.md)** - Detailed PostgreSQL guide
- **[POSTGRESQL_MIGRATION.md](./POSTGRESQL_MIGRATION.md)** - Migration details
- **[QUICKSTART.md](./QUICKSTART.md)** - Quick start guide

---

## 🔧 Troubleshooting

### "Connection refused"
PostgreSQL not running. Start it:
```bash
brew services start postgresql@15
# or
sudo systemctl start postgresql
```

### "Password authentication failed"
Wrong password in `.env`. Update `DB_PASSWORD`.

### "Database does not exist"
Create it:
```bash
psql -U postgres -c "CREATE DATABASE asset_registry;"
```

### "Module not found: pg"
Install dependencies:
```bash
npm install
```

---

## 🎉 You're Ready!

Your blockchain asset registry with PostgreSQL is now set up and ready to use!

**Next Steps:**
1. Deploy to testnet: `npm run deploy`
2. Test all API endpoints
3. Generate analytics: `npm run analyze`
4. Prepare for interview demo

---

**Need Help?** See [POSTGRES_SETUP.md](./POSTGRES_SETUP.md) for detailed troubleshooting.
