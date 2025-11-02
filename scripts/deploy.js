const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting deployment...");
  
  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  
  // Get account balance
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");
  
  // Deploy the AssetRegistry contract
  console.log("\nDeploying AssetRegistry...");
  const AssetRegistry = await hre.ethers.getContractFactory("AssetRegistry");
  const assetRegistry = await AssetRegistry.deploy();
  
  await assetRegistry.waitForDeployment();
  const contractAddress = await assetRegistry.getAddress();
  
  console.log("AssetRegistry deployed to:", contractAddress);
  
  // Save deployment info
  const deploymentInfo = {
    network: hre.network.name,
    contractAddress: contractAddress,
    deployer: deployer.address,
    deploymentTime: new Date().toISOString(),
    blockNumber: await hre.ethers.provider.getBlockNumber()
  };
  
  const deploymentPath = path.join(__dirname, "..", "deployment.json");
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
  console.log("\nDeployment info saved to deployment.json");
  
  // Update .env file with contract address
  const envPath = path.join(__dirname, "..", ".env");
  if (fs.existsSync(envPath)) {
    let envContent = fs.readFileSync(envPath, "utf8");
    if (envContent.includes("CONTRACT_ADDRESS=")) {
      envContent = envContent.replace(
        /CONTRACT_ADDRESS=.*/,
        `CONTRACT_ADDRESS=${contractAddress}`
      );
    } else {
      envContent += `\nCONTRACT_ADDRESS=${contractAddress}\n`;
    }
    fs.writeFileSync(envPath, envContent);
    console.log("Updated .env with contract address");
  }
  
  // Register a few sample assets for testing
  if (hre.network.name === "localhost" || hre.network.name === "hardhat") {
    console.log("\nRegistering sample assets...");
    
    const tx1 = await assetRegistry.registerAsset("Luxury Apartment - Downtown Manhattan");
    await tx1.wait();
    console.log("Asset 1 registered");
    
    const tx2 = await assetRegistry.registerAsset("Vintage Ferrari 250 GTO");
    await tx2.wait();
    console.log("Asset 2 registered");
    
    const tx3 = await assetRegistry.registerAsset("Rare Diamond Collection");
    await tx3.wait();
    console.log("Asset 3 registered");
    
    console.log("\nSample assets registered successfully!");
  }
  
  console.log("\n✅ Deployment completed successfully!");
  console.log("\nNext steps:");
  console.log("1. Update your .env file with the contract address if not done automatically");
  console.log("2. Run 'npm run backend' to start the backend server");
  console.log("3. Run 'npm run analyze' to generate analytics");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
