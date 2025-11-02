# Deployment Guide

Complete guide for deploying the Asset Registry system to production.

## 📋 Table of Contents

1. [Local Development](#local-development)
2. [Testnet Deployment (Sepolia)](#testnet-deployment-sepolia)
3. [Mainnet Deployment](#mainnet-deployment)
4. [Backend Deployment](#backend-deployment)
5. [Monitoring & Maintenance](#monitoring--maintenance)

---

## 🏠 Local Development

### Quick Setup

```bash
# 1. Install dependencies
npm install

# 2. Start local blockchain
npm run node

# 3. Deploy contract (new terminal)
npm run deploy:local

# 4. Start backend
npm run backend
```

### Environment Configuration

Create `.env` file:
```env
NETWORK=localhost
CONTRACT_ADDRESS=  # Filled automatically after deployment
PORT=3000
DATABASE_PATH=./database.sqlite
```

---

## 🧪 Testnet Deployment (Sepolia)

### Prerequisites

1. **Get Sepolia ETH**
   - Visit [Sepolia Faucet](https://sepoliafaucet.com/)
   - Enter your wallet address
   - Receive test ETH (usually 0.5 ETH)

2. **Get Alchemy API Key**
   - Sign up at [Alchemy](https://www.alchemy.com/)
   - Create new app → Select Sepolia network
   - Copy API key

3. **Export Private Key**
   - Open MetaMask
   - Account Details → Export Private Key
   - **⚠️ NEVER share or commit this key!**

### Configuration

Update `.env`:
```env
NETWORK=sepolia
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
PRIVATE_KEY=your_private_key_here
ETHERSCAN_API_KEY=your_etherscan_api_key
CONTRACT_ADDRESS=  # Will be filled after deployment
PORT=3000
DATABASE_PATH=./database.sqlite
```

### Deploy to Sepolia

```bash
# 1. Compile contracts
npm run compile

# 2. Deploy to Sepolia
npm run deploy

# Expected output:
# Deploying contracts with account: 0x...
# Account balance: 0.5 ETH
# AssetRegistry deployed to: 0x...
# ✅ Deployment completed successfully!
```

### Verify on Etherscan

```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

### Start Backend for Sepolia

```bash
npm run backend
```

The backend will:
- Connect to Sepolia network
- Sync historical events
- Start listening for new events
- Serve API on port 3000

---

## 🚀 Mainnet Deployment

### ⚠️ Pre-Deployment Checklist

Before deploying to mainnet:

- [ ] **Security Audit** - Get contract audited by professionals
- [ ] **Thorough Testing** - Test on testnet extensively
- [ ] **Gas Optimization** - Optimize for mainnet gas costs
- [ ] **Insurance** - Consider smart contract insurance
- [ ] **Backup Plan** - Have emergency procedures ready
- [ ] **Legal Review** - Ensure regulatory compliance

### Mainnet Configuration

Update `hardhat.config.js`:
```javascript
mainnet: {
  url: process.env.MAINNET_RPC_URL || "",
  accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
  chainId: 1,
  gasPrice: "auto"
}
```

Update `.env`:
```env
NETWORK=mainnet
MAINNET_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY
PRIVATE_KEY=your_mainnet_private_key
ETHERSCAN_API_KEY=your_etherscan_api_key
CONTRACT_ADDRESS=
PORT=3000
DATABASE_PATH=./database.sqlite
```

### Deploy to Mainnet

```bash
# ⚠️ CAUTION: This will cost real ETH!

# 1. Ensure you have enough ETH for gas
# Deployment costs ~0.01-0.02 ETH

# 2. Deploy
npx hardhat run scripts/deploy.js --network mainnet

# 3. Verify on Etherscan
npx hardhat verify --network mainnet <CONTRACT_ADDRESS>
```

---

## 🖥 Backend Deployment

### Option 1: VPS Deployment (DigitalOcean, AWS, etc.)

#### 1. Setup Server

```bash
# SSH into server
ssh user@your-server-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (process manager)
sudo npm install -g pm2
```

#### 2. Deploy Application

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/blockchain-asset-registry.git
cd blockchain-asset-registry

# Install dependencies
npm install

# Create .env file
nano .env
# Add your configuration

# Start with PM2
pm2 start backend/server.js --name asset-registry

# Enable auto-restart on server reboot
pm2 startup
pm2 save
```

#### 3. Setup Nginx (Optional - for HTTPS)

```bash
# Install Nginx
sudo apt install nginx

# Configure Nginx
sudo nano /etc/nginx/sites-available/asset-registry
```

Nginx configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/asset-registry /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Setup SSL with Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Option 2: Docker Deployment

#### 1. Create Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "backend/server.js"]
```

#### 2. Create docker-compose.yml

```yaml
version: '3.8'

services:
  backend:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    env_file:
      - .env
    volumes:
      - ./database.sqlite:/app/database.sqlite
    restart: unless-stopped
```

#### 3. Deploy with Docker

```bash
# Build image
docker-compose build

# Start service
docker-compose up -d

# View logs
docker-compose logs -f

# Stop service
docker-compose down
```

### Option 3: Serverless Deployment (AWS Lambda)

Not recommended for this application due to:
- Long-running event listener
- WebSocket connections
- Database persistence needs

Better suited for VPS or container deployment.

---

## 📊 Monitoring & Maintenance

### Application Monitoring

#### 1. PM2 Monitoring

```bash
# View status
pm2 status

# View logs
pm2 logs asset-registry

# Monitor resources
pm2 monit

# Restart application
pm2 restart asset-registry

# Stop application
pm2 stop asset-registry
```

#### 2. Log Management

```bash
# Setup log rotation
pm2 install pm2-logrotate

# Configure log rotation
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### Database Maintenance

#### Backup Database

```bash
# Manual backup
cp database.sqlite database.backup.$(date +%Y%m%d).sqlite

# Automated daily backup (crontab)
0 2 * * * cp /path/to/database.sqlite /path/to/backups/database.$(date +\%Y\%m\%d).sqlite
```

#### Database Optimization

```bash
# Vacuum database (reclaim space)
sqlite3 database.sqlite "VACUUM;"

# Analyze database (update statistics)
sqlite3 database.sqlite "ANALYZE;"
```

### Blockchain Monitoring

#### Monitor Contract Events

```bash
# Check event sync status
curl http://localhost:3000/api/analytics

# Manual sync if needed
curl -X POST http://localhost:3000/api/sync \
  -H "Content-Type: application/json" \
  -d '{"blocks": 1000}'
```

#### Gas Price Monitoring

For mainnet, monitor gas prices:
- [Etherscan Gas Tracker](https://etherscan.io/gastracker)
- [ETH Gas Station](https://ethgasstation.info/)

### Health Checks

#### Setup Health Check Endpoint

Already implemented at `/api/health`

#### Monitor with Uptime Robot

1. Sign up at [Uptime Robot](https://uptimerobot.com/)
2. Add monitor: `http://your-domain.com/api/health`
3. Set check interval: 5 minutes
4. Configure alerts (email, SMS, Slack)

### Performance Monitoring

#### Application Performance

```bash
# Install New Relic (optional)
npm install newrelic

# Or use PM2 Plus
pm2 plus
```

#### Database Performance

```bash
# Check query performance
sqlite3 database.sqlite ".timer on"
sqlite3 database.sqlite "SELECT * FROM assets WHERE owner_address = '0x...';"
```

### Security Monitoring

#### 1. Keep Dependencies Updated

```bash
# Check for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Update dependencies
npm update
```

#### 2. Monitor Contract Activity

- Set up alerts for unusual activity
- Monitor large transfers
- Track failed transactions

#### 3. Backup Private Keys

- Store encrypted backups offline
- Use hardware wallet for mainnet
- Implement multi-sig for critical operations

### Scaling Considerations

#### Horizontal Scaling

If traffic increases:

1. **Load Balancer** - Distribute traffic across multiple instances
2. **Database Replication** - Use PostgreSQL with read replicas
3. **Caching Layer** - Add Redis for frequently accessed data
4. **CDN** - Serve static content via CDN

#### Vertical Scaling

Upgrade server resources:
- More CPU cores
- More RAM
- Faster SSD storage

---

## 🔧 Troubleshooting

### Common Issues

#### "Cannot connect to blockchain"
```bash
# Check RPC URL
curl $SEPOLIA_RPC_URL

# Verify network in .env
cat .env | grep NETWORK
```

#### "Database locked"
```bash
# Stop all processes using database
pm2 stop asset-registry

# Check for lock file
rm -f database.sqlite-wal database.sqlite-shm

# Restart
pm2 start asset-registry
```

#### "Out of gas"
```bash
# Increase gas limit in hardhat.config.js
gas: 3000000,
gasPrice: ethers.parseUnits('50', 'gwei')
```

#### "Nonce too low"
```bash
# Reset account nonce
npx hardhat clean
# Redeploy
```

### Emergency Procedures

#### Contract Pause (if implemented)
```javascript
// If you add pause functionality
await contract.pause();
```

#### Database Restore
```bash
# Stop application
pm2 stop asset-registry

# Restore from backup
cp database.backup.20241102.sqlite database.sqlite

# Restart
pm2 start asset-registry
```

---

## 📈 Performance Optimization

### Backend Optimization

1. **Enable Compression**
```javascript
const compression = require('compression');
app.use(compression());
```

2. **Add Rate Limiting**
```javascript
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);
```

3. **Cache Responses**
```javascript
const redis = require('redis');
const client = redis.createClient();
// Cache frequently accessed data
```

### Database Optimization

1. **Add More Indexes** (if needed)
```sql
CREATE INDEX idx_assets_timestamp ON assets(registration_timestamp);
CREATE INDEX idx_transfers_timestamp ON transfers(transfer_timestamp);
```

2. **Use Connection Pooling**
```javascript
// For PostgreSQL in production
const { Pool } = require('pg');
const pool = new Pool({
  max: 20,
  idleTimeoutMillis: 30000
});
```

---

## 🎯 Production Checklist

Before going live:

- [ ] Smart contract audited
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database backups automated
- [ ] Monitoring setup
- [ ] Health checks configured
- [ ] SSL certificate installed
- [ ] Rate limiting enabled
- [ ] Error logging configured
- [ ] Documentation updated
- [ ] Emergency procedures documented
- [ ] Team trained on operations

---

## 📞 Support

For deployment issues:
- Check logs: `pm2 logs`
- Review documentation
- Open GitHub issue

---

**Last Updated:** November 2024  
**Version:** 1.0.0
