// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/CredentialNFT.sol";
import "../src/CompanyRegistry.sol";

contract CredentialNFTTest is Test {
    CredentialNFT public credNFT;
    CompanyRegistry public companyRegistry;
    address company = address(0x1234);
    address user = address(0x5678);

    function setUp() public {
        companyRegistry = new CompanyRegistry();
        credNFT = new CredentialNFT(address(companyRegistry));

        // Verify the company first
        vm.prank(company);
        companyRegistry.requestVerification(
            "Test Company",
            "Description",
            "ipfs://metadata"
        );
        companyRegistry.verifyCompany(company);
    }

    function testRequestCredential() public {
        vm.prank(user);
        credNFT.requestCredential(
            company,
            "I worked here for 2 years",
            "work_experience"
        );

        uint256[] memory requests = credNFT.getEmployeeRequests(user);
        assertEq(requests.length, 1);
    }

    function testProcessCredentialRequest() public {
        // First request a credential
        vm.prank(user);
        credNFT.requestCredential(
            company,
            "I worked here for 2 years",
            "work_experience"
        );

        // Company processes the request
        vm.prank(company);
        credNFT.processCredentialRequest(0, true, "ipfs://credential");

        uint256[] memory credentials = credNFT.getEmployeeCredentials(user);
        assertEq(credentials.length, 1);
    }

    function testSoulboundLogic() public {
        // First request and approve a credential
        vm.prank(user);
        credNFT.requestCredential(company, "Test request", "work_experience");

        vm.prank(company);
        credNFT.processCredentialRequest(0, true, "ipfs://credential");

        vm.expectRevert("Soulbound: non-transferable");
        vm.prank(user);
        credNFT.transferFrom(user, address(0x9999), 0);
    }
}
