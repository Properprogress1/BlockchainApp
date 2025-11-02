// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title AssetRegistry
 * @dev A smart contract for registering and managing asset ownership on the blockchain
 * @notice This contract allows users to register assets and transfer ownership with full event tracking
 */
contract AssetRegistry {
    
    // Struct to represent an Asset
    struct Asset {
        uint256 assetId;
        address owner;
        string description;
        uint256 registrationTimestamp;
        bool exists;
    }
    
    // Mapping from asset ID to Asset
    mapping(uint256 => Asset) public assets;
    
    // Counter for generating unique asset IDs
    uint256 private assetCounter;
    
    // Events
    event AssetRegistered(
        uint256 indexed assetId,
        address indexed owner,
        string description,
        uint256 timestamp
    );
    
    event AssetTransferred(
        uint256 indexed assetId,
        address indexed fromOwner,
        address indexed toOwner,
        uint256 timestamp
    );
    
    // Custom errors for gas efficiency
    error AssetDoesNotExist(uint256 assetId);
    error NotAssetOwner(uint256 assetId, address caller);
    error InvalidAddress();
    error EmptyDescription();
    
    /**
     * @dev Register a new asset
     * @param _description Description of the asset
     * @return assetId The unique ID of the newly registered asset
     */
    function registerAsset(string memory _description) external returns (uint256) {
        if (bytes(_description).length == 0) {
            revert EmptyDescription();
        }
        
        assetCounter++;
        uint256 newAssetId = assetCounter;
        
        assets[newAssetId] = Asset({
            assetId: newAssetId,
            owner: msg.sender,
            description: _description,
            registrationTimestamp: block.timestamp,
            exists: true
        });
        
        emit AssetRegistered(
            newAssetId,
            msg.sender,
            _description,
            block.timestamp
        );
        
        return newAssetId;
    }
    
    /**
     * @dev Transfer ownership of an asset
     * @param _assetId The ID of the asset to transfer
     * @param _newOwner The address of the new owner
     */
    function transferAsset(uint256 _assetId, address _newOwner) external {
        if (!assets[_assetId].exists) {
            revert AssetDoesNotExist(_assetId);
        }
        
        if (assets[_assetId].owner != msg.sender) {
            revert NotAssetOwner(_assetId, msg.sender);
        }
        
        if (_newOwner == address(0)) {
            revert InvalidAddress();
        }
        
        address previousOwner = assets[_assetId].owner;
        assets[_assetId].owner = _newOwner;
        
        emit AssetTransferred(
            _assetId,
            previousOwner,
            _newOwner,
            block.timestamp
        );
    }
    
    /**
     * @dev Get asset details
     * @param _assetId The ID of the asset
     * @return Asset struct containing all asset information
     */
    function getAsset(uint256 _assetId) external view returns (Asset memory) {
        if (!assets[_assetId].exists) {
            revert AssetDoesNotExist(_assetId);
        }
        return assets[_assetId];
    }
    
    /**
     * @dev Get the total number of registered assets
     * @return The total count of assets
     */
    function getTotalAssets() external view returns (uint256) {
        return assetCounter;
    }
    
    /**
     * @dev Check if an asset exists
     * @param _assetId The ID of the asset to check
     * @return bool indicating if the asset exists
     */
    function assetExists(uint256 _assetId) external view returns (bool) {
        return assets[_assetId].exists;
    }
}
