// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/CredentialIssuer.sol";

contract DeployCredentialIssuer is Script {
    function run() external {
        vm.startBroadcast();
        CredentialNFT credIssuer = new CredentialNFT();
        console2.log("CredentialIssuer deployed at:", address(credIssuer));
        vm.stopBroadcast();
    }
}
