// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/FounderDashboard.sol";

contract FounderDashboardTest is Test {
    FounderDashboard public dashboard;
    address company = address(0xBEEF);

    function setUp() public {
        dashboard = new FounderDashboard();
    }

    function testRequestAndVerifyCompany() public {
        vm.prank(company);
        dashboard.requestVerification();

        address[] memory requests = dashboard.getAllRequests();
        assertEq(requests[0], company);

        dashboard.verifyCompany(company);
        assertTrue(dashboard.isCompanyVerified(company));
    }

    function testRejectCompany() public {
        vm.prank(company);
        dashboard.requestVerification();
        dashboard.rejectCompany(company);
        assertFalse(dashboard.isCompanyVerified(company));
    }
}
