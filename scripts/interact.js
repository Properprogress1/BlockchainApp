// Interactive script to demonstrate smart contract interaction
const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🔗 Asset Registry Interaction Demo\n");

  // Get signers
  const [owner, addr1, addr2] = await hre.ethers.getSigners();
  console.log("Available accounts:");
  console.log("  Owner:", owner.address);
  console.log("  Address 1:", addr1.address);
  console.log("  Address 2:", addr2.address);
  console.log("");

  // Load deployment info
  const deploymentPath = path.join(__dirname, "..", "deployment.json");
  if (!fs.existsSync(deploymentPath)) {
    console.error("❌ Deployment file not found. Please run 'npm run deploy:local' first.");
    process.exit(1);
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentPath));
  const contractAddress = deployment.contractAddress;

  console.log("Contract Address:", contractAddress);
  console.log("");

  // Attach to deployed contract
  const AssetRegistry = await hre.ethers.getContractFactory("AssetRegistry");
  const contract = AssetRegistry.attach(contractAddress);

  // Demo 1: Register new assets
  console.log("📝 Demo 1: Registering New Assets");
  console.log("==================================");
  
  console.log("\nRegistering asset by owner...");
  let tx = await contract.registerAsset("Commercial Property - Times Square");
  let receipt = await tx.wait();
  console.log("✅ Asset registered! Transaction:", receipt.hash);

  console.log("\nRegistering asset by addr1...");
  tx = await contract.connect(addr1).registerAsset("Luxury Yacht - Mediterranean");
  receipt = await tx.wait();
  console.log("✅ Asset registered! Transaction:", receipt.hash);

  console.log("\nRegistering asset by addr2...");
  tx = await contract.connect(addr2).registerAsset("Art Collection - Renaissance");
  receipt = await tx.wait();
  console.log("✅ Asset registered! Transaction:", receipt.hash);

  // Get total assets
  const totalAssets = await contract.getTotalAssets();
  console.log("\n📊 Total Assets Registered:", totalAssets.toString());

  // Demo 2: Query asset details
  console.log("\n\n🔍 Demo 2: Querying Asset Details");
  console.log("==================================");

  const assetId = totalAssets; // Get the last registered asset
  const asset = await contract.getAsset(assetId);
  
  console.log(`\nAsset #${assetId} Details:`);
  console.log("  Asset ID:", asset.assetId.toString());
  console.log("  Owner:", asset.owner);
  console.log("  Description:", asset.description);
  console.log("  Registration Time:", new Date(Number(asset.registrationTimestamp) * 1000).toLocaleString());
  console.log("  Exists:", asset.exists);

  // Demo 3: Transfer ownership
  console.log("\n\n🔄 Demo 3: Transferring Asset Ownership");
  console.log("========================================");

  console.log(`\nTransferring Asset #${assetId} from ${asset.owner} to ${addr1.address}...`);
  tx = await contract.connect(addr2).transferAsset(assetId, addr1.address);
  receipt = await tx.wait();
  console.log("✅ Transfer successful! Transaction:", receipt.hash);

  // Verify transfer
  const updatedAsset = await contract.getAsset(assetId);
  console.log("\nUpdated Asset Details:");
  console.log("  Previous Owner:", asset.owner);
  console.log("  New Owner:", updatedAsset.owner);
  console.log("  ✅ Ownership transferred successfully!");

  // Demo 4: Multiple transfers
  console.log("\n\n🔄 Demo 4: Chain of Transfers");
  console.log("==============================");

  console.log("\nCreating a new asset for transfer chain...");
  tx = await contract.registerAsset("Vintage Wine Collection");
  receipt = await tx.wait();
  const newAssetId = totalAssets + BigInt(1);
  console.log(`✅ Asset #${newAssetId} created by ${owner.address}`);

  console.log(`\nTransfer 1: ${owner.address} → ${addr1.address}`);
  tx = await contract.transferAsset(newAssetId, addr1.address);
  await tx.wait();
  console.log("✅ Transfer 1 complete");

  console.log(`\nTransfer 2: ${addr1.address} → ${addr2.address}`);
  tx = await contract.connect(addr1).transferAsset(newAssetId, addr2.address);
  await tx.wait();
  console.log("✅ Transfer 2 complete");

  console.log(`\nTransfer 3: ${addr2.address} → ${owner.address}`);
  tx = await contract.connect(addr2).transferAsset(newAssetId, owner.address);
  await tx.wait();
  console.log("✅ Transfer 3 complete");

  const finalAsset = await contract.getAsset(newAssetId);
  console.log(`\nFinal Owner: ${finalAsset.owner}`);
  console.log("✅ Asset completed full transfer cycle!");

  // Demo 5: Error handling
  console.log("\n\n❌ Demo 5: Error Handling");
  console.log("==========================");

  console.log("\nAttempting to register asset with empty description...");
  try {
    await contract.registerAsset("");
  } catch (error) {
    console.log("✅ Correctly rejected:", error.message.includes("EmptyDescription") ? "EmptyDescription" : "Error");
  }

  console.log("\nAttempting to transfer non-existent asset...");
  try {
    await contract.transferAsset(99999, addr1.address);
  } catch (error) {
    console.log("✅ Correctly rejected:", error.message.includes("AssetDoesNotExist") ? "AssetDoesNotExist" : "Error");
  }

  console.log("\nAttempting to transfer asset as non-owner...");
  try {
    await contract.connect(addr1).transferAsset(1, addr2.address);
  } catch (error) {
    console.log("✅ Correctly rejected:", error.message.includes("NotAssetOwner") ? "NotAssetOwner" : "Error");
  }

  console.log("\nAttempting to transfer to zero address...");
  try {
    await contract.transferAsset(1, hre.ethers.ZeroAddress);
  } catch (error) {
    console.log("✅ Correctly rejected:", error.message.includes("InvalidAddress") ? "InvalidAddress" : "Error");
  }

  // Summary
  console.log("\n\n📊 Final Summary");
  console.log("================");
  const finalTotal = await contract.getTotalAssets();
  console.log("Total Assets in Registry:", finalTotal.toString());
  console.log("\n✅ All demos completed successfully!");
  console.log("\n💡 Tip: Check the backend server logs to see real-time event processing!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
