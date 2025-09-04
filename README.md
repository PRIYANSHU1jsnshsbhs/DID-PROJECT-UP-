# NayiPehchaan - Decentralized Identity & Credential System

A comprehensive blockchain-based identity and credential management system that allows individuals and companies to create decentralized identities and issue/verify work credentials as NFTs.

## 🚀 Features

### For Individuals
- **Decentralized Identity Creation**: Register with MetaMask to create a unique DID
- **Company Search**: Find and explore verified companies
- **Credential Requests**: Request work experience certificates, degrees, or certifications
- **NFT Credentials**: Receive verifiable credentials as soulbound NFTs
- **Dashboard**: View all credentials and request status

### For Companies
- **Company Registration**: Register company details for verification
- **Verification Process**: Get verified by platform founders
- **Employee Management**: Review and process credential requests
- **Credential Issuance**: Issue verified credentials as NFTs with detailed metadata

### For Founders/Admins
- **Company Verification**: Review and approve/reject company registration requests
- **Platform Management**: Oversee the entire ecosystem
- **Analytics**: View verified companies and platform statistics

## 🏗️ Architecture

### Smart Contracts
1. **DecentralizedIDNFT.sol**: Manages user registration and DID creation
2. **CompanyRegistry.sol**: Handles company verification and search
3. **CredentialNFT.sol**: Manages credential requests and NFT issuance
4. **CredentialIssuer.sol**: Handles credential metadata and issuance logic
5. **FounderDashboard.sol**: Manages founder-specific operations and company verification

### Frontend
- React.js with Vite
- Wagmi for Web3 integration
- TailwindCSS for styling
- IPFS for metadata storage via Pinata
- React Router for navigation
- Shadcn/ui components
- Lucide React icons

## 📋 Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [Foundry](https://book.getfoundry.sh/getting-started/installation)
- MetaMask wallet extension
- Git for version control
- A code editor (VS Code recommended)

## 🛠️ Complete Setup Guide

### 1. Clone the Repository
```bash
git clone https://github.com/PRIYANSHU1jsnshsbhs/DID-Project.git
cd did-only
```

### 2. Install Foundry (if not already installed)
```bash
# Install Foundry
curl -L https://foundry.paradigm.xyz | bash

# Restart terminal or source your shell profile
source ~/.bashrc  # or ~/.zshrc if using zsh

# Install foundryup
foundryup
```

### 3. Install Project Dependencies

#### Smart Contract Dependencies (Foundry)
```bash
# Install smart contract dependencies
forge install

# Install specific libraries if needed
forge install OpenZeppelin/openzeppelin-contracts
forge install foundry-rs/forge-std
```

#### Frontend Dependencies
```bash
# Navigate to frontend directory and install dependencies
cd frontend
npm install

# Go back to root directory
cd ..
```

### 4. Environment Configuration

#### Create Backend Environment File (.env in root directory)
```bash
# Create .env file in root directory
touch .env
```

Add the following to `.env`:
```env
# Blockchain Network Configuration
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_API_KEY
MAINNET_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_API_KEY
ANVIL_RPC_URL=http://localhost:8545

# Wallet Configuration
PRIVATE_KEY=your_private_key_here_without_0x_prefix
FOUNDER_PRIVATE_KEY=founder_private_key_here

# Etherscan Configuration
ETHERSCAN_API_KEY=your_etherscan_api_key

# Contract Addresses (will be updated after deployment)
DID_CONTRACT_ADDRESS=
COMPANY_REGISTRY_ADDRESS=
CREDENTIAL_NFT_ADDRESS=
CREDENTIAL_ISSUER_ADDRESS=
FOUNDER_DASHBOARD_ADDRESS=
```

#### Create Frontend Environment File (frontend/.env)
```bash
# Create .env file in frontend directory
cd frontend
touch .env
cd ..
```

Add the following to `frontend/.env`:
```env
# IPFS Configuration (Pinata)
VITE_PINATA_JWT=your_pinata_jwt_token_here
VITE_PINATA_API_KEY=your_pinata_api_key
VITE_PINATA_SECRET_KEY=your_pinata_secret_key

# Contract Addresses (update after deployment)
VITE_DID_CONTRACT_ADDRESS=deployed_did_contract_address
VITE_COMPANY_REGISTRY_ADDRESS=deployed_company_registry_address
VITE_CREDENTIAL_NFT_ADDRESS=deployed_credential_nft_address
VITE_CREDENTIAL_ISSUER_ADDRESS=deployed_credential_issuer_address
VITE_FOUNDER_DASHBOARD_ADDRESS=deployed_founder_dashboard_address

# Network Configuration
VITE_CHAIN_ID=11155111
VITE_NETWORK_NAME=sepolia

# Application Configuration
VITE_FOUNDER_ADDRESS=founder_wallet_address
VITE_APP_NAME=NayiPehchaan
VITE_APP_DESCRIPTION=Decentralized Identity and Credential System
```

### 5. Local Development Setup

#### Option A: Local Blockchain (Recommended for Development)

```bash
# Start local Anvil blockchain (in a separate terminal)
anvil

# This will provide you with:
# - Local RPC URL: http://localhost:8545
# - Chain ID: 31337
# - 10 test accounts with private keys
# - 10,000 ETH balance each
```

#### Configure MetaMask for Local Development:
1. Open MetaMask extension
2. Click on network dropdown
3. Select "Add Network" > "Add a network manually"
4. Add these details:
   - **Network Name**: Local Anvil
   - **New RPC URL**: http://localhost:8545
   - **Chain ID**: 31337
   - **Currency Symbol**: ETH
5. Import test account using private key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

### 6. Smart Contract Deployment

#### Deploy All Contracts (Recommended)
```bash
# For local development (Anvil)
forge script script/DeployAll.s.sol --rpc-url http://localhost:8545 --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 --broadcast

# For Sepolia testnet
forge script script/DeployAll.s.sol --rpc-url $SEPOLIA_RPC_URL --private-key $PRIVATE_KEY --broadcast --verify

# For production (mainnet) - NOT RECOMMENDED without thorough testing
forge script script/DeployAll.s.sol --rpc-url $MAINNET_RPC_URL --private-key $PRIVATE_KEY --broadcast --verify
```

#### Deploy Individual Contracts (if needed)
```bash
# Deploy DID Contract
forge script script/DeployDecentralizedIDNFT.s.sol --rpc-url http://localhost:8545 --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 --broadcast

# Deploy Company Registry
forge script script/DeployCompanyRegistry.s.sol --rpc-url http://localhost:8545 --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 --broadcast

# Deploy Credential NFT
forge script script/DeployCredentialNFT.s.sol --rpc-url http://localhost:8545 --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 --broadcast

# Deploy Credential Issuer
forge script script/DeployCredentialIssuer.s.sol --rpc-url http://localhost:8545 --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 --broadcast

# Deploy Founder Dashboard
forge script script/DeployFounderDashboard.s.sol --rpc-url http://localhost:8545 --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 --broadcast
```

#### Update Environment Variables
After deployment, update the contract addresses in both `.env` files with the deployed addresses from the terminal output.

### 7. Frontend Development Setup

#### Generate and Watch CSS (in a separate terminal)
```bash
cd frontend

# Generate CSS output (one-time)
npx tailwindcss -i ./src/input.css -o ./src/output.css

# Watch for changes (recommended during development)
npx tailwindcss -i ./src/input.css -o ./src/output.css --watch
```

#### Start Frontend Development Server
```bash
cd frontend

# Start development server
npm run dev

# The application will be available at:
# http://localhost:5173
```

## 🚀 Running the Complete Application

### Development Environment (Recommended)

1. **Terminal 1** - Start local blockchain:
```bash
anvil
```

2. **Terminal 2** - Deploy contracts:
```bash
forge script script/DeployAll.s.sol --rpc-url http://localhost:8545 --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 --broadcast
```

3. **Terminal 3** - Watch CSS compilation:
```bash
cd frontend
npx tailwindcss -i ./src/input.css -o ./src/output.css --watch
```

4. **Terminal 4** - Start frontend:
```bash
cd frontend
npm run dev
```

5. **Browser** - Open http://localhost:5173

### Production Environment

1. Deploy contracts to Sepolia or Mainnet
2. Update environment variables with production values
3. Build frontend for production:
```bash
cd frontend
npm run build
```
4. Serve the built files using a web server

## 🧪 Testing

### Smart Contract Testing
```bash
# Run all tests
forge test

# Run tests with verbose output
forge test -vvv

# Run specific test file
forge test --match-contract DecentralizedIDNFTTest
forge test --match-contract CompanyRegistryTest  
forge test --match-contract CredentialNFTTest

# Run specific test function
forge test --match-test testRegisterUser

# Generate gas report
forge test --gas-report

# Generate coverage report
forge coverage
```

### Frontend Testing
```bash
cd frontend

# Run linting
npm run lint

# Build for production (tests build process)
npm run build

# Preview production build
npm run preview
```

## 📁 Detailed Project Structure

```
did-only/
├── README.md                     # This file
├── foundry.toml                  # Foundry configuration
├── package.json                  # Root package.json
├── .env                          # Backend environment variables
├── .gitignore                    # Git ignore rules
│
├── src/                          # Smart contracts
│   ├── DecentralizedIDNFT.sol   # DID and user registration
│   ├── CompanyRegistry.sol       # Company management
│   ├── CredentialNFT.sol         # NFT credential management
│   ├── CredentialIssuer.sol      # Credential issuance logic
│   └── FounderDashboard.sol      # Founder operations
│
├── script/                       # Deployment scripts
│   ├── DeployAll.s.sol          # Deploy all contracts
│   ├── DeployDecentralizedIDNFT.s.sol
│   ├── DeployCompanyRegistry.s.sol
│   ├── DeployCredentialNFT.s.sol
│   ├── DeployCredentialIssuer.s.sol
│   └── DeployFounderDashboard.s.sol
│
├── test/                         # Smart contract tests
│   ├── DecentralizedIDNFT.t.sol
│   ├── CompanyRegistry.t.sol
│   ├── CredentialNFT.t.sol
│   ├── CredentialIssuer.t.sol
│   └── FounderDashboard.t.sol
│
├── lib/                          # External dependencies
│   ├── forge-std/               # Foundry standard library
│   └── openzeppelin-contracts/  # OpenZeppelin contracts
│
├── cache/                        # Foundry cache
├── broadcast/                    # Deployment artifacts
├── out/                          # Compiled contracts
│
└── frontend/                     # React frontend application
    ├── package.json             # Frontend dependencies
    ├── vite.config.js           # Vite configuration
    ├── tailwind.config.js       # Tailwind CSS configuration
    ├── postcss.config.js        # PostCSS configuration
    ├── eslint.config.js         # ESLint configuration
    ├── .env                     # Frontend environment variables
    ├── index.html               # HTML entry point
    │
    ├── public/                  # Static assets
    │   └── vite.svg
    │
    └── src/                     # Source code
        ├── main.jsx             # Application entry point
        ├── App.jsx              # Main App component
        ├── index.css            # Base styles
        ├── input.css            # Tailwind input
        ├── output.css           # Generated CSS
        ├── wagmiConfig.js       # Web3 configuration
        │
        ├── components/          # React components
        │   ├── ui/             # Base UI components
        │   ├── CompanyDashboard.jsx
        │   ├── IndividualDashboard.jsx
        │   ├── FounderDashboard.jsx
        │   ├── ProcessRequestModal.jsx
        │   └── UserProfile.jsx
        │
        ├── pages/              # Page components
        │   ├── HomePage.jsx
        │   ├── CompanyRegistry.jsx
        │   ├── DashboardPage.jsx
        │   └── NotFoundPage.jsx
        │
        ├── utils/              # Utility functions
        │   ├── contractHelpers.js
        │   └── validation.js
        │
        ├── lib/                # Libraries
        │   ├── utils.js
        │   └── ipfs.js
        │
        ├── hooks/              # Custom React hooks
        │   └── useUserData.js
        │
        ├── abi/                # Contract ABIs
        │   ├── DecentralizedIDNFT.json
        │   ├── CompanyRegistry.json
        │   ├── CredentialNFT.json
        │   ├── CredentialIssuer.json
        │   └── FounderDashboard.json
        │
        ├── tests/              # Frontend tests
        └── verification/       # Verification utilities
```

## 🔄 Complete User Workflows

### Individual User Journey

1. **Registration Process**:
   ```
   Visit Homepage → Connect MetaMask → Choose "Individual" → 
   Fill Details → Upload Photo → Generate DID → Register on Blockchain → 
   Access Individual Dashboard
   ```

2. **Requesting Credentials**:
   ```
   Individual Dashboard → Search Companies → Select Company → 
   Request Credential → Fill Details → Submit Request → 
   Wait for Company Approval → Receive NFT Credential
   ```

### Company User Journey

1. **Registration Process**:
   ```
   Visit Homepage → Connect MetaMask → Choose "Company" → 
   Fill Company Details → Upload Logo → Register on Blockchain → 
   Wait for Founder Verification → Access Company Dashboard
   ```

2. **Processing Credential Requests**:
   ```
   Company Dashboard → View Requests → Review Request Details → 
   Approve/Reject with Comments → NFT Minted to Individual
   ```

### Founder/Admin Journey

1. **Platform Management**:
   ```
   Visit Homepage → Connect MetaMask (with Founder Address) → 
   Access Founder Dashboard → Review Company Registrations → 
   Verify/Reject Companies → Monitor Platform Statistics
   ```

## 🔧 Advanced Configuration

### Custom Network Configuration

To add a custom network to the project:

1. **Update Foundry Configuration** (`foundry.toml`):
```toml
[rpc_endpoints]
custom_network = "https://your-custom-rpc-url.com"

[etherscan]
custom_network = { key = "${CUSTOM_ETHERSCAN_API_KEY}" }
```

2. **Update Environment Variables**:
```env
CUSTOM_NETWORK_RPC_URL=https://your-custom-rpc-url.com
CUSTOM_ETHERSCAN_API_KEY=your_custom_etherscan_api_key
```

3. **Deploy to Custom Network**:
```bash
forge script script/DeployAll.s.sol --rpc-url $CUSTOM_NETWORK_RPC_URL --private-key $PRIVATE_KEY --broadcast --verify
```

### IPFS Configuration

#### Using Pinata (Recommended):
1. Create account at [Pinata Cloud](https://pinata.cloud/)
2. Generate API keys and JWT token
3. Update `frontend/.env` with your credentials

#### Using Local IPFS Node:
1. Install IPFS: [IPFS Installation Guide](https://docs.ipfs.tech/install/)
2. Start IPFS daemon: `ipfs daemon`
3. Update `frontend/src/lib/ipfs.js` to use local node

### Database Integration (Optional)

For production applications, consider adding a database layer:

1. **Indexing Service**: Track on-chain events for faster queries
2. **Caching Layer**: Cache IPFS metadata for better performance  
3. **Analytics**: Store user interaction data for insights

## 🛡️ Security Considerations

### Smart Contract Security

- **Access Control**: Role-based permissions implemented
- **Reentrancy Protection**: Using OpenZeppelin's ReentrancyGuard
- **Input Validation**: Comprehensive validation in all functions
- **Soulbound Tokens**: Credentials are non-transferable
- **Audit**: Consider professional audit before mainnet deployment

### Frontend Security

- **Environment Variables**: Sensitive data in `.env` files
- **Input Sanitization**: Validate all user inputs
- **Wallet Connection**: Secure Web3 connection handling
- **IPFS Security**: Validate IPFS hashes and content

### Operational Security

- **Private Key Management**: Never commit private keys
- **API Key Protection**: Secure API key storage
- **Network Security**: Use secure RPC endpoints
- **Backup Strategy**: Regular backups of important data

## 🔍 Monitoring and Analytics

### On-Chain Monitoring

```bash
# Monitor contract events
cast logs --address CONTRACT_ADDRESS --from-block latest

# Check contract balance
cast balance CONTRACT_ADDRESS

# View contract storage
cast storage CONTRACT_ADDRESS SLOT_NUMBER
```

### Frontend Analytics

- Monitor user registrations
- Track credential requests and approvals  
- Analyze company verification rates
- Monitor IPFS upload success rates

## 🐛 Troubleshooting Guide

### Common Installation Issues

**❌ Foundry Installation Failed**
```bash
# Solution: Install build tools first
sudo apt update && sudo apt install build-essential
curl -L https://foundry.paradigm.xyz | bash
```

**❌ Node.js Version Incompatibility**
```bash
# Solution: Use Node Version Manager
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
```

**❌ npm install Failed**
```bash
# Solution: Clear cache and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### Common Runtime Issues

**❌ MetaMask Connection Failed**
```bash
Error: MetaMask extension not found
```
**Solution**: 
1. Install MetaMask browser extension
2. Add custom network with correct Chain ID
3. Import test account for local development

**❌ Contract Function Error**
```bash
Error: could not decode result data (value="0x")
```
**Solution**: 
1. Ensure correct contract address in `.env`
2. Verify contract is deployed: `cast code CONTRACT_ADDRESS`
3. Check if calling correct function

**❌ IPFS Upload Failed**
```bash
Error: Request failed with status code 401
```
**Solution**: 
1. Verify Pinata JWT token is correct
2. Check API key permissions
3. Ensure sufficient Pinata storage quota

**❌ Transaction Failed**
```bash
Error: insufficient funds for gas * price + value
```
**Solution**: 
1. Ensure wallet has sufficient ETH
2. Check gas price is not too low
3. Verify connected to correct network

**❌ CSS Not Loading**
```bash
Error: Styles not applied correctly
```
**Solution**: 
```bash
cd frontend
npx tailwindcss -i ./src/input.css -o ./src/output.css --watch
```

### Network-Specific Issues

**Anvil Local Network**:
- Ensure Anvil is running: `anvil`
- Use Chain ID: 31337
- Import test private key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

**Sepolia Testnet**:
- Get test ETH from faucet: [Sepolia Faucet](https://sepoliafaucet.com/)
- Use Chain ID: 11155111
- Verify RPC URL is working

**Mainnet**:
- Use secure RPC endpoint
- Test thoroughly on testnet first
- Monitor gas prices

### Complete Reset Process

If you encounter persistent issues, follow this complete reset:

```bash
# 1. Stop all running processes
pkill -f anvil
pkill -f node

# 2. Clean build artifacts
forge clean
rm -rf cache/ broadcast/ out/

# 3. Clean frontend
cd frontend
rm -rf node_modules/ dist/ .vite/
cd ..

# 4. Reinstall dependencies
forge install
cd frontend && npm install && cd ..

# 5. Restart blockchain
anvil

# 6. Redeploy contracts
forge script script/DeployAll.s.sol --rpc-url http://localhost:8545 --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 --broadcast

# 7. Update environment variables with new contract addresses

# 8. Restart frontend
cd frontend
npx tailwindcss -i ./src/input.css -o ./src/output.css
npm run dev
```

## 📚 Additional Resources

### Documentation
- [Foundry Book](https://book.getfoundry.sh/)
- [Wagmi Documentation](https://wagmi.sh/)
- [Vite Documentation](https://vitejs.dev/)
- [TailwindCSS Documentation](https://tailwindcss.com/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)

### Learning Resources
- [Ethereum Development Tutorial](https://ethereum.org/en/developers/tutorials/)
- [Solidity Documentation](https://docs.soliditylang.org/)
- [React Documentation](https://react.dev/)
- [Web3 Development Course](https://university.alchemy.com/)

### Community Support
- [Foundry GitHub](https://github.com/foundry-rs/foundry)
- [Ethereum Stack Exchange](https://ethereum.stackexchange.com/)
- [Web3 Developer Discord](https://discord.gg/ethereum-org)

## 🤝 Contributing

We welcome contributions to improve the NayiPehchaan project!

### Contributing Guidelines

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes** with proper testing
4. **Follow coding standards**: 
   - Solidity: Follow [Solidity Style Guide](https://docs.soliditylang.org/en/latest/style-guide.html)
   - JavaScript: Use ESLint configuration provided
5. **Add tests** for new functionality
6. **Update documentation** if needed
7. **Commit changes**: `git commit -m 'Add amazing feature'`
8. **Push to branch**: `git push origin feature/amazing-feature`
9. **Create Pull Request** with detailed description

### Development Setup for Contributors

```bash
# Fork and clone
git clone https://github.com/YOUR_USERNAME/DID-Project.git
cd did-only

# Add upstream remote
git remote add upstream https://github.com/PRIYANSHU1jsnshsbhs/DID-Project.git

# Create development branch
git checkout -b feature/your-feature-name

# Follow setup instructions above
# Make changes and test thoroughly
# Submit PR
```

### Code Standards

- **Smart Contracts**: Use OpenZeppelin patterns, comprehensive testing
- **Frontend**: React best practices, responsive design, accessibility
- **Documentation**: Clear comments, updated README for new features
- **Testing**: Maintain high test coverage, integration tests

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support & Contact

### Getting Help

1. **Check Documentation**: Review this README and inline code comments
2. **Search Issues**: Look through [GitHub Issues](https://github.com/PRIYANSHU1jsnshsbhs/DID-Project/issues)
3. **Create Issue**: If problem persists, create a detailed issue report
4. **Join Community**: Connect with other developers in Web3 communities

### Issue Reporting

When reporting issues, please include:

- **Environment Details**: OS, Node.js version, browser
- **Steps to Reproduce**: Clear step-by-step instructions
- **Expected Behavior**: What should happen
- **Actual Behavior**: What actually happens  
- **Screenshots/Logs**: Visual evidence or error logs
- **Additional Context**: Any other relevant information

### Contact Information

- **Project Repository**: [GitHub Repository](https://github.com/PRIYANSHU1jsnshsbhs/DID-Project)
- **Issues**: [GitHub Issues](https://github.com/PRIYANSHU1jsnshsbhs/DID-Project/issues)
- **Discussions**: [GitHub Discussions](https://github.com/PRIYANSHU1jsnshsbhs/DID-Project/discussions)

---

## 🎯 Quick Start Checklist

Ready to get started? Follow this checklist:

- [ ] Install Prerequisites (Node.js, Foundry, MetaMask)
- [ ] Clone Repository
- [ ] Install Dependencies (`forge install` and `npm install`)
- [ ] Configure Environment Variables (`.env` files)
- [ ] Start Local Blockchain (`anvil`)
- [ ] Deploy Smart Contracts
- [ ] Start Frontend Development Server
- [ ] Connect MetaMask to Local Network
- [ ] Test Basic Functionality

**🎉 Congratulations! You're ready to start building with NayiPehchaan!**

---

**Built with ❤️ for the future of decentralized identity and credentials**

*Last Updated: July 18, 2025*
# DID-PROJECT-UP-
