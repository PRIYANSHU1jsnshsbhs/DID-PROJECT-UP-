// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/CredentialNFT.sol";
import "../src/CompanyRegistry.sol";

contract CredentialIssuerTest is Test {
    CredentialNFT public credIssuer;
    CompanyRegistry public companyRegistry;
    address issuer = address(this);
    address user = address(0x1234);
    address company = address(0x5678);

    function setUp() public {
        companyRegistry = new CompanyRegistry();
        credIssuer = new CredentialNFT(address(companyRegistry));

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
        credIssuer.requestCredential(
            company,
            "I worked here for 2 years",
            "work_experience"
        );

        uint256[] memory requests = credIssuer.getEmployeeRequests(user);
        assertEq(requests.length, 1);

        uint256[] memory companyRequests = credIssuer.getCompanyRequests(
            company
        );
        assertEq(companyRequests.length, 1);
    }

    function testProcessCredentialRequest() public {
        // First request a credential
        vm.prank(user);
        credIssuer.requestCredential(
            company,
            "I worked here for 2 years",
            "work_experience"
        );

        // Company approves the request
        vm.prank(company);
        credIssuer.processCredentialRequest(0, true, "ipfs://credential");

        uint256[] memory credentials = credIssuer.getEmployeeCredentials(user);
        assertEq(credentials.length, 1);
        assertEq(credIssuer.tokenURI(0), "ipfs://credential");
    }

    function testUnverifiedCompanyCannotProcess() public {
        address unverifiedCompany = address(0x9999);

        vm.prank(user);
        vm.expectRevert("Company not verified");
        credIssuer.requestCredential(
            unverifiedCompany,
            "Test request",
            "work_experience"
        );
    }
}
