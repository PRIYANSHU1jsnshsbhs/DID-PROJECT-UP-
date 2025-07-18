// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/CompanyRegistry.sol";

contract CompanyRegistryTest is Test {
    CompanyRegistry public registry;
    address company = address(0x1234567890123456789012345678901234567890);

    function setUp() public {
        registry = new CompanyRegistry();
    }

    function testRequestVerification() public {
        vm.prank(company);
        registry.requestVerification(
            "Test Company",
            "A test company",
            "ipfs://metadata"
        );

        address[] memory requests = registry.getVerificationRequests();
        assertEq(requests[0], company);
    }

    function testVerifyCompany() public {
        vm.prank(company);
        registry.requestVerification(
            "Test Company",
            "A test company",
            "ipfs://metadata"
        );

        registry.verifyCompany(company);
        assertTrue(registry.isVerified(company));
    }
}
