// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/FounderDashboard.sol";

contract DeployFounderDashboard is Script {
    function run() external {
        vm.startBroadcast();
        new FounderDashboard();
        vm.stopBroadcast();
    }
}
