const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("AssetRegistry", function () {
  
  // Fixture to deploy the contract
  async function deployAssetRegistryFixture() {
    const [owner, addr1, addr2, addr3] = await ethers.getSigners();
    const AssetRegistry = await ethers.getContractFactory("AssetRegistry");
    const assetRegistry = await AssetRegistry.deploy();
    
    return { assetRegistry, owner, addr1, addr2, addr3 };
  }

  describe("Deployment", function () {
    it("Should deploy successfully and initialize with zero assets", async function () {
      const { assetRegistry } = await loadFixture(deployAssetRegistryFixture);
      expect(await assetRegistry.getTotalAssets()).to.equal(0);
    });
  });

  describe("Asset Registration", function () {
    it("Should register a new asset with correct details", async function () {
      const { assetRegistry, owner } = await loadFixture(deployAssetRegistryFixture);
      
      const description = "Luxury Apartment in Downtown";
      const tx = await assetRegistry.registerAsset(description);
      const receipt = await tx.wait();
      
      // Check event emission
      const event = receipt.logs.find(log => {
        try {
          return assetRegistry.interface.parseLog(log).name === "AssetRegistered";
        } catch {
          return false;
        }
      });
      
      expect(event).to.not.be.undefined;
      const parsedEvent = assetRegistry.interface.parseLog(event);
      expect(parsedEvent.args.assetId).to.equal(1);
      expect(parsedEvent.args.owner).to.equal(owner.address);
      expect(parsedEvent.args.description).to.equal(description);
      
      // Verify asset details
      const asset = await assetRegistry.getAsset(1);
      expect(asset.assetId).to.equal(1);
      expect(asset.owner).to.equal(owner.address);
      expect(asset.description).to.equal(description);
      expect(asset.exists).to.be.true;
      expect(asset.registrationTimestamp).to.be.gt(0);
    });

    it("Should increment asset counter for multiple registrations", async function () {
      const { assetRegistry, owner, addr1 } = await loadFixture(deployAssetRegistryFixture);
      
      await assetRegistry.registerAsset("Asset 1");
      await assetRegistry.connect(addr1).registerAsset("Asset 2");
      await assetRegistry.registerAsset("Asset 3");
      
      expect(await assetRegistry.getTotalAssets()).to.equal(3);
    });

    it("Should revert when registering asset with empty description", async function () {
      const { assetRegistry } = await loadFixture(deployAssetRegistryFixture);
      
      await expect(
        assetRegistry.registerAsset("")
      ).to.be.revertedWithCustomError(assetRegistry, "EmptyDescription");
    });

    it("Should emit AssetRegistered event with correct parameters", async function () {
      const { assetRegistry, owner } = await loadFixture(deployAssetRegistryFixture);
      
      const description = "Vintage Car Collection";
      
      await expect(assetRegistry.registerAsset(description))
        .to.emit(assetRegistry, "AssetRegistered")
        .withArgs(1, owner.address, description, await ethers.provider.getBlock('latest').then(b => b.timestamp + 1));
    });
  });

  describe("Asset Transfer", function () {
    it("Should transfer asset ownership successfully", async function () {
      const { assetRegistry, owner, addr1 } = await loadFixture(deployAssetRegistryFixture);
      
      // Register an asset
      await assetRegistry.registerAsset("Transferable Asset");
      
      // Transfer to addr1
      await assetRegistry.transferAsset(1, addr1.address);
      
      // Verify new owner
      const asset = await assetRegistry.getAsset(1);
      expect(asset.owner).to.equal(addr1.address);
    });

    it("Should emit AssetTransferred event with correct parameters", async function () {
      const { assetRegistry, owner, addr1 } = await loadFixture(deployAssetRegistryFixture);
      
      await assetRegistry.registerAsset("Event Test Asset");
      
      await expect(assetRegistry.transferAsset(1, addr1.address))
        .to.emit(assetRegistry, "AssetTransferred")
        .withArgs(1, owner.address, addr1.address, await ethers.provider.getBlock('latest').then(b => b.timestamp + 1));
    });

    it("Should revert when non-owner tries to transfer asset", async function () {
      const { assetRegistry, owner, addr1, addr2 } = await loadFixture(deployAssetRegistryFixture);
      
      await assetRegistry.registerAsset("Protected Asset");
      
      await expect(
        assetRegistry.connect(addr1).transferAsset(1, addr2.address)
      ).to.be.revertedWithCustomError(assetRegistry, "NotAssetOwner");
    });

    it("Should revert when transferring non-existent asset", async function () {
      const { assetRegistry, addr1 } = await loadFixture(deployAssetRegistryFixture);
      
      await expect(
        assetRegistry.transferAsset(999, addr1.address)
      ).to.be.revertedWithCustomError(assetRegistry, "AssetDoesNotExist");
    });

    it("Should revert when transferring to zero address", async function () {
      const { assetRegistry } = await loadFixture(deployAssetRegistryFixture);
      
      await assetRegistry.registerAsset("Zero Address Test");
      
      await expect(
        assetRegistry.transferAsset(1, ethers.ZeroAddress)
      ).to.be.revertedWithCustomError(assetRegistry, "InvalidAddress");
    });

    it("Should allow multiple sequential transfers", async function () {
      const { assetRegistry, owner, addr1, addr2, addr3 } = await loadFixture(deployAssetRegistryFixture);
      
      await assetRegistry.registerAsset("Multi-Transfer Asset");
      
      // Transfer chain: owner -> addr1 -> addr2 -> addr3
      await assetRegistry.transferAsset(1, addr1.address);
      await assetRegistry.connect(addr1).transferAsset(1, addr2.address);
      await assetRegistry.connect(addr2).transferAsset(1, addr3.address);
      
      const asset = await assetRegistry.getAsset(1);
      expect(asset.owner).to.equal(addr3.address);
    });
  });

  describe("Asset Queries", function () {
    it("Should return correct asset details", async function () {
      const { assetRegistry, owner } = await loadFixture(deployAssetRegistryFixture);
      
      const description = "Query Test Asset";
      await assetRegistry.registerAsset(description);
      
      const asset = await assetRegistry.getAsset(1);
      expect(asset.assetId).to.equal(1);
      expect(asset.owner).to.equal(owner.address);
      expect(asset.description).to.equal(description);
      expect(asset.exists).to.be.true;
    });

    it("Should revert when querying non-existent asset", async function () {
      const { assetRegistry } = await loadFixture(deployAssetRegistryFixture);
      
      await expect(
        assetRegistry.getAsset(100)
      ).to.be.revertedWithCustomError(assetRegistry, "AssetDoesNotExist");
    });

    it("Should correctly report asset existence", async function () {
      const { assetRegistry } = await loadFixture(deployAssetRegistryFixture);
      
      expect(await assetRegistry.assetExists(1)).to.be.false;
      
      await assetRegistry.registerAsset("Existence Test");
      
      expect(await assetRegistry.assetExists(1)).to.be.true;
      expect(await assetRegistry.assetExists(2)).to.be.false;
    });
  });

  describe("Complex Scenarios", function () {
    it("Should handle multiple users registering and transferring assets", async function () {
      const { assetRegistry, owner, addr1, addr2 } = await loadFixture(deployAssetRegistryFixture);
      
      // Owner registers 2 assets
      await assetRegistry.registerAsset("Owner Asset 1");
      await assetRegistry.registerAsset("Owner Asset 2");
      
      // Addr1 registers 1 asset
      await assetRegistry.connect(addr1).registerAsset("Addr1 Asset");
      
      // Transfer owner's first asset to addr2
      await assetRegistry.transferAsset(1, addr2.address);
      
      expect(await assetRegistry.getTotalAssets()).to.equal(3);
      
      const asset1 = await assetRegistry.getAsset(1);
      const asset2 = await assetRegistry.getAsset(2);
      const asset3 = await assetRegistry.getAsset(3);
      
      expect(asset1.owner).to.equal(addr2.address);
      expect(asset2.owner).to.equal(owner.address);
      expect(asset3.owner).to.equal(addr1.address);
    });
  });
});
