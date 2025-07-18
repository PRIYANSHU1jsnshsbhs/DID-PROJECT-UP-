// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/DecentralizedIDNFT.sol";
import "../src/CompanyRegistry.sol";
import "../src/CredentialNFT.sol";

contract DeployAll is Script {
    function run() external {
        vm.startBroadcast();

        // Deploy DecentralizedIDNFT
        DecentralizedIDNFT didNFT = new DecentralizedIDNFT();
        console2.log("DecentralizedIDNFT deployed at:", address(didNFT));

        // Deploy CompanyRegistry
        CompanyRegistry companyRegistry = new CompanyRegistry();
        console2.log("CompanyRegistry deployed at:", address(companyRegistry));

        // Deploy CredentialNFT with CompanyRegistry address
        CredentialNFT credNFT = new CredentialNFT(address(companyRegistry));
        console2.log("CredentialNFT deployed at:", address(credNFT));

        console2.log("All contracts deployed successfully!");
        console2.log("Update your .env file with these addresses:");
        console2.log("VITE_DID_CONTRACT_ADDRESS=", address(didNFT));
        console2.log(
            "VITE_COMPANY_REGISTRY_ADDRESS=",
            address(companyRegistry)
        );
        console2.log("VITE_CREDENTIAL_NFT_ADDRESS=", address(credNFT));

        vm.stopBroadcast();
    }
}
