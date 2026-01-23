// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/extensions/ERC4626.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract AgentVault is ERC4626, Ownable, Pausable, ReentrancyGuard {
    
    // --- Configuration ---
    uint256 public reserveRatio = 1000; 
    
    uint256 public maxWithdrawRatio = 500;

    address public strategy;

    // --- Events ---
    event TradeExecuted(address indexed target, uint256 amount, bytes data);
    event ReserveRatioUpdated(uint256 newRatio);

    modifier onlyStrategy() {
        require(msg.sender == strategy, "Vault: Caller is not strategy");
        _;
    }

    constructor(IERC20 asset_, address owner_) 
        ERC4626(asset_) 
        ERC20("xAgent Vault", "xVAULT") 
        Ownable(owner_) 
    {}

    // --- Core Execution Logic ---

    /**
     * @notice Strategy entry point.
     * Includes Cash Buffer Check [cite: 571]
     */
    function executeStrategy(
        address target,
        bytes calldata data,
        uint256 amount
    ) external onlyStrategy nonReentrant whenNotPaused {
        // 1. Cash Buffer Logic: Ensure we don't use the reserved funds
        uint256 total = totalAssets();
        uint256 reserved = (total * reserveRatio) / 10000;
        uint256 available = total > reserved ? total - reserved : 0;
        
        // Strategy calls usually involve swapping tokens held by Vault.
        // We assume 'amount' is the value of assets leaving the Vault.
        require(amount <= available, "Vault: Exceeds cash buffer reserve");

        // 2. Execute
        (bool success, ) = target.call(data);
        require(success, "Vault: Low-level call failed");

        emit TradeExecuted(target, amount, data);
    }

    // --- Whale Protection (Overrides) [cite: 576] ---

    /**
     * @dev Limits max withdraw to 5% of TVL per transaction.
     */
    function maxWithdraw(address owner) public view override returns (uint256) {
        uint256 standardMax = super.maxWithdraw(owner);
        uint256 safetyLimit = (totalAssets() * maxWithdrawRatio) / 10000;
        return standardMax < safetyLimit ? standardMax : safetyLimit;
    }

    function maxRedeem(address owner) public view override returns (uint256) {
        uint256 standardMax = super.maxRedeem(owner);
        uint256 safetyLimit = (totalAssets() * maxWithdrawRatio) / 10000;
        // Convert asset limit to shares (approximation)
        uint256 safetyShares = convertToShares(safetyLimit);
        return standardMax < safetyShares ? standardMax : safetyShares;
    }

    // --- Admin ---
    function setStrategy(address _strategy) external onlyOwner {
        strategy = _strategy;
    }

    function setReserveRatio(uint256 _ratio) external onlyOwner {
        require(_ratio <= 2000, "Reserve too high"); // Max 20%
        reserveRatio = _ratio;
        emit ReserveRatioUpdated(_ratio);
    }
}