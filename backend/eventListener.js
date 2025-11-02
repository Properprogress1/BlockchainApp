const { ethers } = require('ethers');
const Database = require('./database');

class EventListener {
  constructor(provider, contractAddress, contractABI, database) {
    this.provider = provider;
    this.contract = new ethers.Contract(contractAddress, contractABI, provider);
    this.db = database;
    this.isListening = false;
  }

  /**
   * Start listening for real-time events
   */
  startListening() {
    if (this.isListening) {
      console.log('Already listening for events');
      return;
    }

    console.log('Starting event listener...');
    this.isListening = true;

    // Listen for AssetRegistered events
    this.contract.on('AssetRegistered', async (assetId, owner, description, timestamp, event) => {
      try {
        console.log('\n📝 New Asset Registered:');
        console.log(`  Asset ID: ${assetId}`);
        console.log(`  Owner: ${owner}`);
        console.log(`  Description: ${description}`);
        console.log(`  Block: ${event.log.blockNumber}`);

        await this.db.insertAsset(
          assetId.toString(),
          owner,
          description,
          timestamp.toString(),
          event.log.blockNumber,
          event.log.transactionHash
        );

        console.log('  ✅ Saved to database');
      } catch (error) {
        console.error('Error processing AssetRegistered event:', error);
      }
    });

    // Listen for AssetTransferred events
    this.contract.on('AssetTransferred', async (assetId, fromOwner, toOwner, timestamp, event) => {
      try {
        console.log('\n🔄 Asset Transferred:');
        console.log(`  Asset ID: ${assetId}`);
        console.log(`  From: ${fromOwner}`);
        console.log(`  To: ${toOwner}`);
        console.log(`  Block: ${event.log.blockNumber}`);

        await this.db.insertTransfer(
          assetId.toString(),
          fromOwner,
          toOwner,
          timestamp.toString(),
          event.log.blockNumber,
          event.log.transactionHash
        );

        // Update asset owner in database
        await this.db.updateAssetOwner(assetId.toString(), toOwner);

        console.log('  ✅ Saved to database');
      } catch (error) {
        console.error('Error processing AssetTransferred event:', error);
      }
    });

    console.log('✅ Event listener started successfully');
  }

  /**
   * Sync historical events from a specific block range
   */
  async syncHistoricalEvents(fromBlock, toBlock) {
    console.log(`\nSyncing events from block ${fromBlock} to ${toBlock}...`);

    try {
      // Get AssetRegistered events
      const registeredFilter = this.contract.filters.AssetRegistered();
      const registeredEvents = await this.contract.queryFilter(registeredFilter, fromBlock, toBlock);

      console.log(`Found ${registeredEvents.length} registration events`);

      for (const event of registeredEvents) {
        const { assetId, owner, description, timestamp } = event.args;
        
        await this.db.insertAsset(
          assetId.toString(),
          owner,
          description,
          timestamp.toString(),
          event.blockNumber,
          event.transactionHash
        );
      }

      // Get AssetTransferred events
      const transferredFilter = this.contract.filters.AssetTransferred();
      const transferredEvents = await this.contract.queryFilter(transferredFilter, fromBlock, toBlock);

      console.log(`Found ${transferredEvents.length} transfer events`);

      for (const event of transferredEvents) {
        const { assetId, fromOwner, toOwner, timestamp } = event.args;
        
        await this.db.insertTransfer(
          assetId.toString(),
          fromOwner,
          toOwner,
          timestamp.toString(),
          event.blockNumber,
          event.transactionHash
        );

        // Update asset owner
        await this.db.updateAssetOwner(assetId.toString(), toOwner);
      }

      console.log('✅ Historical events synced successfully');
      return {
        registrations: registeredEvents.length,
        transfers: transferredEvents.length
      };
    } catch (error) {
      console.error('Error syncing historical events:', error);
      throw error;
    }
  }

  /**
   * Sync last N blocks
   */
  async syncLastBlocks(blockCount = 1000) {
    try {
      const currentBlock = await this.provider.getBlockNumber();
      const lastProcessedBlock = await this.db.getLastProcessedBlock();
      
      const fromBlock = Math.max(lastProcessedBlock + 1, currentBlock - blockCount);
      const toBlock = currentBlock;

      console.log(`Current block: ${currentBlock}`);
      console.log(`Last processed block: ${lastProcessedBlock}`);
      console.log(`Syncing from block ${fromBlock} to ${toBlock}`);

      if (fromBlock > toBlock) {
        console.log('No new blocks to sync');
        return { registrations: 0, transfers: 0 };
      }

      return await this.syncHistoricalEvents(fromBlock, toBlock);
    } catch (error) {
      console.error('Error syncing last blocks:', error);
      throw error;
    }
  }

  /**
   * Stop listening for events
   */
  stopListening() {
    if (!this.isListening) {
      console.log('Not currently listening');
      return;
    }

    this.contract.removeAllListeners();
    this.isListening = false;
    console.log('Event listener stopped');
  }
}

module.exports = EventListener;
