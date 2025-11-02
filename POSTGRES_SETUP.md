# PostgreSQL Setup Guide

Complete guide to set up PostgreSQL for the Asset Registry system.

## 📋 Prerequisites

- PostgreSQL 12 or higher installed
- Access to PostgreSQL server
- Terminal/Command prompt

---

## 🔧 Installation

### macOS

```bash
# Using Homebrew
brew install postgresql@15

# Start PostgreSQL service
brew services start postgresql@15

# Or start manually
pg_ctl -D /opt/homebrew/var/postgresql@15 start
```

### Ubuntu/Debian

```bash
# Install PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Windows

1. Download installer from [PostgreSQL Downloads](https://www.postgresql.org/download/windows/)
2. Run installer and follow wizard
3. Remember the password you set for `postgres` user
4. PostgreSQL service starts automatically

---

## 🗄️ Database Setup

### Step 1: Access PostgreSQL

```bash
# macOS/Linux - Access as postgres user
sudo -u postgres psql

# Or if you're the owner
psql postgres

# Windows - Use pgAdmin or command line
psql -U postgres
```

### Step 2: Create Database

```sql
-- Create the database
CREATE DATABASE asset_registry;

-- Verify creation
\l
```

### Step 3: Create User (Optional but Recommended)

```sql
-- Create dedicated user
CREATE USER asset_registry_user WITH PASSWORD 'your_secure_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE asset_registry TO asset_registry_user;

-- Exit psql
\q
```

### Step 4: Test Connection

```bash
# Test connection with new user
psql -U asset_registry_user -d asset_registry -h localhost

# Or with default postgres user
psql -U postgres -d asset_registry
```

---

## ⚙️ Configure Application

### Step 1: Update .env File

Create or update `.env` file in project root:

```env
# Blockchain Configuration
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
PRIVATE_KEY=your_private_key_here
ETHERSCAN_API_KEY=your_etherscan_api_key

# Contract Address (fill after deployment)
CONTRACT_ADDRESS=

# Backend Configuration
PORT=3000

# PostgreSQL Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=asset_registry
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_SSL=false

# Network Configuration
NETWORK=sepolia
START_BLOCK=0
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install the `pg` (PostgreSQL client) package.

---

## 🚀 Running the Application

### Start Backend Server

```bash
npm run backend
```

Expected output:
```
Connected to PostgreSQL database
Database tables and indexes initialized
🚀 Server running on http://localhost:3000
```

The application will automatically:
1. Connect to PostgreSQL
2. Create tables (`assets` and `transfers`)
3. Create indexes for performance
4. Start listening for blockchain events

---

## 🔍 Verify Database Setup

### Check Tables

```bash
# Connect to database
psql -U postgres -d asset_registry

# List tables
\dt

# Expected output:
#  Schema |   Name    | Type  |  Owner
# --------+-----------+-------+----------
#  public | assets    | table | postgres
#  public | transfers | table | postgres
```

### View Table Structure

```sql
-- Assets table
\d assets

-- Transfers table
\d transfers

-- View indexes
\di
```

### Query Data

```sql
-- Count assets
SELECT COUNT(*) FROM assets;

-- Count transfers
SELECT COUNT(*) FROM transfers;

-- View recent assets
SELECT * FROM assets ORDER BY asset_id DESC LIMIT 5;

-- View recent transfers
SELECT * FROM transfers ORDER BY transfer_timestamp DESC LIMIT 5;
```

---

## 🔐 Security Best Practices

### 1. Use Strong Passwords

```sql
-- Change postgres password
ALTER USER postgres WITH PASSWORD 'strong_password_here';
```

### 2. Create Dedicated User

Don't use `postgres` superuser for the application:

```sql
CREATE USER asset_registry_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE asset_registry TO asset_registry_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO asset_registry_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO asset_registry_user;
```

### 3. Configure pg_hba.conf (Optional)

For production, configure authentication:

```bash
# Find pg_hba.conf location
psql -U postgres -c "SHOW hba_file;"

# Edit file (macOS example)
sudo nano /opt/homebrew/var/postgresql@15/pg_hba.conf
```

Add line:
```
# TYPE  DATABASE        USER                    ADDRESS         METHOD
local   asset_registry  asset_registry_user                     md5
host    asset_registry  asset_registry_user     127.0.0.1/32    md5
```

Reload PostgreSQL:
```bash
brew services restart postgresql@15
# or
sudo systemctl reload postgresql
```

---

## 🌐 Remote Database Connection

### For Cloud PostgreSQL (AWS RDS, DigitalOcean, etc.)

Update `.env`:

```env
DB_HOST=your-database-host.region.rds.amazonaws.com
DB_PORT=5432
DB_NAME=asset_registry
DB_USER=your_username
DB_PASSWORD=your_password
DB_SSL=true
```

### SSL Connection

For secure connections:

```env
DB_SSL=true
```

The application will use SSL with `rejectUnauthorized: false` for self-signed certificates.

For production with proper certificates, modify `backend/database.js`:

```javascript
ssl: process.env.DB_SSL === 'true' ? {
  rejectUnauthorized: true,
  ca: fs.readFileSync('/path/to/ca-certificate.crt').toString(),
} : false
```

---

## 📊 Database Management

### Backup Database

```bash
# Backup entire database
pg_dump -U postgres asset_registry > backup.sql

# Backup with timestamp
pg_dump -U postgres asset_registry > backup_$(date +%Y%m%d_%H%M%S).sql

# Compressed backup
pg_dump -U postgres asset_registry | gzip > backup.sql.gz
```

### Restore Database

```bash
# Restore from backup
psql -U postgres asset_registry < backup.sql

# Restore compressed backup
gunzip -c backup.sql.gz | psql -U postgres asset_registry
```

### Drop and Recreate

```bash
# Drop database (WARNING: deletes all data!)
psql -U postgres -c "DROP DATABASE asset_registry;"

# Recreate
psql -U postgres -c "CREATE DATABASE asset_registry;"
```

---

## 🔧 Troubleshooting

### "Connection refused"

**Problem:** Can't connect to PostgreSQL

**Solutions:**
```bash
# Check if PostgreSQL is running
# macOS
brew services list | grep postgresql

# Linux
sudo systemctl status postgresql

# Start if not running
brew services start postgresql@15
# or
sudo systemctl start postgresql
```

### "Password authentication failed"

**Problem:** Wrong password or user doesn't exist

**Solutions:**
```bash
# Reset postgres password
sudo -u postgres psql
ALTER USER postgres WITH PASSWORD 'newpassword';
\q

# Update .env with correct password
```

### "Database does not exist"

**Problem:** Database not created

**Solution:**
```bash
psql -U postgres -c "CREATE DATABASE asset_registry;"
```

### "Permission denied"

**Problem:** User doesn't have privileges

**Solution:**
```sql
GRANT ALL PRIVILEGES ON DATABASE asset_registry TO your_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_user;
```

### "Too many connections"

**Problem:** Connection pool exhausted

**Solution:**
```sql
-- Check current connections
SELECT count(*) FROM pg_stat_activity WHERE datname = 'asset_registry';

-- Increase max connections (postgresql.conf)
max_connections = 100

-- Or reduce pool size in database.js
max: 10  // Instead of 20
```

### Port 5432 already in use

**Problem:** Another PostgreSQL instance running

**Solution:**
```bash
# Find process using port
lsof -i :5432

# Kill process or use different port
# Update DB_PORT in .env
```

---

## 📈 Performance Tuning

### Optimize PostgreSQL Settings

Edit `postgresql.conf`:

```conf
# Memory settings
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 16MB

# Connection settings
max_connections = 100

# Query planning
random_page_cost = 1.1  # For SSD
```

Restart PostgreSQL after changes.

### Monitor Query Performance

```sql
-- Enable query timing
\timing on

-- Analyze query performance
EXPLAIN ANALYZE SELECT * FROM assets WHERE owner_address = '0x...';

-- View slow queries
SELECT query, mean_exec_time 
FROM pg_stat_statements 
ORDER BY mean_exec_time DESC 
LIMIT 10;
```

---

## 🎯 Quick Reference

### Common Commands

```bash
# Connect to database
psql -U postgres -d asset_registry

# List databases
\l

# List tables
\dt

# Describe table
\d table_name

# View indexes
\di

# Execute SQL file
\i /path/to/file.sql

# Quit
\q
```

### Environment Variables

```env
DB_HOST=localhost          # Database host
DB_PORT=5432              # PostgreSQL port
DB_NAME=asset_registry    # Database name
DB_USER=postgres          # Database user
DB_PASSWORD=password      # User password
DB_SSL=false              # SSL connection
```

---

## ✅ Verification Checklist

Before running the application:

- [ ] PostgreSQL installed and running
- [ ] Database `asset_registry` created
- [ ] User has proper privileges
- [ ] `.env` file configured with correct credentials
- [ ] Can connect to database: `psql -U postgres -d asset_registry`
- [ ] `pg` npm package installed: `npm install`

---

## 🆘 Getting Help

### PostgreSQL Resources

- [Official Documentation](https://www.postgresql.org/docs/)
- [PostgreSQL Tutorial](https://www.postgresqltutorial.com/)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/postgresql)

### Check Logs

```bash
# macOS
tail -f /opt/homebrew/var/log/postgresql@15.log

# Linux
sudo tail -f /var/log/postgresql/postgresql-15-main.log

# Application logs
npm run backend  # Watch console output
```

---

## 🎉 You're Ready!

Your PostgreSQL database is now configured and ready to use with the Asset Registry system!

**Next Steps:**
1. Start the backend: `npm run backend`
2. Deploy contract: `npm run deploy:local`
3. Test API: `curl http://localhost:3000/api/health`

---

**Last Updated:** November 2024  
**PostgreSQL Version:** 15+  
**Application Version:** 1.0.0
