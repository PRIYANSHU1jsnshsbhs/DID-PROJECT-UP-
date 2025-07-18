import React, { useState } from 'react'
import { useAccount } from 'wagmi'
import { BrowserProvider, Contract } from 'ethers'
import { CREDENTIAL_NFT_ABI } from '../abi/CredentialNFT'
import { Copy } from 'lucide-react'

const CREDENTIAL_NFT_ADDRESS = import.meta.env.VITE_CREDENTIAL_NFT_ADDRESS

function DebugCredentials() {
  const { address: connectedAddress } = useAccount()
  const [address, setAddress] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)

  const copyAddress = () => {
    navigator.clipboard.writeText(connectedAddress)
    alert('Address copied to clipboard!')
  }

  const useMyAddress = () => {
    setAddress(connectedAddress)
  }

  const debugAddress = async () => {
    if (!address) return

    setLoading(true)
    try {
      const provider = new BrowserProvider(window.ethereum)
      const contract = new Contract(CREDENTIAL_NFT_ADDRESS, CREDENTIAL_NFT_ABI, provider)

      console.log('=== DEBUG CREDENTIALS ===')
      console.log('Address:', address)
      console.log('Contract Address:', CREDENTIAL_NFT_ADDRESS)

      // Get credentials
      const credentials = await contract.getEmployeeCredentials(address)
      console.log('Raw credentials:', credentials)
      console.log('Credentials array:', Array.from(credentials))
      console.log('Credentials length:', credentials.length)

      // Get balance
      const balance = await contract.balanceOf(address)
      console.log('NFT balance:', balance.toString())

      // Get total supply
      const totalSupply = await contract.nextTokenId()
      console.log('Next token ID (total minted):', totalSupply.toString())

      // Check each credential
      const credentialDetails = []
      for (let i = 0; i < credentials.length; i++) {
        const tokenId = credentials[i]
        console.log(`Checking token ID: ${tokenId}`)

        try {
          const owner = await contract.ownerOf(tokenId)
          console.log(`Token ${tokenId} owner:`, owner)

          const tokenURI = await contract.tokenURI(tokenId)
          console.log(`Token ${tokenId} URI:`, tokenURI)

          credentialDetails.push({
            tokenId: tokenId.toString(),
            owner,
            tokenURI
          })
        } catch (error) {
          console.error(`Error getting details for token ${tokenId}:`, error)
        }
      }

      setResults({
        credentials: Array.from(credentials).map(c => c.toString()),
        balance: balance.toString(),
        totalSupply: totalSupply.toString(),
        credentialDetails
      })

    } catch (error) {
      console.error('Debug error:', error)
      setResults({ error: error.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 mb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">🔍 Debug Credentials</h2>

      {/* Address Helper */}
      {connectedAddress && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-blue-900">Your Connected Address:</h4>
              <code className="text-sm text-blue-700 break-all">{connectedAddress}</code>
            </div>
            <div className="flex gap-2">
              <button
                onClick={useMyAddress}
                className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
              >
                Use This Address
              </button>
              <button
                onClick={copyAddress}
                className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                title="Copy address"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="Enter wallet address to debug"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
        <button
          onClick={debugAddress}
          disabled={loading || !address}
          className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
        >
          {loading ? 'Debugging...' : 'Debug'}
        </button>
      </div>

      {results && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-bold mb-3">Debug Results:</h3>
          <pre className="text-sm overflow-auto">
            {JSON.stringify(results, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}

export default DebugCredentials
