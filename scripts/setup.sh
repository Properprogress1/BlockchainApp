#!/bin/bash

# Setup script for Blockchain Asset Registry

echo "🚀 Setting up Blockchain Asset Registry..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed. Please install Node.js v18+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null
then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ npm version: $(npm --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"
echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOF
# Blockchain Configuration
NETWORK=localhost
CONTRACT_ADDRESS=

# Backend Configuration
PORT=3000
DATABASE_PATH=./database.sqlite

# For Testnet Deployment (Optional)
SEPOLIA_RPC_URL=
PRIVATE_KEY=
ETHERSCAN_API_KEY=
EOF
    echo "✅ .env file created"
else
    echo "ℹ️  .env file already exists"
fi

echo ""
echo "✅ Setup completed successfully!"
echo ""
echo "Next steps:"
echo "  1. Run 'npm run node' to start local blockchain"
echo "  2. Run 'npm run deploy:local' to deploy contract"
echo "  3. Run 'npm run backend' to start API server"
echo "  4. Run 'npm test' to run tests"
echo ""
echo "For detailed instructions, see README.md or QUICKSTART.md"
