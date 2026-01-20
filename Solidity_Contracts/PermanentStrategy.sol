// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
import "@chainlink/contracts/src/v0.8/interfaces/AggregatorV3Interface.sol";
import "./AgentVault.sol"; 

/**
 * @title PermanentStrategy
 * @notice Permanent Portfolio
 * Target weight: 25% WBTC, 25% vCRO, 25% PAXG, 25% USDC
 * Rebalancing threshold: Drift > 5%
 */
contract PermanentStrategy is EIP712, Ownable {
    using ECDSA for bytes32;

    // --- core structure ---
    struct AssetInfo {
        IERC20Metadata token;         // Token contract
        AggregatorV3Interface oracle; // Chainlink price feed
        uint8 tokenDecimals;
        uint8 oracleDecimals;
        string symbol;                // e.g."WBTC"
    }

    // Fixed 4 types of assets: [0]WBTC, [1]vCRO, [2]PAXG, [3]USDC
    AssetInfo[4] public assets;
    
    // Target weight: 25% = 2500 BPS
    uint256 public constant TARGET_WEIGHT = 2500; 
    
    // Drift threshold (5% = 500 BPS) [Locked]
    uint256 public constant DRIFT_THRESHOLD = 500;

    // --- State variables ---
    AgentVault public immutable vault;
    address public agent;
    mapping(address => uint256) public nonces; // Reentrancy protection

    // EIP-712 TypeHash
    bytes32 private constant ACTION_TYPEHASH = keccak256(
        "ActionRequest(address target,bytes data,uint256 nonce,uint256 deadline)"
    );

    // --- Event ---
    event RebalanceExecuted(uint256 nonce, address target);

    // --- Error definitions ---
    error InvalidSignature();
    error RequestExpired();
    error InvalidNonce();
    error ExecutionFailed(string reason);

    constructor(
        address _vault,
        address _agent,
        address[4] memory _tokens,  // Order must be: WBTC, vCRO, PAXG, USDC
        address[4] memory _oracles
    ) EIP712("PermanentStrategy", "1.0") Ownable(msg.sender) {
        vault = AgentVault(_vault);
        agent = _agent;

        string[4] memory symbols = ["WBTC", "vCRO", "PAXG", "USDC"];

        for(uint i=0; i<4; i++) {
            IERC20Metadata t = IERC20Metadata(_tokens[i]);
            AggregatorV3Interface o = AggregatorV3Interface(_oracles[i]);
            assets[i] = AssetInfo({
                token: t,
                oracle: o,
                tokenDecimals: t.decimals(),
                oracleDecimals: o.decimals(),
                symbol: symbols[i]
            });
        }
    }

    // =========================================================
    //                    VIEW FUNCTIONS (For Agent reading)
    // =========================================================

    /**
     * @notice Get current holdings status
     */
    function getPortfolioStatus() public view returns (
        uint256 totalValueUSD,
        uint256[4] memory valuesUSD,
        uint256[4] memory currentWeights
    ) {
        for(uint i=0; i<4; i++) {
            uint256 bal = assets[i].token.balanceOf(address(vault));
            (, int256 price, , , ) = assets[i].oracle.latestRoundData();
            
            if (price <= 0 || bal == 0) {
                valuesUSD[i] = 0;
            } else {
                // Standardize to 18 decimals of precision
                uint256 decimalsProduct = 10**assets[i].tokenDecimals * 10**assets[i].oracleDecimals;
                valuesUSD[i] = (bal * uint256(price) * 1e18) / decimalsProduct;
            }
            totalValueUSD += valuesUSD[i];
        }

        if (totalValueUSD > 0) {
            for(uint i=0; i<4; i++) {
                currentWeights[i] = (valuesUSD[i] * 10000) / totalValueUSD;
            }
        }
    }

    /**
     * @notice Calculate Drift
     * @dev Use the built-in DRIFT_THRESHOLD (5%) for evaluation
     */
    function getDrift() external view returns (
        int256[4] memory drifts, 
        bool needsRebalance
    ) {
        ( , , uint256[4] memory weights) = getPortfolioStatus();
        
        for(uint i=0; i<4; i++) {
            // Calculate deviation: Current weight - 2500
            int256 w = int256(weights[i]);
            int256 target = int256(TARGET_WEIGHT);
            drifts[i] = w - target; 

            // Triggered if absolute value > 500 (5%)
            if (abs(drifts[i]) > int256(DRIFT_THRESHOLD)) {
                needsRebalance = true;
            }
        }
    }

    function abs(int256 x) internal pure returns (int256) {
        return x >= 0 ? x : -x;
    }

    // =========================================================
    //                 WRITE FUNCTIONS (Called by Agent)
    // =========================================================

    /**
     * @notice execute rebalance
     */
    function executeRebalance(
        address target,   
        bytes calldata data, 
        uint256 nonce,
        uint256 deadline,
        bytes calldata sigAgent,
        bytes calldata sigManager
    ) external {
        if (block.timestamp > deadline) revert RequestExpired();
        if (nonces[agent] != nonce) revert InvalidNonce();

        bytes32 structHash = keccak256(abi.encode(ACTION_TYPEHASH, target, keccak256(data), nonce, deadline));
        bytes32 hash = _hashTypedDataV4(structHash);

        if (ECDSA.recover(hash, sigAgent) != agent) revert InvalidSignature();
        if (ECDSA.recover(hash, sigManager) != owner()) revert InvalidSignature();

        nonces[agent]++;
        try vault.executeStrategy(target, data, 0) {
            emit RebalanceExecuted(nonce, target);
        } catch Error(string memory reason) {
            revert ExecutionFailed(reason);
        } catch {
            revert ExecutionFailed("Unknown");
        }
    }

    // --- Admin ---
    function setAgent(address _agent) external onlyOwner {
        agent = _agent;
    }
}