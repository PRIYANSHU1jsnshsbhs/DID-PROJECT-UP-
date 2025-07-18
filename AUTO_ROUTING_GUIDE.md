# 🔄 Auto-Routing System for DID Project

## Overview
The auto-routing system automatically detects user registration status and routes them to the appropriate dashboard upon wallet connection. This creates a seamless experience where returning users don't need to navigate manually.

## 🏗️ System Architecture

### 1. **Web3Context** - Registration Detection
**File:** `frontend/src/lib/Web3Context.jsx`

**Key Functions:**
- **`checkUserRegistration(address)`**: Queries smart contract to check if user is registered
- **`getUserIPFSMetadata(address)`**: Fetches IPFS metadata for registered users
- **State Management**: Tracks `isRegistered`, `userType`, `isFounder`, `ipfsMetadata`

**Registration Check Flow:**
```javascript
useEffect(() => {
  const checkRegistration = async () => {
    if (isConnected && address) {
      // 1. Check if founder address
      if (address.toLowerCase() === FOUNDER_ADDRESS.toLowerCase()) {
        setIsFounder(true)
        setUserType('founder')
        setIsRegistered(true)
        return
      }

      // 2. Query smart contract
      const { registered, type } = await checkUserRegistration(address)
      setIsRegistered(registered)
      setUserType(type)

      // 3. Load IPFS metadata if registered
      if (registered) {
        const metadata = await getUserIPFSMetadata(address)
        setIpfsMetadata(metadata)
      }
    }
  }
  
  checkRegistration()
}, [isConnected, address])
```

### 2. **AutoRouter Component** - Intelligent Routing
**File:** `frontend/src/components/AutoRouter.jsx`

**Routing Logic:**
```javascript
useEffect(() => {
  // Skip if loading or not connected
  if (loading || !isConnected) return
  
  // Skip if already on dashboard
  if (currentPath.includes('/dashboard/')) return

  // Route based on user type
  if (isFounder) {
    navigate('/dashboard/founder')
  } else if (isRegistered && userType) {
    if (userType === 1) navigate('/dashboard/worker')
    if (userType === 2) navigate('/dashboard/company')
  }
  // If not registered, stay on current page
}, [isConnected, isRegistered, userType, isFounder, loading])
```

### 3. **Smart Contract Integration**
**File:** `frontend/src/utils/contractHelpers.js`

**Key Functions:**
- **`checkUserRegistration(address)`**: Calls `isRegistered()` and `getUserType()` 
- **`getUserIPFSMetadata(address)`**: Gets `tokenURI()` from user's NFT

## 🎯 User Experience Flow

### **First-Time User (Worker Registration)**
1. **Connect Wallet** → MetaMask connects
2. **Check Registration** → `isRegistered(address)` returns `false`
3. **Stay on Page** → User can access registration forms
4. **Complete Registration** → Worker fills form and submits
5. **Blockchain Transaction** → `register()` function called with userType=1
6. **State Update** → `isRegistered=true`, `userType=1`
7. **Auto-Route** → Immediately navigate to `/dashboard/worker`

### **Returning User (Worker)**
1. **Connect Wallet** → MetaMask connects
2. **Check Registration** → `isRegistered(address)` returns `true`
3. **Get User Type** → `getUserType(address)` returns `1` (INDIVIDUAL)
4. **Load Metadata** → `tokenURI()` fetches IPFS data
5. **Auto-Route** → Immediately navigate to `/dashboard/worker`
6. **Dashboard Ready** → IPFS button shows metadata

### **Company Registration & Auto-Route**
1. **Connect Wallet** → MetaMask connects
2. **Check Registration** → `isRegistered(address)` returns `false`
3. **Complete Registration** → Company fills form and submits
4. **Blockchain Transaction** → `register()` function called with userType=2
5. **State Update** → `isRegistered=true`, `userType=2`
6. **Auto-Route** → Immediately navigate to `/dashboard/company`

### **Founder Access**
1. **Connect Wallet** → MetaMask connects with hardcoded address
2. **Founder Detection** → `address === "0xB423D1a0436ECA8EC64A8C677361dDEA3d1bA855"`
3. **Auto-Route** → Immediately navigate to `/dashboard/founder`

## 🔧 Technical Implementation Details

### **Smart Contract Functions Used:**
```solidity
// Check if user is registered
function isRegistered(address user) external view returns (bool)

// Get user type (0=NONE, 1=INDIVIDUAL, 2=COMPANY)  
function getUserType(address user) external view returns (UserType)

// Get IPFS metadata URI
function tokenURI(uint256 tokenId) public view returns (string memory)

// Get user's token ID
mapping(address => uint256) public addressToTokenId
```

### **Registration Process:**
```solidity
function register(
    string memory tokenURI_,    // IPFS metadata URI
    bytes32 did,               // Generated DID
    UserType userType_         // 1=INDIVIDUAL, 2=COMPANY
) external
```

### **Data Storage:**
- **Blockchain**: Registration status, user type, IPFS URI
- **IPFS**: Complete user metadata (name, details, documents)
- **Local State**: Cached registration info for session

## 🛡️ Security & Privacy

### **On-Chain Data:**
- Registration status (boolean)
- User type (enum)
- IPFS hash (string)
- DID (bytes32)

### **Off-Chain Data (IPFS):**
- Personal information
- Documents/certificates
- Profile photos
- Company details

### **Privacy Features:**
- No personal data on blockchain
- IPFS provides content addressing
- Users control their private keys
- Decentralized storage

## 🚀 User Benefits

### **Seamless Experience:**
- **One-Click Access**: Connect wallet → Auto-route to dashboard
- **No Manual Navigation**: System remembers registration
- **Instant Recognition**: Founder/Worker/Company detected automatically
- **Persistent State**: Works across browser sessions

### **Security:**
- **Wallet-Based Auth**: No passwords or traditional login
- **Blockchain Verification**: Tamper-proof registration
- **Self-Sovereign**: Users own their identity

### **Efficiency:**
- **Fast Access**: Immediate dashboard routing
- **Cached Metadata**: IPFS data loaded once
- **Optimized Queries**: Smart contract calls minimized

## 🎯 Demo Features

The system includes a live demo component (`RegistrationDemo.jsx`) that shows:
- Current wallet connection status
- Registration status detection
- User type identification
- IPFS metadata availability
- Real-time auto-routing logic

## 🔄 Complete Workflow Summary

1. **User connects MetaMask wallet**
2. **System queries blockchain for registration**
3. **If registered → Auto-route to appropriate dashboard**
4. **If not registered → Stay on registration pages**
5. **IPFS metadata button available in all dashboards**
6. **Seamless experience for returning users**

This creates a truly decentralized identity system where users have full control over their data while enjoying a seamless, automatic login experience! 🎉
