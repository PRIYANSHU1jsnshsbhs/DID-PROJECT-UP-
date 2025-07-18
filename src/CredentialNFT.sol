// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "./CompanyRegistry.sol";

contract CredentialNFT is ERC721URIStorage {
    uint256 public nextTokenId;
    CompanyRegistry public companyRegistry;

    struct CredentialRequest {
        address employee;
        address company;
        string requestMessage;
        string credentialType; // "work_experience", "degree", "certification"
        uint256 requestTime;
        bool isProcessed;
        bool isApproved;
    }

    mapping(uint256 => CredentialRequest) public credentialRequests;
    mapping(address => uint256[]) public employeeRequests;
    mapping(address => uint256[]) public companyRequests;
    mapping(address => uint256[]) public employeeCredentials;
    uint256 public nextRequestId;

    event CredentialRequested(
        uint256 indexed requestId,
        address indexed employee,
        address indexed company,
        string credentialType
    );

    event CredentialIssued(
        uint256 indexed tokenId,
        address indexed employee,
        address indexed company,
        string credentialType
    );

    event CredentialRequestProcessed(uint256 indexed requestId, bool approved);

    constructor(address _companyRegistry) ERC721("WorkCredential", "WCRED") {
        companyRegistry = CompanyRegistry(_companyRegistry);
    }

    function requestCredential(
        address _company,
        string memory _requestMessage,
        string memory _credentialType
    ) external {
        require(companyRegistry.isVerified(_company), "Company not verified");

        uint256 requestId = nextRequestId++;
        credentialRequests[requestId] = CredentialRequest({
            employee: msg.sender,
            company: _company,
            requestMessage: _requestMessage,
            credentialType: _credentialType,
            requestTime: block.timestamp,
            isProcessed: false,
            isApproved: false
        });

        employeeRequests[msg.sender].push(requestId);
        companyRequests[_company].push(requestId);

        emit CredentialRequested(
            requestId,
            msg.sender,
            _company,
            _credentialType
        );
    }

    function processCredentialRequest(
        uint256 _requestId,
        bool _approve,
        string memory _ipfsUri
    ) external {
        CredentialRequest storage request = credentialRequests[_requestId];
        require(request.company == msg.sender, "Not authorized company");
        require(!request.isProcessed, "Request already processed");
        require(companyRegistry.isVerified(msg.sender), "Company not verified");

        request.isProcessed = true;
        request.isApproved = _approve;

        if (_approve) {
            uint256 tokenId = nextTokenId++;
            _safeMint(request.employee, tokenId);
            _setTokenURI(tokenId, _ipfsUri);

            employeeCredentials[request.employee].push(tokenId);

            emit CredentialIssued(
                tokenId,
                request.employee,
                msg.sender,
                request.credentialType
            );
        }

        emit CredentialRequestProcessed(_requestId, _approve);
    }

    function getEmployeeRequests(
        address _employee
    ) external view returns (uint256[] memory) {
        return employeeRequests[_employee];
    }

    function getCompanyRequests(
        address _company
    ) external view returns (uint256[] memory) {
        return companyRequests[_company];
    }

    function getEmployeeCredentials(
        address _employee
    ) external view returns (uint256[] memory) {
        return employeeCredentials[_employee];
    }

    function getCredentialRequest(
        uint256 _requestId
    ) external view returns (CredentialRequest memory) {
        return credentialRequests[_requestId];
    }

    // Soulbound: prevent transfers
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override returns (address) {
        address from = _ownerOf(tokenId);
        require(
            from == address(0) || to == address(0),
            "Soulbound: non-transferable"
        );
        return super._update(to, tokenId, auth);
    }
}
