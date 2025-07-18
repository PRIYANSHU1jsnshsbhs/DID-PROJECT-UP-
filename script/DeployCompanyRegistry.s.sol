// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/CompanyRegistry.sol";

contract DeployCompanyRegistry is Script {
    function run() external {
        vm.startBroadcast();
        CompanyRegistry registry = new CompanyRegistry();
        console2.log("CompanyRegistry deployed at:", address(registry));
        vm.stopBroadcast();
    }
}
