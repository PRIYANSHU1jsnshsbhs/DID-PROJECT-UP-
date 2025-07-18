// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract FounderDashboard {
    address public owner;

    mapping(address => bool) public verifiedCompanies;
    address[] public verificationRequests;

    event CompanyRequested(address indexed company);
    event CompanyVerified(address indexed company);
    event CompanyRejected(address indexed company);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not a founder");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function requestVerification() external {
        require(!verifiedCompanies[msg.sender], "Already verified");
        verificationRequests.push(msg.sender);
        emit CompanyRequested(msg.sender);
    }

    function getAllRequests() external view onlyOwner returns (address[] memory) {
        return verificationRequests;
    }

    function verifyCompany(address _company) external onlyOwner {
        require(!verifiedCompanies[_company], "Already verified");
        verifiedCompanies[_company] = true;
        emit CompanyVerified(_company);
    }

    function rejectCompany(address _company) external onlyOwner {
        require(!verifiedCompanies[_company], "Already verified");
        emit CompanyRejected(_company);
    }

    function isCompanyVerified(address _company) external view returns (bool) {
        return verifiedCompanies[_company];
    }
}
