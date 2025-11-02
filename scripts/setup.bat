@echo off
REM Setup script for Blockchain Asset Registry (Windows)

echo Setting up Blockchain Asset Registry...
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Node.js is not installed. Please install Node.js v18+ first.
    exit /b 1
)

echo Node.js version:
node --version

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo npm is not installed. Please install npm first.
    exit /b 1
)

echo npm version:
npm --version
echo.

REM Install dependencies
echo Installing dependencies...
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo Failed to install dependencies
    exit /b 1
)

echo Dependencies installed successfully
echo.

REM Create .env file if it doesn't exist
if not exist .env (
    echo Creating .env file...
    (
        echo # Blockchain Configuration
        echo NETWORK=localhost
        echo CONTRACT_ADDRESS=
        echo.
        echo # Backend Configuration
        echo PORT=3000
        echo DATABASE_PATH=./database.sqlite
        echo.
        echo # For Testnet Deployment ^(Optional^)
        echo SEPOLIA_RPC_URL=
        echo PRIVATE_KEY=
        echo ETHERSCAN_API_KEY=
    ) > .env
    echo .env file created
) else (
    echo .env file already exists
)

echo.
echo Setup completed successfully!
echo.
echo Next steps:
echo   1. Run 'npm run node' to start local blockchain
echo   2. Run 'npm run deploy:local' to deploy contract
echo   3. Run 'npm run backend' to start API server
echo   4. Run 'npm test' to run tests
echo.
echo For detailed instructions, see README.md or QUICKSTART.md
