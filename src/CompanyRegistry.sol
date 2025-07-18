// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract CompanyRegistry {
    address public owner;

    struct Company {
        string name;
        string description;
        string ipfsMetadata;
        bool isVerified;
        uint256 registrationTime;
    }

    mapping(address => Company) public companies;
    mapping(address => bool) public hasRequested;
    address[] public verificationRequests;
    address[] public verifiedCompanies;

    event CompanyRequested(address indexed company, string name);
    event CompanyVerified(address indexed company, string name);
    event CompanyRejected(address indexed company, string name);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not founder");
        _;
    }

    function requestVerification(
        string memory _name,
        string memory _description,
        string memory _ipfsMetadata
    ) external {
        require(!companies[msg.sender].isVerified, "Already verified");
        require(!hasRequested[msg.sender], "Already requested");

        companies[msg.sender] = Company({
            name: _name,
            description: _description,
            ipfsMetadata: _ipfsMetadata,
            isVerified: false,
            registrationTime: block.timestamp
        });

        hasRequested[msg.sender] = true;
        verificationRequests.push(msg.sender);

        emit CompanyRequested(msg.sender, _name);
    }

    function verifyCompany(address _company) external onlyOwner {
        require(hasRequested[_company], "No request found");
        require(!companies[_company].isVerified, "Already verified");

        companies[_company].isVerified = true;
        verifiedCompanies.push(_company);

        emit CompanyVerified(_company, companies[_company].name);
    }

    function rejectCompany(address _company) external onlyOwner {
        require(hasRequested[_company], "No request found");
        require(!companies[_company].isVerified, "Already verified");

        hasRequested[_company] = false;

        // Remove from requests array
        for (uint i = 0; i < verificationRequests.length; i++) {
            if (verificationRequests[i] == _company) {
                verificationRequests[i] = verificationRequests[
                    verificationRequests.length - 1
                ];
                verificationRequests.pop();
                break;
            }
        }

        emit CompanyRejected(_company, companies[_company].name);
    }

    function getVerificationRequests()
        external
        view
        onlyOwner
        returns (address[] memory)
    {
        return verificationRequests;
    }

    function getVerifiedCompanies() external view returns (address[] memory) {
        return verifiedCompanies;
    }

    function isVerified(address company) external view returns (bool) {
        return companies[company].isVerified;
    }

    function getCompanyInfo(
        address company
    ) external view returns (Company memory) {
        return companies[company];
    }

    function searchCompanies(
        string memory searchTerm
    ) external view returns (address[] memory) {
        address[] memory results = new address[](verifiedCompanies.length);
        uint256 resultCount = 0;

        for (uint256 i = 0; i < verifiedCompanies.length; i++) {
            address companyAddr = verifiedCompanies[i];
            if (
                contains(companies[companyAddr].name, searchTerm) ||
                contains(companies[companyAddr].description, searchTerm)
            ) {
                results[resultCount] = companyAddr;
                resultCount++;
            }
        }

        // Resize array to actual results
        address[] memory finalResults = new address[](resultCount);
        for (uint256 i = 0; i < resultCount; i++) {
            finalResults[i] = results[i];
        }

        return finalResults;
    }

    function contains(
        string memory source,
        string memory searchTerm
    ) private pure returns (bool) {
        bytes memory sourceBytes = bytes(source);
        bytes memory searchBytes = bytes(searchTerm);

        if (searchBytes.length == 0) return true;
        if (sourceBytes.length < searchBytes.length) return false;

        for (uint256 i = 0; i <= sourceBytes.length - searchBytes.length; i++) {
            bool found = true;
            for (uint256 j = 0; j < searchBytes.length; j++) {
                if (sourceBytes[i + j] != searchBytes[j]) {
                    found = false;
                    break;
                }
            }
            if (found) return true;
        }

        return false;
    }
}
