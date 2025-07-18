import { BrowserProvider } from 'ethers'

export async function connectWallet() {
  if (!window.ethereum) {
    throw new Error('MetaMask not found')
  }
  
  try {
    await window.ethereum.request({ method: 'eth_requestAccounts' })
    const provider = new BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    const address = await signer.getAddress()
    return { provider, signer, address }
  } catch (error) {
    throw new Error('Failed to connect wallet: ' + error.message)
  }
}

export async function getAccount() {
  if (!window.ethereum) return null
  
  try {
    const accounts = await window.ethereum.request({ method: 'eth_accounts' })
    return accounts[0] || null
  } catch (error) {
    console.error('Error getting account:', error)
    return null
  }
}

export function shortenAddress(address) {
  if (!address) return ''
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}
