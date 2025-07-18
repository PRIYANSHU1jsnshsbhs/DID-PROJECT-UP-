import { BrowserProvider, Contract } from 'ethers'
import { DECENTRALIZED_ID_NFT_ABI } from '../abi/DecentralizedIDNFT'
import { COMPANY_REGISTRY_ABI } from '../abi/CompanyRegistry'
import { CREDENTIAL_NFT_ABI } from '../abi/CredentialNFT'

const DID_CONTRACT_ADDRESS = import.meta.env.VITE_DID_CONTRACT_ADDRESS
const COMPANY_REGISTRY_ADDRESS = import.meta.env.VITE_COMPANY_REGISTRY_ADDRESS
const CREDENTIAL_NFT_ADDRESS = import.meta.env.VITE_CREDENTIAL_NFT_ADDRESS

export async function checkUserRegistration(address) {
  try {
    if (!window.ethereum) throw new Error('No MetaMask found')
    const provider = new BrowserProvider(window.ethereum)
    const contract = new Contract(DID_CONTRACT_ADDRESS, DECENTRALIZED_ID_NFT_ABI, provider)
    const isRegistered = await contract.isRegistered(address)
    let userType = 0
    if (isRegistered) {
      userType = await contract.getUserType(address)
    }
    return {
      registered: isRegistered,
      type: Number(userType)
    }
  } catch (error) {
    console.error('Error checking registration:', error)
    return { registered: false, type: 0 }
  }
}

export async function getVerifiedCompanies() {
  try {
    if (!window.ethereum) throw new Error('No MetaMask found')
    const provider = new BrowserProvider(window.ethereum)
    const contract = new Contract(COMPANY_REGISTRY_ADDRESS, COMPANY_REGISTRY_ABI, provider)
    return await contract.getVerifiedCompanies()
  } catch (error) {
    console.error('Error getting verified companies:', error)
    return []
  }
}

export async function getCompanyInfo(address) {
  try {
    if (!window.ethereum) throw new Error('No MetaMask found')
    const provider = new BrowserProvider(window.ethereum)
    const contract = new Contract(COMPANY_REGISTRY_ADDRESS, COMPANY_REGISTRY_ABI, provider)
    return await contract.getCompanyInfo(address)
  } catch (error) {
    console.error('Error getting company info:', error)
    return null
  }
}

export async function searchCompanies(searchTerm) {
  try {
    if (!window.ethereum) throw new Error('No MetaMask found')
    const provider = new BrowserProvider(window.ethereum)
    const contract = new Contract(COMPANY_REGISTRY_ADDRESS, COMPANY_REGISTRY_ABI, provider)
    return await contract.searchCompanies(searchTerm)
  } catch (error) {
    console.error('Error searching companies:', error)
    return []
  }
}

export async function requestCompanyVerification(name, description, ipfsMetadata) {
  try {
    if (!window.ethereum) throw new Error('No MetaMask found')
    const provider = new BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    const contract = new Contract(COMPANY_REGISTRY_ADDRESS, COMPANY_REGISTRY_ABI, signer)
    return await contract.requestVerification(name, description, ipfsMetadata)
  } catch (error) {
    console.error('Error requesting verification:', error)
    throw error
  }
}

export async function requestCredential(company, requestMessage, credentialType) {
  try {
    if (!window.ethereum) throw new Error('No MetaMask found')
    const provider = new BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    const contract = new Contract(CREDENTIAL_NFT_ADDRESS, CREDENTIAL_NFT_ABI, signer)
    return await contract.requestCredential(company, requestMessage, credentialType)
  } catch (error) {
    console.error('Error requesting credential:', error)
    throw error
  }
}

export async function getEmployeeCredentials(address) {
  try {
    if (!window.ethereum) throw new Error('No MetaMask found')
    const provider = new BrowserProvider(window.ethereum)
    const contract = new Contract(CREDENTIAL_NFT_ADDRESS, CREDENTIAL_NFT_ABI, provider)
    return await contract.getEmployeeCredentials(address)
  } catch (error) {
    console.error('Error getting employee credentials:', error)
    return []
  }
}

export async function getEmployeeRequests(address) {
  try {
    if (!window.ethereum) throw new Error('No MetaMask found')
    const provider = new BrowserProvider(window.ethereum)
    const contract = new Contract(CREDENTIAL_NFT_ADDRESS, CREDENTIAL_NFT_ABI, provider)
    return await contract.getEmployeeRequests(address)
  } catch (error) {
    console.error('Error getting employee requests:', error)
    return []
  }
}

export async function getCompanyRequests(address) {
  try {
    if (!window.ethereum) throw new Error('No MetaMask found')
    const provider = new BrowserProvider(window.ethereum)
    const contract = new Contract(CREDENTIAL_NFT_ADDRESS, CREDENTIAL_NFT_ABI, provider)
    return await contract.getCompanyRequests(address)
  } catch (error) {
    console.error('Error getting company requests:', error)
    return []
  }
}

export async function processCredentialRequest(requestId, approve, ipfsUri) {
  try {
    if (!window.ethereum) throw new Error('No MetaMask found')
    const provider = new BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    const contract = new Contract(CREDENTIAL_NFT_ADDRESS, CREDENTIAL_NFT_ABI, signer)
    return await contract.processCredentialRequest(requestId, approve, ipfsUri)
  } catch (error) {
    console.error('Error processing credential request:', error)
    throw error
  }
}

export async function getCredentialRequest(requestId) {
  try {
    if (!window.ethereum) throw new Error('No MetaMask found')
    const provider = new BrowserProvider(window.ethereum)
    const contract = new Contract(CREDENTIAL_NFT_ADDRESS, CREDENTIAL_NFT_ABI, provider)
    return await contract.getCredentialRequest(requestId)
  } catch (error) {
    console.error('Error getting credential request:', error)
    return null
  }
}
