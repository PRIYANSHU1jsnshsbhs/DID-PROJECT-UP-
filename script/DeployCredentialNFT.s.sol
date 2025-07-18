// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/CredentialNFT.sol";
import "../src/CompanyRegistry.sol";

contract DeployCredentialNFT is Script {
    function run() external {
        vm.startBroadcast();

        // Deploy CompanyRegistry first
        CompanyRegistry companyRegistry = new CompanyRegistry();
        console2.log("CompanyRegistry deployed at:", address(companyRegistry));

        // Deploy CredentialNFT with CompanyRegistry address
        CredentialNFT credNFT = new CredentialNFT(address(companyRegistry));
        console2.log("CredentialNFT deployed at:", address(credNFT));

        vm.stopBroadcast();
    }
}
