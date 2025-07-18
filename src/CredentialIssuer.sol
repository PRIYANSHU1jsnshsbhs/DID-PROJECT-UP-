// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";

contract CredentialNFT is ERC721URIStorage {
    uint256 public nextTokenId;
    mapping(address => bool) public authorizedIssuers;

    constructor() ERC721("GigCredential", "GCRED") {}

    modifier onlyIssuer() {
        require(authorizedIssuers[msg.sender], "Not authorized issuer");
        _;
    }

    function setIssuer(address issuer, bool status) external {
        // can limit this to verified companies if needed
        authorizedIssuers[issuer] = status;
    }

    function issueCredential(address to, string memory _uri) external onlyIssuer {
        uint256 tokenId = nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, _uri);
    }
}
