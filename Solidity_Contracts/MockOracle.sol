// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MockOracle {
    int256 public price;
    uint8 public decimals;

    constructor(int256 _initialPrice, uint8 _decimals) {
        price = _initialPrice;
        decimals = _decimals;
    }

    // Mock Chainlink interface
    function latestRoundData() external view returns (uint80, int256, uint256, uint256, uint80) {
        return (0, price, 0, block.timestamp, 0);
    }
    
    // Convenient for changing prices during demonstrations
    function setPrice(int256 _newPrice) external {
        price = _newPrice;
    }
}